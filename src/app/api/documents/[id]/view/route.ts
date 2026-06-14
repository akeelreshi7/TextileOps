import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { DocumentRepository } from "@/server/repositories/document.repository";
import { getSignedDownloadUrl } from "@/server/storage/r2";
import {
  hasPermission,
  isSameCompany,
  canAccessDocument,
} from "@/server/permissions/rbac";

/**
 * GET /api/documents/[id]/view
 *
 * Redirects to a temporary signed URL for viewing the document directly (e.g. in <img> tags).
 */
export async function GET(
  req: Request,
  { params }: { params: any }
) {
  const session = await auth();
  if (!session?.user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const companyId = session.user.companyId;

  try {
    const doc = await DocumentRepository.findById(id, companyId);
    if (!doc || (doc as any).deletedAt) {
      return new NextResponse("Not Found", { status: 404 });
    }

    if (!isSameCompany(companyId, doc.companyId)) {
      return new NextResponse("Forbidden", { status: 403 });
    }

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
          sample: doc.sample,
        }
      )
    ) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const url = await getSignedDownloadUrl(doc.s3Key, 900);
    return NextResponse.redirect(url);
  } catch (error) {
    console.error("[View] Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
