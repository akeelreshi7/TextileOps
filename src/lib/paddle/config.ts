export type BillingInterval = "monthly" | "annual";

export interface PaddlePricingConfig {
  priceId: string;
}

const getEnv = (key: string, fallback: string) => {
  const val = process.env[key];
  if (!val) return fallback;
  return val.replace(/['"]/g, "").trim() || fallback;
};

export const PADDLE_PRICING: Record<string, Record<BillingInterval, PaddlePricingConfig>> = {
  STARTER: {
    monthly: { priceId: getEnv("NEXT_PUBLIC_PADDLE_STARTER_MONTHLY_PRICE_ID", "pri_01kth6a3zthtaaff51w321p94c") },
    annual: { priceId: getEnv("NEXT_PUBLIC_PADDLE_STARTER_ANNUAL_PRICE_ID", "pri_01kth6hw934ee8vza24edb23a8") },
  },
  GROWTH: {
    monthly: { priceId: getEnv("NEXT_PUBLIC_PADDLE_GROWTH_MONTHLY_PRICE_ID", "pri_01kth6awqecxw57k652gc71sre") },
    annual: { priceId: getEnv("NEXT_PUBLIC_PADDLE_GROWTH_ANNUAL_PRICE_ID", "pri_01kth6kn5t6ck1n1rxeh489mkx") },
  },
  ENTERPRISE: {
    monthly: { priceId: getEnv("NEXT_PUBLIC_PADDLE_ENTERPRISE_MONTHLY_PRICE_ID", "pri_01kth6be2325q92fha34v00h2e") },
    annual: { priceId: getEnv("NEXT_PUBLIC_PADDLE_ENTERPRISE_ANNUAL_PRICE_ID", "pri_01kth6nb90z00e4k7w1ygpas6p") },
  },
};

export function getPaddlePriceId(plan: string, interval: BillingInterval): string {
  const planConfig = PADDLE_PRICING[plan.toUpperCase()];
  if (!planConfig) {
    throw new Error(`Invalid plan: ${plan}`);
  }
  return planConfig[interval].priceId;
}

export function getPlanFromPriceId(priceId: string): string | null {
  for (const [plan, intervals] of Object.entries(PADDLE_PRICING)) {
    if (
      intervals.monthly.priceId === priceId ||
      intervals.annual.priceId === priceId
    ) {
      return plan;
    }
  }
  return null;
}
