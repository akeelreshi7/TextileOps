/**
 * Trial Expiration Cron Job
 *
 * This endpoint should be called periodically (e.g., every hour via Vercel Cron).
 * It performs two tasks:
 * 1. Expire trials that have passed their trialEndsAt date
 * 2. Mark workspaces past the 45-day retention period as DELETED
 *
 * Secured with CRON_SECRET env var.
 */

import { NextRequest, NextResponse } from "next/server";
import { SubscriptionService } from "@/server/services/subscription.service";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const trialsExpired = await SubscriptionService.expireTrials();
    const retentionsProcessed = await SubscriptionService.processExpiredRetentions();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      trialsExpired,
      retentionsProcessed,
    });
  } catch (error: any) {
    console.error("[Cron: trial-expiration] Error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
