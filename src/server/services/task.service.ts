import { TaskRepository } from '../repositories/task.repository';
import { AuditService } from '../audit/audit.service';
import { NotificationService } from './notification.service';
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

    // Notify assignee
    if (task.assigneeId) {
      await NotificationService.notify(task.assigneeId, 'task_assigned', {
        title: task.title,
        message: `You have been assigned a new task: "${task.title}".`,
        entityId: task.id,
        entityType: 'Task'
      });
    }

    return task;
  },

  async updateTaskStatus(
    id: string,
    userId: string,
    companyId: string,
    status: any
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

  async updateTask(
    id: string,
    userId: string,
    companyId: string,
    data: Prisma.TaskUpdateInput
  ) {
    const task = await TaskRepository.update(id, companyId, data);

    await AuditService.log({
      action: 'TASK_UPDATED',
      entityType: 'Task',
      entityId: task.id,
      userId,
      details: data as any,
    });

    return task;
  },

  async deleteTask(
    id: string,
    userId: string,
    companyId: string
  ) {
    const task = await TaskRepository.delete(id, companyId);

    await AuditService.log({
      action: 'TASK_DELETED',
      entityType: 'Task',
      entityId: id,
      userId,
      details: { taskId: id },
    });

    return task;
  },
};
