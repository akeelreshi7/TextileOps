import { User } from "next-auth";

export type Role = "admin" | "sales" | "coordinator" | "production" | "qa" | "client";

export const PERMISSIONS = {
  // Samples
  CREATE_SAMPLE: ["admin", "sales", "coordinator", "production"],
  EDIT_SAMPLE: ["admin", "coordinator", "production"],
  DELETE_SAMPLE: ["admin"],
  VIEW_INTERNAL_NOTES: ["admin", "sales", "coordinator", "production", "qa"],

  // Approvals
  CREATE_APPROVAL: ["admin", "coordinator"],
  EDIT_APPROVAL_STATUS: ["admin", "coordinator", "qa", "client"],
  DELETE_APPROVAL: ["admin"],

  // Revisions
  CREATE_REVISION: ["admin", "coordinator", "production", "qa"],
  DELETE_REVISION: ["admin"],

  // Team & Workspace
  MANAGE_TEAM: ["admin"],
  MANAGE_CLIENTS: ["admin", "sales", "coordinator"],
  MANAGE_VENDORS: ["admin", "coordinator", "production"],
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
