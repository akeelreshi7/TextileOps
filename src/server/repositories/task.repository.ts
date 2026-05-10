import { prisma } from '../db/prisma';
import type { Prisma } from '@prisma/client';

export const TaskRepository = {
  async findAll(companyId: string) {
    return prisma.task.findMany({
      where: { companyId },
      include: {
        assignee: true,
        project: true,
        sample: true,
      },
      orderBy: { dueDate: 'asc' },
    });
  },

  async findByStatus(companyId: string, status: string) {
    return prisma.task.findMany({
      where: { companyId, status },
      include: {
        assignee: true,
        project: true,
        sample: true,
      },
      orderBy: { dueDate: 'asc' },
    });
  },

  async findById(id: string, companyId: string) {
    return prisma.task.findFirst({
      where: { id, companyId },
      include: {
        assignee: true,
        project: true,
        sample: true,
      },
    });
  },

  async create(data: Prisma.TaskUncheckedCreateInput) {
    return prisma.task.create({
      data,
    });
  },

  async update(id: string, companyId: string, data: Prisma.TaskUpdateInput) {
    return prisma.task.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, companyId: string) {
    return prisma.task.delete({
      where: { id },
    });
  },
};
