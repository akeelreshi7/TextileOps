import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ProjectRepository = {
  async findAll(companyId: string) {
    return prisma.project.findMany({
      where: { companyId },
      include: {
        client: true,
        samples: true,
        tasks: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.project.findFirst({
      where: { id, companyId },
      include: {
        client: true,
        samples: true,
        tasks: {
          include: { assignee: true },
          orderBy: { dueDate: 'asc' },
        },
      },
    });
  },

  async create(data: Prisma.ProjectUncheckedCreateInput) {
    return prisma.project.create({
      data,
    });
  },

  async update(id: string, companyId: string, data: Prisma.ProjectUpdateInput) {
    return prisma.project.update({
      where: { id },
      data,
    });
  },
};
