import { NextResponse } from "next/server";
import { SampleService } from "@/server/services/sample.service";
import { hasPermission } from "@/server/permissions/rbac";
import { withApiGuard } from "@/server/auth/api-guard";

export const GET = withApiGuard(async (req, { companyId }) => {
  try {
    const samples = await SampleService.getSamples(companyId);
    return NextResponse.json(samples);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});

export const POST = withApiGuard(async (req, { companyId, authType, userId, role }) => {
  // If it's a session, we check RBAC.
  if (authType === 'session' && role) {
    if (!hasPermission(role, "CREATE_SAMPLE")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  try {
    const data = await req.json();
    // For API key, we use 'system-api' as the actor. For session, we use the user's ID.
    const actorId = userId || 'system-api'; 
    const sample = await SampleService.createSample(actorId, companyId, data);
    return NextResponse.json(sample, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});
