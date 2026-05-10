import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ApprovalRepository = {
  async findAll(companyId: string) {
    return prisma.approval.findMany({
      where: { companyId },
      include: {
        sample: true,
        client: true,
        steps: true,
        comments: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.approval.findFirst({
      where: { id, companyId },
      include: {
        sample: true,
        client: true,
        steps: {
          orderBy: { stepOrder: 'asc' },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  },

  async create(data: Prisma.ApprovalUncheckedCreateInput) {
    return prisma.approval.create({
      data,
    });
  },

  async update(id: string, companyId: string, data: Prisma.ApprovalUpdateInput) {
    return prisma.approval.update({
      where: { id },
      data,
    });
  },

  async addComment(approvalId: string, content: string, isInternal: boolean) {
    return prisma.comment.create({
      data: {
        approvalId,
        content,
        isInternal,
      },
    });
  },

  async updateStep(stepId: string, status: string, notes?: string) {
    return prisma.approvalStep.update({
      where: { id: stepId },
      data: {
        status,
        notes,
        completedAt: status === 'completed' ? new Date() : undefined,
      },
    });
  },
};
