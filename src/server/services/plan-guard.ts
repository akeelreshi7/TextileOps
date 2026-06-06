/**
 * PlanGuard — Thin enforcement layer for server actions.
 *
 * Every mutation action should call the appropriate guard method
 * before performing any database writes.
 *
 * Guards are resource-based only:
 * - assertWritable: blocks ALL mutations if workspace is read-only (trial expired, suspended)
 * - assertCanInviteUser: checks workspace writable + seat limit
 * - assertCanUpload: checks workspace writable + storage limit
 * - assertCanSendEmail: checks email quota
 * - assertFeature: checks feature access by plan tier
 *
 * Entity count limits (samples, projects, clients, vendors) are NOT enforced.
 */

import { PlanService } from "./plan.service";
import { PlanLimitError } from "./plan-errors";

export const PlanGuard = {
  /**
   * Blocks ALL mutations if the workspace is read-only.
   * Call this at the top of every create/update/delete action.
   */
  async assertWritable(companyId: string): Promise<void> {
    await PlanService.assertWorkspaceWritable(companyId);
  },

  /**
   * Checks workspace writable + internal user seat limit.
   */
  async assertCanInviteUser(companyId: string): Promise<void> {
    await PlanService.assertWorkspaceWritable(companyId);
    await PlanService.checkSeatLimit(companyId);
  },

  /**
   * Checks workspace writable + storage limit for the given file size.
   */
  async assertCanUpload(companyId: string, bytes: number): Promise<void> {
    await PlanService.assertWorkspaceWritable(companyId);
    await PlanService.checkStorageLimit(companyId, bytes);
  },

  /**
   * Checks email quota. Does NOT check workspace writable
   * because system emails (e.g., trial expiry notification) may still send.
   */
  async assertCanSendEmail(companyId: string): Promise<void> {
    await PlanService.checkEmailLimit(companyId);
  },

  /**
   * Checks whether a specific feature is available on the company's plan.
   * Throws PlanLimitError if the feature is not available.
   */
  async assertFeature(
    companyId: string,
    featureKey: string
  ): Promise<void> {
    const plan = await PlanService.getCompanyPlan(companyId);
    const features = plan.features as Record<string, boolean | string>;
    const value = features[featureKey];

    // Feature is disabled or "none"
    if (value === false || value === "none") {
      throw new PlanLimitError({
        code: "FEATURE_NOT_AVAILABLE",
        message: `This feature is not available on your ${plan.name} plan. Please upgrade to access ${featureKey.replace(/([A-Z])/g, " $1").toLowerCase().trim()}.`,
        planName: plan.name,
        resource: featureKey,
      });
    }
  },
};
