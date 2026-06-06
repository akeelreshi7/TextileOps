/**
 * UsageService — Centralized resource usage tracking.
 *
 * Tracks storage (cumulative, never auto-resets) and monthly counters
 * (emails, API calls, exports — reset by cron).
 *
 * Storage recovery: when files are deleted, storageUsedBytes decreases
 * immediately, re-enabling uploads within the plan limit.
 */

import { prisma } from "../db/prisma";

export const UsageService = {
  /**
   * Get or create UsageMetrics for a company.
   */
  async getOrCreate(companyId: string) {
    let metrics = await prisma.usageMetrics.findUnique({
      where: { companyId },
    });
    if (!metrics) {
      metrics = await prisma.usageMetrics.create({
        data: { companyId },
      });
    }
    return metrics;
  },

  /**
   * Add storage usage after a successful file upload.
   */
  async addStorageUsage(companyId: string, bytes: number): Promise<void> {
    await this.getOrCreate(companyId);
    await prisma.usageMetrics.update({
      where: { companyId },
      data: {
        storageUsedBytes: { increment: BigInt(bytes) },
      },
    });
  },

  /**
   * Remove storage usage after a file is deleted.
   * Uses decrement but floors at 0 to prevent negative values.
   */
  async removeStorageUsage(companyId: string, bytes: number): Promise<void> {
    const metrics = await this.getOrCreate(companyId);
    const currentBytes = metrics.storageUsedBytes;
    const bytesToRemove = BigInt(bytes);
    const newValue = currentBytes > bytesToRemove ? currentBytes - bytesToRemove : BigInt(0);

    await prisma.usageMetrics.update({
      where: { companyId },
      data: { storageUsedBytes: newValue },
    });
  },

  /**
   * Full recalculation of storage from the documents table.
   * Safety net for drift correction. Sums all non-deleted document sizes.
   */
  async recalculateStorage(companyId: string): Promise<bigint> {
    const aggregate = await prisma.document.aggregate({
      where: {
        companyId,
        deletedAt: null,
        status: { not: "ARCHIVED" },
      },
      _sum: { sizeBytes: true },
    });
    let totalBytes = BigInt(aggregate._sum.sizeBytes || 0);

    // Calculate size of base64 images stored directly in Sample records
    const samples = await prisma.sample.findMany({
      where: { companyId },
      select: { images: true }
    });
    for (const sample of samples) {
      if (sample.images && sample.images.length > 0) {
        for (const img of sample.images) {
          if (img.startsWith('data:image/')) {
            totalBytes += BigInt(img.length);
          }
        }
      }
    }

    // Calculate size of base64 images stored in SampleRevision records
    const revisions = await prisma.sampleRevision.findMany({
      where: { sample: { companyId } },
      select: { images: true }
    });
    for (const rev of revisions) {
      if (rev.images && rev.images.length > 0) {
        for (const img of rev.images) {
          if (img.startsWith('data:image/')) {
            totalBytes += BigInt(img.length);
          }
        }
      }
    }

    await this.getOrCreate(companyId);
    await prisma.usageMetrics.update({
      where: { companyId },
      data: { storageUsedBytes: totalBytes },
    });

    return totalBytes;
  },

  /**
   * Increment email counter after sending an email.
   */
  async incrementEmailCount(companyId: string): Promise<void> {
    await this.getOrCreate(companyId);
    await prisma.usageMetrics.update({
      where: { companyId },
      data: {
        emailsSentThisMonth: { increment: 1 },
      },
    });
  },

  /**
   * Increment API call counter.
   */
  async incrementApiCallCount(companyId: string): Promise<void> {
    await this.getOrCreate(companyId);
    await prisma.usageMetrics.update({
      where: { companyId },
      data: {
        apiCallsThisMonth: { increment: 1 },
      },
    });
  },

  /**
   * Increment export counter.
   */
  async incrementExportCount(companyId: string): Promise<void> {
    await this.getOrCreate(companyId);
    await prisma.usageMetrics.update({
      where: { companyId },
      data: {
        exportsThisMonth: { increment: 1 },
      },
    });
  },

  /**
   * Reset monthly counters for ALL companies.
   * Called by the monthly cron job.
   * Resets: emailsSentThisMonth, apiCallsThisMonth, exportsThisMonth.
   * Does NOT reset storageUsedBytes (storage is cumulative).
   */
  async resetMonthlyCounters(): Promise<number> {
    const result = await prisma.usageMetrics.updateMany({
      data: {
        emailsSentThisMonth: 0,
        apiCallsThisMonth: 0,
        exportsThisMonth: 0,
        lastMonthlyResetAt: new Date(),
      },
    });
    return result.count;
  },
};
