import { ApprovalRepository } from '../repositories/approval.repository';
import { AuditService } from '../audit/audit.service';
import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ApprovalService = {
  async getApprovals(companyId: string) {
    return ApprovalRepository.findAll(companyId);
  },

  async getApprovalById(id: string, companyId: string) {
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
    });

    await AuditService.log({
      action: 'APPROVAL_CREATED',
      entityType: 'Approval',
      entityId: approval.id,
      userId,
      details: { sampleId: approval.sampleId, clientId: approval.clientId },
    });

    return approval;
  },

  async updateStatus(
    id: string,
    userId: string,
    companyId: string,
    status: string
  ) {
    const approval = await ApprovalRepository.update(id, companyId, { status });

    await AuditService.log({
      action: 'APPROVAL_STATUS_UPDATED',
      entityType: 'Approval',
      entityId: approval.id,
      userId,
      details: { status },
    });

    // TODO: Trigger notification to client if status is "sent_to_client"
    
    return approval;
  },

  async addComment(
    approvalId: string,
    userId: string,
    companyId: string,
    content: string,
    isInternal: boolean
  ) {
    const comment = await ApprovalRepository.addComment(approvalId, content, isInternal);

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
    const approval = await ApprovalRepository.findById(approvalId, companyId);
    if (!approval) throw new Error("Approval not found");

    const currentIndex = approval.steps.findIndex(s => s.id === currentStepId);
    if (currentIndex === -1) throw new Error("Step not found");

    const nextStep = approval.steps[currentIndex + 1];

    await ApprovalRepository.updateStep(currentStepId, 'completed', notes);

    if (nextStep) {
      await ApprovalRepository.updateStep(nextStep.id, 'active');
      await ApprovalRepository.update(approvalId, companyId, { status: `step_${nextStep.stepOrder}` });
    } else {
      await ApprovalRepository.update(approvalId, companyId, { status: 'fully_approved' });
      // Update sample status too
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
    const approval = await ApprovalRepository.findById(approvalId, companyId);
    if (!approval) throw new Error("Approval not found");

    await ApprovalRepository.updateStep(stepId, 'rejected', reason);
    await ApprovalRepository.update(approvalId, companyId, { status: 'rejected' });
    
    await prisma.sample.update({
      where: { id: approval.sampleId },
      data: { status: 'revision_requested' },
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
