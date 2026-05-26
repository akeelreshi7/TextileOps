import { prisma } from '../db/prisma';

export const ReportRepository = {
  async create(data: {
    companyId: string;
    name: string;
    type: any;
    status?: string;
    visibility?: any;
    payload: any;
    generatedFilters?: any;
    generatedById?: string;
    projectId?: string;
    clientId?: string;
    vendorId?: string;
  }) {
    return prisma.report.create({
      data: {
        companyId: data.companyId,
        name: data.name,
        type: data.type,
        status: data.status || 'READY',
        visibility: data.visibility || 'INTERNAL',
        payload: data.payload,
        generatedFilters: data.generatedFilters || {},
        generatedById: data.generatedById,
        projectId: data.projectId,
        clientId: data.clientId,
        vendorId: data.vendorId
      },
      include: {
        generatedBy: true,
        project: true,
        client: true,
        vendor: true
      }
    });
  },

  async findById(id: string) {
    return prisma.report.findUnique({
      where: { id },
      include: {
        generatedBy: true,
        project: true,
        client: true,
        vendor: true,
        auditLogs: {
          include: { user: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });
  },

  async findAllByCompanyId(companyId: string, filters: {
    type?: string;
    status?: string;
    clientId?: string;
    projectId?: string;
    vendorId?: string;
  } = {}) {
    return prisma.report.findMany({
      where: {
        companyId,
        status: { not: 'ARCHIVED' },
        ...(filters.type && { type: filters.type as any }),
        ...(filters.status && { status: filters.status }),
        ...(filters.clientId && { clientId: filters.clientId }),
        ...(filters.projectId && { projectId: filters.projectId }),
        ...(filters.vendorId && { vendorId: filters.vendorId })
      },
      include: {
        generatedBy: true,
        project: true,
        client: true,
        vendor: true
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async archive(id: string) {
    return prisma.report.update({
      where: { id },
      data: { status: 'ARCHIVED' }
    });
  },

  async createAuditLog(data: {
    reportId: string;
    userId: string;
    eventType: string;
    details?: string;
  }) {
    return prisma.reportAuditLog.create({
      data: {
        reportId: data.reportId,
        userId: data.userId,
        eventType: data.eventType,
        details: data.details
      },
      include: {
        user: true
      }
    });
  }
};
