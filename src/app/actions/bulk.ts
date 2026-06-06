"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { hasPermission } from "@/lib/permissions";
import { logAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";

export async function bulkImportSamples(data: any[]) {
  const session = await auth();
  
  if (!session?.user?.companyId) throw new Error("Unauthorized");
  if (!hasPermission(session.user, "CREATE_SAMPLE")) {
    throw new Error("Forbidden: Insufficient permissions");
  }

  const companyId = session.user.companyId;

  // Map raw CSV rows to Sample Prisma shape
  const formattedData = data.map((row: any) => ({
    companyId,
    name: String(row.Name || row.name || "Untitled Sample"),
    type: String(row.Type || row.type || "FABRIC") as any,
    composition: String(row.Composition || row.composition || "Unknown"),
    color: String(row.Color || row.color || "N/A"),
    gsm: parseInt(row.GSM || row.gsm) || 0,
    width: String(row.Width || row.width || ""),
    finish: String(row.Finish || row.finish || ""),
    status: "draft"
  }));

  if (formattedData.length === 0) return { count: 0 };

  // Use a transaction for bulk insert to ensure atomicity
  const result = await prisma.$transaction(async (tx) => {
    // SQLite does not support createMany, so we map over the data and create individually 
    // inside a highly optimized transaction.
    const createdSamples = await Promise.all(
      formattedData.map((item) => tx.sample.create({ data: item }))
    );

    await logAction(
      session.user!.id,
      "BULK_SAMPLES_IMPORTED",
      "Sample",
      "bulk",
      { count: createdSamples.length }
    );

    return { count: createdSamples.length };
  });

  revalidatePath("/samples");
  return { count: result.count };
}
