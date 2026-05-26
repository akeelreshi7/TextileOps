import { prisma } from '../db/prisma';

export const AnalyticsService = {
  async getOperationalMetrics(companyId: string, filters: {
    timeRange?: string;
    clientId?: string;
    vendorId?: string;
    projectId?: string;
  } = {}) {
    const now = new Date();
    
    // Resolve date boundaries
    let dateLimit = new Date();
    const range = filters.timeRange || 'month';
    if (range === 'today') {
      dateLimit.setDate(now.getDate() - 1);
    } else if (range === 'week') {
      dateLimit.setDate(now.getDate() - 7);
    } else if (range === 'month') {
      dateLimit.setDate(now.getDate() - 30);
    } else if (range === 'quarter') {
      dateLimit.setDate(now.getDate() - 90);
    } else {
      dateLimit.setDate(now.getDate() - 30);
    }

    // Fetch database entities
    const projects = await (prisma.project.findMany as any)({
      where: { 
        companyId,
        ...(filters.projectId && { id: filters.projectId }),
        ...(filters.clientId && { clientId: filters.clientId })
      },
      include: {
        client: true,
        coordinator: true,
        samples: {
          include: {
            revisions: true,
            approvals: true,
            documents: true
          }
        },
        tasks: {
          include: { assignee: true }
        }
      }
    });

    const tasks = await (prisma.task.findMany as any)({
      where: { 
        companyId,
        ...(filters.projectId && { projectId: filters.projectId }),
        ...(filters.vendorId && { vendorId: filters.vendorId })
      },
      include: {
        project: true,
        vendor: true,
        assignee: true
      }
    });

    const approvals = await (prisma.approval.findMany as any)({
      where: { 
        companyId,
        ...(filters.clientId && { clientId: filters.clientId })
      },
      include: {
        sample: true,
        client: true,
        tasks: true
      }
    });

    const vendors = await (prisma.vendor.findMany as any)({
      where: { companyId },
      include: {
        samples: true,
        tasks: true
      }
    });

    const coordinators = await (prisma.user.findMany as any)({
      where: { companyId, isActive: true },
      include: {
        tasks: { where: { status: { not: 'COMPLETED' } } },
        coordinatedProjects: true
      }
    });

    const documents = await (prisma.document.findMany as any)({
      where: { 
        companyId,
        status: { not: 'ARCHIVED' }
      }
    });

    // 1. KPI Calculations
    const totalActiveProjects = projects.filter((p: any) => p.status === 'ACTIVE').length;
    const pendingApprovalsCount = approvals.filter((a: any) => a.status !== 'approved').length;
    const overdueTasksCount = tasks.filter((t: any) => t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < now).length;
    
    // Production Blockers: Projects in STAGE = BLOCKED or having blocked reason
    const productionBlockersCount = projects.filter((p: any) => p.stage === 'BLOCKED' || p.blockedReason).length;

    // Average Approval Turnaround Speed
    const completedTasks = tasks.filter((t: any) => t.type === 'APPROVAL' && t.status === 'COMPLETED' && t.updatedAt);
    let avgApprovalTimeDays = 2.4; // standard manufacturing fallback baseline
    if (completedTasks.length > 0) {
      const totalTime = completedTasks.reduce((sum: number, t: any) => {
        const diffTime = Math.abs(new Date(t.updatedAt).getTime() - new Date(t.createdAt).getTime());
        return sum + diffTime / (1000 * 60 * 60 * 24);
      }, 0);
      avgApprovalTimeDays = Number((totalTime / completedTasks.length).toFixed(1));
    }

    // Revision Rate: Average revisions per sample
    let totalSamples = 0;
    let totalRevisionsCount = 0;
    projects.forEach((p: any) => {
      p.samples.forEach((s: any) => {
        totalSamples++;
        totalRevisionsCount += s.revisions.length;
      });
    });
    const avgRevisionRate = totalSamples > 0 ? Number((totalRevisionsCount / totalSamples).toFixed(1)) : 1.2;

    // 2. Bottleneck Detection Engine
    const blockedByApprovalsList: any[] = [];
    const blockedByVendorsList: any[] = [];
    const blockedByDocsList: any[] = [];
    const blockedByQAList: any[] = [];

    projects.forEach((p: any) => {
      // (a) Blocked by Approvals
      const hasPendingApproval = p.samples.some((s: any) => 
        s.approvals.some((a: any) => a.status !== 'approved')
      );
      if (hasPendingApproval) {
        blockedByApprovalsList.push({ id: p.id, name: p.name, client: p.client?.name });
      }

      // (b) Blocked by Vendor delays
      const hasVendorDelay = p.tasks.some((t: any) => 
        t.vendorId && t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < now
      );
      if (hasVendorDelay) {
        blockedByVendorsList.push({ id: p.id, name: p.name, reason: 'Overdue Vendor Task' });
      }

      // (c) Blocked by Missing Specs
      const hasSpecSheet = documents.some((d: any) => d.projectId === p.id && d.type === 'SPEC_SHEET');
      if (!hasSpecSheet) {
        blockedByDocsList.push({ id: p.id, name: p.name, missingType: 'SPEC_SHEET' });
      }

      // (d) Blocked by QA status
      const hasBlockedQA = p.tasks.some((t: any) => t.type === 'QA' && t.status === 'BLOCKED');
      if (hasBlockedQA) {
        blockedByQAList.push({ id: p.id, name: p.name, reason: 'QA Gate Blocked' });
      }
    });

    // 3. Workflow SLA Breaches
    const approvalSlaBreaches = approvals.filter((a: any) => a.status !== 'approved' && a.deadline && new Date(a.deadline) < now)
      .map((a: any) => ({ id: a.id, sample: a.sample?.name, client: a.client?.name, deadline: a.deadline }));

    const qaSlaBreaches = tasks.filter((t: any) => t.type === 'QA' && t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < now)
      .map((t: any) => ({ id: t.id, title: t.title, project: t.project?.name, dueDate: t.dueDate }));

    const vendorSlaBreaches = tasks.filter((t: any) => t.vendorId && t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < now)
      .map((t: any) => ({ id: t.id, title: t.title, vendor: t.vendor?.name, dueDate: t.dueDate }));

    // 4. Coordinator Workload Calculations
    const teamWorkloadList = coordinators.map((coord: any) => {
      const activeTasks = coord.tasks.length;
      const overdueTasks = coord.tasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < now).length;
      
      let workload: 'BALANCED' | 'BUSY' | 'OVERLOADED' = 'BALANCED';
      if (activeTasks >= 8) workload = 'OVERLOADED';
      else if (activeTasks >= 4) workload = 'BUSY';

      return {
        id: coord.id,
        name: coord.name,
        role: coord.role,
        activeTasks,
        overdueTasks,
        workload,
        projectsCount: coord.coordinatedProjects.length
      };
    });

    // 5. Vendor Performance Tracking
    const vendorPerformanceList = vendors.map((v: any) => {
      const activeDepProjectsCount = projects.filter((p: any) => 
        p.tasks.some((t: any) => t.vendorId === v.id && t.status !== 'COMPLETED')
      ).length;

      const delayedTaskCount = v.tasks.filter((t: any) => t.status !== 'COMPLETED' && t.dueDate && new Date(t.dueDate) < now).length;
      const qaFailureCount = v.tasks.filter((t: any) => t.type === 'QA' && t.status === 'BLOCKED').length;

      return {
        id: v.id,
        name: v.name,
        activeDepProjectsCount,
        delayedTaskCount,
        qaFailureCount
      };
    });

    // 6. Client Operations & Revision Frequency
    const clientPerformanceMap: Record<string, { id: string; name: string; revisionCount: number; samplesCount: number; delayCount: number }> = {};
    projects.forEach((p: any) => {
      if (!p.client) return;
      if (!clientPerformanceMap[p.client.id]) {
        clientPerformanceMap[p.client.id] = { id: p.client.id, name: p.client.name, revisionCount: 0, samplesCount: 0, delayCount: 0 };
      }
      const record = clientPerformanceMap[p.client.id];
      p.samples.forEach((s: any) => {
        record.samplesCount++;
        record.revisionCount += s.revisions.length;
        record.delayCount += s.approvals.filter((a: any) => a.status !== 'approved' && a.deadline && new Date(a.deadline) < now).length;
      });
    });

    const clientPerformanceList = Object.values(clientPerformanceMap).map((c: any) => ({
      ...c,
      avgRevisionRate: c.samplesCount > 0 ? Number((c.revisionCount / c.samplesCount).toFixed(1)) : 0
    })).sort((a, b) => b.avgRevisionRate - a.avgRevisionRate);

    // 7. Document Analytics & Compliance Gaps
    const missingDocsCount = blockedByDocsList.length;
    const documentVersionGrowth = documents.filter((d: any) => d.version > 1).length;

    return {
      kpis: {
        totalActiveProjects,
        pendingApprovals: pendingApprovalsCount,
        overdueTasks: overdueTasksCount,
        productionBlockers: productionBlockersCount,
        avgApprovalTime: avgApprovalTimeDays,
        revisionRate: avgRevisionRate
      },
      bottlenecks: {
        blockedByApprovals: blockedByApprovalsList,
        blockedByVendors: blockedByVendorsList,
        blockedByDocs: blockedByDocsList,
        blockedByQA: blockedByQAList
      },
      slas: {
        approvalSlaBreaches,
        qaSlaBreaches,
        vendorSlaBreaches
      },
      teamWorkload: teamWorkloadList,
      vendorPerformance: vendorPerformanceList,
      clientOperations: clientPerformanceList,
      documents: {
        missingDocsCount,
        documentVersionGrowth,
        totalDocs: documents.length
      }
    };
  }
};
