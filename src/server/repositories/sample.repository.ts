import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const SampleRepository = {
  async findAll(companyId: string) {
    return prisma.sample.findMany({
      where: { companyId },
      include: {
        vendor: true,
        project: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.sample.findFirst({
      where: { id, companyId },
      include: {
        vendor: true,
        project: true,
        revisions: {
          include: { user: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  },

  async create(data: Prisma.SampleUncheckedCreateInput) {
    return prisma.sample.create({
      data,
    });
  },

  async update(id: string, companyId: string, data: Prisma.SampleUpdateInput) {
    return prisma.sample.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, companyId: string) {
    // Soft delete is preferred, but the current schema uses hard delete.
    // For now we will update the status to "archived".
    return prisma.sample.update({
      where: { id },
      data: { status: 'archived' },
    });
  },
};
