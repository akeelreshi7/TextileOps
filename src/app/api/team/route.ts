import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { TeamService } from "@/server/services/team.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const team = await TeamService.getTeamList(session.user.companyId);
    return NextResponse.json(team);
  } catch (error) {
    console.error("GET Team Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role?.toLowerCase() !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admin role required to invite team members." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { email, role, jobTitle, fullName } = body;
    if (!email || !role) {
      return NextResponse.json({ error: "Email and Role are required" }, { status: 400 });
    }

    const member = await TeamService.inviteMember(email, role, session.user.companyId, session.user.id, jobTitle, fullName);
    return NextResponse.json(member);
  } catch (error: any) {
    console.error("POST Team Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
