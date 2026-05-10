import { Vendor } from '@/types';

const mockVendors: Vendor[] = [];

export const vendorsService = {
  async getAll(): Promise<Vendor[]> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return [...mockVendors];
  },

  async getById(id: string): Promise<Vendor | undefined> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockVendors.find(v => v.id === id) || mockVendors[0];
  },
};
