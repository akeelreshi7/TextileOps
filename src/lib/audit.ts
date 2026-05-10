import { prisma } from "@/server/db/prisma";

export async function logAction(
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: Record<string, any>
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (error) {
    // We log the error but don't throw it to avoid breaking the main transaction flow
    // in case the audit log fails to write.
    console.error("Failed to write audit log:", error);
  }
}
