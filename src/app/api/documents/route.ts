import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { DocumentService } from '@/server/services/document.service';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ACTIVE';
    const documents = await DocumentService.getDocumentsList(session.user.companyId, { status });
    return NextResponse.json(documents);
  } catch (error) {
    console.error('GET Documents Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    
    // Auto-mock R2 storage properties if not provided
    const payload = {
      name: body.name,
      type: body.type,
      s3Key: body.s3Key || `uploads/${Date.now()}-${body.name}`,
      bucket: body.bucket || 'textileops-docs',
      mimeType: body.mimeType || 'application/pdf',
      sizeBytes: body.sizeBytes || 1024 * 102,
      visibility: body.visibility,
      checksum: body.checksum || 'sha256-mock-checksum',
      hash: body.hash || 'mock-hash-123',
      sampleId: body.sampleId,
      projectId: body.projectId,
      approvalId: body.approvalId,
      revisionId: body.revisionId,
      vendorId: body.vendorId
    };

    const doc = await DocumentService.createDocument(
      session.user.companyId,
      session.user.id,
      payload
    );

    return NextResponse.json(doc, { status: 201 });
  } catch (error) {
    console.error('POST Document Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
