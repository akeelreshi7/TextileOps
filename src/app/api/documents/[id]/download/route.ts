import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { DocumentRepository } from "@/server/repositories/document.repository";
import { getSignedDownloadUrl } from "@/server/storage/r2";
import { logAction } from "@/lib/audit";
import {
  hasPermission,
  isSameCompany,
  canAccessDocument,
} from "@/server/permissions/rbac";

// ─── Download Rate Limiting (in-memory per user) ─────────────────
const downloadCounts = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 100; // 100 downloads/minute/user

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = downloadCounts.get(userId);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    downloadCounts.set(userId, { count: 1, windowStart: now });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count++;
  return true;
}

/**
 * GET /api/documents/[id]/download
 *
 * Secure Download Flow:
 * 1. Authenticate user
 * 2. Rate limit check (100/min/user)
 * 3. Load document from DB
 * 4. Verify company ownership
 * 5. Verify visibility permissions (INTERNAL / CLIENT_VISIBLE / VENDOR_VISIBLE)
 * 6. Generate 15-minute signed download URL
 * 7. Write audit log: DOCUMENT_DOWNLOADED
 * 8. Return { url, expiresIn } — never expose raw R2 object path
 */
export async function GET(
  req: Request,
  { params }: { params: any }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const userId = session.user.id;
  const companyId = session.user.companyId;

  // ── RBAC: Check download permission ────────────────────────────
  if (!hasPermission(session.user.role, "DOWNLOAD_DOCUMENT")) {
    return NextResponse.json(
      { error: "Insufficient permissions to download documents" },
      { status: 403 }
    );
  }

  // ── Rate limit check ──────────────────────────────────────────
  if (!checkRateLimit(userId)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Maximum 100 downloads per minute." },
      { status: 429 }
    );
  }

  try {
    // ── Load document ────────────────────────────────────────────
    const doc = await DocumentRepository.findById(id, companyId);

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    // ── Verify company ownership ─────────────────────────────────
    if (!isSameCompany(companyId, doc.companyId)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // ── Reject soft-deleted documents ────────────────────────────
    if ((doc as Record<string, unknown>).deletedAt) {
      return NextResponse.json(
        { error: "This document has been deleted" },
        { status: 410 }
      );
    }

    // ── Verify visibility permissions ────────────────────────────
    if (
      !canAccessDocument(
        {
          role: session.user.role,
          companyId: session.user.companyId,
          clientId: session.user.clientId,
          vendorId: session.user.vendorId,
        },
        {
          companyId: doc.companyId,
          visibility: doc.visibility,
          vendorId: doc.vendorId,
          project: doc.project,
          sample: doc.sample as any,
        }
      )
    ) {
      return NextResponse.json(
        { error: "You do not have access to this document" },
        { status: 403 }
      );
    }

    // ── Generate signed download URL (15 minutes) ────────────────
    const EXPIRY_SECONDS = 900; // 15 minutes
    const url = await getSignedDownloadUrl(doc.s3Key, EXPIRY_SECONDS);

    // ── Audit log ────────────────────────────────────────────────
    await logAction(userId, "DOCUMENT_DOWNLOADED", "Document", doc.id, {
      documentName: doc.name,
      visibility: doc.visibility,
      mimeType: doc.mimeType,
    });

    return NextResponse.json({
      url,
      expiresIn: EXPIRY_SECONDS,
      filename: doc.name,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
    });
  } catch (error) {
    console.error("[Download] Error:", error);
    return NextResponse.json(
      { error: "Failed to generate download URL" },
      { status: 500 }
    );
  }
}
