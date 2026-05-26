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
    const res = await fetch('/api/vendors');
    if (!res.ok) throw new Error('Failed to fetch vendors');
    const data = await res.json();
    const found = data.find((v: any) => v.id === id);
    return found ? mapPrismaToUIVendor(found) : undefined;
  },
};
