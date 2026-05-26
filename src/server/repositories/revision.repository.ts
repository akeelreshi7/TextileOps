import { prisma } from '../db/prisma';

export const RevisionRepository = {
  async findAll(companyId: string, filters?: {
    sampleId?: string;
    status?: string;
    revisionType?: string;
  }) {
    const whereClause: any = {
      sample: {
        companyId,
      },
    };

    if (filters?.sampleId) {
      whereClause.sampleId = filters.sampleId;
    }
    if (filters?.status) {
      whereClause.status = filters.status;
    }
    if (filters?.revisionType) {
      whereClause.revisionType = filters.revisionType;
    }

    return (prisma.sampleRevision.findMany as any)({
      where: whereClause,
      include: {
        sample: true,
        user: true,
        approval: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(id: string, companyId: string) {
    return (prisma.sampleRevision.findFirst as any)({
      where: {
        id,
        sample: {
          companyId,
        },
      },
      include: {
        sample: true,
        user: true,
        approval: true,
        basedOnRevision: true,
        comments: {
          include: {
            user: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        derivedRevisions: {
          include: {
            user: true,
          },
        },
      },
    });
  },

  async create(data: any) {
    return prisma.sampleRevision.create({
      data,
    });
  },

  async update(id: string, data: any) {
    return prisma.sampleRevision.update({
      where: { id },
      data,
    });
  },

  async getNextVersionNumber(sampleId: string): Promise<number> {
    const latest = await (prisma.sampleRevision.findFirst as any)({
      where: { sampleId },
      orderBy: { versionNumber: 'desc' },
      select: { versionNumber: true },
    });
    return (latest?.versionNumber || 0) + 1;
  },

  async addComment(revisionId: string, userId: string, content: string, isInternal: boolean) {
    return prisma.comment.create({
      data: {
        sampleRevisionId: revisionId,
        userId,
        content,
        isInternal,
      } as any,
    });
  },
};
