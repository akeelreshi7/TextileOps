import { prisma } from '../db/prisma';

export const DocumentRepository = {
  /**
   * Find all documents for a company.
   * Soft-deleted documents (deletedAt != null) are excluded by default.
   */
  async findAll(companyId: string, filters: { status?: string; vendorId?: string; visibility?: string } = {}) {
    const where: any = {
      companyId,
      deletedAt: null, // Always exclude soft-deleted
    };

    // Allow filtering by status, or default to ACTIVE
    if (filters.status && filters.status !== 'ALL') {
      where.status = filters.status;
    } else if (!filters.status) {
      where.status = 'ACTIVE';
    }

    if (filters.vendorId) {
      where.vendorId = filters.vendorId;
    }

    if (filters.visibility) {
      where.visibility = filters.visibility;
    }

    return prisma.document.findMany({
      where,
      include: {
        uploadedBy: true,
        project: true,
        sample: true,
        approval: true,
        revision: true,
        vendor: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * Find a single document by ID within a company.
   * Does NOT exclude soft-deleted to allow admin recovery views.
   */
  async findById(id: string, companyId: string) {
    return prisma.document.findFirst({
      where: { id, companyId },
      include: {
        uploadedBy: true,
        project: { include: { client: true } },
        sample: true,
        approval: true,
        revision: true,
        vendor: true,
        parent: {
          include: { uploadedBy: true },
        },
        versions: {
          include: { uploadedBy: true },
          orderBy: { version: 'desc' },
        },
      },
    });
  },

  /**
   * Create a new document record.
   */
  async create(data: any) {
    return prisma.document.create({
      data,
    });
  },

  /**
   * Update a document record within a company.
   */
  async update(id: string, companyId: string, data: any) {
    return prisma.document.updateMany({
      where: { id, companyId },
      data,
    });
  },

  /**
   * Update document visibility.
   */
  async updateVisibility(id: string, companyId: string, visibility: string) {
    return prisma.document.updateMany({
      where: { id, companyId },
      data: { visibility: visibility as any },
    });
  },

  /**
   * Find all documents whose deletedAt is older than the given date.
   * Used by the cron cleanup job for 7-day retention enforcement.
   */
  async findExpiredSoftDeletes(olderThan: Date) {
    return prisma.document.findMany({
      where: {
        deletedAt: {
          not: null,
          lt: olderThan,
        },
      },
      select: {
        id: true,
        s3Key: true,
        companyId: true,
        name: true,
      },
    });
  },

  /**
   * Permanently delete a document record from the database.
   * Called AFTER the R2 object has been deleted by the cron job.
   */
  async hardDelete(id: string) {
    return prisma.document.delete({
      where: { id },
    });
  },
};
