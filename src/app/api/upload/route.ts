import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { filename, contentType } = await req.json();
    const supabase = getSupabaseAdmin();
    
    // Create a unique path
    const path = `uploads/${session.user.companyId}/${Date.now()}-${filename}`;
    const bucket = process.env.SUPABASE_BUCKET || "textileops-storage";

    // Generate a signed URL for uploading
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUploadUrl(path);

    if (error) throw error;

    return NextResponse.json({ 
      url: data.signedUrl, 
      path: path,
      token: data.token // Some Supabase versions return a token for the upload header
    });
  } catch (error) {
    console.error("Supabase Storage error:", error);
    return NextResponse.json({ error: "Failed to generate upload URL" }, { status: 500 });
  }
}
