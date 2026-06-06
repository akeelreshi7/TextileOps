import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ProjectService } from "@/server/services/project.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const projects = await ProjectService.getProjects(session.user.companyId);
    return NextResponse.json(projects);
  } catch (error: any) {
    const message = error?.name === "PlanLimitError" ? error.message : "Internal Server Error";
    const status = error?.name === "PlanLimitError" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const project = await ProjectService.createProject(
      session.user.id,
      session.user.companyId,
      body
    );
    return NextResponse.json(project, { status: 201 });
  } catch (error: any) {
    console.error("POST Project Error:", error);
    return NextResponse.json({ error: error.message || "Failed to create project" }, { status: 500 });
  }
}
