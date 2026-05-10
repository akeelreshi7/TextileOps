import { ProjectRepository } from '../repositories/project.repository';
import { AuditService } from '../audit/audit.service';
import type { Prisma } from '@prisma/client';

export const ProjectService = {
  async getProjects(companyId: string) {
    return ProjectRepository.findAll(companyId);
  },

  async getProjectById(id: string, companyId: string) {
    return ProjectRepository.findById(id, companyId);
  },

  async createProject(
    userId: string,
    companyId: string,
    data: Omit<Prisma.ProjectUncheckedCreateInput, 'companyId'>
  ) {
    const project = await ProjectRepository.create({
      ...data,
      companyId,
    });

    await AuditService.log({
      action: 'PROJECT_CREATED',
      entityType: 'Project',
      entityId: project.id,
      userId,
      details: { name: project.name },
    });

    return project;
  },

  async updateProject(
    id: string,
    userId: string,
    companyId: string,
    data: Prisma.ProjectUpdateInput
  ) {
    const project = await ProjectRepository.update(id, companyId, data);

    await AuditService.log({
      action: 'PROJECT_UPDATED',
      entityType: 'Project',
      entityId: project.id,
      userId,
      details: { name: project.name },
    });

    return project;
  },
};
