import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUploadUrl } from "@/server/storage/r2";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { filename, contentType } = await req.json();
    
    // Create a unique path
    const path = `uploads/${session.user.companyId}/${Date.now()}-${filename}`;

    // Generate a signed URL for uploading to Cloudflare R2
    const uploadUrl = await getUploadUrl(path, contentType);

    return NextResponse.json({ 
      url: uploadUrl, 
      path: path
    });
  } catch (error) {
    console.error("R2 Storage error:", error);
    return NextResponse.json({ error: "Failed to generate upload URL" }, { status: 500 });
  }
}
