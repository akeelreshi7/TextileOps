/**
 * Monthly Email & API Usage Reset Cron Job
 *
 * This endpoint should be called on the 1st of each month (or via Vercel Cron).
 * Resets emailsSentThisMonth, apiCallsThisMonth, and exportsThisMonth to 0.
 * Does NOT reset storageUsedBytes (storage is cumulative).
 *
 * Secured with CRON_SECRET env var.
 */

import { NextRequest, NextResponse } from "next/server";
import { UsageService } from "@/server/services/usage.service";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const companiesReset = await UsageService.resetMonthlyCounters();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      companiesReset,
      countersReset: ["emailsSentThisMonth", "apiCallsThisMonth", "exportsThisMonth"],
    });
  } catch (error: any) {
    console.error("[Cron: email-usage-reset] Error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
