"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { hasPermission, isSameCompany } from "@/server/permissions/rbac";
import { PlanGuard } from "@/server/services/plan-guard";
import { revalidatePath } from "next/cache";
import { sendProductionOrderAssignedEmail, sendQaSubmissionReceivedEmail } from "@/lib/email";

export async function createProductionOrder(sampleId: string, data: any) {
  const session = await auth();
  
  if (!session?.user) throw new Error("Unauthorized");
  if (!hasPermission(session.user.role, "MANAGE_PRODUCTION_ORDERS")) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  // Plan enforcement: block if workspace is read-only (trial expired)
  await PlanGuard.assertWritable(session.user.companyId);

  const sample = await prisma.sample.findUnique({
    where: { id: sampleId },
    include: { company: true }
  });

  if (!sample || !isSameCompany(session.user.companyId, sample.companyId)) {
    throw new Error("Not Found or Unauthorized");
  }

  if (sample.stage !== "BUYER_APPROVED") {
    throw new Error("Sample must be in BUYER_APPROVED state to create a production order.");
  }

  // Generate PO Number
  const count = await prisma.productionOrder.count({
    where: { companyId: session.user.companyId }
  });
  const poNumber = `PO-${(count + 1).toString().padStart(4, "0")}`;

  const productionOrder = await prisma.productionOrder.create({
    data: {
      poNumber,
      companyId: session.user.companyId,
      sampleId: sample.id,
      vendorId: data.vendorId || null,
      status: data.vendorId ? "VENDOR_ASSIGNED" : "PLANNING",
      quantity: data.quantity,
      unit: data.unit,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      
      // Snapshot sample fields
      sampleName: sample.name,
      sampleCode: sample.sku,
      category: sample.sampleCategory,
      composition: sample.composition,
      gsm: sample.gsm,
      color: sample.color,
      pantone: sample.pantoneRef,
      width: sample.width,
      construction: sample.fabricConstruction,
      pattern: sample.pattern,
      finish: sample.finish,
      
      // Shipping
      shipToCompany: data.shipToCompany,
      contactPerson: data.contactPerson,
      phoneNumber: data.phoneNumber,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      stateProvince: data.stateProvince,
      country: data.country,
      postalCode: data.postalCode,
      
      productionNotes: data.productionNotes,
      specialInstructions: data.specialInstructions,
    }
  });

  await prisma.sample.update({
    where: { id: sample.id },
    data: { stage: data.vendorId ? "PRODUCTION_READY" : "PRODUCTION_PLANNING" }
  });

  // Create timeline event
  await prisma.sampleTimelineEvent.create({
    data: {
      sampleId: sample.id,
      userId: session.user.id,
      actorName: session.user.name || "System",
      actorType: "USER",
      eventType: "USER_ACTION",
      action: "Created Production Order",
      previousStage: "BUYER_APPROVED",
      newStage: data.vendorId ? "PRODUCTION_READY" : "PRODUCTION_PLANNING",
      comment: `Created PO ${poNumber}`,
    }
  });

  revalidatePath(`/samples/${sampleId}`);
  return productionOrder;
}

export async function releaseToVendor(productionOrderId: string) {
  const session = await auth();
  
  if (!session?.user) throw new Error("Unauthorized");

  // Plan enforcement: block if workspace is read-only (trial expired)
  await PlanGuard.assertWritable(session.user.companyId);

  const po = await prisma.productionOrder.findUnique({
    where: { id: productionOrderId },
    include: { sample: true, vendor: true }
  });

  if (!po || !isSameCompany(session.user.companyId, po.companyId)) {
    throw new Error("Not Found or Unauthorized");
  }

  if (!po.vendorId) {
    throw new Error("Vendor must be assigned before releasing.");
  }

  // Update PO status
  await prisma.productionOrder.update({
    where: { id: po.id },
    data: { status: "RELEASED" }
  });

  // Update Sample stage
  await prisma.sample.update({
    where: { id: po.sampleId },
    data: { stage: "PRODUCTION_ORDER_CREATED" }
  });

  // Create timeline event
  await prisma.sampleTimelineEvent.create({
    data: {
      sampleId: po.sampleId,
      userId: session.user.id,
      actorName: session.user.name || "System",
      actorType: "USER",
      eventType: "USER_ACTION",
      action: "Released To Vendor",
      previousStage: po.sample.stage,
      newStage: "PRODUCTION_ORDER_CREATED",
      comment: `Released PO ${po.poNumber} to Vendor ${po.vendor?.name}`,
    }
  });

  // Send notification email to Vendor
  const vendorMemberships = await prisma.vendorMembership.findMany({
    where: { vendorId: po.vendorId },
    include: { user: true }
  });

  const vendorDomain = process.env.NEXTAUTH_URL?.replace("app.", "vendors.") || "http://vendors.textileops.com";
  const orderUrl = `${vendorDomain}/vendor/production-orders/${po.id}`;

  for (const membership of vendorMemberships) {
    if (membership.user.email) {
      await sendProductionOrderAssignedEmail(
        membership.user.email,
        po.vendor?.name || "Vendor",
        po.poNumber,
        po.sampleName || po.sample.name,
        orderUrl
      );
    }
  }

  revalidatePath(`/samples/${po.sampleId}`);
  revalidatePath(`/production-orders/${po.id}`);
  return po;
}

