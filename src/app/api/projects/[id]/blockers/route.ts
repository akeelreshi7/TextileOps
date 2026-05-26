import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    const { blockerType, description, severity } = await req.json();
    
    const blocker = await (prisma.productionBlocker as any).create({
      data: {
        projectId: resolvedParams.id,
        blockerType,
        description,
        severity: severity || "warning",
      }
    });

    return NextResponse.json(blocker, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { blockerId, isResolved } = await req.json();
    
    const blocker = await (prisma.productionBlocker as any).update({
      where: { id: blockerId },
      data: {
        isResolved,
        resolvedAt: isResolved ? new Date() : null,
        resolvedBy: isResolved ? session.user.name : null,
      }
    });

    return NextResponse.json(blocker);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
