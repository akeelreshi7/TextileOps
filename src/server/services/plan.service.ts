/**
 * PlanService — Single Source of Truth for plan limits and feature access.
 *
 * Philosophy: Resource-based, not record-based.
 * - Samples, Projects, Clients, Vendors are UNLIMITED for all plans.
 * - Only Storage, Seats, Emails, and API calls are enforced.
 * - Features (API access, SSO, etc.) are gated by plan tier.
 *
 * Emails and API calls reset monthly. Storage and seats do not reset
 * (storage only decreases when files are deleted).
 */

import { prisma } from "../db/prisma";
import { PlanLimitError } from "./plan-errors";

// ─── Plan Limit Interface ────────────────────────────────────────

export interface PlanLimit {
  name: string;
  monthlyCost: number;
  annualCost: number;
  // Resource limits (the ONLY enforced quantity limits)
  seatLimit: number;
  clientLimit: number;
  vendorLimit: number;
  projectLimit: number;
  storageLimitGB: number;
  emailsPerMonth: number;
  apiCallsPerMonth: number;
  // Feature flags
  features: {
    sampleWorkflow: boolean;
    buyerApprovals: boolean;
    clientPortal: boolean;
    vendorPortal: boolean;
    productionOrders: boolean;
    documents: boolean;
    tasks: boolean;
    auditLogs: boolean;
    emailNotifications: boolean;
    pdfExports: "none" | "limited" | "full";
    apiAccess: boolean;
    sso: boolean;
    customBranding: boolean;
    advancedAnalytics: boolean;
    advancedReports: boolean;
    prioritySupport: boolean;
  };
}

// ─── Plan Configuration ──────────────────────────────────────────

export const PLAN_LIMITS: Record<string, PlanLimit> = {
  TRIAL: {
    name: "Free Trial",
    monthlyCost: 0,
    annualCost: 0,
    seatLimit: 3,
    clientLimit: 5,
    vendorLimit: 3,
    projectLimit: 2,
    storageLimitGB: 1,
    emailsPerMonth: 250,
    apiCallsPerMonth: 0,
    features: {
      sampleWorkflow: true,
      buyerApprovals: true,
      clientPortal: true,
      vendorPortal: true,
      productionOrders: true,
      documents: true,
      tasks: true,
      auditLogs: true,
      emailNotifications: true,
      pdfExports: "none",
      apiAccess: false,
      sso: false,
      customBranding: false,
      advancedAnalytics: false,
      advancedReports: false,
      prioritySupport: false,
    },
  },
  STARTER: {
    name: "Starter Pro",
    monthlyCost: 99,
    annualCost: 1068,
    seatLimit: 10,
    clientLimit: Infinity,
    vendorLimit: Infinity,
    projectLimit: Infinity,
    storageLimitGB: 50,
    emailsPerMonth: 5000,
    apiCallsPerMonth: 0,
    features: {
      sampleWorkflow: true,
      buyerApprovals: true,
      clientPortal: true,
      vendorPortal: true,
      productionOrders: true,
      documents: true,
      tasks: true,
      auditLogs: true,
      emailNotifications: true,
      pdfExports: "limited",
      apiAccess: false,
      sso: false,
      customBranding: false,
      advancedAnalytics: false,
      advancedReports: false,
      prioritySupport: false,
    },
  },
  GROWTH: {
    name: "Professional Growth",
    monthlyCost: 299,
    annualCost: 3228,
    seatLimit: 50,
    clientLimit: Infinity,
    vendorLimit: Infinity,
    projectLimit: Infinity,
    storageLimitGB: 200,
    emailsPerMonth: 20000,
    apiCallsPerMonth: 0,
    features: {
      sampleWorkflow: true,
      buyerApprovals: true,
      clientPortal: true,
      vendorPortal: true,
      productionOrders: true,
      documents: true,
      tasks: true,
      auditLogs: true,
      emailNotifications: true,
      pdfExports: "full",
      apiAccess: false,
      sso: false,
      customBranding: false,
      advancedAnalytics: false,
      advancedReports: false,
      prioritySupport: false,
    },
  },
  ENTERPRISE: {
    name: "Enterprise Core",
    monthlyCost: 799,
    annualCost: 8628,
    seatLimit: 200,
    clientLimit: Infinity,
    vendorLimit: Infinity,
    projectLimit: Infinity,
    storageLimitGB: 500,
    emailsPerMonth: 100000,
    apiCallsPerMonth: 200000000,
    features: {
      sampleWorkflow: true,
      buyerApprovals: true,
      clientPortal: true,
      vendorPortal: true,
      productionOrders: true,
      documents: true,
      tasks: true,
      auditLogs: true,
      emailNotifications: true,
      pdfExports: "full",
      apiAccess: true,
      sso: true,
      customBranding: true,
      advancedAnalytics: true,
      advancedReports: true,
      prioritySupport: true,
    },
  },
};

