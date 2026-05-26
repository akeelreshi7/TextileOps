"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { logAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import { getCompanySettings, patchCompanySettings } from "@/app/actions/settings";

/**
 * Verify user is admin before executing billing operations
 */
async function verifyAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  if (session.user.role !== "admin") {
    throw new Error("Forbidden: Admin role required for billing management.");
  }
  return session;
}

/**
 * Fetch billing overview combining plan data, live user seats, storage, and feature limits
 */
export async function getBillingOverview() {
  const session = await auth();
  if (!session?.user?.companyId) {
    throw new Error("Unauthorized");
  }
  const companyId = session.user.companyId;

  // 1. Live seat count from database
  const activeSeatsUsed = await prisma.user.count({
    where: { companyId, isActive: true }
  });

  // 2. Fetch company and current settings
  const company = await prisma.company.findUnique({
    where: { id: companyId }
  });
  if (!company) throw new Error("Company not found");

  const settings = await getCompanySettings();

  // 3. Count documents, projects, and integrations to gauge usage
  const projectsCount = await prisma.project.count({ where: { companyId } });
  const documentsCount = await prisma.document.count({ where: { companyId } });
  const webhooksCount = await prisma.webhookSubscription.count({ where: { companyId } });
  const apiKeysCount = await prisma.apiKey.count({ where: { companyId } });

  // Map plan name
  const currentPlanId = (company.plan || "trial").toLowerCase();

  // Settings billing details or defaults
  const billingConfig = settings.billing || {
    plan: currentPlanId,
    seatsCount: 10,
    storageLimitGB: 50,
    invoiceEmails: [session.user.email || "billing@textileops.com"]
  };

  // Define plan thresholds
  const planTiers: Record<string, any> = {
    trial: {
      name: "Free Trial",
      monthlyCost: 0,
      seatLimit: 3,
      storageLimitGB: 2,
      apiCallsLimit: 500,
      features: ["Starter workflows", "Basic documents", "Email alerts"],
      status: "TRIAL"
    },
    starter: {
      name: "Starter Pro",
      monthlyCost: 49,
      seatLimit: 5,
      storageLimitGB: 10,
      apiCallsLimit: 2000,
      features: ["Multiple projects", "Email alerts", "S3 Storage integration"],
      status: "ACTIVE"
    },
    growth: {
      name: "Professional Growth",
      monthlyCost: 149,
      seatLimit: 20,
      storageLimitGB: 100,
      apiCallsLimit: 10000,
      features: ["Workflow automation rules", "Vendor & Client Portals", "Advanced Slack & Resend integrations", "Full API Access"],
      status: "ACTIVE"
    },
    enterprise: {
      name: "Enterprise Core",
      monthlyCost: 499,
      seatLimit: billingConfig.seatsCount || 100,
      storageLimitGB: billingConfig.storageLimitGB || 500,
      apiCallsLimit: 100000,
      features: ["Custom workflows", "Unlimited vendor portals", "SSO/SAML integration", "Dedicated SLAs", "Priority escalation queues"],
      status: "ACTIVE"
    }
  };

  const activeTier = planTiers[currentPlanId] || planTiers.trial;

  // Mock invoice history
  const invoices = [
    {
      id: "INV-2026-004",
      period: "May 1, 2026 - May 31, 2026",
      amount: `$${activeTier.monthlyCost}.00`,
      status: "Paid",
      date: "May 1, 2026",
      pdfUrl: `/api/billing/invoice/INV-2026-004`
    },
    {
      id: "INV-2026-003",
      period: "Apr 1, 2026 - Apr 30, 2026",
      amount: `$${activeTier.monthlyCost}.00`,
      status: "Paid",
      date: "Apr 1, 2026",
      pdfUrl: `/api/billing/invoice/INV-2026-003`
    },
    {
      id: "INV-2026-002",
      period: "Mar 1, 2026 - Mar 31, 2026",
      amount: `$${activeTier.monthlyCost}.00`,
      status: "Paid",
      date: "Mar 1, 2026",
      pdfUrl: `/api/billing/invoice/INV-2026-002`
    }
  ];

  // Calculated storage usage (mock folders based on real documents count)
  const baseStorageBytes = documentsCount * 1.8 * 1024 * 1024; // ~1.8MB per doc
  const docStorageGB = Math.max(0.45, parseFloat((baseStorageBytes / (1024 * 1024 * 1024)).toFixed(2)));

  return {
    planId: currentPlanId,
    planName: activeTier.name,
    monthlyCost: activeTier.monthlyCost,
    status: activeTier.status,
    renewalDate: "June 15, 2026",
    seatsUsed: activeSeatsUsed,
    seatsLimit: activeTier.seatLimit,
    storageUsedGB: docStorageGB,
    storageLimitGB: activeTier.storageLimitGB,
    projectsCount,
    webhooksCount,
    apiKeysCount,
    apiCallsLimit: activeTier.apiCallsLimit,
    apiCallsUsed: Math.min(activeTier.apiCallsLimit - 120, 1420 + projectsCount * 12 + documentsCount * 8),
    features: activeTier.features,
    invoices,
    paymentMethod: {
      brand: "Visa",
      last4: "4242",
      expiry: "12/2028",
      name: session.user.name || "Finance Operations Manager"
    },
    billingEmail: billingConfig.invoiceEmails[0] || session.user.email || "billing@textileops.com"
  };
}

