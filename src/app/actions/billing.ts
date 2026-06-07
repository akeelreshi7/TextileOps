"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { logAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import { getCompanySettings, patchCompanySettings } from "@/app/actions/settings";
import { PlanService, PLAN_LIMITS } from "@/server/services/plan.service";
import { SubscriptionService } from "@/server/services/subscription.service";
import { paddleClient } from "@/lib/paddle/client";
import { getPaddlePriceId, BillingInterval } from "@/lib/paddle/config";

/**
 * Verify user is admin before executing billing operations
 */
async function verifyAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  if (session.user.role?.toLowerCase() !== "admin") {
    throw new Error("Forbidden: Admin role required for billing management.");
  }
  return session;
}

/**
 * Fetch billing overview combining plan data, live resource usage, and feature limits.
 * Uses PlanService as the single source of truth for plan configuration.
 * Uses UsageMetrics for resource usage tracking.
 */
export async function getBillingOverview() {
  const session = await auth();
  if (!session?.user?.companyId) {
    throw new Error("Unauthorized");
  }
  const companyId = session.user.companyId;

  // 1. Fetch company details
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      subscription: true,
      usageMetrics: true,
    },
  });
  if (!company) throw new Error("Company not found");

  // 2. Get plan limits from the single source of truth
  const planKey = company.plan || "TRIAL";
  const planLimits = PlanService.getPlanLimits(planKey);

  // Lazy update trial expiration
  if (company.status === "TRIAL_ACTIVE" && company.trialEndsAt && new Date() > company.trialEndsAt) {
    company.status = "TRIAL_EXPIRED";
    await prisma.company.update({
      where: { id: companyId },
      data: { status: "TRIAL_EXPIRED" },
    });
  }

  // 3. Live seat count (internal users only, excludes clients/vendors)
  const activeSeatsUsed = await prisma.user.count({
    where: {
      companyId,
      isActive: true,
      clientId: null,
      vendorId: null,
    },
  });

  // 4. Usage metrics from the dedicated model
  let metrics = company.usageMetrics;
  
  // Dynamically recalculate storage to ensure absolute accuracy
  const { UsageService } = await import("@/server/services/usage.service");
  const storageUsedBytesBigInt = await UsageService.recalculateStorage(companyId);
  const storageUsedBytes = Number(storageUsedBytesBigInt);
  
  const storageUsedGB = parseFloat(
    (storageUsedBytes / (1024 * 1024 * 1024)).toFixed(3)
  );
  
  // Re-fetch metrics just in case recalculateStorage created it
  if (!metrics) {
    const updatedCompany = await prisma.company.findUnique({
      where: { id: companyId },
      include: { usageMetrics: true }
    });
    metrics = updatedCompany?.usageMetrics || null;
  }
  
  const emailsSent = metrics?.emailsSentThisMonth ?? 0;
  const apiCallsUsed = metrics?.apiCallsThisMonth ?? 0;
  const exportsUsed = metrics?.exportsThisMonth ?? 0;

  // 5. Supplementary counts (for display, NOT for enforcement)
  const projectsCount = await prisma.project.count({ where: { companyId } });
  const samplesCount = await prisma.sample.count({ where: { companyId } });
  const clientsCount = await prisma.client.count({ where: { companyId } });
  const vendorsCount = await prisma.vendor.count({ where: { companyId } });
  const webhooksCount = await prisma.webhookSubscription.count({ where: { companyId } });
  const apiKeysCount = await prisma.apiKey.count({ where: { companyId } });

  // 6. Subscription details
  const subscription = company.subscription;
  const trialEndsAt = company.trialEndsAt;
  const trialDaysRemaining = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  // 7. Settings for billing email
  const settings = await getCompanySettings();
  const billingConfig = settings.billing || {
    invoiceEmails: [session.user.email || "billing@textileops.com"],
  };

  return {
    // Plan identity
    planId: planKey.toLowerCase(),
    planName: planLimits.name,
    monthlyCost: planLimits.monthlyCost,
    annualCost: planLimits.annualCost,
    status: company.status,

    // Trial info
    trialEndsAt: trialEndsAt?.toISOString() || null,
    trialDaysRemaining,
    deletionScheduledAt: company.deletionScheduledAt?.toISOString() || null,

    // Subscription billing period
    currentPeriodStart: subscription?.currentPeriodStart?.toISOString() || null,
    currentPeriodEnd: subscription?.currentPeriodEnd?.toISOString() || null,
    cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd || false,

    // Resource usage (ENFORCED limits)
    seatsUsed: activeSeatsUsed,
    seatsLimit: planLimits.seatLimit,
    storageUsedGB,
    storageLimitGB: planLimits.storageLimitGB,
    emailsUsed: emailsSent,
    emailsLimit: planLimits.emailsPerMonth,
    apiCallsUsed,
    apiCallsLimit: planLimits.apiCallsPerMonth,
    clientsLimit: planLimits.clientLimit,
    vendorsLimit: planLimits.vendorLimit,
    projectsLimit: planLimits.projectLimit,
    exportsUsed,

    // Entity counts (for display only, NOT enforced)
    projectsCount,
    samplesCount,
    clientsCount,
    vendorsCount,
    webhooksCount,
    apiKeysCount,

    // Features
    features: planLimits.features,

    // Billing email
    billingEmail:
      billingConfig.invoiceEmails?.[0] ||
      session.user.email ||
      "billing@textileops.com",
  };
}

