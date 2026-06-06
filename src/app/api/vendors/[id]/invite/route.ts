import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { inviteVendorUser } from "@/app/actions/vendors";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const resolvedParams = await params;
    const vendorId = resolvedParams.id;
    const body = await req.json();
    const { email, name, notes } = body;

    if (!email || !name) {
      return NextResponse.json({ error: "Missing required fields: email and name are required." }, { status: 400 });
    }

    const result = await inviteVendorUser({
      email,
      name,
      vendorId,
      notes
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("POST Vendor Invite API Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
