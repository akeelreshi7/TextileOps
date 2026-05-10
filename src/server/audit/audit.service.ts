import { prisma } from '../db/prisma';

export const AuditService = {
  async log(data: {
    action: string;
    entityType: string;
    entityId: string;
    userId: string;
    details?: any;
  }) {
    return prisma.auditLog.create({
      data: {
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        userId: data.userId,
        details: data.details ? JSON.stringify(data.details) : null,
      },
    });
  },
};
