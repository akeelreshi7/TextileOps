import { prisma } from '../db/prisma';

export const DocumentRepository = {
  async findAll(companyId: string, filters: { status?: string } = {}) {
    return (prisma.document.findMany as any)({
      where: { 
        companyId,
        status: filters.status || 'ACTIVE'
      },
      include: {
        uploadedBy: true,
        project: true,
        sample: true,
        approval: true,
        revision: true,
        vendor: true,
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async findById(id: string, companyId: string) {
    return (prisma.document.findFirst as any)({
      where: { id, companyId },
      include: {
        uploadedBy: true,
        project: true,
        sample: true,
        approval: true,
        revision: true,
        vendor: true,
        parent: {
          include: { uploadedBy: true }
        },
        versions: {
          include: { uploadedBy: true },
          orderBy: { version: 'desc' }
        }
      }
    });
  },

  async create(data: any) {
    return (prisma.document.create as any)({
      data
    });
  },

  async update(id: string, companyId: string, data: any) {
    return (prisma.document.update as any)({
      where: { id, companyId },
      data
    });
  }
};
