import { prisma } from "../db/prisma";

export interface PlanLimit {
  name: string;
  monthlyCost: number;
  annualCost: number;
  seatLimit: number;
  projectLimit: number;
  storageLimitGB: number;
  sampleLimit: number;
  emailsLimit: number;
  apiCallsLimit: number;
  features: {
    clientPortal: boolean;
    vendorPortal: boolean;
    analytics: boolean;
    reports: boolean;
    pdfExports: "limited" | "full" | "none";
    integrations: boolean;
    apiAccess: boolean;
    auditLogs: boolean;
    customBranding: boolean;
    sso: boolean;
    prioritySupport: boolean;
  };
}

export const PLAN_LIMITS: Record<string, PlanLimit> = {
  trial: {
    name: "Free Trial",
    monthlyCost: 0,
    annualCost: 0,
    seatLimit: 3,
    projectLimit: 2,
    storageLimitGB: 2,
    sampleLimit: 10,
    emailsLimit: 100,
    apiCallsLimit: 500,
    features: {
      clientPortal: false,
      vendorPortal: false,
      analytics: false,
      reports: false,
      pdfExports: "none",
      integrations: false,
      apiAccess: false,
      auditLogs: false,
      customBranding: false,
      sso: false,
      prioritySupport: false,
    },
  },
  starter: {
    name: "Starter Pro",
    monthlyCost: 99,
    annualCost: 1020, // $85/mo
    seatLimit: 10,
    projectLimit: 5,
    storageLimitGB: 50,
    sampleLimit: 100,
    emailsLimit: 5000,
    apiCallsLimit: 5000000,
    features: {
      clientPortal: false,
      vendorPortal: false,
      analytics: false,
      reports: false,
      pdfExports: "limited",
      integrations: false,
      apiAccess: false,
      auditLogs: false,
      customBranding: false,
      sso: false,
      prioritySupport: false,
    },
  },
  growth: {
    name: "Professional Growth",
    monthlyCost: 299,
    annualCost: 3060, // $255/mo
    seatLimit: 50,
    projectLimit: 20,
    storageLimitGB: 200,
    sampleLimit: 500,
    emailsLimit: 20000,
    apiCallsLimit: 50000000,
    features: {
      clientPortal: true,
      vendorPortal: true,
      analytics: true,
      reports: true,
      pdfExports: "full",
      integrations: true,
      apiAccess: false,
      auditLogs: true,
      customBranding: false,
      sso: false,
      prioritySupport: false,
    },
  },
  enterprise: {
    name: "Enterprise Core",
    monthlyCost: 799,
    annualCost: 8160, // $680/mo
    seatLimit: 200,
    projectLimit: 100,
    storageLimitGB: 500,
    sampleLimit: 2000,
    emailsLimit: 100000,
    apiCallsLimit: 200000000,
    features: {
      clientPortal: true,
      vendorPortal: true,
      analytics: true,
      reports: true,
      pdfExports: "full",
      integrations: true,
      apiAccess: true,
      auditLogs: true,
      customBranding: true,
      sso: true,
      prioritySupport: true,
    },
  },
};

export const PlanService = {
  async getCompanyPlan(companyId: string): Promise<PlanLimit> {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { plan: true }
    });
    const planId = (company?.plan || "trial").toLowerCase();
    return PLAN_LIMITS[planId] || PLAN_LIMITS.trial;
  },

  async checkSeatLimit(companyId: string) {
    const plan = await this.getCompanyPlan(companyId);
    const activeSeatsUsed = await prisma.user.count({
      where: { companyId, isActive: true }
    });
    if (activeSeatsUsed >= plan.seatLimit) {
      throw new Error(`Seat limit reached. Your ${plan.name} plan allows up to ${plan.seatLimit} active seats. Please upgrade your plan.`);
    }
  },

  async checkProjectLimit(companyId: string) {
    const plan = await this.getCompanyPlan(companyId);
    const projectsCount = await prisma.project.count({
      where: { companyId }
    });
    if (projectsCount >= plan.projectLimit) {
      throw new Error(`Project limit reached. Your ${plan.name} plan allows up to ${plan.projectLimit} projects. Please upgrade your plan.`);
    }
  },

  async checkSampleLimit(companyId: string) {
    const plan = await this.getCompanyPlan(companyId);
    const samplesCount = await prisma.sample.count({
      where: { companyId }
    });
    if (samplesCount >= plan.sampleLimit) {
      throw new Error(`Sample limit reached. Your ${plan.name} plan allows up to ${plan.sampleLimit} samples. Please upgrade your plan.`);
    }
  },

  async checkStorageLimit(companyId: string, additionalBytes: number) {
    const plan = await this.getCompanyPlan(companyId);
    
    // Sum sizeBytes of all documents for the company (representing everything in R2)
    const aggregate = await prisma.document.aggregate({
      where: { companyId, status: { not: "ARCHIVED" } },
      _sum: { sizeBytes: true }
    });
    const currentBytes = aggregate._sum.sizeBytes || 0;
    const futureBytes = currentBytes + additionalBytes;
    const futureGB = futureBytes / (1024 * 1024 * 1024);

    if (futureGB > plan.storageLimitGB) {
      throw new Error(`Storage limit exceeded. This upload of ${(additionalBytes / (1024 * 1024)).toFixed(2)} MB would exceed your ${plan.name} storage limit of ${plan.storageLimitGB} GB.`);
    }
  },

  async checkFeatureAccess(companyId: string, featureKey: keyof PlanLimit["features"]): Promise<boolean> {
    const plan = await this.getCompanyPlan(companyId);
    return !!plan.features[featureKey];
  }
};
