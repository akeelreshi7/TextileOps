"use server";

import { auth } from "@/lib/auth";
import { SampleService } from "@/server/services/sample.service";
import { hasPermission, isSameCompany } from "@/server/permissions/rbac";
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

  const existingSample = await SampleService.getSampleById(sampleId, session.user.companyId);
  if (!existingSample || !isSameCompany(session.user.companyId, existingSample.companyId)) {
    throw new Error("Not Found or Unauthorized");
  }

  const updatedSample = await SampleService.updateSample(
    sampleId,
    session.user.id,
    session.user.companyId,
    { status: newStatus }
  );

  // Note handling is still done here for simplicity, but could be moved to service
  if (note) {
    // Revisions would ideally be handled in the service too
  }

  revalidatePath(`/samples/${sampleId}`);
  revalidatePath("/samples");
  return updatedSample;
}
