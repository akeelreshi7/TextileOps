import { Vendor } from '@/types';

function mapPrismaToUIVendor(v: any): Vendor {
  return {
    ...v,
    contact_person: v.contactName || '',
    samples_count: v._count?.samples || 0,
    lead_time: v.leadTimeDays ? `${v.leadTimeDays} days` : '',
  };
}

export const vendorsService = {
  async getAll(): Promise<Vendor[]> {
    const res = await fetch('/api/vendors');
    if (!res.ok) throw new Error('Failed to fetch vendors');
    const data = await res.json();
    return data.map(mapPrismaToUIVendor);
  },

  async getById(id: string): Promise<Vendor | undefined> {
    const res = await fetch(`/api/vendors/${id}`);
    if (!res.ok) throw new Error('Failed to fetch vendor');
    const data = await res.json();
    return mapPrismaToUIVendor(data);
  },

  async create(vendor: Partial<Vendor>): Promise<Vendor> {
    const res = await fetch('/api/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vendor),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to create supplier');
    }
    const data = await res.json();
    return mapPrismaToUIVendor(data);
  },

  async update(id: string, updates: Partial<Vendor>): Promise<Vendor | undefined> {
    const res = await fetch(`/api/vendors/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error('Failed to update vendor');
    const data = await res.json();
    return mapPrismaToUIVendor(data);
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`/api/vendors/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete vendor');
  },
};
