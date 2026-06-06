"use server";

import { auth } from "@/lib/auth";
import { SampleService } from "@/server/services/sample.service";
import { hasPermission, isSameCompany } from "@/server/permissions/rbac";
import { PlanGuard } from "@/server/services/plan-guard";
import { revalidatePath } from "next/cache";

export async function createSample(data: {
  name: string;
  type: string;
  composition: string;
  color: string;
  gsm: number;
  width?: string;
  finish?: string;
  vendorId?: string;
  projectId?: string;
}) {
  const session = await auth();
  
  if (!session?.user) throw new Error("Unauthorized");
  if (!hasPermission(session.user.role, "CREATE_SAMPLE")) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  // Plan enforcement: block if workspace is read-only (trial expired)
  await PlanGuard.assertWritable(session.user.companyId);

  const sample = await SampleService.createSample(
    session.user.id,
    session.user.companyId,
    data as any
  );

  revalidatePath("/samples");
  return sample;
}

export async function updateSampleStatus(sampleId: string, newStatus: string, note?: string) {
  const session = await auth();
  
  if (!session?.user) throw new Error("Unauthorized");
  if (!hasPermission(session.user.role, "EDIT_SAMPLE")) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  // Plan enforcement: block if workspace is read-only (trial expired)
  await PlanGuard.assertWritable(session.user.companyId);

  const existingSample = await SampleService.getSampleById(sampleId, session.user.companyId);
  if (!existingSample || !isSameCompany(session.user.companyId, existingSample.companyId)) {
    throw new Error("Not Found or Unauthorized");
  }

  const statusToStageMap: Record<string, string> = {
    draft: 'DRAFT',
    internal_review: 'INTERNAL_QC',
    qa_review: 'QA_REVIEW',
    ready_to_send: 'READY_TO_SEND',
    client_review: 'BUYER_PENDING',
    revision_requested: 'REVISION_REQUIRED',
    approved: 'BUYER_APPROVED',
    production_ready: 'PRODUCTION_READY',
    archived: 'ARCHIVED',
    rejected: 'REJECTED'
  };

  const stage = statusToStageMap[newStatus.toLowerCase()] || newStatus.toUpperCase();

  const updatedSample = await SampleService.updateSample(
    sampleId,
    session.user.id,
    session.user.companyId,
    { stage: stage as any }
  );

  // Note handling is still done here for simplicity, but could be moved to service
  if (note) {
    // Revisions would ideally be handled in the service too
  }

  revalidatePath(`/samples/${sampleId}`);
  revalidatePath("/samples");
  return updatedSample;
}
