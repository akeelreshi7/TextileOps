import { Approval, ApprovalHistoryItem, ApprovalComment } from '@/types';

function toListFormat(a: any) {
  const statusMap: Record<string, string> = {
    draft: 'Draft',
    internal_review: 'In Review',
    ready_for_client: 'Ready',
    client_reviewing: 'Pending',
    revision_requested: 'Revision Requested',
    approved: 'Approved',
    production_ready: 'Production Ready',
    archived: 'Archived',
  };
  return {
    ...a,
    client_name: a.client?.name || a.client_name,
    sample_name: a.sample?.name || a.sample_name,
    status: statusMap[a.status] || a.status,
    rawStatus: a.status,
    blockedBy: a.blockedBy || null,
    clientToken: a.clientToken || null,
    created_at: a.createdAt?.toISOString?.() || a.createdAt,
    updated_at: a.updatedAt?.toISOString?.() || a.updatedAt,
    comments: a.comments?.length || 0,
    versions: a.sample?.currentVersion || 1,
  };
}

export const approvalsService = {
  async getAll(): Promise<Approval[]> {
    const res = await fetch('/api/approvals');
    if (!res.ok) throw new Error('Failed to fetch approvals');
    const data = await res.json();
    return data.map(toListFormat);
  },

  async getById(id: string): Promise<Approval> {
    const res = await fetch(`/api/approvals/${id}`);
    if (!res.ok) throw new Error('Failed to fetch approval');
    const data = await res.json();
    return toListFormat(data);
  },

  async updateStatus(id: string, newStatus: string): Promise<Approval> {
    const res = await fetch(`/api/approvals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    if (!res.ok) throw new Error('Failed to update status');
    const data = await res.json();
    return toListFormat(data);
  },

  async updateBlocked(id: string, blockedBy: string | null): Promise<Approval> {
    const res = await fetch(`/api/approvals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blockedBy }),
    });
    if (!res.ok) throw new Error('Failed to update blocked status');
    const data = await res.json();
    return toListFormat(data);
  },

  async sendReminder(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/approvals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reminder' }),
    });
    if (!res.ok) throw new Error('Failed to dispatch reminder');
    return res.json();
  },

  async addComment(id: string, comment: Partial<ApprovalComment>): Promise<void> {
    const res = await fetch(`/api/approvals/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: comment.text, isInternal: comment.user !== 'client' }),
    });
    if (!res.ok) throw new Error('Failed to add comment');
  },
};
