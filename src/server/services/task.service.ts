import { TaskRepository } from '../repositories/task.repository';
import { AuditService } from '../audit/audit.service';
import type { Prisma } from '@prisma/client';

export const TaskService = {
  async getTasks(companyId: string) {
    return TaskRepository.findAll(companyId);
  },

  async getTasksByStatus(companyId: string, status: string) {
    return TaskRepository.findByStatus(companyId, status);
  },

  async createTask(
    userId: string,
    companyId: string,
    data: Omit<Prisma.TaskUncheckedCreateInput, 'companyId'>
  ) {
    const task = await TaskRepository.create({
      ...data,
      companyId,
    });

    await AuditService.log({
      action: 'TASK_CREATED',
      entityType: 'Task',
      entityId: task.id,
      userId,
      details: { title: task.title },
    });

    return task;
  },

  async updateTaskStatus(
    id: string,
    userId: string,
    companyId: string,
    status: string
  ) {
    const task = await TaskRepository.update(id, companyId, { status });

    await AuditService.log({
      action: 'TASK_STATUS_UPDATED',
      entityType: 'Task',
      entityId: task.id,
      userId,
      details: { status },
    });

    return task;
  },
};
