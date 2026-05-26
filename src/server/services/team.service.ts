import { TeamRepository } from "../repositories/team.repository";
import { TeamWorkloadService } from "./team-workload.service";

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
    return TeamRepository.invite(email, role, companyId);
  },

  async updateMember(id: string, companyId: string, data: { role?: string; availability?: string; isActive?: boolean }) {
    return TeamRepository.updateRoleAndStatus(id, companyId, data);
  }
};
