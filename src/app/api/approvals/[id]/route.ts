import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ApprovalService } from "@/server/services/approval.service";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const resolvedParams = await params;
    const approval = await ApprovalService.getApproval(
      resolvedParams.id,
      session.user.companyId
    );

    if (!approval) {
      return NextResponse.json({ error: "Approval not found" }, { status: 404 });
    }

    // Role-based access checks
    const role = session.user.role?.toUpperCase();
    if (role === "CLIENT_USER") {
      if (approval.clientId !== session.user.clientId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else if (role === "VENDOR_USER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(approval);
  } catch (error) {
    console.error("GET approval error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    const { status, blockedBy, action } = await req.json();

    if (action === 'reminder') {
      const result = await ApprovalService.sendReminder(
        resolvedParams.id,
        session.user.id,
        session.user.companyId
      );
      return NextResponse.json(result);
    }

    if (action === 'viewed') {
      const result = await ApprovalService.markAsViewed(
        resolvedParams.id,
        session.user.name || "Client Buyer"
      );
      return NextResponse.json(result);
    }

    if (blockedBy !== undefined) {
      const updated = await ApprovalService.updateBlockedStatus(
        resolvedParams.id,
        session.user.id,
        session.user.companyId,
        blockedBy
      );
      return NextResponse.json(updated);
    }

    const updated = await ApprovalService.updateStatus(
      resolvedParams.id, 
      session.user.id, 
      session.user.companyId, 
      status
    );
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Approval PATCH error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    const { content, isInternal } = await req.json();
    const comment = await ApprovalService.addComment(
      resolvedParams.id,
      session.user.id,
      session.user.companyId,
      content,
      isInternal
    );
    return NextResponse.json(comment);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
