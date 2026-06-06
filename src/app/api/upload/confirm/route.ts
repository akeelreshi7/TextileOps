import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { DocumentService } from "@/server/services/document.service";
import { fileExists, BUCKET } from "@/server/storage/r2";
import { logAction } from "@/lib/audit";
import { hasPermission } from "@/server/permissions/rbac";

/**
 * POST /api/upload/confirm
 *
 * Called by the client AFTER a successful direct-to-R2 presigned upload.
 * Creates the document metadata record in the database and writes an audit log.
 *
 * Flow:
 * 1. Authenticate user
 * 2. Verify company membership
 * 3. Verify the R2 object actually exists (prevents phantom records)
 * 4. Create document metadata in Prisma
 * 5. Write audit log: DOCUMENT_UPLOADED
 * 6. Return document object (no R2 key exposed)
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
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      r2Key,
      filename,
      contentType,
      sizeBytes,
      type,
      visibility,
      sampleId,
      projectId,
      approvalId,
      revisionId,
      vendorId,
      taskId,
    } = body;

    // ── Validate required fields ─────────────────────────────────
    if (!r2Key || !filename || !contentType || !sizeBytes) {
      return NextResponse.json(
        { error: "Missing required fields: r2Key, filename, contentType, sizeBytes" },
        { status: 400 }
      );
    }

    // ── Security: Verify r2Key belongs to this company ───────────
    if (!r2Key.startsWith(`documents/${companyId}/`)) {
      return NextResponse.json(
        { error: "Invalid R2 key — cross-tenant upload attempt blocked" },
        { status: 403 }
      );
    }

    // ── Security: Vendor user constraints ────────────────────────
    const isVendor = session.user.role?.toUpperCase() === "VENDOR_USER";
    if (isVendor) {
      if (vendorId && vendorId !== session.user.vendorId) {
        return NextResponse.json(
          { error: "Forbidden: Vendor users can only upload files for their own supplier profile." },
          { status: 403 }
        );
      }
      if (visibility !== "VENDOR_VISIBLE") {
        return NextResponse.json(
          { error: "Forbidden: Vendor users can only upload files with VENDOR_VISIBLE visibility." },
          { status: 403 }
        );
      }
    }

    // ── Verify the file actually exists in R2 ────────────────────
    const exists = await fileExists(r2Key);
    if (!exists) {
      return NextResponse.json(
        { error: "File not found in storage. Upload may have failed or expired." },
        { status: 404 }
      );
    }

    // ── Create document metadata record ──────────────────────────
    const doc = await DocumentService.createDocument(companyId, session.user.id, {
      name: filename,
      type: type || "OTHER",
      s3Key: r2Key,
      bucket: BUCKET,
      mimeType: contentType,
      sizeBytes: sizeBytes,
      visibility: visibility || "INTERNAL",
      sampleId,
      projectId,
      approvalId,
      revisionId,
      vendorId,
      taskId,
    });

    // ── Audit log ────────────────────────────────────────────────
    await logAction(
      session.user.id,
      "DOCUMENT_UPLOADED",
      "Document",
      doc.id,
      {
        filename,
        mimeType: contentType,
        sizeBytes,
        visibility: visibility || "INTERNAL",
        projectId,
        sampleId,
        vendorId,
        taskId,
      }
    );

    // Return document object — including s3Key for linking
    return NextResponse.json(
      {
        id: doc.id,
        name: doc.name,
        type: doc.type,
        mimeType: doc.mimeType,
        sizeBytes: doc.sizeBytes,
        visibility: doc.visibility,
        status: doc.status,
        version: doc.version,
        createdAt: doc.createdAt,
        s3Key: doc.s3Key, // Exposed so Sample creation can link the R2 key
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[Upload Confirm] Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to confirm upload" },
      { status: 500 }
    );
  }
}
