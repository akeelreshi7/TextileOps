import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { TeamService } from "@/server/services/team.service";

export async function GET(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const member = await TeamService.getMemberById(params.id, session.user.companyId);
    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }
    return NextResponse.json(member);
  } catch (error) {
    console.error("GET Member Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: any }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { role, availability, isActive } = body;

    const result = await TeamService.updateMember(params.id, session.user.companyId, {
      role,
      availability,
      isActive
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("PATCH Member Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
