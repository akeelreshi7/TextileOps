import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { DocumentService } from '@/server/services/document.service';

export async function GET(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const doc = await DocumentService.getDocumentDetails(params.id, session.user.companyId);
    if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 });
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
    const body = await req.json();

    const newVersion = await DocumentService.createNewVersion(
      params.id,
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

export async function DELETE(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const doc = await DocumentService.archiveDocument(params.id, session.user.companyId);
    return NextResponse.json(doc);
  } catch (error) {
    console.error('DELETE Document Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
