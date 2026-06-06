/**
 * SubscriptionService — Trial lifecycle & Paddle billing state management.
 *
 * Handles:
 * - Trial creation (at registration)
 * - Trial expiration (by cron)
 * - Plan upgrade (during or after trial)
 * - Paddle webhook events
 * - 45-day retention expiry & workspace deletion scheduling
 */

import { prisma } from "../db/prisma";
import type { PlanType } from "@prisma/client";

// ─── Constants ───────────────────────────────────────────────────

const TRIAL_DURATION_DAYS = 7;
const RETENTION_DAYS = 45;

// ─── Service ─────────────────────────────────────────────────────

export const SubscriptionService = {
  /**
   * Create a trial subscription for a newly registered company.
   * Called inside the registration transaction.
   */
  async createTrialSubscription(
    companyId: string,
    tx?: any // Prisma transaction client
  ) {
    const db = tx || prisma;
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000);

    const subscription = await db.subscription.create({
      data: {
        companyId,
        plan: "TRIAL",
        status: "TRIAL_ACTIVE",
        startedAt: now,
        trialStartedAt: now,
        trialEndsAt,
      },
    });

    // Also create UsageMetrics
    await db.usageMetrics.create({
      data: { companyId },
    });

    return subscription;
  },

  /**
   * Find and expire all trials whose trialEndsAt has passed.
   * Called by the trial-expiration cron job.
   * Returns the number of trials expired.
   */
  async expireTrials(): Promise<number> {
    const now = new Date();
    const deletionScheduledAt = new Date(now.getTime() + RETENTION_DAYS * 24 * 60 * 60 * 1000);

    // Find companies that are TRIAL_ACTIVE but past their trial end date
    const expiredCompanies = await prisma.company.findMany({
      where: {
        status: "TRIAL_ACTIVE",
        trialEndsAt: { lt: now },
      },
      select: { id: true },
    });

    if (expiredCompanies.length === 0) return 0;

    const companyIds = expiredCompanies.map((c) => c.id);

    // Batch update companies
    await prisma.company.updateMany({
      where: { id: { in: companyIds } },
      data: {
        status: "TRIAL_EXPIRED",
        trialExpiredAt: now,
        deletionScheduledAt,
      },
    });

    // Batch update subscriptions
    await prisma.subscription.updateMany({
      where: { companyId: { in: companyIds }, status: "TRIAL_ACTIVE" },
      data: {
        status: "TRIAL_EXPIRED",
        trialExpiredAt: now,
        deletionScheduledAt,
      },
    });

    console.log(`[SubscriptionService] Expired ${companyIds.length} trials`);
    return companyIds.length;
  },

  /**
   * Upgrade a company's plan.
   * Works for both trial upgrades and plan changes on active subscriptions.
   * Clears deletion schedule and restores workspace access.
   */
  async upgradePlan(
    companyId: string,
    newPlan: PlanType,
    paddleData?: {
      paddleCustomerId?: string;
      paddleSubscriptionId?: string;
      currentPeriodStart?: Date;
      currentPeriodEnd?: Date;
    }
  ): Promise<void> {
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      // Update company
      await tx.company.update({
        where: { id: companyId },
        data: {
          plan: newPlan,
          status: "ACTIVE",
          trialExpiredAt: null,
          deletionScheduledAt: null,
        },
      });

      // Update or create subscription
      const existingSub = await tx.subscription.findUnique({
        where: { companyId },
      });

      if (existingSub) {
        await tx.subscription.update({
          where: { companyId },
          data: {
            plan: newPlan,
            status: "ACTIVE",
            deletionScheduledAt: null,
            ...(paddleData?.paddleCustomerId && {
              provider: "paddle",
              paddleCustomerId: paddleData.paddleCustomerId,
            }),
            ...(paddleData?.paddleSubscriptionId && {
              paddleSubscriptionId: paddleData.paddleSubscriptionId,
            }),
            ...(paddleData?.currentPeriodStart && {
              currentPeriodStart: paddleData.currentPeriodStart,
            }),
            ...(paddleData?.currentPeriodEnd && {
              currentPeriodEnd: paddleData.currentPeriodEnd,
            }),
          },
        });
      } else {
        await tx.subscription.create({
          data: {
            companyId,
            plan: newPlan,
            status: "ACTIVE",
            startedAt: now,
            ...(paddleData?.paddleCustomerId && {
              provider: "paddle",
              paddleCustomerId: paddleData.paddleCustomerId,
            }),
            ...(paddleData?.paddleSubscriptionId && {
              paddleSubscriptionId: paddleData.paddleSubscriptionId,
            }),
            ...(paddleData?.currentPeriodStart && {
              currentPeriodStart: paddleData.currentPeriodStart,
            }),
            ...(paddleData?.currentPeriodEnd && {
              currentPeriodEnd: paddleData.currentPeriodEnd,
            }),
          },
        });
      }
    });

    console.log(`[SubscriptionService] Upgraded company ${companyId} to ${newPlan}`);
  },

  // ─── Paddle Webhook Handlers ────────────────────────────────

  /**
   * Handle new subscription created from Paddle.
   */
  async handleSubscriptionCreated(paddleData: {
    subscriptionId: string;
    customerId: string;
    status?: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    customData?: any;
    planId?: string | null;
  }): Promise<void> {
    if (!paddleData.customData?.companyId) {
      console.warn(`[SubscriptionService] Subscription created without customData.companyId: ${paddleData.subscriptionId}`);
      return;
    }

    const companyId = paddleData.customData.companyId;
    const planId = paddleData.planId || paddleData.customData.planId || "STARTER";

    await prisma.$transaction(async (tx) => {
      const existingSub = await tx.subscription.findUnique({ where: { companyId } });

      if (existingSub) {
        await tx.subscription.update({
          where: { companyId },
          data: {
            plan: planId,
            paddleSubscriptionId: paddleData.subscriptionId,
            paddleCustomerId: paddleData.customerId,
            ...(paddleData.currentPeriodStart && {
              currentPeriodStart: new Date(paddleData.currentPeriodStart),
            }),
            ...(paddleData.currentPeriodEnd && {
              currentPeriodEnd: new Date(paddleData.currentPeriodEnd),
            }),
          },
        });
        
        await tx.company.update({
          where: { id: companyId },
          data: { plan: planId as any },
        });
      } else {
        await tx.subscription.create({
          data: {
            companyId,
            plan: planId,
            status: "TRIAL_ACTIVE",
            paddleSubscriptionId: paddleData.subscriptionId,
            paddleCustomerId: paddleData.customerId,
            ...(paddleData.currentPeriodStart && {
              currentPeriodStart: new Date(paddleData.currentPeriodStart),
            }),
            ...(paddleData.currentPeriodEnd && {
              currentPeriodEnd: new Date(paddleData.currentPeriodEnd),
            }),
          },
        });
        
        await tx.company.update({
          where: { id: companyId },
          data: { plan: planId as any },
        });
      }
    });
  },

  /**
   * Handle successful payment from Paddle.
   * Updates subscription status and billing period.
   */
  async handlePaymentSucceeded(paddleData: {
    subscriptionId: string;
    customerId: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    customData?: any;
    planId?: string | null;
  }): Promise<void> {
    let sub = await prisma.subscription.findUnique({
      where: { paddleSubscriptionId: paddleData.subscriptionId },
    });

    if (!sub && paddleData.customData?.companyId) {
      // Fallback: If subscription not yet mapped, find by companyId and update it
      sub = await prisma.subscription.findUnique({
        where: { companyId: paddleData.customData.companyId },
      });
      if (sub && paddleData.customData.planId) {
        // We know we need to map the paddleSubscriptionId
        await prisma.subscription.update({
          where: { id: sub.id },
          data: {
            paddleSubscriptionId: paddleData.subscriptionId,
            plan: paddleData.customData.planId as PlanType,
          }
        });
      }
    }

    if (!sub) {
      console.warn(
        `[SubscriptionService] No subscription found for Paddle ID: ${paddleData.subscriptionId}`
      );
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.subscription.update({
        where: { id: sub.id },
        data: {
          status: "ACTIVE",
          paddleCustomerId: paddleData.customerId,
          ...(paddleData.currentPeriodStart && {
            currentPeriodStart: new Date(paddleData.currentPeriodStart),
          }),
          ...(paddleData.currentPeriodEnd && {
            currentPeriodEnd: new Date(paddleData.currentPeriodEnd),
          }),
          deletionScheduledAt: null,
        },
      });

      await tx.company.update({
        where: { id: sub.companyId },
        data: {
          status: "ACTIVE",
          deletionScheduledAt: null,
          trialExpiredAt: null,
          ...(paddleData.planId && { plan: paddleData.planId as any }),
        },
      });
    });
  },

  /**
   * Handle failed payment from Paddle.
   * Sets subscription to PAST_DUE.
   */
  async handlePaymentFailed(paddleData: {
    subscriptionId: string;
  }): Promise<void> {
    const sub = await prisma.subscription.findUnique({
      where: { paddleSubscriptionId: paddleData.subscriptionId },
    });

    if (!sub) return;

    await prisma.subscription.update({
      where: { id: sub.id },
      data: { status: "PAST_DUE" },
    });
  },

  /**
   * Handle subscription cancellation from Paddle.
   */
  async handleSubscriptionCanceled(paddleData: {
    subscriptionId: string;
    effectiveDate?: string;
  }): Promise<void> {
    const sub = await prisma.subscription.findUnique({
      where: { paddleSubscriptionId: paddleData.subscriptionId },
    });

    if (!sub) return;

    const effectiveDate = paddleData.effectiveDate
      ? new Date(paddleData.effectiveDate)
      : new Date();

    await prisma.$transaction(async (tx) => {
      await tx.subscription.update({
        where: { id: sub.id },
        data: {
          status: "CANCELED",
          cancelAtPeriodEnd: true,
        },
      });

      // If effective immediately, suspend the workspace
      if (effectiveDate <= new Date()) {
        await tx.company.update({
          where: { id: sub.companyId },
          data: { status: "SUSPENDED" },
        });
      }
    });
  },

  /**
   * Handle subscription update from Paddle (plan change, renewal).
   */
  async handleSubscriptionUpdated(paddleData: {
    subscriptionId: string;
    planId?: string | null;
    status?: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    customData?: any;
  }): Promise<void> {
    let sub = await prisma.subscription.findUnique({
      where: { paddleSubscriptionId: paddleData.subscriptionId },
    });

    if (!sub && paddleData.customData?.companyId) {
      sub = await prisma.subscription.findUnique({
        where: { companyId: paddleData.customData.companyId },
      });
      if (sub) {
        await prisma.subscription.update({
          where: { id: sub.id },
          data: { paddleSubscriptionId: paddleData.subscriptionId }
        });
      }
    }

    if (!sub) return;

    const updateData: any = {};

    if (paddleData.currentPeriodStart) {
      updateData.currentPeriodStart = new Date(paddleData.currentPeriodStart);
    }
    if (paddleData.currentPeriodEnd) {
      updateData.currentPeriodEnd = new Date(paddleData.currentPeriodEnd);
    }
    if (paddleData.status === "active") {
      updateData.status = "ACTIVE";
    }

    if (paddleData.planId) {
      updateData.plan = paddleData.planId;
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub!.id },
          data: updateData,
        });

        if (updateData.plan) {
          await tx.company.update({
            where: { id: sub!.companyId },
            data: { plan: updateData.plan as any },
          });
        }
      });
    }
  },

  // ─── Retention & Cleanup ────────────────────────────────────

  /**
   * Mark workspaces that have exceeded the 45-day post-trial retention as DELETED.
   * Called by the trial-expiration cron job.
   */
  async processExpiredRetentions(): Promise<number> {
    const now = new Date();

    const expiredCompanies = await prisma.company.findMany({
      where: {
        status: "TRIAL_EXPIRED",
        deletionScheduledAt: { lt: now },
      },
      select: { id: true },
    });

    if (expiredCompanies.length === 0) return 0;

    const companyIds = expiredCompanies.map((c) => c.id);

    await prisma.company.updateMany({
      where: { id: { in: companyIds } },
      data: {
        status: "DELETED",
        deletedAt: now,
      },
    });

    await prisma.subscription.updateMany({
      where: { companyId: { in: companyIds } },
      data: {
        status: "DELETED",
        deletedAt: now,
      },
    });

    console.log(`[SubscriptionService] Marked ${companyIds.length} workspaces for deletion`);
    return companyIds.length;
  },
};
