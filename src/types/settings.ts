import { z } from "zod";

// Zod schemas for specific settings sections

export const CompanySettingsSchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters").default("TextileOps Operations"),
  logoUrl: z.string().nullable().default(null),
  timezone: z.string().default("UTC"),
  currency: z.string().default("USD"),
  operationalRegion: z.string().default("North America"),
  businessMetadata: z.record(z.string(), z.any()).optional().default({}),
  defaultProjectStages: z.array(z.string()).default(["PLANNING", "SAMPLING", "INTERNAL_REVIEW", "CLIENT_APPROVAL", "PRODUCTION_READY", "MANUFACTURING", "DELIVERED"]),
  namingConventions: z.string().default("Standard"),
  sampleNumberingRules: z.string().default("SAM-{YYYY}-{0000}"),
});

export const PermissionsModulesSchema = z.object({
  samples: z.array(z.string()).default(["admin", "sales", "coordinator", "production", "qa"]),
  approvals: z.array(z.string()).default(["admin", "coordinator", "qa", "client"]),
  revisions: z.array(z.string()).default(["admin", "coordinator", "production", "qa"]),
  team: z.array(z.string()).default(["admin"]),
  clients: z.array(z.string()).default(["admin", "sales", "coordinator"]),
  vendors: z.array(z.string()).default(["admin", "coordinator", "production"]),
  documents: z.array(z.string()).default(["admin", "coordinator", "production", "qa", "client"]),
  billing: z.array(z.string()).default(["admin"]),
  integrations: z.array(z.string()).default(["admin"]),
  auditLogs: z.array(z.string()).default(["admin", "coordinator"]),
});

export const PermissionsActionsSchema = z.object({
  createSample: z.array(z.string()).default(["admin", "sales", "coordinator", "production"]),
  editSample: z.array(z.string()).default(["admin", "coordinator", "production"]),
  deleteSample: z.array(z.string()).default(["admin"]),
  createApproval: z.array(z.string()).default(["admin", "coordinator"]),
  editApprovalStatus: z.array(z.string()).default(["admin", "coordinator", "qa", "client"]),
  deleteApproval: z.array(z.string()).default(["admin"]),
  createRevision: z.array(z.string()).default(["admin", "coordinator", "production", "qa"]),
  deleteRevision: z.array(z.string()).default(["admin"]),
  exportData: z.array(z.string()).default(["admin", "coordinator"]),
});

export const PermissionsSettingsSchema = z.object({
  modules: PermissionsModulesSchema.default(() => PermissionsModulesSchema.parse({})),
  actions: PermissionsActionsSchema.default(() => PermissionsActionsSchema.parse({})),
});

export const ApprovalRulesSettingsSchema = z.object({
  clientApprovalExpirationDays: z.number().int().min(1).default(5),
  qaApprovalRequiredBeforeProduction: z.boolean().default(true),
  autoReminderFrequencyDays: z.number().int().min(1).default(2),
  escalationTimingHours: z.number().int().min(1).default(24),
  requiredReviewers: z.array(z.string()).default(["qa", "coordinator"]),
  approvalStages: z.array(z.object({
    name: z.string(),
    slaDays: z.number().int().min(1),
  })).default([
    { name: "Internal QC Check", slaDays: 2 },
    { name: "Client Design Sign-off", slaDays: 5 },
    { name: "Production Director Approval", slaDays: 3 }
  ]),
});

export const WorkflowSettingsSchema = z.object({
  revisionFlowType: z.enum(["strict", "flexible"]).default("flexible"),
  allowBlockedTransitions: z.boolean().default(false),
  autoArchiveOnComplete: z.boolean().default(true),
  dependenciesMandatory: z.boolean().default(true),
  projectStagesList: z.array(z.string()).default(["PLANNING", "SAMPLING", "INTERNAL_REVIEW", "CLIENT_APPROVAL", "PRODUCTION_READY", "MANUFACTURING", "DELIVERED"]),
});

export const EmailNotificationsSchema = z.object({
  sampleApprovals: z.enum(["immediate", "hourly", "daily", "disabled"]).default("immediate"),
  newComments: z.enum(["immediate", "hourly", "daily", "disabled"]).default("immediate"),
  taskAssignments: z.enum(["immediate", "hourly", "daily", "disabled"]).default("immediate"),
  systemUpdates: z.enum(["immediate", "hourly", "daily", "disabled"]).default("daily"),
});

export const NotificationsSettingsSchema = z.object({
  emailNotifications: EmailNotificationsSchema.default(() => EmailNotificationsSchema.parse({})),
  resendRules: z.boolean().default(true),
  digestSchedules: z.string().default("0 18 * * *"), // 6:00 PM daily
  mentionAlerts: z.boolean().default(true),
  overdueReminders: z.boolean().default(true),
  escalationEmails: z.boolean().default(true),
});

export const DocumentsSettingsSchema = z.object({
  storageProvider: z.enum(["supabase", "s3", "r2"]).default("supabase"),
  retentionRulesYears: z.number().int().min(1).default(7),
  fileSizeLimitMB: z.number().int().min(1).max(500).default(50),
  documentVisibilityDefault: z.enum(["internal", "client_visible", "vendor_visible"]).default("internal"),
  requiredDocuments: z.array(z.string()).default(["spec_sheet", "tech_pack"]),
  versioningPolicy: z.enum(["linear", "branching"]).default("linear"),
});

