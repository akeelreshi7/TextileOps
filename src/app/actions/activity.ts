"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";

export async function getCompanyActivityFeed(limit = 20) {
  const session = await auth();
  
  if (!session?.user?.companyId) {
    throw new Error("Unauthorized");
  }

  // Fetch the latest audit logs and join with the User who performed the action
  const logs = await prisma.auditLog.findMany({
    where: {
      // In a fully multi-tenant setup, AuditLog should have a companyId.
      // Since it doesn't currently, we'll fetch logs linked to users belonging to this company.
      user: {
        companyId: session.user.companyId
      }
    },
    include: {
      user: {
        select: { name: true, image: true }
      }
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return logs;
}
