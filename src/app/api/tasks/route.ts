import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { TaskService } from "@/server/services/task.service";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  try {
    const tasks = status 
      ? await TaskService.getTasksByStatus(session.user.companyId, status)
      : await TaskService.getTasks(session.user.companyId);
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
