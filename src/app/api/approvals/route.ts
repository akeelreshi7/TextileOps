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

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { sampleId, clientId, deadline } = await req.json();
    if (!sampleId || !clientId) {
      return NextResponse.json({ error: "Sample and Client are required" }, { status: 400 });
    }

    // Generate a random clientToken for secure client portal access
    const clientToken = `tok_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;

    const approval = await ApprovalService.createApproval(
      session.user.id,
      session.user.companyId,
      {
        sampleId,
        clientId,
        status: "internal_review",
        deadline: deadline ? new Date(deadline) : null,
        clientToken,
      }
    );

    return NextResponse.json(approval, { status: 201 });
  } catch (error) {
    console.error("Create approval failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
