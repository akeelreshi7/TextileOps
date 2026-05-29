import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { VendorService } from "@/server/services/vendor.service";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    const vendor = await VendorService.getVendorById(resolvedParams.id, session.user.companyId);
    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    return NextResponse.json(vendor);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    const data = await req.json();
    const vendor = await VendorService.updateVendor(resolvedParams.id, session.user.id, session.user.companyId, data);
    return NextResponse.json(vendor);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    await VendorService.deleteVendor(resolvedParams.id, session.user.id, session.user.companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE Vendor API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
