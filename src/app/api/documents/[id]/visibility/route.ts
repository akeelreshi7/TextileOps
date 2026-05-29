import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { DocumentRepository } from "@/server/repositories/document.repository";
import { DocumentService } from "@/server/services/document.service";
import { logAction } from "@/lib/audit";
import { hasPermission, isSameCompany } from "@/server/permissions/rbac";

const VALID_VISIBILITIES = new Set(["INTERNAL", "CLIENT_VISIBLE", "VENDOR_VISIBLE"]);

/**
 * PATCH /api/documents/[id]/visibility
 *
 * Change document visibility level.
 * Only ADMIN and COORDINATOR roles can modify visibility.
 *
 * Body: { visibility: "INTERNAL" | "CLIENT_VISIBLE" | "VENDOR_VISIBLE" }
 */
export async function PATCH(
  req: Request,
  { params }: { params: any }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const companyId = session.user.companyId;

  // ── RBAC ───────────────────────────────────────────────────────
  if (!hasPermission(session.user.role, "CHANGE_DOCUMENT_VISIBILITY")) {
    return NextResponse.json(
      { error: "Insufficient permissions to change document visibility" },
      { status: 403 }
    );
  }

  try {
    // ── Load document ────────────────────────────────────────────
    const doc = await DocumentRepository.findById(id, companyId);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    // ── Company isolation ────────────────────────────────────────
    if (!isSameCompany(companyId, doc.companyId)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // ── Validate visibility value ────────────────────────────────
    const { visibility } = await req.json();
    if (!visibility || !VALID_VISIBILITIES.has(visibility)) {
      return NextResponse.json(
        { error: `Invalid visibility. Must be one of: ${[...VALID_VISIBILITIES].join(", ")}` },
        { status: 400 }
      );
    }

    const oldVisibility = doc.visibility;
    if (oldVisibility === visibility) {
      return NextResponse.json({ message: "Visibility unchanged" });
    }

    // ── Update visibility ────────────────────────────────────────
    await DocumentService.changeVisibility(id, companyId, visibility);

    // ── Audit log ────────────────────────────────────────────────
    await logAction(
      session.user.id,
      "DOCUMENT_VISIBILITY_CHANGED",
      "Document",
      id,
      {
        documentName: doc.name,
        oldVisibility,
        newVisibility: visibility,
      }
    );

    return NextResponse.json({
      id,
      visibility,
      message: `Visibility changed from ${oldVisibility} to ${visibility}`,
    });
  } catch (error) {
    console.error("[Visibility] Error:", error);
    return NextResponse.json(
      { error: "Failed to change document visibility" },
      { status: 500 }
    );
  }
}
