"use server";

import { auth } from "@/lib/auth";
import { ApprovalService } from "@/server/services/approval.service";
import { hasPermission } from "@/server/permissions/rbac";
import { revalidatePath } from "next/cache";

export async function advanceApprovalStep(approvalId: string, currentStepId: string, notes?: string) {
  const session = await auth();
  
  if (!session?.user) throw new Error("Unauthorized");
  if (!hasPermission(session.user.role, "EDIT_APPROVAL_STATUS")) {
    throw new Error("Forbidden");
  }

  await ApprovalService.advanceStep(
    approvalId,
    currentStepId,
    session.user.id,
    session.user.companyId,
    notes
  );

  revalidatePath(`/approvals/${approvalId}`);
  revalidatePath("/approvals");
}

export async function rejectApproval(approvalId: string, stepId: string, reason: string) {
  const session = await auth();
  
  if (!session?.user) throw new Error("Unauthorized");
  if (!hasPermission(session.user.role, "EDIT_APPROVAL_STATUS")) {
    throw new Error("Forbidden");
  }

  await ApprovalService.reject(
    approvalId,
    stepId,
    session.user.id,
    session.user.companyId,
    reason
  );

  revalidatePath(`/approvals/${approvalId}`);
  revalidatePath("/approvals");
}
