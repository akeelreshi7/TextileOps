import { prisma } from "@/server/db/prisma";
import { ApprovalRepository } from "../repositories/approval.repository";
import { AuditService } from "../audit/audit.service";
import { NotificationService } from "./notification.service";
import { sendNotificationEmail } from "@/lib/email";
import { ActorType, EventType, SampleStage } from "@prisma/client";
import type { Prisma } from "@prisma/client";

export const ApprovalService = {
  async getApprovals(companyId: string) {
    return ApprovalRepository.findAll(companyId);
  },

  async getApproval(id: string, companyId: string) {
    return ApprovalRepository.findById(id, companyId);
  },

  async createApproval(
    userId: string,
    companyId: string,
    data: Omit<Prisma.ApprovalUncheckedCreateInput, "companyId"> & { expiresAt?: Date }
  ) {
    // 1. Calculate approvalRound
    const existingCount = await prisma.approval.count({
      where: { sampleId: data.sampleId, companyId }
    });
    const approvalRound = existingCount + 1;

    // 2. Fetch Client to get buyer snapshots
    const client = await prisma.client.findUnique({
      where: { id: data.clientId }
    });

    const vendorCompany = await prisma.company.findUnique({ where: { id: companyId }, select: { name: true }});
    const vendorName = vendorCompany?.name || "TextileOps";

    const buyerNameSnapshot = client?.contactName || client?.name || "Client Buyer";
    const buyerEmailSnapshot = client?.email || null;

    // 3. Expiration date (default 14 days if not provided)
    const expiresAt = data.expiresAt || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    const approval = await prisma.approval.create({
      data: {
        ...data,
        companyId,
        approvalRound,
        buyerNameSnapshot,
        buyerEmailSnapshot,
        expiresAt,
        emailSentAt: new Date(),
        status: "BUYER_PENDING", // Initial active buyer status
      },
      include: {
        sample: true,
        client: true
      }
    });

    await AuditService.log({
      action: "APPROVAL_CREATED",
      entityType: "Approval",
      entityId: approval.id,
      userId,
      details: { sampleId: approval.sampleId, clientId: approval.clientId, round: approvalRound },
    });

    const sample = approval.sample;
    if (sample) {
      // Create Timeline Event for auto approval generation
      await prisma.sampleTimelineEvent.create({
        data: {
          sampleId: sample.id,
          userId: userId || null,
          actorName: "System",
          actorType: ActorType.SYSTEM,
          eventType: EventType.SYSTEM_ACTION,
          action: `Initiated Approval Round ${approvalRound}`,
          previousStage: sample.stage,
          newStage: "BUYER_PENDING",
          comment: `Secure token generated. Sent request to ${buyerNameSnapshot} (${buyerEmailSnapshot || "No email"}).`
        }
      });

      // Update Sample to BUYER_PENDING stage
      await prisma.sample.update({
        where: { id: sample.id },
        data: { stage: "BUYER_PENDING", clientId: approval.clientId }
      });
    }

    // Send email notification to active users, or fallback to the generic client contact email
    const activeUsers = await prisma.user.findMany({
      where: { clientId: approval.clientId, isActive: true }
    });

    try {
      const baseDomain = process.env.NODE_ENV === "production" ? "textileops.com" : "localhost:3000";
      const protocol = process.env.NODE_ENV === "production" ? "https://" : "http://";
      const { sendNewSampleReviewEmail, sendActivateAndReviewEmail } = require('@/lib/email');

      if (activeUsers.length > 0) {
        // 1. Dispatch to all active client users
        for (const user of activeUsers) {
          if (!user.email) continue;
          const portalUrl = `${protocol}clients.${baseDomain}/client/approvals/${approval.id}`;
          await sendNewSampleReviewEmail(
            user.email,
            user.name || buyerNameSnapshot,
            vendorName,
            sample?.name || "Fabric Specifications",
            portalUrl
          );
        }
      } else if (buyerEmailSnapshot) {
        // 2. Fall back to inviting the primary client contact email
        if (client?.acceptedAt) {
          const portalUrl = `${protocol}clients.${baseDomain}/client/approvals/${approval.id}`;
          await sendNewSampleReviewEmail(
            buyerEmailSnapshot,
            buyerNameSnapshot,
            vendorName,
            sample?.name || "Fabric Specifications",
            portalUrl
          );
        } else {
          let invite = await prisma.clientInvitation.findFirst({
            where: { email: buyerEmailSnapshot, acceptedAt: null, expiresAt: { gt: new Date() }, status: "PENDING" }
          });

          let token = invite?.token;
          if (!invite) {
            const crypto = require('crypto');
            token = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
            invite = await prisma.clientInvitation.create({
              data: {
                token: token as string,
                email: buyerEmailSnapshot as string,
                companyId,
                clientId: approval.clientId,
                invitedById: userId,
                expiresAt,
                status: "PENDING"
              }
            });
            
            await prisma.client.update({
              where: { id: approval.clientId },
              data: {
                portalEnabled: true,
                invitedAt: new Date()
              }
            });
          }

          const inviteAndReviewUrl = `${protocol}clients.${baseDomain}/invite/${token}?redirect=/client/approvals/${approval.id}`;
          await sendActivateAndReviewEmail(
            buyerEmailSnapshot,
            buyerNameSnapshot,
            vendorName,
            sample?.name || "Fabric Specifications",
            inviteAndReviewUrl
          );
        }
      }
    } catch (err) {
      console.error("Failed to send approval email to buyer:", err);
    }

    return approval;
  },

  async updateStatus(
    id: string,
    userId: string,
    companyId: string,
    status: string
  ) {
    // 1. Map input status safely
    const statusLower = status.toLowerCase();
    let finalStatus = status as import("@prisma/client").ApprovalStatus;
    let sampleStage: SampleStage | null = null;
    let actionLabel = "";
    let isRevision = false;
    let isApproved = false;
    let isRejected = false;

    if (statusLower === "approved" || statusLower === "fully_approved") {
      finalStatus = "APPROVED";
      sampleStage = "BUYER_APPROVED";
      actionLabel = "Buyer Approved Specifications";
      isApproved = true;
    } else if (statusLower === "revision_requested" || statusLower === "revision_required") {
      finalStatus = "REVISION_REQUESTED";
      sampleStage = "REVISION_REQUIRED";
      actionLabel = "Buyer Revision Requested";
      isRevision = true;
    } else if (statusLower === "rejected") {
      finalStatus = "REJECTED";
      sampleStage = "REJECTED";
      actionLabel = "Buyer Rejected Specifications";
      isRejected = true;
    }

    // 2. Update Approval record status
    const approval = await prisma.approval.update({
      where: { id },
      data: { 
        status: finalStatus,
        ...(isApproved || isRejected || isRevision ? { decisionDate: new Date() } : {})
      },
      include: {
        sample: {
          include: { vendor: true }
        },
        client: true
      }
    });

    await AuditService.log({
      action: "APPROVAL_STATUS_UPDATED",
      entityType: "Approval",
      entityId: approval.id,
      userId,
      details: { status: finalStatus },
    });

    // 3. Automate transitions on Sample
    if (approval && approval.sample && sampleStage) {
      const sample = approval.sample;
      const previousStage = sample.stage;

      let actorName = approval.buyerNameSnapshot || approval.client?.contactName || "Client Buyer";
      let actorType: ActorType = ActorType.BUYER;
      let eventType: EventType = EventType.BUYER_ACTION;

      if (userId && userId !== "system") {
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) {
          actorName = dbUser.name || actorName;
          if (dbUser.role?.toUpperCase() !== "CLIENT") {
            actorType = ActorType.USER;
            eventType = EventType.USER_ACTION;
          }
        }
      }

      // Update Sample stage
      await prisma.sample.update({
        where: { id: sample.id },
        data: { stage: sampleStage }
      });

      // Create Sample Timeline Event
      await prisma.sampleTimelineEvent.create({
        data: {
          sampleId: sample.id,
          userId: userId && userId !== "system" ? userId : null,
          actorName,
          actorType,
          eventType,
          action: actionLabel,
          previousStage,
          newStage: sampleStage,
          comment: `Triggered via approval status update to "${finalStatus}".`
        }
      });

      // Write to system Audit Log
      await AuditService.log({
        action: "SAMPLE_STAGE_CHANGED",
        entityType: "Sample",
        entityId: sample.id,
        userId: userId || "system",
        details: { previousStage, newStage: sampleStage, action: actionLabel, source: "APPROVAL_DECISION" },
      });

      let revisionId: string | undefined;

      // Create SampleRevision if revision requested
      if (isRevision) {
        const nextVersion = await prisma.sampleRevision.count({
          where: { sampleId: sample.id }
        }) + 1;

        const revision = await prisma.sampleRevision.create({
          data: {
            sampleId: sample.id,
            versionNumber: nextVersion,
            note: `Buyer requested revisions on approval: ${approval.id}`,
            reason: `Client decision status: REVISION_REQUESTED`,
            status: "PENDING",
            revisionType: "CLIENT",
            userId: userId && userId !== "system" ? userId : "system",
            composition: sample.composition,
            gsm: sample.gsm,
            color: sample.color,
            weaveType: sample.weaveType,
            finishType: sample.finishType,
            vendor: sample.vendor?.name || null,
            snapshot: sample as any,
            approvalId: approval.id
          }
        });

        revisionId = revision.id;

        await AuditService.log({
          action: "REVISION_CREATED",
          entityType: "SampleRevision",
          entityId: revision.id,
          userId: userId || "system",
          details: { sampleId: sample.id, versionNumber: nextVersion, revisionType: "CLIENT" },
        });
      }

      // Dispatch dynamic internal alerts
      await this.sendInternalBuyerActionAlert(
        approval.id,
        isApproved ? "Approved" : isRevision ? "Requested Revision" : "Rejected",
        `Outcome: ${finalStatus}`,
        revisionId
      );
    }
    
    return approval;
  },

  async markAsViewed(id: string, viewerName: string) {
    const approval = await prisma.approval.findUnique({
      where: { id },
      include: { sample: true }
    });

    if (!approval) throw new Error("Approval not found");

    // Only update viewed status if the approval hasn't already been viewed or decided
    if (!approval.viewedAt && (approval.status === "BUYER_PENDING" || approval.status === "INTERNAL_REVIEW")) {
      const updated = await prisma.approval.update({
        where: { id },
        data: {
          viewedBy: viewerName
        },
        include: { sample: true }
      });

      await AuditService.log({
        action: "APPROVAL_VIEWED",
        entityType: "Approval",
        entityId: id,
        userId: "system",
        details: { viewedBy: viewerName },
      });

      if (approval.sample) {
        await prisma.sampleTimelineEvent.create({
          data: {
            sampleId: approval.sample.id,
            actorName: viewerName,
            actorType: ActorType.BUYER,
            eventType: EventType.BUYER_ACTION,
            action: "Buyer Viewed Specifications",
            newStage: approval.sample.stage,
            previousStage: approval.sample.stage,
            comment: `Viewed via secure link. IP/Session logged.`
          }
        });
      }

      // Send alerts
      await this.sendInternalBuyerActionAlert(
        id,
        "Viewed",
        `Buyer viewed the approval page on client portal.`
      );

      return updated;
    }

    return approval;
  },

  async updateBlockedStatus(
    id: string,
    userId: string,
    companyId: string,
    blockedBy: string | null
  ) {
    const approval = await prisma.approval.update({
      where: { id },
      data: { blockedBy }
    });

    await AuditService.log({
      action: blockedBy ? "APPROVAL_BLOCKED" : "APPROVAL_UNBLOCKED",
      entityType: "Approval",
      entityId: approval.id,
      userId,
      details: { blockedBy },
    });

    return approval;
  },

  async sendReminder(
    id: string,
    userId: string,
    companyId: string
  ) {
    const approval = await prisma.approval.findUnique({
      where: { id },
      include: { sample: true, client: true }
    });
    if (!approval) throw new Error("Approval not found");

    const sample = approval.sample;
    const emailRecipient = approval.buyerEmailSnapshot || approval.client?.email;
    const buyerName = approval.buyerNameSnapshot || approval.client?.contactName || "Client Buyer";

    const vendorCompany = await prisma.company.findUnique({ where: { id: companyId }, select: { name: true }});
    const vendorName = vendorCompany?.name || "TextileOps";

    // Increment count & update date
    const updated = await prisma.approval.update({
      where: { id },
      data: {
        reminderCount: { increment: 1 },
        reminderSentAt: new Date()
      }
    });

    await NotificationService.notify(sample?.userId || userId, "deadline_reminder", {
      title: sample?.name || "Approval Sheet",
      message: `Operational reminder dispatched regarding pending review for "${sample?.name || "fabric spec"}".`,
      entityId: approval.id,
      entityType: "Approval"
    });

    await AuditService.log({
      action: "REMINDER_SENT",
      entityType: "Approval",
      entityId: approval.id,
      userId,
      details: { recipientEmail: emailRecipient, count: updated.reminderCount },
    });

    // Send the reminder email to the buyer
    const activeUsers = await prisma.user.findMany({
      where: { clientId: approval.clientId, isActive: true }
    });

    try {
      const baseDomain = process.env.NODE_ENV === "production" ? "textileops.com" : "localhost:3000";
      const protocol = process.env.NODE_ENV === "production" ? "https://" : "http://";
      const { sendReminderEmail } = require('@/lib/email');
      
      if (activeUsers.length > 0) {
        // 1. Dispatch to all active client users
        for (const user of activeUsers) {
          if (!user.email) continue;
          const targetUrl = `${protocol}clients.${baseDomain}/client/approvals/${approval.id}`;
          await sendReminderEmail(
            user.email,
            user.name || buyerName,
            vendorName,
            sample?.name || "Fabric Specifications",
            targetUrl
          );
        }
      } else if (emailRecipient) {
        // 2. Fall back to generic contact email
        let targetUrl = "";
        if (approval.client?.acceptedAt) {
          targetUrl = `${protocol}clients.${baseDomain}/client/approvals/${approval.id}`;
        } else {
          // If pending, use invitation link with redirect parameter
          let invite = await prisma.clientInvitation.findFirst({
            where: { email: emailRecipient, acceptedAt: null, expiresAt: { gt: new Date() }, status: "PENDING" }
          });
          if (invite) {
            targetUrl = `${protocol}clients.${baseDomain}/invite/${invite.token}?redirect=/client/approvals/${approval.id}`;
          } else {
            targetUrl = `${protocol}clients.${baseDomain}/client/approvals/${approval.id}`;
          }
        }

        await sendReminderEmail(
          emailRecipient,
          buyerName,
          vendorName,
          sample?.name || "Fabric Specifications",
          targetUrl
        );
      }
    } catch (err) {
      console.error("Failed to send reminder email to buyer:", err);
    }

    return updated;
  },

  async addComment(
    approvalId: string,
    userId: string,
    companyId: string,
    content: string,
    isInternal: boolean
  ) {
    const comment = await ApprovalRepository.addComment(approvalId, userId, content, isInternal);

    await AuditService.log({
      action: "APPROVAL_COMMENT_ADDED",
      entityType: "Approval",
      entityId: approvalId,
      userId,
      details: { isInternal },
    });

    // Send comment notifications
    if (!isInternal) {
      const dbUser = await prisma.user.findUnique({ where: { id: userId } });
      const isClientUser = dbUser?.role?.toUpperCase() === "CLIENT";

      if (isClientUser) {
        const buyerName = dbUser.name || "Client Buyer";
        await this.sendInternalBuyerActionAlert(
          approvalId,
          "Commented",
          `"${buyerName}" added a comment: "${content}"`
        );
      }
    }

    return comment;
  },

  async sendInternalBuyerActionAlert(
    approvalId: string,
    actionType: "Viewed" | "Approved" | "Requested Revision" | "Rejected" | "Commented",
    detailsText: string,
    revisionId?: string
  ) {
    const approval = await prisma.approval.findUnique({
      where: { id: approvalId },
      include: {
        sample: {
          include: { project: true }
        },
        client: true
      }
    });

    if (!approval) return;

    const sample = approval.sample;
    const client = approval.client;
    const buyerName = approval.buyerNameSnapshot || client?.contactName || "Client Buyer";

    // Gather recipients
    const recipientIds = new Set<string>();
    
    // 1. Sample creator
    if (sample?.userId) recipientIds.add(sample.userId);
    
    // 2. Assigned Coordinator (Project coordinator)
    if (sample?.project?.coordinatorId) recipientIds.add(sample.project.coordinatorId);
    
    // 3. Client coordinator
    if (client?.coordinatorId) recipientIds.add(client.coordinatorId);

    // 4. Fallback: all admin/coordinators of company
    const companyUsers = await prisma.user.findMany({
      where: {
        companyId: approval.companyId,
        role: { in: ["ADMIN", "COORDINATOR"] }
      }
    });
    for (const u of companyUsers) {
      recipientIds.add(u.id);
    }

    const appUrl = `${process.env.NEXTAUTH_URL}/approvals/${approval.id}`;
    const sampleUrl = sample ? `${process.env.NEXTAUTH_URL}/samples/${sample.id}` : "#";
    const revisionUrl = revisionId ? `${process.env.NEXTAUTH_URL}/revisions/${revisionId}` : undefined;

    const actionTitle = `Buyer ${actionType}: ${sample?.name || "Approval Request"}`;
    const actionMessage = `Buyer "${buyerName}" has ${actionType.toLowerCase()} sample "${sample?.name || "Specifications"}".\nDetails: ${detailsText}`;

    for (const rId of recipientIds) {
      // In-app Notification
      await NotificationService.notify(rId, "approval_request", {
        title: actionTitle,
        message: actionMessage,
        entityId: approval.id,
        entityType: "Approval"
      }).catch(err => console.error("Notification Error:", err));

      // Email Notification
      const dbUser = await prisma.user.findUnique({ where: { id: rId } });
      if (dbUser?.email) {
        let linksHtml = `<p>Links:<br/>- <a href="${appUrl}">View Approval</a>`;
        if (sample) {
          linksHtml += `<br/>- <a href="${sampleUrl}">View Sample</a>`;
        }
        if (revisionUrl) {
          linksHtml += `<br/>- <a href="${revisionUrl}">View Revision</a>`;
        }
        linksHtml += `</p>`;

        await sendNotificationEmail(
          dbUser.email,
          actionTitle,
          `<p>${actionMessage}</p>${linksHtml}`,
          appUrl,
          "notifications"
        ).catch(err => console.error("Email Error:", err));
      }
    }
  },

  // Retain for compatibility with existing code
  async advanceStep(
    approvalId: string,
    currentStepId: string,
    userId: string,
    companyId: string,
    notes?: string
  ) {
    const approval = await ApprovalRepository.findById(approvalId, companyId) as any;
    if (!approval) throw new Error("Approval not found");

    const currentIndex = approval.steps.findIndex((s: any) => s.id === currentStepId);
    if (currentIndex === -1) throw new Error("Step not found");

    const nextStep = approval.steps[currentIndex + 1];
    await ApprovalRepository.updateStep(currentStepId, "completed", notes);

    if (nextStep) {
      await ApprovalRepository.updateStep(nextStep.id, "active");
      await ApprovalRepository.update(approvalId, companyId, { status: `step_${nextStep.stepOrder}` } as any);
    } else {
      await this.updateStatus(approvalId, userId, companyId, "APPROVED");
    }
  },

  async reject(
    approvalId: string,
    stepId: string,
    userId: string,
    companyId: string,
    reason: string
  ) {
    await ApprovalRepository.updateStep(stepId, "rejected", reason);
    await this.updateStatus(approvalId, userId, companyId, "REVISION_REQUESTED");
  }
};
