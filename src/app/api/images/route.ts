import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getSignedDownloadUrlByKey } from "@/server/storage/r2";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.user.companyId;
  if (!companyId) {
    return NextResponse.json({ error: "Company context missing" }, { status: 400 });
  }

  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");

  if (!key) {
    return NextResponse.json({ error: "Image key is required" }, { status: 400 });
  }

  // Security: Ensure tenant isolation
  // R2 keys always start with `documents/[companyId]/`
  if (!key.startsWith(`documents/${companyId}/`)) {
    return NextResponse.json(
      { error: "Forbidden: You do not have access to this image." },
      { status: 403 }
    );
  }

  try {
    // Generate a temporary 1-hour presigned URL to R2
    const signedUrl = await getSignedDownloadUrlByKey(key, 3600);
    
    // Redirect the browser directly to the authenticated R2 URL.
    // This allows seamless integration into <img src="..." /> tags.
    return NextResponse.redirect(signedUrl, 302);
  } catch (error: any) {
    console.error("[Image Proxy Error]", error);
    return NextResponse.json(
      { error: "Failed to load image" },
      { status: 500 }
    );
  }
}
