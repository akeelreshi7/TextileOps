import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const SampleRepository = {
  async findAll(companyId: string) {
    return prisma.sample.findMany({
      where: { companyId },
      include: {
        vendor: true,
        project: true,
        user: true,
        revisions: true,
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
        user: true,
        revisions: {
          include: { user: true },
          orderBy: { createdAt: 'desc' },
        },
        approvals: {
          include: {
            client: true,
            steps: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
        },
        comments: {
          include: { user: true },
          orderBy: { createdAt: 'asc' },
        },
        tasks: {
          include: { assignee: true },
          orderBy: { dueDate: 'asc' },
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
    return prisma.sample.update({
      where: { id },
      data: { status: 'archived' },
    });
  },
};
