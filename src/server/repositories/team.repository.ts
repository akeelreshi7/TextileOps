import { prisma } from "../db/prisma";

export const TeamRepository = {
  async findAll(companyId: string) {
    return prisma.user.findMany({
      where: { 
        companyId,
        clientId: null,
        vendorId: null
      },
      include: {
        tasks: {
          include: {
            project: true,
            sample: true,
            approval: true
          }
        },
        // We'll load project coordination as well
        coordinatedProjects: {
          select: {
            id: true,
            name: true,
            status: true
          }
        }
      },
      orderBy: { name: 'asc' }
    } as any);
  },

  async findById(id: string, companyId: string) {
    return prisma.user.findFirst({
      where: { id, companyId },
      include: {
        tasks: {
          include: {
            project: true,
            sample: true,
            approval: true
          }
        },
        coordinatedProjects: {
          include: {
            client: true
          }
        }
      }
    } as any);
  },

  async invite(email: string, role: string, companyId: string) {
    // Basic stub for the invitation flow - in a real app this would create a pending user invitation
    return prisma.user.create({
      data: {
        email,
        role: role.toLowerCase(),
        companyId,
        availability: "OFFLINE",
        isActive: true
      }
    } as any);
  },

  async updateRoleAndStatus(id: string, companyId: string, data: { role?: string; availability?: string; isActive?: boolean }) {
    return prisma.user.updateMany({
      where: { id, companyId },
      data
    } as any);
  }
};
