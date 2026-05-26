import { VendorRepository } from '../repositories/vendor.repository';
import { AuditService } from '../audit/audit.service';
import { VendorHealthService } from './vendor-health.service';
import type { Prisma } from '@prisma/client';

export const VendorService = {
  async getVendors(companyId: string) {
    const vendors = await VendorRepository.findAll(companyId);
    return Promise.all(
      vendors.map(async (v) => ({
        ...v,
        health: await VendorHealthService.calculateHealth(v.id, companyId),
      }))
    );
  },

  async getVendorById(id: string, companyId: string) {
    const vendor = await VendorRepository.findById(id, companyId);
    if (!vendor) return null;
    return {
      ...vendor,
      health: await VendorHealthService.calculateHealth(vendor.id, companyId),
    };
  },

  async createVendor(
    userId: string,
    companyId: string,
    data: Omit<Prisma.VendorUncheckedCreateInput, 'companyId'>
  ) {
    const vendor = await VendorRepository.create({
      ...data,
      companyId,
    });

    await AuditService.log({
      action: 'VENDOR_CREATED',
      entityType: 'Vendor',
      entityId: vendor.id,
      userId,
      details: { name: vendor.name },
    });

    return vendor;
  },

  async updateVendor(
    id: string,
    userId: string,
    companyId: string,
    data: Prisma.VendorUpdateInput
  ) {
    const vendor = await VendorRepository.update(id, companyId, data);

    await AuditService.log({
      action: 'VENDOR_UPDATED',
      entityType: 'Vendor',
      entityId: vendor.id,
      userId,
      details: { name: vendor.name },
    });

    return vendor;
  },
};
