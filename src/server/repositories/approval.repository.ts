import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ApprovalRepository = {
  async findAll(companyId: string) {
    return (prisma.approval.findMany as any)({
      where: { companyId },
      include: {
        sample: {
          include: {
            user: true,
          }
        },
        client: true,
        steps: true,
        comments: {
          include: {
            user: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return (prisma.approval.findFirst as any)({
      where: { id, companyId },
      include: {
        sample: {
          include: {
            user: true,
            project: true,
            documents: true,
            revisions: {
              orderBy: { createdAt: 'desc' },
            },
            approvals: {
              orderBy: { approvalRound: 'desc' },
              include: { client: true }
            }
          }
        },
        client: true,
        steps: {
          orderBy: { stepOrder: 'asc' },
        },
        comments: {
          include: { user: true },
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

  async addComment(approvalId: string, userId: string, content: string, isInternal: boolean) {
    return prisma.comment.create({
      data: {
        approvalId,
        content,
        isInternal,
        userId,
      } as any,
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
