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
  
  // Operational
  VIEW_AUDIT_LOGS: ["admin", "coordinator"],
  VIEW_VENDOR_COSTS: ["admin", "sales", "coordinator", "production"],
};

export function hasPermission(role: string | undefined, permission: keyof typeof PERMISSIONS): boolean {
  if (!role) return false;
  const allowedRoles = PERMISSIONS[permission];
  return allowedRoles.includes(role as Role);
}

export function isSameCompany(userCompanyId: string | undefined, resourceCompanyId: string): boolean {
  if (!userCompanyId) return false;
  return userCompanyId === resourceCompanyId;
}

export function canViewResource(user: { role?: string; companyId?: string }, resource: { companyId: string; isInternal?: boolean }): boolean {
  if (!user.companyId || user.companyId !== resource.companyId) return false;
  if (resource.isInternal && user.role === 'client') return false;
  return true;
}
