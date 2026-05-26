import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { RevisionService } from "@/server/services/revision.service";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const revision = await RevisionService.getRevision(id, session.user.companyId);
    if (!revision) {
      return NextResponse.json({ error: "Revision not found" }, { status: 404 });
    }
    return NextResponse.json(revision);
  } catch (error) {
    console.error("Fetch revision details failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { action, content, isInternal } = await req.json();

    switch (action) {
      case "approve":
        const approved = await RevisionService.approveRevision(id, session.user.id, session.user.companyId);
        return NextResponse.json(approved);

      case "lock":
        const locked = await RevisionService.lockRevision(id, session.user.id, session.user.companyId);
        return NextResponse.json(locked);

      case "restore":
        const restored = await RevisionService.restoreRevision(id, session.user.id, session.user.companyId);
        return NextResponse.json(restored);

      case "comment":
        if (!content) {
          return NextResponse.json({ error: "Comment text is required" }, { status: 400 });
        }
        const comment = await RevisionService.addComment(
          id,
          session.user.id,
          session.user.companyId,
          content,
          isInternal ?? true
        );
        return NextResponse.json(comment);

      default:
        return NextResponse.json({ error: "Invalid action type" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Revision action execution failed:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
