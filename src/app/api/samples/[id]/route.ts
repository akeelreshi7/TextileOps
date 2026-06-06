import { NextResponse } from "next/server";
import { SampleService } from "@/server/services/sample.service";
import { withApiGuard } from "@/server/auth/api-guard";
import { prisma } from "@/server/db/prisma";
import { ActorType, EventType, SampleStage } from "@prisma/client";
import { AuditService } from "@/server/audit/audit.service";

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

const SPEC_FIELDS = [
  "name",
  "type",
  "composition",
  "color",
  "gsm",
  "width",
  "finish",
  "sku",
  "weaveType",
  "finishType",
  "pattern",
  "sampleType",
  "knitType",
  "yarnCount",
  "yarnType",
  "shrinkageWarp",
  "shrinkageWeft",
  "stretchPercent",
  "fabricConstruction",
  "dyeLot",
  "pantoneRef",
  "colorRef",
  "washTreatment",
  "supplierBatch",
];

export const PATCH = withApiGuard(async (req, { companyId, userId, params }) => {
  try {
    const id = params?.id as string;
    const data = await req.json();

    // 1. Fetch sample to check its stage
    const sample = await prisma.sample.findUnique({
      where: { id, companyId },
      include: { vendor: true }
    });

    if (!sample) {
      return NextResponse.json({ error: "Sample not found" }, { status: 404 });
    }

    const isSpecModified = Object.keys(data).some(key => SPEC_FIELDS.includes(key));

    if (sample.stage === SampleStage.PRODUCTION_READY && isSpecModified) {
      // Create a snapshot (SampleRevision) of the current state BEFORE editing
      const nextVersion = await prisma.sampleRevision.count({
        where: { sampleId: sample.id }
      }) + 1;

      const revision = await prisma.sampleRevision.create({
        data: {
          sampleId: sample.id,
          versionNumber: nextVersion,
          note: `Specifications revised post-production. Original production-ready snapshot.`,
          reason: `Post-production specifications modification.`,
          status: 'APPROVED',
          revisionType: 'PRODUCTION',
          userId: userId || 'system',
          composition: sample.composition,
          gsm: sample.gsm,
          color: sample.color,
          weaveType: sample.weaveType,
          finishType: sample.finishType,
          vendor: sample.vendor?.name || null,
          snapshot: sample as any,
        }
      });

      await AuditService.log({
        action: 'REVISION_CREATED',
        entityType: 'SampleRevision',
        entityId: revision.id,
        userId: userId || 'system',
        details: { sampleId: sample.id, versionNumber: nextVersion, revisionType: 'PRODUCTION' },
      });

      // Force stage to DRAFT in the update
      data.stage = SampleStage.DRAFT;

      // Update Sample parameters
      const updatedSample = await SampleService.updateSample(id, userId || 'system', companyId, data);

      // Fetch user name
      let actorName = "Coordinator";
      if (userId) {
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser?.name) actorName = dbUser.name;
      }

      // Log timeline event
      await prisma.sampleTimelineEvent.create({
        data: {
          sampleId: sample.id,
          userId: userId || null,
          actorName,
          actorType: ActorType.USER,
          eventType: EventType.USER_ACTION,
          action: "Specifications Revised (Post-Production)",
          previousStage: SampleStage.PRODUCTION_READY,
          newStage: SampleStage.DRAFT,
          comment: "Specifications changed after production release. Stage reset to Draft."
        }
      });

      // Log sample stage change
      await AuditService.log({
        action: 'SAMPLE_STAGE_CHANGED',
        entityType: 'Sample',
        entityId: sample.id,
        userId: userId || 'system',
        details: { previousStage: SampleStage.PRODUCTION_READY, newStage: SampleStage.DRAFT, action: "Specifications Revised (Post-Production)" },
      });

      return NextResponse.json(updatedSample);
    }

    // Normal path when NOT production ready
    const updatedSample = await SampleService.updateSample(id, userId || 'system', companyId, data);
    return NextResponse.json(updatedSample);
  } catch (error: any) {
    console.error("PATCH Sample Error:", error);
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
