import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ApprovalService } from "@/server/services/approval.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const approvals = await ApprovalService.getApprovals(session.user.companyId);
    return NextResponse.json(approvals);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
