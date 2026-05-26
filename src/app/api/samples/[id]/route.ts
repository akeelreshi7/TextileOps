import { NextResponse } from "next/server";
import { SampleService } from "@/server/services/sample.service";
import { withApiGuard } from "@/server/auth/api-guard";

export const GET = withApiGuard(async (req, { companyId, params }) => {
  try {
    const id = params?.id as string;
    const sample = await SampleService.getSampleById(id, companyId);
    if (!sample) return NextResponse.json({ error: "Sample not found" }, { status: 404 });
    return NextResponse.json(sample);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});

export const PATCH = withApiGuard(async (req, { companyId, userId, params }) => {
  try {
    const id = params?.id as string;
    const data = await req.json();
    const sample = await SampleService.updateSample(id, userId || 'system', companyId, data);
    return NextResponse.json(sample);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});

export const DELETE = withApiGuard(async (req, { companyId, userId, params }) => {
  try {
    const id = params?.id as string;
    await SampleService.archiveSample(id, userId || 'system', companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});
