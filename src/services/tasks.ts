import { Task } from '@/types';

let mockTasks: Task[] = [];

export const tasksService = {
  async getAll(): Promise<Task[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [...mockTasks];
  },

  async getByStatus(status: Task['status']): Promise<Task[]> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockTasks.filter(t => t.status === status);
  },

  async create(task: Partial<Task>): Promise<Task> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newTask: Task = {
      id: `TSK-${String(mockTasks.length + 1).padStart(3, '0')}`,
      title: task.title || 'New Task',
      assignee: task.assignee || 'Akeel Ashraf',
      assignee_initials: task.assignee_initials || 'AA',
      due_date: task.due_date || '',
      priority: task.priority || 'medium',
      status: 'todo',
      created_at: new Date().toISOString(),
      ...task,
    } as Task;
    mockTasks.unshift(newTask);
    return newTask;
  },

  async updateStatus(id: string, status: Task['status']): Promise<Task | undefined> {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = mockTasks.findIndex(t => t.id === id);
    if (index !== -1) {
      mockTasks[index] = { ...mockTasks[index], status };
      return mockTasks[index];
    }
    return undefined;
  },
};
