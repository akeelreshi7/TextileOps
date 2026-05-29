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
  
  // Operational
  VIEW_AUDIT_LOGS: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  VIEW_VENDOR_COSTS: ["admin", "sales", "coordinator", "production", "ADMIN", "COORDINATOR", "TEAM_MEMBER"],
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
