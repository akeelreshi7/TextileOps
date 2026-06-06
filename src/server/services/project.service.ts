import { ProjectRepository } from '../repositories/project.repository';
import { AuditService } from '../audit/audit.service';
import { ProjectHealthService } from './project-health.service';
import { prisma } from '../db/prisma';
import { PlanGuard } from './plan-guard';
import { PlanService } from "./plan.service";

export const ProjectService = {
  async getProjects(companyId: string) {
    const projects = await ProjectRepository.findAll(companyId);
    return projects.map((p: any) => ({
      ...p,
      health: ProjectHealthService.calculateHealth(p)
    }));
  },

  async getProjectById(id: string, companyId: string) {
    const project = await ProjectRepository.findById(id, companyId);
    if (!project) return null;
    return {
      ...project,
      health: ProjectHealthService.calculateHealth(project)
    };
  },

  async createProject(
    userId: string,
    companyId: string,
    data: any
  ) {
    await PlanService.assertWorkspaceWritable(companyId);
    await PlanService.checkProjectLimit(companyId);

    const project = await ProjectRepository.create({
      ...data,
      companyId,
    });

    // Create initial timeline event
    await (prisma.projectTimelineEvent.create as any)({
      data: {
        projectId: project.id,
        stage: project.stage || 'PLANNING',
        userId,
      }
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
    data: any
  ) {
    const oldProject = await ProjectRepository.findById(id, companyId);
    const project = await ProjectRepository.update(id, companyId, data);

    // If stage changed, log timeline event
    if (oldProject && data.stage && oldProject.stage !== data.stage) {
      // 1. Close old timeline event (optional duration tracking logic here later)
      await (prisma.projectTimelineEvent.updateMany as any)({
        where: { projectId: id, exitedAt: null },
        data: { exitedAt: new Date() }
      });
      // 2. Spawn new timeline node
      await (prisma.projectTimelineEvent.create as any)({
        data: {
          projectId: id,
          stage: data.stage,
          userId,
        }
      });
    }

    await AuditService.log({
      action: 'PROJECT_UPDATED',
      entityType: 'Project',
      entityId: project.id,
      userId,
      details: { name: project.name, stage: data.stage },
    });

    return project;
  },
};
