import { NextResponse } from "next/server";
import { NotificationService } from "@/server/services/notification.service";

// This route should be protected by a secret token in production
// Example: /api/cron/overdue-check?token=YOUR_CRON_SECRET
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (process.env.CRON_SECRET && token !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log("Running overdue alerts cron job...");
    await NotificationService.sendOverdueAlerts();
    return NextResponse.json({ success: true, message: "Overdue alerts processed" });
  } catch (error) {
    console.error("Cron job failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