export async function startProduction(productionOrderId: string) {
  const session = await auth();
  if (!session?.user || !session.user.vendorId) {
    throw new Error("Unauthorized: Only vendors can start production");
  }

  const po = await prisma.productionOrder.findUnique({
    where: { id: productionOrderId }
  });

  if (!po || po.vendorId !== session.user.vendorId) {
    throw new Error("Not Found or Unauthorized");
  }

  if (po.status !== "RELEASED") {
    throw new Error("Order must be released to start production");
  }

  const updatedPo = await prisma.productionOrder.update({
    where: { id: po.id },
    data: { status: "IN_PRODUCTION"    }
  });

  await prisma.sample.update({
    where: { id: po.sampleId },
    data: { stage: "IN_PRODUCTION" }
  });

  revalidatePath(`/samples/${po.sampleId}`);
  revalidatePath(`/vendor/production-orders/${po.id}`);
  return updatedPo;
}

export async function submitQA(productionOrderId: string, data: any) {
  const session = await auth();
  if (!session?.user || !session.user.vendorId) {
    throw new Error("Unauthorized: Only vendors can submit QA");
  }

  const po = await prisma.productionOrder.findUnique({
    where: { id: productionOrderId },
    include: { vendor: true, company: true }
  });

  if (!po || po.vendorId !== session.user.vendorId) {
    throw new Error("Not Found or Unauthorized");
  }

  const qaSubmission = await prisma.qASubmission.create({
    data: {
      productionOrderId: po.id,
      companyId: po.companyId,
      vendorId: po.vendorId,
      status: "PENDING",
      comments: data.comments, // Adjust based on how comments are passed, might just be `data` if it's a string
    }
  });

  await prisma.productionOrder.update({
    where: { id: po.id },
    data: { status: "QA_REVIEW" }
  });

  // Notify internal team
  const internalUsers = await prisma.user.findMany({
    where: { companyId: po.companyId, role: { in: ["ADMIN" as any, "COORDINATOR" as any, "QA" as any] } }
  });

  const appDomain = process.env.NEXTAUTH_URL || "http://app.textileops.com";
  const reviewUrl = `${appDomain}/production-orders/${po.id}`;

  for (const user of internalUsers) {
    if (user.email) {
      await sendQaSubmissionReceivedEmail(
        user.email,
        user.name || "Internal Team",
        po.vendor?.name || "Vendor",
        po.poNumber,
        reviewUrl
      );
    }
  }

  return qaSubmission;
}

export async function assignVendorToProductionOrder(productionOrderId: string, vendorId: string) {
  const session = await auth();
  if (!session?.user?.companyId || !hasPermission(session.user.role, "MANAGE_PRODUCTION_ORDERS")) {
    throw new Error("Unauthorized");
  }

  const po = await prisma.productionOrder.findUnique({
    where: { id: productionOrderId, companyId: session.user.companyId }
  });

  if (!po) {
    throw new Error("Production order not found");
  }

  // Update PO
  const updatedPo = await prisma.productionOrder.update({
    where: { id: productionOrderId },
    data: { 
      vendorId,
      status: "VENDOR_ASSIGNED"
    }
  });

  // Update Sample to PRODUCTION_READY
  await prisma.sample.update({
    where: { id: po.sampleId },
    data: { stage: "PRODUCTION_READY" }
  });

  revalidatePath(`/production-orders/${productionOrderId}`);
  revalidatePath(`/samples/${po.sampleId}`);
  
  return updatedPo;
}

export async function reviewQA(qaSubmissionId: string, decision: "APPROVED" | "REJECTED", notes?: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const qa = await prisma.qASubmission.findUnique({
    where: { id: qaSubmissionId },
    include: { productionOrder: true }
  });

  if (!qa || !isSameCompany(session.user.companyId, qa.companyId)) {
    throw new Error("Not Found or Unauthorized");
  }

  await prisma.qASubmission.update({
    where: { id: qa.id },
    data: {
      status: decision,
      internalNotes: notes,
      reviewedAt: new Date(),
      reviewedById: session.user.id
    }
  });

  const newPoStatus = decision === "APPROVED" ? "COMPLETED" : "REWORK";
  const newSampleStage = decision === "APPROVED" ? "PRODUCTION_COMPLETE" : "REWORK_REQUIRED";

  await prisma.productionOrder.update({
    where: { id: qa.productionOrderId },
    data: { status: newPoStatus }
  });

  await prisma.sample.update({
    where: { id: qa.productionOrder.sampleId },
    data: { stage: newSampleStage }
  });

  revalidatePath(`/samples/${qa.productionOrder.sampleId}`);
  return qa;
}
