import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { DocumentService } from '@/server/services/document.service';
import { DocumentRepository } from '@/server/repositories/document.repository';
import { logAction } from '@/lib/audit';
import { hasPermission, isSameCompany, canAccessDocument } from '@/server/permissions/rbac';

export async function GET(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const doc = await DocumentService.getDocumentDetails(id, session.user.companyId);
    if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 });

    // Enforce visibility-based access for portal users
    if (!canAccessDocument(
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
      }
    )) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json(doc);
  } catch (error) {
    console.error('GET Document Details Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();

    const newVersion = await DocumentService.createNewVersion(
      id,
      session.user.companyId,
      session.user.id,
      {
        name: body.name,
        s3Key: body.s3Key || `uploads/${Date.now()}-${body.name}`,
        bucket: body.bucket || 'textileops-docs',
        mimeType: body.mimeType || 'application/pdf',
        sizeBytes: body.sizeBytes || 1024 * 102,
        checksum: body.checksum || 'sha256-mock-checksum',
        hash: body.hash || 'mock-hash-123',
      }
    );

    return NextResponse.json(newVersion, { status: 201 });
  } catch (error) {
    console.error('POST New Version Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * DELETE /api/documents/[id]
 *
 * Soft-delete workflow:
 * 1. Authenticate + verify company ownership
 * 2. Check RBAC permission (DELETE_DOCUMENT)
 * 3. Set deletedAt = now() and status = ARCHIVED
 * 4. Write audit log: DOCUMENT_DELETED
 * 5. Do NOT remove R2 object (retained 7 days for recovery)
 */
export async function DELETE(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const companyId = session.user.companyId;

  // ── RBAC: Check delete permission ──────────────────────────────
  if (!hasPermission(session.user.role, 'DELETE_DOCUMENT')) {
    return NextResponse.json(
      { error: 'Insufficient permissions to delete documents' },
      { status: 403 }
    );
  }

  try {
    // ── Load and verify ownership ────────────────────────────────
    const doc = await DocumentRepository.findById(id, companyId);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    if (!isSameCompany(companyId, doc.companyId)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // ── Soft-delete (7-day retention before R2 purge) ────────────
    await DocumentService.softDelete(id, companyId);

    // ── Audit log ────────────────────────────────────────────────
    await logAction(session.user.id, 'DOCUMENT_DELETED', 'Document', id, {
      documentName: doc.name,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
      visibility: doc.visibility,
    });

    return NextResponse.json({
      id,
      status: 'ARCHIVED',
      message: 'Document deleted. It will be permanently removed after 7 days.',
    });
  } catch (error) {
    console.error('DELETE Document Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
