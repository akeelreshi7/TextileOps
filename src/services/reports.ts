export const reportsService = {
  async getAll(filters: {
    type?: string;
    clientId?: string;
    projectId?: string;
    vendorId?: string;
  } = {}): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.clientId) params.append('clientId', filters.clientId);
    if (filters.projectId) params.append('projectId', filters.projectId);
    if (filters.vendorId) params.append('vendorId', filters.vendorId);

    const res = await fetch(`/api/reports?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch reports list');
    return res.json();
  },

  async getById(id: string): Promise<any> {
    const res = await fetch(`/api/reports/${id}`);
    if (!res.ok) {
      if (res.status === 404) return undefined;
      throw new Error('Failed to fetch report detail');
    }
    return res.json();
  },

  async generate(data: {
    name: string;
    type: string;
    visibility?: string;
    projectId?: string;
    clientId?: string;
    vendorId?: string;
    timeRange?: string;
  }): Promise<any> {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to generate report snapshot');
    return res.json();
  },

  async logAudit(id: string, eventType: 'VIEWED' | 'DOWNLOADED' | 'SHARED' | 'EXPORTED' | 'ARCHIVED', details?: string): Promise<any> {
    const res = await fetch(`/api/reports/${id}/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, details })
    });
    if (!res.ok) throw new Error('Failed to log audit event');
    return res.json();
  },

  async archive(id: string): Promise<any> {
    const res = await fetch(`/api/reports/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to archive report');
    return res.json();
  }
};
