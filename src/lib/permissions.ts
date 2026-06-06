import { User } from "next-auth";

export type Role =
  | "ADMIN"
  | "COORDINATOR"
  | "QA_MANAGER"
  | "TEAM_MEMBER"
  | "VIEWER"
  | "CLIENT_USER"
  | "VENDOR_USER"
  | "admin"
  | "sales"
  | "coordinator"
  | "production"
  | "qa"
  | "client";

export const PERMISSIONS = {
  // Samples
  CREATE_SAMPLE: ["admin", "sales", "coordinator", "production", "ADMIN", "COORDINATOR", "TEAM_MEMBER"],
  EDIT_SAMPLE: ["admin", "coordinator", "production", "ADMIN", "COORDINATOR", "TEAM_MEMBER"],
  DELETE_SAMPLE: ["admin", "ADMIN"],
  VIEW_INTERNAL_NOTES: ["admin", "sales", "coordinator", "production", "qa", "ADMIN", "COORDINATOR", "QA_MANAGER", "TEAM_MEMBER"],

  // Approvals
  CREATE_APPROVAL: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  EDIT_APPROVAL_STATUS: ["admin", "coordinator", "qa", "client", "ADMIN", "COORDINATOR", "QA_MANAGER", "CLIENT_USER"],
  DELETE_APPROVAL: ["admin", "ADMIN"],

  // Revisions
  CREATE_REVISION: ["admin", "coordinator", "production", "qa", "ADMIN", "COORDINATOR", "QA_MANAGER", "TEAM_MEMBER"],
  DELETE_REVISION: ["admin", "ADMIN"],

  // Team & Workspace
  MANAGE_TEAM: ["admin", "ADMIN"],
  MANAGE_CLIENTS: ["admin", "sales", "coordinator", "ADMIN", "COORDINATOR"],
  MANAGE_VENDORS: ["admin", "coordinator", "production", "ADMIN", "COORDINATOR"],

  // Documents
  UPLOAD_DOCUMENT: ["admin", "coordinator", "sales", "production", "qa", "ADMIN", "COORDINATOR", "TEAM_MEMBER", "QA_MANAGER"],
  DOWNLOAD_DOCUMENT: ["admin", "coordinator", "sales", "production", "qa", "client", "ADMIN", "COORDINATOR", "TEAM_MEMBER", "QA_MANAGER", "CLIENT_USER", "VENDOR_USER"],
  DELETE_DOCUMENT: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  CHANGE_DOCUMENT_VISIBILITY: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  SHARE_DOCUMENT: ["admin", "coordinator", "sales", "ADMIN", "COORDINATOR"],
};

export function hasPermission(user: User | undefined | null, permission: keyof typeof PERMISSIONS): boolean {
  if (!user || !user.role) return false;
  
  const allowedRoles = PERMISSIONS[permission];
  return allowedRoles.includes(user.role as Role);
}

/**
 * Ensures the user belongs to the same company as the resource they are trying to access.
 * This is the bedrock of multi-tenant security.
 */
export function isSameTenant(user: User | undefined | null, resourceCompanyId: string): boolean {
  if (!user || !user.companyId) return false;
  return user.companyId === resourceCompanyId;
}

export async function checkTrialExpiration(companyId: string): Promise<{ expired: boolean }> {
  // To avoid circular dependency or import issues in client components, this should be called only on the server
  if (typeof window !== "undefined") return { expired: false };
  
  const { prisma } = require("@/server/db/prisma");
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { status: true, trialEndsAt: true, plan: true }
  });
  
  return { expired: false };
}

/**
 * Check if a workspace is in read-only state.
 * Returns true for TRIAL_EXPIRED, SUSPENDED, and DELETED statuses.
 * Use PlanService.isWorkspaceReadOnly() for server-side enforcement.
 */
export async function isWorkspaceReadOnly(companyId: string): Promise<boolean> {
  if (typeof window !== "undefined") return false;

  const { prisma } = require("@/server/db/prisma");
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { status: true, trialEndsAt: true }
  });

  if (!company) return true;

  // Active paid plan
  if (company.status === "ACTIVE") return false;

  // Explicitly read-only states
  if (company.status === "TRIAL_EXPIRED" || company.status === "SUSPENDED" || company.status === "DELETED") {
    return true;
  }

  // Trial still active but past end date
  if (company.status === "TRIAL_ACTIVE" && company.trialEndsAt && new Date() > company.trialEndsAt) {
    return true;
  }

  return false;
}
