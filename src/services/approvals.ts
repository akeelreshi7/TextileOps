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
  let currentStatus = a.status?.toLowerCase() || '';

  // Auto-sync out-of-sync approval statuses if the sample itself was already approved or moved to production
  const sampleStage = a.sample?.stage;
  const isSampleApproved = sampleStage && ['BUYER_APPROVED', 'PRODUCTION_PLANNING', 'PRODUCTION_READY', 'PRODUCTION_ORDER_CREATED', 'IN_PRODUCTION', 'PRODUCTION_COMPLETE'].includes(sampleStage);
  
  if (isSampleApproved && !['approved', 'production_ready', 'rejected', 'revision_requested', 'archived'].includes(currentStatus)) {
    currentStatus = 'approved';
  }

  // Pre-process legacy images array to ensure they use the correct image proxy endpoint
  if (a.sample && Array.isArray(a.sample.images) && a.sample.images.length > 0) {
    a.sample.images = a.sample.images.map((img: string) => {
      if (img.startsWith('data:image') || img.startsWith('/api/') || img.startsWith('http')) return img;
      return `/api/images?key=${encodeURIComponent(img)}`;
    });
  } else if (a.sample && Array.isArray(a.sample.documents)) {
    // Fallback: If sample has no legacy images but has documents, extract images from documents
    const imageDocs = a.sample.documents.filter((d: any) => d.mimeType?.startsWith('image/'));
    if (imageDocs.length > 0) {
      a.sample.images = imageDocs.map((d: any) => `/api/documents/${d.id}/view`);
    }
  }

  return {
    ...a,
    client_name: a.client?.name || a.client_name,
    sample_name: a.sample?.name || a.sample_name,
    status: statusMap[currentStatus] || a.status,
    rawStatus: currentStatus,
    blockedBy: a.blockedBy || null,
    clientToken: a.clientToken || null,
    created_at: a.createdAt?.toISOString?.() || a.createdAt,
    updated_at: a.updatedAt?.toISOString?.() || a.updatedAt,
    comments: a.comments?.length || 0,
    commentsList: (Array.isArray(a.comments) ? a.comments : []).map((c: any) => ({
      id: c.id,
      text: c.content,
      user: c.user?.name || (c.isInternal ? 'Internal Coordinator' : 'client'),
      userId: c.userId,
      isInternal: c.isInternal,
      time: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'recent'
    })),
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
    if (!res.ok) {
      let msg = 'Failed to fetch approval';
      try {
        const text = await res.text();
        const body = JSON.parse(text);
        if (body.error) msg = body.error;
        else msg = text;
      } catch (e) {
        msg = 'Unknown API Error';
      }
      throw new Error(`API Error (${res.status}): ${msg}`);
    }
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