// ─── Service Methods ─────────────────────────────────────────────

export const PlanService = {
  /**
   * Resolve plan limits for a company by fetching its plan from the DB.
   */
  async getCompanyPlan(companyId: string): Promise<PlanLimit> {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { plan: true },
    });
    const planKey = company?.plan || "TRIAL";
    return PLAN_LIMITS[planKey] || PLAN_LIMITS.TRIAL;
  },

  /**
   * Get the raw plan key for a company.
   */
  async getCompanyPlanKey(companyId: string): Promise<string> {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { plan: true },
    });
    return company?.plan || "TRIAL";
  },

  /**
   * Look up plan limits by plan key directly (no DB call).
   */
  getPlanLimits(planKey: string): PlanLimit {
    return PLAN_LIMITS[planKey.toUpperCase()] || PLAN_LIMITS.TRIAL;
  },

  // ─── Resource Limit Checks ──────────────────────────────────

  /**
   * Check internal user seat limit.
   * Counts only internal users (not client/vendor portal users).
   */
  async checkSeatLimit(companyId: string): Promise<void> {
    const plan = await this.getCompanyPlan(companyId);
    const activeSeatsUsed = await prisma.user.count({
      where: {
        companyId,
        isActive: true,
        clientId: null,
        vendorId: null,
      },
    });
    if (activeSeatsUsed >= plan.seatLimit) {
      throw new PlanLimitError({
        code: "PLAN_LIMIT_EXCEEDED",
        message: `Seat limit reached. Your ${plan.name} plan allows up to ${plan.seatLimit} active team members. Please upgrade your plan.`,
        planName: plan.name,
        resource: "seats",
        limit: plan.seatLimit,
        current: activeSeatsUsed,
      });
    }
  },

  /**
   * Check client limit.
   */
  async checkClientLimit(companyId: string): Promise<void> {
    const plan = await this.getCompanyPlan(companyId);
    if (plan.clientLimit === Infinity) return;

    const clientsUsed = await prisma.client.count({
      where: { companyId },
    });
    if (clientsUsed >= plan.clientLimit) {
      throw new PlanLimitError({
        code: "PLAN_LIMIT_EXCEEDED",
        message: `Client limit reached. Your ${plan.name} plan allows up to ${plan.clientLimit} clients. Please upgrade your plan.`,
        planName: plan.name,
        resource: "clients",
        limit: plan.clientLimit,
        current: clientsUsed,
      });
    }
  },

  /**
   * Check vendor limit.
   */
  async checkVendorLimit(companyId: string): Promise<void> {
    const plan = await this.getCompanyPlan(companyId);
    if (plan.vendorLimit === Infinity) return;

    const vendorsUsed = await prisma.vendor.count({
      where: { companyId },
    });
    if (vendorsUsed >= plan.vendorLimit) {
      throw new PlanLimitError({
        code: "PLAN_LIMIT_EXCEEDED",
        message: `Vendor limit reached. Your ${plan.name} plan allows up to ${plan.vendorLimit} vendors. Please upgrade your plan.`,
        planName: plan.name,
        resource: "vendors",
        limit: plan.vendorLimit,
        current: vendorsUsed,
      });
    }
  },

  /**
   * Check project limit.
   */
  async checkProjectLimit(companyId: string): Promise<void> {
    const plan = await this.getCompanyPlan(companyId);
    if (plan.projectLimit === Infinity) return;

    const projectsUsed = await prisma.project.count({
      where: { companyId },
    });
    if (projectsUsed >= plan.projectLimit) {
      throw new PlanLimitError({
        code: "PLAN_LIMIT_EXCEEDED",
        message: `Project limit reached. Your ${plan.name} plan allows up to ${plan.projectLimit} projects. Please upgrade your plan.`,
        planName: plan.name,
        resource: "projects",
        limit: plan.projectLimit,
        current: projectsUsed,
      });
    }
  },

  /**
   * Check storage limit before an upload.
   * Storage is tracked in UsageMetrics.storageUsedBytes.
   */
  async checkStorageLimit(companyId: string, additionalBytes: number): Promise<void> {
    const plan = await this.getCompanyPlan(companyId);
    const storageLimitBytes = BigInt(plan.storageLimitGB) * BigInt(1024 * 1024 * 1024);

    const metrics = await prisma.usageMetrics.findUnique({
      where: { companyId },
      select: { storageUsedBytes: true },
    });
    const currentBytes = metrics?.storageUsedBytes ?? BigInt(0);
    const futureBytes = currentBytes + BigInt(additionalBytes);

    if (futureBytes > storageLimitBytes) {
      const currentGB = Number(currentBytes) / (1024 * 1024 * 1024);
      const additionalMB = additionalBytes / (1024 * 1024);
      throw new PlanLimitError({
        code: "PLAN_LIMIT_EXCEEDED",
        message: `Storage limit exceeded. This upload of ${additionalMB.toFixed(2)} MB would exceed your ${plan.name} storage limit of ${plan.storageLimitGB} GB (currently using ${currentGB.toFixed(2)} GB). Please remove files or upgrade your plan.`,
        planName: plan.name,
        resource: "storage",
        limit: plan.storageLimitGB,
        current: parseFloat(currentGB.toFixed(2)),
      });
    }
  },

  /**
   * Check monthly email limit.
   * Email count resets monthly via cron.
   */
  async checkEmailLimit(companyId: string): Promise<void> {
    const plan = await this.getCompanyPlan(companyId);
    if (plan.emailsPerMonth <= 0) return; // No email quota (shouldn't happen)

    const metrics = await prisma.usageMetrics.findUnique({
      where: { companyId },
      select: { emailsSentThisMonth: true },
    });
    const emailsSent = metrics?.emailsSentThisMonth ?? 0;

    if (emailsSent >= plan.emailsPerMonth) {
      throw new PlanLimitError({
        code: "PLAN_LIMIT_EXCEEDED",
        message: `Monthly email limit reached. Your ${plan.name} plan allows ${plan.emailsPerMonth.toLocaleString()} emails per month. Please upgrade your plan or wait for the monthly reset.`,
        planName: plan.name,
        resource: "emails",
        limit: plan.emailsPerMonth,
        current: emailsSent,
      });
    }
  },

  // ─── Feature Access Checks ──────────────────────────────────

  /**
   * Check whether a feature is available on the company's plan.
   * Returns a boolean — does NOT throw.
   */
  async checkFeatureAccess(
    companyId: string,
    featureKey: keyof PlanLimit["features"]
  ): Promise<boolean> {
    const plan = await this.getCompanyPlan(companyId);
    return !!plan.features[featureKey];
  },

  // ─── Workspace State Checks ─────────────────────────────────

  /**
   * Check whether a workspace is read-only.
   * Returns true if trial expired, suspended, or deleted.
   */
  async isWorkspaceReadOnly(companyId: string): Promise<boolean> {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { status: true, trialEndsAt: true, plan: true },
    });
    if (!company) return true;

    // Paid plans in ACTIVE or PAST_DUE (grace period) status are never read-only
    if (company.status === "ACTIVE" || company.status === "PAST_DUE") return false;

    // Explicitly expired / suspended / deleted
    if (
      company.status === "TRIAL_EXPIRED" ||
      company.status === "SUSPENDED" ||
      company.status === "DELETED"
    ) {
      return true;
    }

    // TRIAL_ACTIVE but past the end date — lazy update to TRIAL_EXPIRED
    if (company.status === "TRIAL_ACTIVE" && company.trialEndsAt) {
      if (new Date() > company.trialEndsAt) {
        // Automatically transition the status so UI and messages reflect the expiration
        await prisma.$transaction([
          prisma.company.update({
            where: { id: companyId },
            data: { status: "TRIAL_EXPIRED" },
          }),
          prisma.subscription.update({
            where: { companyId },
            data: { status: "TRIAL_EXPIRED" },
          })
        ]);
        return true;
      }
    }

    return false;
  },

  /**
   * Throws if the workspace is read-only.
   * Call this at the top of every mutation action.
   */
  async assertWorkspaceWritable(companyId: string): Promise<void> {
    const readOnly = await this.isWorkspaceReadOnly(companyId);
    if (readOnly) {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { status: true, plan: true },
      });
      const planName = PLAN_LIMITS[company?.plan || "TRIAL"]?.name || "Free Trial";

      let message = "This workspace is no longer accessible. Please contact support.";
      if (company?.status === "TRIAL_EXPIRED") {
        message = "Your trial has expired and this workspace is now read-only. Upgrade to a paid plan to restore full access. Your data is preserved for 45 days.";
      } else if (company?.status === "SUSPENDED") {
        message = "Your subscription has been suspended and this workspace is now read-only. Please update your billing information to restore full access. Your data will be preserved indefinitely.";
      }

      throw new PlanLimitError({
        code: "WORKSPACE_READ_ONLY",
        message,
        planName,
      });
    }
  },
};