/**
 * Upgrade/Downgrade the company plan.
 * Uses SubscriptionService for proper state transitions.
 */
export async function updateBillingPlan(planId: string) {
  const session = await verifyAdmin();
  const companyId = session.user.companyId!;

  const validPlans: Record<string, string> = {
    starter: "STARTER",
    growth: "GROWTH",
    enterprise: "ENTERPRISE",
  };

  const normalizedPlan = validPlans[planId.toLowerCase()];
  if (!normalizedPlan) {
    throw new Error(
      "Invalid plan selection. Valid plans: starter, growth, enterprise."
    );
  }

  // Use SubscriptionService for proper state transition
  await SubscriptionService.upgradePlan(
    companyId,
    normalizedPlan as any // PlanType enum value
  );

  // Log in AuditLog
  await logAction(
    session.user.id,
    "BILLING_PLAN_CHANGED",
    "Company",
    companyId,
    { newPlan: normalizedPlan }
  );

  revalidatePath("/billing");
  revalidatePath("/settings");
  return { success: true };
}

/**
 * Update card details (stored in company settings JSON)
 */
export async function updatePaymentMethod(cardDetails: {
  name: string;
  brand: string;
  last4: string;
  expiry: string;
}) {
  const session = await verifyAdmin();
  const companyId = session.user.companyId!;

  const settings = await getCompanySettings();

  // Save masked method in metadata settings JSON
  await patchCompanySettings("billing", {
    ...settings.billing,
    paymentMethod: cardDetails,
  });

  await logAction(
    session.user.id,
    "PAYMENT_METHOD_UPDATED",
    "Company",
    companyId,
    { brand: cardDetails.brand, last4: cardDetails.last4 }
  );

  revalidatePath("/billing");
  return { success: true };
}

/**
 * Fetch billing audit logs
 */
export async function getBillingLogs() {
  const session = await auth();
  if (!session?.user?.companyId) {
    throw new Error("Unauthorized");
  }

  return prisma.auditLog.findMany({
    where: {
      user: {
        companyId: session.user.companyId,
      },
      action: {
        in: [
          "BILLING_PLAN_CHANGED",
          "BILLING_SEATS_EXPANDED",
          "PAYMENT_METHOD_UPDATED",
        ],
      },
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  });
}

/**
 * Get all available plans for display in the upgrade modal.
 * Uses PLAN_LIMITS as the single source of truth.
 */
export async function getAvailablePlans() {
  return Object.entries(PLAN_LIMITS).map(([key, plan]) => ({
    id: key.toLowerCase(),
    name: plan.name,
    monthlyCost: plan.monthlyCost,
    annualCost: plan.annualCost,
    seatLimit: plan.seatLimit,
    storageLimitGB: plan.storageLimitGB,
    emailsPerMonth: plan.emailsPerMonth,
    apiCallsPerMonth: plan.apiCallsPerMonth,
    features: plan.features,
  }));
}

/**
 * Generate a Paddle Customer Portal URL
 */
export async function getPaddlePortalUrl() {
  const session = await auth();
  if (!session?.user?.companyId) {
    throw new Error("Unauthorized");
  }
  
  const sub = await prisma.subscription.findUnique({
    where: { companyId: session.user.companyId },
    select: { paddleCustomerId: true },
  });

  if (!sub?.paddleCustomerId) {
    throw new Error("No active Paddle customer found for this workspace.");
  }

  // Create a customer portal session via raw API since SDK structure varies
  const apiUrl = process.env.PADDLE_ENV === 'production' 
    ? 'https://api.paddle.com' 
    : 'https://sandbox-api.paddle.com';

  const response = await fetch(`${apiUrl}/customers/${sub.paddleCustomerId}/portal-sessions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.PADDLE_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({})
  });

  if (!response.ok) {
    console.error("Paddle API Error:", await response.text());
    throw new Error("Failed to create customer portal session with Paddle API.");
  }

  const data = await response.json();
  return data.data.urls.general.url;
}

/**
 * Create a server-side transaction for Paddle Checkout
 */
export async function createCheckoutSession(planId: string, interval: BillingInterval) {
  const session = await verifyAdmin();
  const companyId = session.user.companyId!;

  const priceId = getPaddlePriceId(planId, interval);

  // Look up or create the customer in paddle?
  // It's usually better to let Paddle create the customer if they don't exist,
  // but we pass `customData` to the transaction to map it back to our DB.
  
  const transaction = await paddleClient.transactions.create({
    items: [{ priceId, quantity: 1 }],
    customData: {
      companyId,
      planId: planId.toUpperCase(),
      interval,
    },
  });

  return { transactionId: transaction.id };
}
