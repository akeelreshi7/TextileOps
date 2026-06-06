import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const VendorRepository = {
  async findAll(companyId: string) {
    return prisma.vendor.findMany({
      where: { companyId },
      include: {
        coordinator: true,
        tasks: true,
        samples: {
          include: {
            project: true
          }
        }
      },
      orderBy: { updatedAt: 'desc' },
    } as any);
  },

  async findById(id: string, companyId: string) {
    return prisma.vendor.findFirst({
      where: { id, companyId },
      include: {
        coordinator: true,
        tasks: true,
        documents: true,
        users: true,
        samples: {
          include: {
            project: true,
            revisions: true,
            approvals: true
          }
        }
      },
    } as any);
  },

  async create(data: Prisma.VendorUncheckedCreateInput) {
    return prisma.vendor.create({
      data,
    });
  },

  async update(id: string, companyId: string, data: Prisma.VendorUpdateInput) {
    return prisma.vendor.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, companyId: string) {
    return prisma.vendor.delete({
      where: { id, companyId }
    });
  },
};
