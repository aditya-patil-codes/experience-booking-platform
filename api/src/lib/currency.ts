// Euros per one unit of each currency, rounded. Only used to put prices in a fair order, for
// example so ₹160 sorts below €94.50. Never used for money that is charged.
// Update them now and then. Changing them only affects new or edited experiences, unless a
// migration recalculates the old ones.
export const EUR_PER_UNIT = {
  EUR: 1,
  USD: 0.87,
  GBP: 1.16,
  INR: 0.0098,
} as const;

export type Currency = keyof typeof EUR_PER_UNIT;

export const toEurCents = (cents: number, currency: Currency) => Math.round(cents * EUR_PER_UNIT[currency]);
