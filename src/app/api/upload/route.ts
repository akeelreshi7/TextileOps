import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUploadUrl } from "@/server/storage/r2";
import { PlanService } from "@/server/services/plan.service";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  
  const companyId = session.user.companyId;
  if (!companyId) return NextResponse.json({ error: "Company context missing" }, { status: 400 });

  try {
    const { filename, contentType, sizeBytes } = await req.json();
    
    // Check storage limits (everything in R2 counts)
    try {
      // Default to 10MB if client did not specify size
      const fileBytes = typeof sizeBytes === "number" ? sizeBytes : 10 * 1024 * 1024;
      await PlanService.checkStorageLimit(companyId, fileBytes);
    } catch (limitError: any) {
      return NextResponse.json({ error: limitError.message }, { status: 403 });
    }
    
    // Create a unique path
    const path = `uploads/${companyId}/${Date.now()}-${filename}`;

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
