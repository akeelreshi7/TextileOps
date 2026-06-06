import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { randomUUID } from 'crypto';
import { uploadFile, BUCKET } from '@/server/storage/r2';
import { DocumentService } from '@/server/services/document.service';
import { logAction } from '@/lib/audit';

const ALLOWED_MIME_TYPES = new Map([
  ["application/pdf", ".pdf"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["text/csv", ".csv"],
  ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".xlsx"],
  ["application/vnd.ms-excel", ".xls"],
]);

const MAX_FILE_SIZE = 1 * 1024 * 1024 * 1024; // 1GB limit

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.user.companyId;

  try {
    const filename = req.headers.get("X-File-Name");
    const contentType = req.headers.get("X-File-Type");
    const sizeBytesStr = req.headers.get("X-File-Size");
    
    if (!filename || !contentType || !sizeBytesStr) {
      return NextResponse.json({ error: "Missing required file headers" }, { status: 400 });
    }

    const sizeBytes = parseInt(sizeBytesStr, 10);

    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json(
        { error: "Unsupported file type" },
        { status: 400 }
      );
    }

    if (sizeBytes > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File exceeds 1GB limit" },
        { status: 413 }
      );
    }

    // Read the file as an array buffer from the raw request body
    const arrayBuffer = await req.arrayBuffer();
    if (arrayBuffer.byteLength === 0) {
      return NextResponse.json({ error: "Empty file body" }, { status: 400 });
    }
    const buffer = Buffer.from(arrayBuffer);

    // Generate UUID-based R2 key
    const uuid = randomUUID();
    const extension = ALLOWED_MIME_TYPES.get(contentType) || "";
    const r2Key = `documents/${companyId}/${uuid}${extension}`;

    // Upload directly to R2 from the server, bypassing CORS!
    await uploadFile(r2Key, buffer, contentType);

    // Extract optional metadata from headers
    const type = req.headers.get("X-Meta-type") || "OTHER";
    const visibility = req.headers.get("X-Meta-visibility") || "INTERNAL";
    const sampleId = req.headers.get("X-Meta-sampleId");
    const projectId = req.headers.get("X-Meta-projectId");
    const vendorId = req.headers.get("X-Meta-vendorId");
    const taskId = req.headers.get("X-Meta-taskId");

    // Create the DB record
    const doc = await DocumentService.createDocument(
      companyId,
      session.user.id,
      {
        name: filename,
        type,
        s3Key: r2Key,
        bucket: BUCKET,
        mimeType: contentType,
        sizeBytes,
        visibility,
        checksum: "", 
        hash: "",
        sampleId: sampleId || undefined,
        projectId: projectId || undefined,
        vendorId: vendorId || undefined,
        taskId: taskId || undefined,
      }
    );

    // Audit log
    await logAction(
      session.user.id,
      "DOCUMENT_UPLOADED",
      "Document",
      doc.id,
      {
        filename,
        mimeType: contentType,
        sizeBytes,
        visibility,
        projectId,
        sampleId,
        vendorId,
        taskId,
      }
    );

    // Return the document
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
        s3Key: doc.s3Key,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[Upload Error]", error);
    return NextResponse.json(
      { error: error.message || "Internal server error during upload" },
      { status: 500 }
    );
  }
}