/**
 * Upgrade/Downgrade the company tier
 */
export async function updateBillingPlan(planId: string) {
  const session = await verifyAdmin();
  const companyId = session.user.companyId!;

  const validPlans = ["trial", "starter", "growth", "enterprise"];
  if (!validPlans.includes(planId)) {
    throw new Error("Invalid plan selection");
  }

  // Update Company
  await prisma.company.update({
    where: { id: companyId },
    data: { plan: planId }
  });

  // Log in AuditLog
  await logAction(
    session.user.id,
    "BILLING_PLAN_CHANGED",
    "Company",
    companyId,
    { newPlan: planId }
  );

  revalidatePath("/billing");
  return { success: true };
}

/**
 * Expand seats quota
 */
export async function addBillingSeats(count: number) {
  const session = await verifyAdmin();
  const companyId = session.user.companyId!;

  const settings = await getCompanySettings();
  const currentSeats = settings.billing?.seatsCount || 10;
  const newSeats = currentSeats + count;

  await patchCompanySettings("billing", {
    ...settings.billing,
    seatsCount: newSeats
  });

  await logAction(
    session.user.id,
    "BILLING_SEATS_EXPANDED",
    "Company",
    companyId,
    { addedSeats: count, totalSeats: newSeats }
  );

  revalidatePath("/billing");
  return { success: true };
}

/**
 * Update card details
 */
export async function updatePaymentMethod(cardDetails: { name: string; brand: string; last4: string; expiry: string }) {
  const session = await verifyAdmin();
  const companyId = session.user.companyId!;

  const settings = await getCompanySettings();
  
  // Save masked method in metadata settings JSON
  await patchCompanySettings("billing", {
    ...settings.billing,
    paymentMethod: cardDetails
  });

  await logAction(
    session.user.id,
    "PAYMENT_METHOD_UPDATED",
    "Company",
    companyId,
    { brand: cardDetails.brand, last4: cardDetails.last4 }
  );

  revalidatePath("/billing");
  return { success: true };
}

/**
 * Fetch billing audit logs
 */
export async function getBillingLogs() {
  const session = await auth();
  if (!session?.user?.companyId) {
    throw new Error("Unauthorized");
  }

  return prisma.auditLog.findMany({
    where: {
      user: {
        companyId: session.user.companyId
      },
      action: {
        in: ["BILLING_PLAN_CHANGED", "BILLING_SEATS_EXPANDED", "PAYMENT_METHOD_UPDATED"]
      }
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true, email: true }
      }
    }
  });
}
