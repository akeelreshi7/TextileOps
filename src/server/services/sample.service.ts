import { SampleRepository } from '../repositories/sample.repository';
import { AuditService } from '../audit/audit.service';
import type { Prisma } from '@prisma/client';
import { prisma } from '../db/prisma';
import { deleteFile as deleteObject } from '../storage/r2';
import { UsageService } from './usage.service';

export const SampleService = {
  async getSamples(companyId: string) {
    return SampleRepository.findAll(companyId);
  },

  async getSampleById(id: string, companyId: string) {
    return SampleRepository.findById(id, companyId);
  },

  async createSample(
    userId: string,
    companyId: string,
    data: Omit<Prisma.SampleUncheckedCreateInput, 'companyId'>
  ) {
    const prismaData = data as any;
    const sample = await SampleRepository.create({
      ...prismaData,
      companyId,
    });

    await AuditService.log({
      action: 'SAMPLE_CREATED',
      entityType: 'Sample',
      entityId: sample.id,
      userId,
      details: { name: sample.name, type: sample.type },
    });

    return sample;
  },

  async updateSample(
    id: string,
    userId: string,
    companyId: string,
    data: Prisma.SampleUpdateInput
  ) {
    const prismaData = data as any;
    const sample = await SampleRepository.update(id, companyId, prismaData);

    await AuditService.log({
      action: 'SAMPLE_UPDATED',
      entityType: 'Sample',
      entityId: sample.id,
      userId,
      details: { updatedFields: Object.keys(prismaData) },
    });

    return sample;
  },

  async archiveSample(id: string, userId: string, companyId: string) {
    // 1. Gather all R2 keys to delete (sample images + documents)
    const keysToDelete = new Set<string>();

    const sample = await SampleRepository.findById(id, companyId);
    if (!sample) throw new Error("Sample not found");

    // Extract R2 keys from sample's main images
    if (sample.images) {
      for (const img of sample.images as string[]) {
        if (!img.startsWith('data:image/')) {
          keysToDelete.add(img);
        }
      }
    }

    // Extract R2 keys from sample revisions' images
    if (sample.revisions) {
      for (const rev of sample.revisions) {
        if (rev.images) {
          for (const img of rev.images as string[]) {
            if (!img.startsWith('data:image/')) {
              keysToDelete.add(img);
            }
          }
        }
      }
    }

    // Extract R2 keys from sample documents
    const sampleDocs = await prisma.document.findMany({
      where: { sampleId: id, companyId }
    });
    for (const doc of sampleDocs) {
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

    // 3. Delete from database
    if (keysToDelete.size > 0) {
      await prisma.document.deleteMany({
        where: { 
          s3Key: { in: Array.from(keysToDelete) },
          companyId
        }
      });
    }

    const deletedSample = await SampleRepository.delete(id, companyId);

    // 4. Recalculate usage now that the document records are gone
    await UsageService.recalculateStorage(companyId);

    // 5. Log audit log
    await AuditService.log({
      action: 'SAMPLE_DELETED',
      entityType: 'Sample',
      entityId: id,
      userId,
      details: { name: deletedSample.name },
    });

    return deletedSample;
  },
};
