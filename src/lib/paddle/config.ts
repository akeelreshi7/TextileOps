export type BillingInterval = "monthly" | "annual";

export interface PaddlePricingConfig {
  priceId: string;
}

export const PADDLE_PRICING: Record<string, Record<BillingInterval, PaddlePricingConfig>> = {
  STARTER: {
    monthly: { priceId: process.env.NEXT_PUBLIC_PADDLE_STARTER_MONTHLY_PRICE_ID || "pri_01ktbq10842p676ckejbagzd89" },
    annual: { priceId: process.env.NEXT_PUBLIC_PADDLE_STARTER_ANNUAL_PRICE_ID || "pri_01ktbq6ncz326ecn8pctdpfkcv" },
  },
  GROWTH: {
    monthly: { priceId: process.env.NEXT_PUBLIC_PADDLE_GROWTH_MONTHLY_PRICE_ID || "pri_01ktbq05wr5pqkcsfhnsgyyyqv" },
    annual: { priceId: process.env.NEXT_PUBLIC_PADDLE_GROWTH_ANNUAL_PRICE_ID || "pri_01ktbq62a47tgn9x6vn87ccztk" },
  },
  ENTERPRISE: {
    monthly: { priceId: process.env.NEXT_PUBLIC_PADDLE_ENTERPRISE_MONTHLY_PRICE_ID || "pri_01ktbq1f7fr8z0tm7adn2kw9j8" },
    annual: { priceId: process.env.NEXT_PUBLIC_PADDLE_ENTERPRISE_ANNUAL_PRICE_ID || "pri_01ktbq503eb1nygce1rh247335" },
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
