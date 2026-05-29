import { NextResponse } from "next/server";
import { DocumentService } from "@/server/services/document.service";

/**
 * GET /api/cron/document-cleanup
 *
 * Cron job to permanently delete documents past the 7-day soft-delete retention.
 *
 * Workflow:
 * 1. Query documents where deletedAt < now() - 7 days
 * 2. For each: delete R2 object, then hard-delete Prisma record
 * 3. Return count of purged documents
 *
 * Security: Protected by CRON_SECRET header (Vercel Cron or external scheduler).
 */
export async function GET(req: Request) {
  // ── Verify cron secret ─────────────────────────────────────────
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const deletedCount = await DocumentService.permanentlyDeleteExpired();

    console.log(`[DocumentCleanup] Permanently deleted ${deletedCount} expired documents`);

    return NextResponse.json({
      success: true,
      deletedCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[DocumentCleanup] Cron job failed:", error);
    return NextResponse.json(
      { error: "Cleanup job failed" },
      { status: 500 }
    );
  }
}
