import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const ClientRepository = {
  async findAll(companyId: string) {
    return prisma.client.findMany({
      where: { companyId },
      include: {
        projects: true,
        approvals: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.client.findFirst({
      where: { id, companyId },
      include: {
        projects: true,
        approvals: {
          include: { sample: true },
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
