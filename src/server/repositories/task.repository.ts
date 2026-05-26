import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

const deepTaskIncludes = {
  assignee: true,
  project: true,
  sample: true,
  approval: true,
  revision: true,
  vendor: true,
  dependencies: { include: { dependsOnTask: true } },
  dependentOnMe: { include: { task: true } },
};

export const TaskRepository = {
  async findAll(companyId: string) {
    return prisma.task.findMany({
      where: { companyId },
      include: deepTaskIncludes,
      orderBy: [
        { priority: 'desc' }, // URGENT first
        { dueDate: 'asc' }
      ],
    });
  },

  async findByStatus(companyId: string, status: any) {
    return prisma.task.findMany({
      where: { companyId, status },
      include: deepTaskIncludes,
      orderBy: { dueDate: 'asc' },
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.task.findFirst({
      where: { id, companyId },
      include: deepTaskIncludes,
    });
  },

  async create(data: Prisma.TaskUncheckedCreateInput) {
    return prisma.task.create({
      data,
      include: deepTaskIncludes,
    });
  },

  async update(id: string, companyId: string, data: Prisma.TaskUpdateInput) {
    return prisma.task.update({
      where: { id },
      data,
      include: deepTaskIncludes,
    });
  },

  async delete(id: string, companyId: string) {
    return prisma.task.delete({
      where: { id },
    });
  },
};
