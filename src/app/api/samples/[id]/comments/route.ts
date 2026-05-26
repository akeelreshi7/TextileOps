import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { withApiGuard } from "@/server/auth/api-guard";
import { AuditService } from "@/server/audit/audit.service";

export const POST = withApiGuard(async (req, { companyId, userId, params }) => {
  try {
    const sampleId = params?.id as string;
    const { content, isInternal } = await req.json();

    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        isInternal: isInternal ?? true,
        sampleId,
        userId: userId || 'system',
      },
      include: {
        user: true,
      },
    });

    // Log the event in the Audit Log timeline
    await AuditService.log({
      action: "ADD_COMMENT",
      entityType: "Sample",
      entityId: sampleId,
      userId: userId || 'system',
      details: { commentId: comment.id, isInternal },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Failed to add comment:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});
