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
};
