import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getSignedUploadUrl, BUCKET } from "@/server/storage/r2";
import { PlanService, PLAN_LIMITS } from "@/server/services/plan.service";
import { PlanGuard } from "@/server/services/plan-guard";
import { hasPermission } from "@/server/permissions/rbac";
import { randomUUID } from "crypto";

// ─── MIME Allowlist ──────────────────────────────────────────────
const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["application/pdf", ".pdf"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"],
  ["text/csv", ".csv"],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".docx"],
]);

// ─── Executable Blocklist (checked against original filename) ────
const BLOCKED_EXTENSIONS = new Set([
  ".exe", ".bat", ".sh", ".cmd", ".ps1", ".com", ".msi",
  ".dll", ".scr", ".vbs", ".js", ".wsf", ".jar", ".cpl",
  ".inf", ".reg", ".rgs", ".pif", ".application",
]);

// ─── Tiered File Size Limits ─────────────────────────────────────
const FILE_SIZE_LIMITS: Record<string, number> = {
  trial:      50  * 1024 * 1024,  //  50 MB
  starter:    100 * 1024 * 1024,  // 100 MB
  growth:     250 * 1024 * 1024,  // 250 MB
  enterprise: 500 * 1024 * 1024,  // 500 MB
};

/**
 * POST /api/upload
 *
 * Presigned Upload Flow:
 * 1. Authenticate user
 * 2. Verify company membership + RBAC
 * 3. Validate MIME type + block executables
 * 4. Validate file size against plan tier
 * 5. Check storage quota
 * 6. Generate UUID-based R2 key
 * 7. Generate presigned upload URL
 * 8. Return { uploadUrl, r2Key, bucket } for client to upload directly to R2
 *
 * After upload completes, client calls POST /api/upload/confirm to create the DB record.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.user.companyId;
  if (!companyId) {
    return NextResponse.json({ error: "Company context missing" }, { status: 400 });
  }

  // RBAC: Check upload permission
  if (!hasPermission(session.user.role, "UPLOAD_DOCUMENT")) {
    return NextResponse.json({ error: "Insufficient permissions to upload documents" }, { status: 403 });
  }

  try {
    const { filename, contentType, sizeBytes } = await req.json();

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: "Missing required fields: filename, contentType" },
        { status: 400 }
      );
    }

    // ── Validate MIME type ────────────────────────────────────────
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        { error: `File type '${contentType}' is not allowed. Accepted: PDF, JPEG, PNG, WebP, XLSX, CSV, DOCX` },
        { status: 400 }
      );
    }

    // ── Block executable extensions ──────────────────────────────
    const ext = filename.includes(".")
      ? `.${filename.split(".").pop()?.toLowerCase()}`
      : "";
    if (BLOCKED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "Executable file types are not allowed" },
        { status: 400 }
      );
    }

    // ── Validate file size against plan tier ─────────────────────
    const fileBytes = typeof sizeBytes === "number" ? sizeBytes : 0;
    if (fileBytes <= 0) {
      return NextResponse.json(
        { error: "File size must be provided and greater than 0" },
        { status: 400 }
      );
    }

    const plan = await PlanService.getCompanyPlan(companyId);
    const planKey = Object.entries(PLAN_LIMITS).find(
      ([, v]) => v.name === plan.name
    )?.[0] || "trial";
    const maxFileSize = FILE_SIZE_LIMITS[planKey] || FILE_SIZE_LIMITS.trial;

    if (fileBytes > maxFileSize) {
      const maxMB = Math.round(maxFileSize / (1024 * 1024));
      return NextResponse.json(
        { error: `File size exceeds the ${maxMB} MB limit for your ${plan.name} plan` },
        { status: 400 }
      );
    }

    // ── Check storage quota ──────────────────────────────────────
    try {
      await PlanGuard.assertCanUpload(companyId, fileBytes);
    } catch (limitError: any) {
      return NextResponse.json({ error: limitError.message }, { status: 403 });
    }

    // ── Generate UUID-based R2 key (no original filename in path) ─
    const uuid = randomUUID();
    const extension = ALLOWED_MIME_TYPES.get(contentType) || "";
    const r2Key = `documents/${companyId}/${uuid}${extension}`;

    // ── Generate presigned upload URL ────────────────────────────
    const uploadUrl = await getSignedUploadUrl(r2Key, contentType, 1800);

    return NextResponse.json({
      uploadUrl,
      r2Key,
      bucket: BUCKET,
    });
  } catch (error) {
    console.error("[Upload] Error generating presigned URL:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
