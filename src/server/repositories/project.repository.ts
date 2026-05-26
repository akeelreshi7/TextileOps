import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ProjectRepository = {
  async findAll(companyId: string) {
    return (prisma.project.findMany as any)({
      where: { companyId },
      include: {
        client: true,
        coordinator: true,
        samples: {
          include: {
            approvals: true,
            revisions: { orderBy: { versionNumber: 'desc' }, take: 1 }
          }
        },
        tasks: true,
        timelineEvents: { orderBy: { enteredAt: 'desc' } },
        productionBlockers: true,
        tnaMilestones: { orderBy: { sortOrder: 'asc' } }
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return (prisma.project.findFirst as any)({
      where: { id, companyId },
      include: {
        client: true,
        coordinator: true,
        samples: {
          include: {
            approvals: true,
            revisions: { orderBy: { versionNumber: 'desc' } },
            vendor: true
          }
        },
        tasks: {
          include: { assignee: true },
          orderBy: { dueDate: 'asc' },
        },
        timelineEvents: { 
          include: { user: true },
          orderBy: { enteredAt: 'asc' } 
        },
        documents: true,
        productionBlockers: true,
        tnaMilestones: { orderBy: { sortOrder: 'asc' } }
      },
    });
  },

  async create(data: any) {
    return (prisma.project.create as any)({
      data,
    });
  },

  async update(id: string, companyId: string, data: any) {
    return (prisma.project.update as any)({
      where: { id },
      data,
    });
  },
};
