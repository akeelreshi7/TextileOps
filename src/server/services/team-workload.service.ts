export class TeamWorkloadService {
  static calculateWorkload(user: any): 'INACTIVE' | 'BLOCKED' | 'BALANCED' | 'BUSY' | 'OVERLOADED' {
    const activeTasks = (user.tasks || []).filter((t: any) => t.status !== 'COMPLETED' && t.status !== 'ARCHIVED');
    const now = new Date();

    if (activeTasks.length === 0) {
      return 'INACTIVE';
    }

    const hasBlockedTask = activeTasks.some((t: any) => t.status === 'BLOCKED');
    if (hasBlockedTask) {
      return 'BLOCKED';
    }

    let score = 0;
    activeTasks.forEach((t: any) => {
      score += 1; // base point
      const isOverdue = t.dueDate && new Date(t.dueDate).getTime() < now.getTime();
      if (isOverdue) {
        score += 2; // overdue surcharge
        if (t.type === 'APPROVAL') {
          score += 2; // overdue approval penalty
        }
      }
    });

    if (score >= 8) {
      return 'OVERLOADED';
    } else if (score >= 4) {
      return 'BUSY';
    } else {
      return 'BALANCED';
    }
  }
}
