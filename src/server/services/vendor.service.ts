import { VendorRepository } from '../repositories/vendor.repository';
import { AuditService } from '../audit/audit.service';
import { VendorHealthService } from './vendor-health.service';
import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { deleteFile as deleteObject } from '../storage/r2';
import { PlanService } from './plan.service';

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
    await PlanService.assertWorkspaceWritable(companyId);
    await PlanService.checkVendorLimit(companyId);

    const { health, notes, ...prismaData } = data as any;
    const vendor = await VendorRepository.create({
      ...prismaData,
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
    const { health, notes, ...prismaData } = data as any;
    const vendor = await VendorRepository.update(id, companyId, prismaData);

    await AuditService.log({
      action: 'VENDOR_UPDATED',
      entityType: 'Vendor',
      entityId: vendor.id,
      userId,
      details: { name: vendor.name },
    });

    return vendor;
  },

  async deleteVendor(id: string, userId: string, companyId: string) {
    // 1. Gather all R2 keys associated with the vendor's documents
    const keysToDelete = new Set<string>();

    const vendorDocs = await prisma.document.findMany({
      where: { vendorId: id, companyId }
    });
    for (const doc of vendorDocs) {
      if (doc.s3Key) keysToDelete.add(doc.s3Key);
    }

    // 2. Delete all collected objects from R2
    for (const key of keysToDelete) {
      try {
        await deleteObject(key);
      } catch (err) {
        console.error(`Failed to delete object ${key} from R2:`, err);
      }
    }

    // 3. Delete vendor from database
    const vendor = await VendorRepository.delete(id, companyId);

    // 4. Log audit log
    await AuditService.log({
      action: 'VENDOR_DELETED',
      entityType: 'Vendor',
      entityId: id,
      userId,
      details: { name: vendor.name },
    });

    return vendor;
  },
};
