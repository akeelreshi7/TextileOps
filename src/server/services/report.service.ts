import { ReportRepository } from '../repositories/report.repository';
import { AnalyticsService } from './analytics.service';
import { prisma } from '../db/prisma';

export const ReportService = {
  async generateReport(companyId: string, userId: string, data: {
    name: string;
    type: string;
    visibility?: string;
    projectId?: string;
    clientId?: string;
    vendorId?: string;
    timeRange?: string;
  }) {
    const filters = {
      timeRange: data.timeRange || 'month',
      projectId: data.projectId,
      clientId: data.clientId,
      vendorId: data.vendorId
    };

    // Calculate dynamic snapshot payload based on report type
    let compiledPayload: any = {};

    if (data.type === 'EXECUTIVE_SUMMARY') {
      compiledPayload = await AnalyticsService.getOperationalMetrics(companyId, filters);
    } else if (data.type === 'PROJECT_REPORT') {
      const projects = await prisma.project.findMany({
        where: { 
          companyId,
          ...(data.projectId && { id: data.projectId }),
          ...(data.clientId && { clientId: data.clientId })
        },
        include: { client: true, coordinator: true, samples: true }
      });
      compiledPayload = {
        total: projects.length,
        active: projects.filter(p => p.status === 'ACTIVE').length,
        onHold: projects.filter(p => p.status === 'ON_HOLD').length,
        completed: projects.filter(p => p.status === 'COMPLETED').length,
        items: projects.map(p => ({
          id: p.id,
          name: p.name,
          status: p.status,
          stage: p.stage,
          client: p.client?.name,
          coordinator: p.coordinator?.name || 'Unassigned',
          deadline: p.deadline
        }))
      };
    } else if (data.type === 'APPROVAL_REPORT') {
      const approvals = await prisma.approval.findMany({
        where: { 
          companyId,
          ...(data.clientId && { clientId: data.clientId })
        },
        include: { client: true, sample: true }
      });
      compiledPayload = {
        total: approvals.length,
        approved: approvals.filter(a => a.status === 'APPROVED').length,
        pending: approvals.filter(a => a.status !== 'APPROVED').length,
        items: approvals.map(a => ({
          id: a.id,
          sample: a.sample?.name,
          client: a.client?.name,
          status: a.status,
          deadline: a.deadline
        }))
      };
    } else if (data.type === 'REVISION_REPORT') {
      const revisions = await prisma.sampleRevision.findMany({
        where: {
          sample: { companyId }
        },
        include: { sample: true, user: true }
      });
      compiledPayload = {
        total: revisions.length,
        items: revisions.map(r => ({
          id: r.id,
          sample: r.sample.name,
          version: r.versionNumber,
          reason: r.reason,
          note: r.note,
          status: r.status,
          user: r.user.name,
          createdAt: r.createdAt
        }))
      };
    } else if (data.type === 'VENDOR_PERFORMANCE') {
      const vendors = await prisma.vendor.findMany({
        where: { companyId },
        include: { tasks: true }
      });
      compiledPayload = {
        total: vendors.length,
        items: vendors.map(v => ({
          id: v.id,
          name: v.name,
          status: v.status,
          category: v.category,
          leadTime: v.leadTimeDays,
          tasksCount: v.tasks.length,
          overdueTasksCount: v.tasks.filter(t => t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < new Date()).length
        }))
      };
    } else if (data.type === 'QA_REPORT') {
      const qaTasks = await prisma.task.findMany({
        where: { companyId, type: 'QA' },
        include: { project: true, assignee: true, vendor: true }
      });
      compiledPayload = {
        total: qaTasks.length,
        completed: qaTasks.filter(t => t.status === 'COMPLETED').length,
        blocked: qaTasks.filter(t => t.status === 'BLOCKED').length,
        items: qaTasks.map(t => ({
          id: t.id,
          title: t.title,
          status: t.status,
          project: t.project?.name,
          assignee: t.assignee?.name || 'Unassigned',
          vendor: t.vendor?.name || 'N/A',
          dueDate: t.dueDate
        }))
      };
    } else if (data.type === 'TEAM_WORKLOAD') {
      const users = await prisma.user.findMany({
        where: { companyId, isActive: true },
        include: { tasks: { where: { status: { not: 'COMPLETED' } } } }
      });
      compiledPayload = {
        totalCoordinators: users.length,
        items: users.map(u => ({
          id: u.id,
          name: u.name,
          role: u.role,
          activeTasks: u.tasks.length,
          overdueTasks: u.tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date()).length
        }))
      };
    } else if (data.type === 'COMPLIANCE_REPORT') {
      const complianceDocs = await prisma.document.findMany({
        where: { companyId, type: 'COMPLIANCE' },
        include: { project: true }
      });
      compiledPayload = {
        totalComplianceDocs: complianceDocs.length,
        items: complianceDocs.map(d => ({
          id: d.id,
          name: d.name,
          status: d.status,
          version: d.version,
          project: d.project?.name || 'Global',
          createdAt: d.createdAt
        }))
      };
    }

    return ReportRepository.create({
      companyId,
      name: data.name,
      type: data.type as any,
      visibility: data.visibility as any,
      payload: compiledPayload,
      generatedFilters: filters,
      generatedById: userId,
      projectId: data.projectId,
      clientId: data.clientId,
      vendorId: data.vendorId
    });
  },

  async getReportById(id: string) {
    return ReportRepository.findById(id);
  },

  async getReportsList(companyId: string, filters: any = {}) {
    return ReportRepository.findAllByCompanyId(companyId, filters);
  },

  async archiveReport(id: string) {
    return ReportRepository.archive(id);
  },

  async logAudit(reportId: string, userId: string, eventType: string, details?: string) {
    return ReportRepository.createAuditLog({
      reportId,
      userId,
      eventType,
      details
    });
  }
};
