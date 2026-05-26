import { prisma } from "@/server/db/prisma";
import { ApprovalRepository } from "../repositories/approval.repository";
import { AuditService } from "../audit/audit.service";
import { NotificationService } from "./notification.service";
import type { Prisma } from "@prisma/client";

export const ApprovalService = {
  async getApprovals(companyId: string) {
    return ApprovalRepository.findAll(companyId);
  },

  async getApproval(id: string, companyId: string) {
    return ApprovalRepository.findById(id, companyId);
  },

  async createApproval(
    userId: string,
    companyId: string,
    data: Omit<Prisma.ApprovalUncheckedCreateInput, 'companyId'>
  ) {
    const approval = await ApprovalRepository.create({
      ...data,
      companyId,
      steps: {
        create: [
          { stepOrder: 1, name: "Internal Review", status: "active" },
          { stepOrder: 2, name: "QA Review", status: "pending" },
          { stepOrder: 3, name: "Client Review", status: "pending" },
        ]
      }
    } as any);

    await AuditService.log({
      action: 'APPROVAL_CREATED',
      entityType: 'Approval',
      entityId: approval.id,
      userId,
      details: { sampleId: approval.sampleId, clientId: approval.clientId },
    });

    const sample = await prisma.sample.findUnique({ where: { id: approval.sampleId } });
    if (sample) {
      await NotificationService.notify(userId, 'approval_request', {
        title: sample.name,
        message: `A new approval workflow has been initiated for "${sample.name}".`,
        entityId: approval.id,
        entityType: 'Approval'
      });
    }

    return approval;
  },

  async updateStatus(
    id: string,
    userId: string,
    companyId: string,
    status: string
  ) {
    const approval = await ApprovalRepository.update(id, companyId, { status } as any);

    await AuditService.log({
      action: 'APPROVAL_STATUS_UPDATED',
      entityType: 'Approval',
      entityId: approval.id,
      userId,
      details: { status },
    });

    if (status === 'client_reviewing') {
      const sample = await prisma.sample.findUnique({ where: { id: approval.sampleId } });
      if (sample) {
        await NotificationService.notify(userId, 'approval_request', {
          title: sample.name,
          message: `Approval request for fabric "${sample.name}" has been routed to the client portal.`,
          entityId: approval.id,
          entityType: 'Approval'
        });
      }
    }
    
    return approval;
  },

  async updateBlockedStatus(
    id: string,
    userId: string,
    companyId: string,
    blockedBy: string | null
  ) {
    const approval = await (prisma.approval.update as any)({
      where: { id },
      data: { blockedBy }
    });

    await AuditService.log({
      action: blockedBy ? 'APPROVAL_BLOCKED' : 'APPROVAL_UNBLOCKED',
      entityType: 'Approval',
      entityId: approval.id,
      userId,
      details: { blockedBy },
    });

    return approval;
  },

  async sendReminder(
    id: string,
    userId: string,
    companyId: string
  ) {
    const approval = await ApprovalRepository.findById(id, companyId) as any;
    if (!approval) throw new Error("Approval not found");

    const sample = approval.sample as any;
    await NotificationService.notify(sample?.userId || userId, 'deadline_reminder', {
      title: sample?.name || 'Approval Sheet',
      message: `Operational reminder dispatched regarding pending review for "${sample?.name || 'fabric spec'}".`,
      entityId: approval.id,
      entityType: 'Approval'
    });

    await AuditService.log({
      action: 'REMINDER_SENT',
      entityType: 'Approval',
      entityId: approval.id,
      userId,
      details: { recipientId: sample?.userId },
    });

    return { success: true };
  },

  async addComment(
    approvalId: string,
    userId: string,
    companyId: string,
    content: string,
    isInternal: boolean
  ) {
    const comment = await ApprovalRepository.addComment(approvalId, userId, content, isInternal);

    await AuditService.log({
      action: 'APPROVAL_COMMENT_ADDED',
      entityType: 'Approval',
      entityId: approvalId,
      userId,
      details: { isInternal },
    });

    return comment;
  },

  async advanceStep(
    approvalId: string,
    currentStepId: string,
    userId: string,
    companyId: string,
    notes?: string
  ) {
    const approval = await ApprovalRepository.findById(approvalId, companyId) as any;
    if (!approval) throw new Error("Approval not found");

    const currentIndex = approval.steps.findIndex((s: any) => s.id === currentStepId);
    if (currentIndex === -1) throw new Error("Step not found");

    const nextStep = approval.steps[currentIndex + 1];

    await ApprovalRepository.updateStep(currentStepId, 'completed', notes);

    if (nextStep) {
      await ApprovalRepository.updateStep(nextStep.id, 'active');
      await ApprovalRepository.update(approvalId, companyId, { status: `step_${nextStep.stepOrder}` } as any);
    } else {
      await ApprovalRepository.update(approvalId, companyId, { status: 'fully_approved' } as any);
      await prisma.sample.update({
        where: { id: approval.sampleId },
        data: { status: 'approved' },
      });
    }

    await AuditService.log({
      action: 'APPROVAL_STEP_ADVANCED',
      entityType: 'Approval',
      entityId: approvalId,
      userId,
      details: { stepCompleted: currentStepId, notes },
    });
  },

  async reject(
    approvalId: string,
    stepId: string,
    userId: string,
    companyId: string,
    reason: string
  ) {
    const approval = await ApprovalRepository.findById(approvalId, companyId) as any;
    if (!approval) throw new Error("Approval not found");

    await ApprovalRepository.updateStep(stepId, 'rejected', reason);
    await ApprovalRepository.update(approvalId, companyId, { status: 'rejected' } as any);
    
    await prisma.sample.update({
      where: { id: approval.sampleId },
      data: { status: 'revision_requested' },
    });

    const sample = approval.sample as any;
    await NotificationService.notify(sample?.userId || userId, 'revision_request', {
      title: sample?.name || approval.id,
      message: `Revisions have been requested for "${sample?.name || approval.id}". Reason: ${reason}`,
      entityId: approval.sampleId,
      entityType: 'Sample'
    });

    await AuditService.log({
      action: 'APPROVAL_REJECTED',
      entityType: 'Approval',
      entityId: approvalId,
      userId,
      details: { reason },
    });
  },
};
