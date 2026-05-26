import { SampleRevision } from '@/types';

function formatRevision(r: any): SampleRevision {
  return {
    ...r,
    createdAt: r.createdAt ? new Date(r.createdAt).toLocaleString() : '',
  };
}

export const revisionsService = {
  async getAll(filters?: { sampleId?: string; status?: string; revisionType?: string }): Promise<SampleRevision[]> {
    const params = new URLSearchParams();
    if (filters?.sampleId) params.append('sampleId', filters.sampleId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.revisionType) params.append('revisionType', filters.revisionType);

    const res = await fetch(`/api/revisions?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch revisions');
    const data = await res.json();
    return data.map(formatRevision);
  },

  async getById(id: string): Promise<SampleRevision> {
    const res = await fetch(`/api/revisions/${id}`);
    if (!res.ok) throw new Error('Failed to fetch revision details');
    const data = await res.json();
    return formatRevision(data);
  },

  async create(data: {
    sampleId: string;
    note: string;
    reason?: string;
    revisionType: string;
    composition?: string;
    gsm?: number;
    color?: string;
    weaveType?: string;
    finishType?: string;
    vendor?: string;
    images?: string[];
  }): Promise<SampleRevision> {
    const res = await fetch('/api/revisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create revision');
    const result = await res.json();
    return formatRevision(result);
  },

  async approve(id: string): Promise<SampleRevision> {
    const res = await fetch(`/api/revisions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve' }),
    });
    if (!res.ok) throw new Error('Failed to approve revision');
    const result = await res.json();
    return formatRevision(result);
  },

  async lock(id: string): Promise<SampleRevision> {
    const res = await fetch(`/api/revisions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'lock' }),
    });
    if (!res.ok) throw new Error('Failed to lock revision');
    const result = await res.json();
    return formatRevision(result);
  },

  async restore(id: string): Promise<SampleRevision> {
    const res = await fetch(`/api/revisions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore' }),
    });
    if (!res.ok) throw new Error('Failed to restore version snapshot');
    const result = await res.json();
    return formatRevision(result);
  },

  async addComment(id: string, content: string, isInternal: boolean = true): Promise<any> {
    const res = await fetch(`/api/revisions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'comment', content, isInternal }),
    });
    if (!res.ok) throw new Error('Failed to submit comment');
    return res.json();
  },
};
