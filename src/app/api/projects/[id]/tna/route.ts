import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const resolvedParams = await params;
    const { milestones } = await req.json(); // Array of milestones: { name, plannedDate, sortOrder }
    
    // Deletes existing template TNA milestones
    await (prisma.tNAMilestone as any).deleteMany({
      where: { projectId: resolvedParams.id }
    });

    const created = await Promise.all(
      milestones.map((m: any, idx: number) => 
        (prisma.tNAMilestone as any).create({
          data: {
            projectId: resolvedParams.id,
            name: m.name,
            plannedDate: new Date(m.plannedDate),
            status: m.status || "upcoming",
            sortOrder: m.sortOrder ?? idx,
          }
        })
      )
    );

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { milestoneId, status, actualDate, delayDays, delayReason } = await req.json();
    
    const milestone = await (prisma.tNAMilestone as any).update({
      where: { id: milestoneId },
      data: {
        status,
        actualDate: actualDate ? new Date(actualDate) : null,
        delayDays: delayDays ?? null,
        delayReason: delayReason ?? null,
      }
    });

    return NextResponse.json(milestone);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
