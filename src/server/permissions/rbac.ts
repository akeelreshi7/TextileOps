export type Role =
  | "ADMIN"
  | "COORDINATOR"
  | "QA_MANAGER"
  | "TEAM_MEMBER"
  | "VIEWER"
  | "CLIENT"
  | "VENDOR"
  | "admin"
  | "sales"
  | "coordinator"
  | "production"
  | "qa"
  | "client";

export const PERMISSIONS = {
  // Samples
  CREATE_SAMPLE: ["admin", "sales", "coordinator", "production", "qa", "ADMIN", "COORDINATOR", "TEAM_MEMBER", "QA_MANAGER"],
  EDIT_SAMPLE: ["admin", "coordinator", "production", "ADMIN", "COORDINATOR", "TEAM_MEMBER"],
  DELETE_SAMPLE: ["admin", "ADMIN"],
  VIEW_INTERNAL_NOTES: ["admin", "sales", "coordinator", "production", "qa", "ADMIN", "COORDINATOR", "QA_MANAGER", "TEAM_MEMBER"],

  // Approvals
  CREATE_APPROVAL: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  EDIT_APPROVAL_STATUS: ["admin", "coordinator", "qa", "client", "ADMIN", "COORDINATOR", "QA_MANAGER", "CLIENT"],
  DELETE_APPROVAL: ["admin", "ADMIN"],

  // Revisions
  CREATE_REVISION: ["admin", "coordinator", "production", "qa", "ADMIN", "COORDINATOR", "QA_MANAGER", "TEAM_MEMBER"],
  DELETE_REVISION: ["admin", "ADMIN"],

  // Team & Workspace
  MANAGE_TEAM: ["admin", "ADMIN"],
  MANAGE_CLIENTS: ["admin", "sales", "coordinator", "ADMIN", "COORDINATOR"],
  MANAGE_VENDORS: ["admin", "coordinator", "production", "ADMIN", "COORDINATOR"],
  MANAGE_PRODUCTION_ORDERS: ["admin", "coordinator", "production", "ADMIN", "COORDINATOR", "TEAM_MEMBER"],
  
  // Operational
  VIEW_AUDIT_LOGS: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  VIEW_VENDOR_COSTS: ["admin", "sales", "coordinator", "production", "ADMIN", "COORDINATOR", "TEAM_MEMBER"],

  // ─── Document Permissions ───────────────────────────────────────
  UPLOAD_DOCUMENT: [
    "admin", "coordinator", "sales", "production", "qa",
    "ADMIN", "COORDINATOR", "TEAM_MEMBER", "QA_MANAGER", "VENDOR",
  ],
  DOWNLOAD_DOCUMENT: [
    "admin", "coordinator", "sales", "production", "qa", "client",
    "ADMIN", "COORDINATOR", "TEAM_MEMBER", "QA_MANAGER",
    "CLIENT", "VENDOR",
  ],
  DELETE_DOCUMENT: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  CHANGE_DOCUMENT_VISIBILITY: ["admin", "coordinator", "ADMIN", "COORDINATOR"],
  SHARE_DOCUMENT: ["admin", "coordinator", "sales", "ADMIN", "COORDINATOR"],
};

export function hasPermission(role: string | undefined, permission: keyof typeof PERMISSIONS): boolean {
  if (!role) return false;
  const allowedRoles = PERMISSIONS[permission];
  const normalizedRole = role.toUpperCase() as Role;
  return allowedRoles.includes(role as Role) || allowedRoles.includes(normalizedRole);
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

// ─── Document Visibility Authorization ──────────────────────────
// Internal roles that are never client or vendor portal users
const INTERNAL_ROLES = new Set([
  "admin", "coordinator", "sales", "production", "qa",
  "ADMIN", "COORDINATOR", "TEAM_MEMBER", "QA_MANAGER", "VIEWER",
]);

/**
 * Determines whether a user can access a document based on:
 *  1. Company isolation (same companyId)
 *  2. Visibility level (INTERNAL / CLIENT_VISIBLE / VENDOR_VISIBLE)
 *  3. Portal binding (clientId / vendorId linkage)
 *
 * Security rules:
 * - INTERNAL:        Only internal users
 * - CLIENT_VISIBLE:  Internal users + client users assigned to the document's project client
 * - VENDOR_VISIBLE:  Internal users + vendor users assigned to the document's vendor
 *
 * Client users must NEVER see: internal comments, costing, vendor data, audit logs
 * Vendor users must NEVER see: client data, analytics, reports, internal notes
 */
export function canAccessDocument(
  user: {
    role?: string;
    companyId?: string;
    clientId?: string | null;
    vendorId?: string | null;
  },
  document: {
    companyId: string;
    visibility: string;
    vendorId?: string | null;
    project?: { clientId?: string | null } | null;
    sample?: { clientId?: string | null } | null;
  }
): boolean {
  // 1. Company isolation — absolute gate
  if (!user.companyId || user.companyId !== document.companyId) {
    return false;
  }

  const role = user.role || "";
  const isInternalUser = INTERNAL_ROLES.has(role);

  // 2. Internal users can always see everything within their company
  if (isInternalUser) {
    return true;
  }

  // 3. Visibility-based access for portal users
  switch (document.visibility) {
    case "INTERNAL":
      // Portal users (client/vendor) can never see internal documents
      return false;

    case "CLIENT_VISIBLE":
      // Only client users whose clientId matches the document's project client or sample client
      if (role === "client" || role === "CLIENT") {
        const docClientId = document.project?.clientId || document.sample?.clientId;
        if (!user.clientId || !docClientId) return false;
        return user.clientId === docClientId;
      }
      // Vendor users cannot access client-visible documents
      return false;

    case "VENDOR_VISIBLE":
      // Only vendor users whose vendorId matches the document's vendor
      if (role === "VENDOR") {
        if (!user.vendorId || !document.vendorId) return false;
        return user.vendorId === document.vendorId;
      }
      // Client users cannot access vendor-visible documents
      return false;

    default:
      return false;
  }
}
