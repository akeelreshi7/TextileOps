import { Approval, ApprovalHistoryItem, ApprovalComment } from '@/types';

let mockApprovalsStore: Approval[] = [];

// Legacy compat mappings for the list view
function toListFormat(a: Approval) {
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
    client: a.client_name,
    sample: a.sample_name,
    status: statusMap[a.status] || a.status,
    date: new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    comments: a.commentsList.length,
    versions: a.current_step,
  };
}

export const approvalsService = {
  async getAll() {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockApprovalsStore.map(toListFormat);
  },

  async getById(id: string) {
    await new Promise(resolve => setTimeout(resolve, 400));
    const found = mockApprovalsStore.find(a => a.id === id);
    if (!found) return toListFormat(mockApprovalsStore[0]);
    return toListFormat(found);
  },

  async updateStatus(id: string, newStatus: string) {
    await new Promise(resolve => setTimeout(resolve, 600));
    const index = mockApprovalsStore.findIndex(a => a.id === id);
    if (index !== -1) {
      const statusMap: Record<string, string> = {
        'Pending': 'client_reviewing',
        'In Review': 'internal_review',
        'Revision Requested': 'revision_requested',
        'Approved': 'approved',
      };
      const internalStatus = statusMap[newStatus] || newStatus;
      mockApprovalsStore[index] = {
        ...mockApprovalsStore[index],
        status: internalStatus as Approval['status'],
        updated_at: new Date().toISOString(),
        history: [
          { date: 'Now', action: `Status changed to ${newStatus}`, user: 'Akeel Ashraf', note: 'Action performed from dashboard.' },
          ...mockApprovalsStore[index].history,
        ],
      };
    }
    return toListFormat(mockApprovalsStore[index]);
  },

  async addComment(id: string, comment: ApprovalComment) {
    await new Promise(resolve => setTimeout(resolve, 400));
    const index = mockApprovalsStore.findIndex(a => a.id === id);
    if (index !== -1) {
      mockApprovalsStore[index].commentsList.push(comment);
    }
  },
};
