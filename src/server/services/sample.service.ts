import { SampleRepository } from '../repositories/sample.repository';
import { AuditService } from '../audit/audit.service';
import type { Prisma } from '@prisma/client';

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
    const { tags, images, ...prismaData } = data as any;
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
    const { tags, images, ...prismaData } = data as any;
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
    const sample = await SampleRepository.delete(id, companyId);

    await AuditService.log({
      action: 'SAMPLE_ARCHIVED',
      entityType: 'Sample',
      entityId: sample.id,
      userId,
    });

    return sample;
  },
};
