import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { DocumentService } from '@/server/services/document.service';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ACTIVE';

    const isVendorUser = session.user.role?.toLowerCase() === 'vendor_user';
    const filters: any = { status };
    if (isVendorUser) {
      filters.vendorId = session.user.vendorId;
      filters.visibility = 'VENDOR_VISIBLE';
    }

    const documents = await DocumentService.getDocumentsList(session.user.companyId, filters);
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
    
    // Fallbacks for optional properties
    const payload = {
      name: body.name,
      type: body.type,
      s3Key: body.s3Key || `uploads/${Date.now()}-${body.name}`,
      bucket: body.bucket || 'textileops-docs',
      mimeType: body.mimeType || 'application/pdf',
      sizeBytes: body.sizeBytes || 0,
      visibility: body.visibility,
      checksum: body.checksum || '',
      hash: body.hash || '',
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
