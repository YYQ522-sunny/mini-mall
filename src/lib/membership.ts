export const MEMBERSHIP_TIERS = [
  { level: 3, minSpentCents: 1_500_000, discountRate: 0.8 },
  { level: 2, minSpentCents: 1_000_000, discountRate: 0.85 },
  { level: 1, minSpentCents: 500_000, discountRate: 0.9 },
  { level: 0, minSpentCents: 0, discountRate: 1.0 },
] as const;

export function getMembershipLevel(totalSpentCents: number): number {
  return MEMBERSHIP_TIERS.find((t) => totalSpentCents >= t.minSpentCents)!.level;
}

export function getDiscountRate(level: number): number {
  return MEMBERSHIP_TIERS.find((t) => t.level === level)!.discountRate;
}
