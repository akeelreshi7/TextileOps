import { Project } from '@/types';

export const projectsService = {
  async getAll(): Promise<any[]> {
    const res = await fetch('/api/projects');
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
  },

  async getById(id: string): Promise<any | undefined> {
    const res = await fetch(`/api/projects/${id}`);
    if (!res.ok) {
      if (res.status === 404) return undefined;
      throw new Error('Failed to fetch project');
    }
    return res.json();
  },

  async create(project: any): Promise<any> {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to create project');
    }
    return res.json();
  },

  async update(id: string, data: any): Promise<any> {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update project');
    return res.json();
  },

  async createBlocker(projectId: string, blocker: { blockerType: string; description: string; severity?: string }): Promise<any> {
    const res = await fetch(`/api/projects/${projectId}/blockers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(blocker),
    });
    if (!res.ok) throw new Error('Failed to create production blocker');
    return res.json();
  },

  async resolveBlocker(projectId: string, blockerId: string, isResolved: boolean): Promise<any> {
    const res = await fetch(`/api/projects/${projectId}/blockers`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blockerId, isResolved }),
    });
    if (!res.ok) throw new Error('Failed to resolve production blocker');
    return res.json();
  },

  async createTNATemplate(projectId: string, milestones: Array<{ name: string; plannedDate: string; sortOrder?: number }>): Promise<any> {
    const res = await fetch(`/api/projects/${projectId}/tna`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ milestones }),
    });
    if (!res.ok) throw new Error('Failed to initialize TNA template');
    return res.json();
  },

  async updateTNAMilestone(projectId: string, updateData: { milestoneId: string; status: string; actualDate?: string | null; delayDays?: number | null; delayReason?: string | null }): Promise<any> {
    const res = await fetch(`/api/projects/${projectId}/tna`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    if (!res.ok) throw new Error('Failed to update TNA milestone');
    return res.json();
  },
};
