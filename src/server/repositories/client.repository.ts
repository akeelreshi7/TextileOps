import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ClientRepository = {
  async findAll(companyId: string) {
    return prisma.client.findMany({
      where: { companyId },
      include: {
        coordinator: true,
        projects: {
          include: { samples: { include: { revisions: true } } }
        },
        approvals: {
          include: { sample: true, revisions: true }
        },
        users: true,
      },
      orderBy: [
        { isPriorityAccount: 'desc' },
        { updatedAt: 'desc' }
      ],
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.client.findFirst({
      where: { id, companyId },
      include: {
        coordinator: true,
        projects: {
          include: { samples: { include: { revisions: true } }, tasks: true }
        },
        approvals: {
          include: { sample: true, revisions: true, tasks: true }
        },
        users: true,
      },
    });
  },

  async create(data: Prisma.ClientUncheckedCreateInput) {
    return prisma.client.create({
      data,
    });
  },

  async update(id: string, companyId: string, data: Prisma.ClientUpdateInput) {
    return prisma.client.update({
      where: { id },
      data,
    });
  },

  async deleteCascade(id: string, companyId: string) {
    return prisma.$transaction(async (tx) => {
      // 1. Gather all dependent IDs
      const approvals = await tx.approval.findMany({
        where: { clientId: id, companyId },
        select: { id: true }
      });
      const approvalIds = approvals.map((a) => a.id);

      const projects = await tx.project.findMany({
        where: { clientId: id, companyId },
        select: { id: true }
      });
      const projectIds = projects.map((p) => p.id);

      const samples = await tx.sample.findMany({
        where: {
          OR: [
            { projectId: { in: projectIds } },
            { vendorId: null } // We also want to include any sample directly referencing project if applicable
          ],
          companyId
        },
        select: { id: true }
      });
      const sampleIds = samples.map((s) => s.id);

      // 2. Delete descendants first to avoid constraint issues
      // Comments
      await tx.comment.deleteMany({
        where: {
          OR: [
            { approvalId: { in: approvalIds } },
            { sampleId: { in: sampleIds } }
          ]
        }
      });

      // Approval steps
      await tx.approvalStep.deleteMany({
        where: { approvalId: { in: approvalIds } }
      });

      // Sample revisions
      await tx.sampleRevision.deleteMany({
        where: { sampleId: { in: sampleIds } }
      });

      // Color approvals
      await tx.colorApproval.deleteMany({
        where: { sampleId: { in: sampleIds } }
      });

      // Task dependencies and tasks
      // Fetch dependent task IDs
      const tasks = await tx.task.findMany({
        where: {
          OR: [
            { projectId: { in: projectIds } },
            { sampleId: { in: sampleIds } },
            { approvalId: { in: approvalIds } }
          ],
          companyId
        },
        select: { id: true }
      });
      const taskIds = tasks.map(t => t.id);

      await tx.taskDependency.deleteMany({
        where: {
          OR: [
            { taskId: { in: taskIds } },
            { dependsOnTaskId: { in: taskIds } }
          ]
        }
      });

      await tx.task.deleteMany({
        where: { id: { in: taskIds } }
      });

      // Documents
      await tx.document.deleteMany({
        where: {
          OR: [
            { projectId: { in: projectIds } },
            { sampleId: { in: sampleIds } },
            { approvalId: { in: approvalIds } }
          ],
          companyId
        }
      });

      // Approvals
      await tx.approval.deleteMany({
        where: { id: { in: approvalIds } }
      });

      // Project blockers and milestones
      await tx.productionBlocker.deleteMany({
        where: { projectId: { in: projectIds } }
      });

      await tx.tNAMilestone.deleteMany({
        where: { projectId: { in: projectIds } }
      });

      // Samples
      await tx.sample.deleteMany({
        where: { id: { in: sampleIds } }
      });

      // Projects
      await tx.project.deleteMany({
        where: { id: { in: projectIds } }
      });

      // Reports
      await tx.report.deleteMany({
        where: { clientId: id, companyId }
      });

      // Client users relation: Set null in Users table first
      await tx.user.updateMany({
        where: { clientId: id, companyId },
        data: { clientId: null }
      });

      // Finally delete the client
      return tx.client.delete({
        where: { id, companyId }
      });
    });
  },
};

