import { Project } from '@/types';

let mockProjects: Project[] = [];

export const projectsService = {
  async getAll(): Promise<Project[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [...mockProjects];
  },

  async getById(id: string): Promise<Project | undefined> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockProjects.find(p => p.id === id) || mockProjects[0];
  },

  async create(project: Partial<Project>): Promise<Project> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const newProject: Project = {
      id: `PRJ-${String(mockProjects.length + 1).padStart(3, '0')}`,
      name: project.name || 'Untitled Project',
      client_id: project.client_id || '',
      client_name: project.client_name || '',
      status: 'planning',
      deadline: project.deadline || '',
      owner: 'Akeel Ashraf',
      team_members: ['Akeel Ashraf'],
      samples_count: 0,
      tasks_count: 0,
      progress: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...project,
    } as Project;
    mockProjects.unshift(newProject);
    return newProject;
  },
};
