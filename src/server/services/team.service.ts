import { TeamRepository } from "../repositories/team.repository";
import { TeamWorkloadService } from "./team-workload.service";
import { sendInvitationEmail } from "@/lib/email";
import { prisma } from "../db/prisma";

export const TeamService = {
  async getTeamList(companyId: string) {
    const users = await TeamRepository.findAll(companyId);

    return users.map((user: any) => {
      const activeTasks = (user.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
      const overdueTasks = activeTasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < new Date());
      const pendingApprovals = activeTasks.filter((t: any) => t.type === 'APPROVAL');

      return {
        id: user.id,
        name: user.name || 'Invited User',
        email: user.email || '',
        role: user.role,
        image: user.image,
        availability: user.availability || 'OFFLINE',
        isActive: user.isActive !== false,
        activeTasksCount: activeTasks.length,
        overdueTasksCount: overdueTasks.length,
        pendingApprovalsCount: pendingApprovals.length,
        projectsCount: (user.projects || []).length,
        workload: TeamWorkloadService.calculateWorkload(user),
        lastActivity: 'Active recently'
      };
    });
  },

  async getMemberById(id: string, companyId: string) {
    const user = (await TeamRepository.findById(id, companyId)) as any;
    if (!user) return null;

    const activeTasks = (user.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
    const overdueTasks = activeTasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < new Date());
    const pendingApprovals = activeTasks.filter((t: any) => t.type === 'APPROVAL');

    return {
      id: user.id,
      name: user.name || 'Invited User',
      email: user.email || '',
      role: user.role,
      image: user.image,
      availability: user.availability || 'OFFLINE',
      isActive: user.isActive !== false,
      activeTasksCount: activeTasks.length,
      overdueTasksCount: overdueTasks.length,
      pendingApprovalsCount: pendingApprovals.length,
      projectsCount: (user.projects || []).length,
      workload: TeamWorkloadService.calculateWorkload(user),
      tasks: user.tasks || [],
      projects: user.projects || []
    };
  },

  async inviteMember(email: string, role: string, companyId: string) {
    const user = await TeamRepository.invite(email, role, companyId);
    
    try {
      const company = await prisma.company.findUnique({ where: { id: companyId }, select: { name: true } });
      const companyName = company?.name || 'your organization';
      await sendInvitationEmail(email, role, companyName);
    } catch (error) {
      console.error("Failed to send invitation email:", error);
    }

    return user;
  },

  async updateMember(id: string, companyId: string, data: { role?: string; availability?: string; isActive?: boolean }) {
    return TeamRepository.updateRoleAndStatus(id, companyId, data);
  }
};
