import { TeamRepository } from "../repositories/team.repository";
import { TeamWorkloadService } from "./team-workload.service";
import { sendTeamInvitationEmail } from "@/lib/email";
import { prisma } from "../db/prisma";
import { PlanGuard } from "./plan-guard";

export const TeamService = {
  async getTeamList(companyId: string) {
    const users = await TeamRepository.findAll(companyId);

    const activeUsers = users.map((user: any) => {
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
        status: user.isActive === false ? 'DISABLED' : 'ACTIVE',
        activeTasksCount: activeTasks.length,
        overdueTasksCount: overdueTasks.length,
        pendingApprovalsCount: pendingApprovals.length,
        projectsCount: (user.projects || []).length,
        workload: TeamWorkloadService.calculateWorkload(user),
        lastActivity: 'Active recently'
      };
    });

    const pendingInvites = await prisma.teamInvitation.findMany({
      where: { companyId, status: "PENDING" }
    });

    const invitedUsers = pendingInvites.map((invite) => ({
        id: invite.id,
        name: 'Pending Invite',
        email: invite.email,
        role: invite.role,
        image: null,
        availability: 'OFFLINE',
        isActive: false,
        status: 'INVITED',
        activeTasksCount: 0,
        overdueTasksCount: 0,
        pendingApprovalsCount: 0,
        projectsCount: 0,
        workload: 'INACTIVE',
        lastActivity: 'Invitation sent'
    }));

    return [...activeUsers, ...invitedUsers];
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

  async inviteMember(email: string, role: string, companyId: string, inviterId: string, jobTitle?: string, fullName?: string) {
    // Check seat limit + workspace writable
    await PlanGuard.assertCanInviteUser(companyId);

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email }
    });
    if (existing) {
      throw new Error("User with this email already exists in the system.");
    }

    const { randomBytes } = await import('crypto');
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 2); // 2 hours expiration

    // If an invitation already exists, remove it to allow re-invites
    const existingInvite = await prisma.teamInvitation.findFirst({
      where: { email, companyId, status: "PENDING" }
    });
    if (existingInvite) {
      await prisma.teamInvitation.delete({ where: { id: existingInvite.id }});
    }

    const invitation = await prisma.teamInvitation.create({
      data: {
        token,
        email,
        companyId,
        invitedById: inviterId,
        role: role.toLowerCase(),
        jobTitle,
        expiresAt,
        status: "PENDING"
      }
    });
    
    try {
      const company = await prisma.company.findUnique({ where: { id: companyId }, select: { name: true } });
      const inviter = await prisma.user.findUnique({ where: { id: inviterId }, select: { name: true } });
      const companyName = company?.name || 'your organization';
      const inviterName = inviter?.name || 'An admin';
      
      const inviteUrl = `${process.env.NEXTAUTH_URL}/invite/${token}`;
      await sendTeamInvitationEmail(email, role, companyName, inviterName, inviteUrl);
    } catch (error) {
      console.error("Failed to send invitation email:", error);
    }

    return invitation;
  },

  async updateMember(id: string, companyId: string, data: { role?: string; availability?: string; isActive?: boolean }) {
    return TeamRepository.updateRoleAndStatus(id, companyId, data);
  }
};