export const ClientPortalSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  visibleModules: z.array(z.string()).default(["samples", "approvals", "documents"]),
  customDomain: z.string().nullable().default(null),
  portalExpirationDays: z.number().int().min(1).default(30),
  allowApprovalAccess: z.boolean().default(true),
  sharedPdfDownloads: z.boolean().default(true),
});

export const VendorPortalSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  visibleTasks: z.array(z.string()).default(["production", "qa"]),
  uploadPermissions: z.boolean().default(true),
  qaVisibility: z.boolean().default(false),
  allowDirectComments: z.boolean().default(true),
});

export const ResendIntegrationSchema = z.object({
  enabled: z.boolean().default(false),
  apiKey: z.string().default(""),
});

export const SupabaseIntegrationSchema = z.object({
  enabled: z.boolean().default(true),
  url: z.string().default(""),
  anonKey: z.string().default(""),
});

export const S3IntegrationSchema = z.object({
  enabled: z.boolean().default(false),
  bucket: z.string().default(""),
  region: z.string().default("us-east-1"),
});

export const SlackIntegrationSchema = z.object({
  enabled: z.boolean().default(false),
  webhookUrl: z.string().default(""),
});

export const IntegrationsSettingsSchema = z.object({
  resend: ResendIntegrationSchema.default(() => ResendIntegrationSchema.parse({})),
  supabase: SupabaseIntegrationSchema.default(() => SupabaseIntegrationSchema.parse({})),
  s3: S3IntegrationSchema.default(() => S3IntegrationSchema.parse({})),
  slack: SlackIntegrationSchema.default(() => SlackIntegrationSchema.parse({})),
});

export const BillingSettingsSchema = z.object({
  plan: z.enum(["trial", "starter", "growth", "enterprise"]).default("trial"),
  seatsCount: z.number().int().default(3),
  storageLimitGB: z.number().int().default(50),
  invoiceEmails: z.array(z.string()).default([]),
});

export const PasswordRulesSchema = z.object({
  minLength: z.number().int().min(8).default(12),
  requireSpecialChar: z.boolean().default(true),
  requireNumber: z.boolean().default(true),
});

export const SecuritySettingsSchema = z.object({
  mfaEnabled: z.boolean().default(false),
  sessionExpirationMinutes: z.number().int().min(15).max(10080).default(60),
  passwordRules: PasswordRulesSchema.default(() => PasswordRulesSchema.parse({})),
  ipRestrictions: z.array(z.string()).default([]),
});

export const BrandingSettingsSchema = z.object({
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i).default("#1FA971"),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i).default("#1E293B"),
  emailBrandingFooter: z.string().default("TextileOps Operations Center"),
  pdfBrandingHeader: z.boolean().default(true),
});

export const SystemPreferencesSettingsSchema = z.object({
  theme: z.enum(["dark", "light", "system"]).default("dark"),
  dateFormat: z.string().default("MM/DD/YYYY"),
  tableDensity: z.enum(["compact", "normal", "spacious"]).default("normal"),
  timezoneHandling: z.enum(["local", "utc"]).default("local"),
});

// The master settings schema

export const CompanySettingsMasterSchema = z.object({
  settingsVersion: z.number().default(1),
  updatedBy: z.string().default("System"),
  updatedAt: z.string().default(() => new Date().toISOString()),
  
  company: CompanySettingsSchema.default(() => CompanySettingsSchema.parse({})),
  permissions: PermissionsSettingsSchema.default(() => PermissionsSettingsSchema.parse({})),
  approvalRules: ApprovalRulesSettingsSchema.default(() => ApprovalRulesSettingsSchema.parse({})),
  workflows: WorkflowSettingsSchema.default(() => WorkflowSettingsSchema.parse({})),
  notifications: NotificationsSettingsSchema.default(() => NotificationsSettingsSchema.parse({})),
  documents: DocumentsSettingsSchema.default(() => DocumentsSettingsSchema.parse({})),
  clientPortal: ClientPortalSettingsSchema.default(() => ClientPortalSettingsSchema.parse({})),
  vendorPortal: VendorPortalSettingsSchema.default(() => VendorPortalSettingsSchema.parse({})),
  integrations: IntegrationsSettingsSchema.default(() => IntegrationsSettingsSchema.parse({})),
  billing: BillingSettingsSchema.default(() => BillingSettingsSchema.parse({})),
  security: SecuritySettingsSchema.default(() => SecuritySettingsSchema.parse({})),
  branding: BrandingSettingsSchema.default(() => BrandingSettingsSchema.parse({})),
  systemPreferences: SystemPreferencesSettingsSchema.default(() => SystemPreferencesSettingsSchema.parse({})),
});

export type CompanySettings = z.infer<typeof CompanySettingsMasterSchema>;
export type CompanySettingsSectionKey = Exclude<keyof CompanySettings, "settingsVersion" | "updatedBy" | "updatedAt">;

// Fallback defaults when no configuration is in DB
export const DEFAULT_COMPANY_SETTINGS: CompanySettings = CompanySettingsMasterSchema.parse({});
