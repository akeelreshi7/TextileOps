export type ProjectHealthStatus = 'Healthy' | 'At Risk' | 'Critical' | 'Waiting Client' | 'Blocked';

export const ProjectHealthService = {
  calculateHealth(project: any): { status: ProjectHealthStatus; riskScore: number; reasons: string[] } {
    let riskScore = 0;
    const reasons: string[] = [];

    // 1. Check blocked status directly (manual override)
    if (project.blockedReason) {
      return { status: 'Blocked', riskScore: 100, reasons: [project.blockedReason] };
    }

    // 2. Check Overdue Tasks
    const now = new Date();
    const tasks = project.tasks || [];
    const overdueTasks = tasks.filter((t: any) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < now);
    
    if (overdueTasks.length > 0) {
      const maxOverdueMs = Math.max(...overdueTasks.map((t: any) => now.getTime() - new Date(t.dueDate).getTime()));
      const maxOverdueDays = maxOverdueMs / (1000 * 60 * 60 * 24);
      
      if (maxOverdueDays > 2) {
        riskScore += 40;
        reasons.push(`${overdueTasks.length} task(s) critically overdue (>48h).`);
      } else {
        riskScore += 20;
        reasons.push(`${overdueTasks.length} task(s) slightly overdue.`);
      }
    }

    // 3. Check Deadline Proximity
    if (project.deadline) {
      const deadlineDate = new Date(project.deadline);
      const daysUntilDeadline = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      
      if (daysUntilDeadline < 0 && project.stage !== 'DELIVERED') {
        riskScore += 50;
        reasons.push(`Project delivery deadline passed ${Math.abs(Math.floor(daysUntilDeadline))} days ago.`);
      } else if (daysUntilDeadline < 3 && project.stage !== 'DELIVERED' && project.stage !== 'PRODUCTION_READY') {
        riskScore += 30;
        reasons.push(`Approaching delivery deadline (< 3 days) but not production ready.`);
      }
    }

    // 4. Check Approvals Aging & Blockers
    let blockedApprovals = 0;
    let waitingClient = false;
    let oldestPendingDays = 0;

    const samples = project.samples || [];
    samples.forEach((sample: any) => {
      const approvals = sample.approvals || [];
      approvals.forEach((app: any) => {
        if (app.status === 'revision_requested' || app.status === 'internal_review') {
          blockedApprovals++;
          const ageDays = (now.getTime() - new Date(app.createdAt).getTime()) / (1000 * 60 * 60 * 24);
          if (ageDays > oldestPendingDays) oldestPendingDays = ageDays;
        }
        if (app.status === 'client_reviewing') {
          waitingClient = true;
        }
      });
    });

    if (blockedApprovals > 2) {
      riskScore += 30;
      reasons.push(`${blockedApprovals} approvals are pending revisions or internal reviews.`);
    }
    
    if (oldestPendingDays > 5) {
      riskScore += 25;
      reasons.push(`Severe approval aging detected (>5 days pending).`);
    }

    // Determine Final Status
    let status: ProjectHealthStatus = 'Healthy';
    
    if (riskScore >= 50) {
      status = 'Critical';
    } else if (riskScore >= 20) {
      status = 'At Risk';
    } else if (waitingClient && riskScore < 20) {
      status = 'Waiting Client';
    }

    return { status, riskScore, reasons };
  }
};
