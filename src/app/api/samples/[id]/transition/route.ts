import { NextResponse } from "next/server";
import { withApiGuard } from "@/server/auth/api-guard";
import { prisma } from "@/server/db/prisma";
import { ApprovalService } from "@/server/services/approval.service";
import { AuditService } from "@/server/audit/audit.service";
import { ClientService } from "@/server/services/client.service";
import { SampleStage, ActorType, EventType } from "@prisma/client";

export const POST = withApiGuard(async (req, { companyId, userId, role: userRole, params }) => {
  try {
    const sampleId = params?.id as string;
    const body = await req.json();
    const { action, comment } = body;

    const sample = await prisma.sample.findUnique({
      where: { id: sampleId, companyId },
      include: { 
        project: true,
        user: true,
      }
    });

    if (!sample) {
      return NextResponse.json({ error: "Sample not found" }, { status: 404 });
    }

    const previousStage = sample.stage;
    let newStage = previousStage;
    let actionLabel = "";
    let finalClientId: string | undefined = undefined;
    let actorType: ActorType = ActorType.USER;
    let eventType: EventType = EventType.USER_ACTION;
    let actorName = sample.user?.name || "Coordinator";

    // Fetch user details for actorName
    if (userId) {
      const dbUser = await prisma.user.findUnique({ where: { id: userId } });
      if (dbUser?.name) actorName = dbUser.name;
    }

    const role = userRole?.toUpperCase();

    // Workflow Actions validations and transitions
    switch (action) {
      case "SUBMIT_TO_INTERNAL_QC":
        if (previousStage !== SampleStage.DRAFT) {
          return NextResponse.json({ error: `Cannot submit to internal QC from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.INTERNAL_QC;
        actionLabel = "Submitted Spec to Internal QC";
        break;

      case "APPROVE_QC":
        if (role !== "COORDINATOR" && role !== "QA" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Only Coordinator, QA or Admin roles can approve QC" }, { status: 403 });
        }
        if (previousStage !== SampleStage.INTERNAL_QC) {
          return NextResponse.json({ error: `Cannot approve QC from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.QA_REVIEW;
        actionLabel = "Approved Internal QC";
        break;

      case "REQUEST_CORRECTIONS":
        if (role !== "COORDINATOR" && role !== "QA" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Only Coordinator, QA or Admin roles can request corrections" }, { status: 403 });
        }
        if (previousStage !== SampleStage.INTERNAL_QC) {
          return NextResponse.json({ error: `Cannot request corrections from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.DRAFT;
        actionLabel = "Requested Spec Corrections";
        break;

      case "PASS_QA":
        if (role !== "QA" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Only QA or Admin roles can pass QA" }, { status: 403 });
        }
        if (previousStage !== SampleStage.QA_REVIEW) {
          return NextResponse.json({ error: `Cannot pass QA from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.READY_TO_SEND;
        actionLabel = "Passed Fabric QA Inspection";
        break;

      case "FAIL_QA":
        if (role !== "QA" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Only QA or Admin roles can fail QA" }, { status: 403 });
        }
        if (previousStage !== SampleStage.QA_REVIEW) {
          return NextResponse.json({ error: `Cannot fail QA from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.DRAFT;
        actionLabel = "Failed Fabric QA Inspection";
        break;

      case "SEND_TO_BUYER":
        if (previousStage !== SampleStage.READY_TO_SEND) {
          return NextResponse.json({ error: `Cannot send to buyer from stage ${previousStage}` }, { status: 400 });
        }
        
        // 1. Prevent duplicate active approval requests
        const activeApproval = await prisma.approval.findFirst({
          where: { 
            sampleId, 
            companyId,
            status: { in: ["INTERNAL_REVIEW" as any, "BUYER_PENDING" as any, "STEP_1" as any, "STEP_2" as any, "STEP_3" as any] }
          }
        });
        if (activeApproval) {
          return NextResponse.json({ error: "Block: An active approval request already exists for this sample." }, { status: 400 });
        }

        // 2. Resolve Client ID (existing or create new)
        finalClientId = body.clientId;

        if (!finalClientId && body.newClientName) {
          // Create new client using the client service
          const newClient = await ClientService.createClient(
            userId || 'system',
            companyId,
            {
              name: body.newClientName,
              contactName: body.contactName,
              email: body.email,
              portalEnabled: true,
              industry: body.jobTitle || "Textile Partner",
              status: "ACTIVE",
            } as any
          );
          finalClientId = newClient.id;
        }

        if (!finalClientId) {
          return NextResponse.json({ error: "Client is required to send to buyer." }, { status: 400 });
        }

        // 3. Transition Sample
        newStage = SampleStage.BUYER_PENDING;
        actionLabel = "Sent to Buyer for Approval";

        // 4. Create a fresh Approval record (keep full approval history)
        const clientToken = `tok_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;
        const expiresAt = body.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

        const approval = await ApprovalService.createApproval(
          userId || 'system',
          companyId,
          {
            sampleId,
            clientId: finalClientId,
            status: "BUYER_PENDING" as any,
            clientToken,
            deadline: body.deadline ? new Date(body.deadline) : null,
            expiresAt
          }
        );

        // 5. Log the timeline event of system creating approval link
        await prisma.sampleTimelineEvent.create({
          data: {
            sampleId,
            actorName: "System",
            actorType: ActorType.SYSTEM,
            eventType: EventType.SYSTEM_ACTION,
            action: "Generated Secure Client Sign-Off Link",
            comment: `Approval record initialized (Round ${approval.approvalRound}). Secure Token: ${clientToken.slice(0, 8)}...`,
            newStage: SampleStage.BUYER_PENDING,
            previousStage
          }
        });
        break;

      case "RESUBMIT_REVISION":
        if (previousStage !== SampleStage.REVISION_REQUIRED) {
          return NextResponse.json({ error: `Cannot resubmit from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.READY_TO_SEND;
        actionLabel = "Resubmitted Specifications Revision";
        break;

      case "START_PRODUCTION_PLANNING":
        if (role !== "COORDINATOR" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Only Coordinator or Admin roles can start production planning" }, { status: 403 });
        }
        if (previousStage !== SampleStage.BUYER_APPROVED) {
          return NextResponse.json({ error: `Cannot start planning from stage ${previousStage}` }, { status: 400 });
        }
        newStage = SampleStage.PRODUCTION_PLANNING;
        actionLabel = "Started Production Planning";
        break;

      case "RELEASE_TO_VENDOR":
        if (role !== "COORDINATOR" && role !== "ADMIN") {
          return NextResponse.json({ error: "Forbidden: Only Coordinator or Admin roles can release to vendor" }, { status: 403 });
        }
        if (previousStage !== SampleStage.PRODUCTION_READY) {
          return NextResponse.json({ error: `Cannot release to vendor from stage ${previousStage}` }, { status: 400 });
        }
        
        // Find the pending PO
        const pendingPo = await prisma.productionOrder.findFirst({
          where: { sampleId, companyId, status: "VENDOR_ASSIGNED" }
        });
        
        if (!pendingPo) {
          return NextResponse.json({ error: "No Production Order found with a vendor assigned for this sample." }, { status: 400 });
        }

        // Update PO to RELEASED
        await prisma.productionOrder.update({
          where: { id: pendingPo.id },
          data: { status: "RELEASED" }
        });

        newStage = SampleStage.PRODUCTION_ORDER_CREATED;
        actionLabel = `Released PO ${pendingPo.poNumber} To Vendor`;
        break;

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Save Stage changes in Sample
    const updatedSample = await prisma.sample.update({
      where: { id: sampleId },
      data: { 
        stage: newStage,
        ...(finalClientId ? { clientId: finalClientId } : {})
      }
    });

    // Create Sample Timeline Event
    const timelineEvent = await prisma.sampleTimelineEvent.create({
      data: {
        sampleId,
        userId: userId || null,
        actorName,
        actorType,
        eventType,
        action: actionLabel,
        previousStage,
        newStage,
        comment: comment || null,
      }
    });

    // Write to central Audit Log
    await AuditService.log({
      action: 'SAMPLE_STAGE_CHANGED',
      entityType: 'Sample',
      entityId: sampleId,
      userId: userId || 'system',
      details: { previousStage, newStage, action: actionLabel, comment },
    });

    return NextResponse.json({ success: true, sample: updatedSample, timelineEvent });
  } catch (error: any) {
    console.error("Transition API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
});
