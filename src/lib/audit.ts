import { prisma } from "@/server/db/prisma";
import { headers } from "next/headers";

export async function logAction(
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: Record<string, any>,
  severityOverride?: string
) {
  try {
    // 1. Resolve client IP and User Agent from request headers where available
    let ipAddress = "127.0.0.1";
    let userAgent = "system";
    try {
      const headerList = await headers();
      ipAddress = headerList.get("x-forwarded-for")?.split(",")[0] || headerList.get("x-real-ip") || "127.0.0.1";
      userAgent = headerList.get("user-agent") || "unknown";
    } catch {
      // Background worker, cron job, or command line script context
    }

    // 2. Infer event severity based on action name
    let severity = severityOverride || "INFO";
    if (!severityOverride) {
      const criticalActions = [
        "TEAM_MEMBER_DEACTIVATED",
        "API_KEY_DELETED",
        "PERMISSION_CHANGED",
        "ROLE_CHANGED",
        "SECURITY_BREACH",
        "SECURITY_EVENT",
        "USER_DEACTIVATED"
      ];
      const highRiskActions = [
        "TEAM_MEMBER_INVITED",
        "API_KEY_CREATED",
        "SETTINGS_UPDATED",
        "BILLING_PLAN_CHANGED",
        "BILLING_SEATS_EXPANDED",
        "WEBHOOK_DELETED",
        "WEBHOOK_DEACTIVATED"
      ];
      const warningActions = [
        "APPROVAL_REJECTED",
        "REVISION_REQUESTED",
        "WEBHOOK_CREATED",
        "WEBHOOK_ACTIVATED",
        "INTEGRATION_TEST_FAILED",
        "PAYMENT_METHOD_UPDATED"
      ];

      if (criticalActions.includes(action)) {
        severity = "CRITICAL";
      } else if (highRiskActions.includes(action)) {
        severity = "HIGH_RISK";
      } else if (warningActions.includes(action)) {
        severity = "WARNING";
      }
    }

    // 3. Generate a mock session token hash
    const sessionToken = `sess_${Math.random().toString(36).substring(2, 10)}`;

    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        details: details ? JSON.stringify(details) : null,
        severity,
        ipAddress,
        userAgent,
        sessionToken
      },
    });
  } catch (error) {
    // We log the error but don't throw it to avoid breaking the main transaction flow
    // in case the audit log fails to write.
    console.error("Failed to write audit log:", error);
  }
}

