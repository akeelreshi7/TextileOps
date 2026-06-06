import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { VendorService } from "@/server/services/vendor.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const vendors = await VendorService.getVendors(session.user.companyId);
    return NextResponse.json(vendors);
  } catch (error: any) {
    const message = error?.name === "PlanLimitError" ? error.message : "Internal Server Error";
    const status = error?.name === "PlanLimitError" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const data = await req.json();
    const vendor = await VendorService.createVendor(session.user.id, session.user.companyId, data);
    return NextResponse.json(vendor, { status: 201 });
  } catch (error: any) {
    const message = error?.name === "PlanLimitError" ? error.message : "Internal Server Error";
    const status = error?.name === "PlanLimitError" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
