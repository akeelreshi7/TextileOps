import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { RevisionService } from "@/server/services/revision.service";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const sampleId = searchParams.get("sampleId") || undefined;
  const status = searchParams.get("status") || undefined;
  const revisionType = searchParams.get("revisionType") || undefined;

  try {
    const revisions = await RevisionService.getRevisions(session.user.companyId, {
      sampleId,
      status,
      revisionType,
    });
    return NextResponse.json(revisions);
  } catch (error) {
    console.error("Fetch revisions failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.companyId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (!body.sampleId || !body.note || !body.revisionType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const revision = await RevisionService.createRevision(
      session.user.id,
      session.user.companyId,
      {
        sampleId: body.sampleId,
        note: body.note,
        reason: body.reason,
        revisionType: body.revisionType,
        composition: body.composition,
        gsm: body.gsm ? parseInt(body.gsm, 10) : undefined,
        color: body.color,
        weaveType: body.weaveType,
        finishType: body.finishType,
        vendor: body.vendor,
        images: body.images || [],
        snapshot: body.snapshot,
        approvalId: body.approvalId,
        basedOnRevisionId: body.basedOnRevisionId,
      }
    );

    return NextResponse.json(revision, { status: 201 });
  } catch (error) {
    console.error("Create revision failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
