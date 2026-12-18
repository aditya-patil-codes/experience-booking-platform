import type { Prisma } from "../../generated/prisma/client";

export const PLATFORM_FEE_PERCENT = 10;

export const ACCOUNTS = {
  cash: "cash_at_provider", // money the payment provider holds for us
  revenue: "platform_revenue", // our fee
  refunds: "refunds_payable", // money we owe back to customers
  hostPayable: (hostId: string) => `host_payable:${hostId}`, // money we owe a host
};

type Line = { account: string; direction: "DEBIT" | "CREDIT"; amountCents: number };

// The fee is rounded to whole cents and the host gets the rest, so the shares always add up.
export function splitPayment(amountCents: number) {
  const feeCents = Math.round((amountCents * PLATFORM_FEE_PERCENT) / 100);
  return { feeCents, hostCents: amountCents - feeCents };
}

const sum = (lines: Line[], direction: Line["direction"]) =>
  lines.filter((l) => l.direction === direction).reduce((total, l) => total + l.amountCents, 0);

// The only way to write to the ledger: refuses anything that does not balance.
export async function postEntries(tx: Prisma.TransactionClient, paymentId: string, lines: Line[]) {
  if (lines.some((l) => !Number.isInteger(l.amountCents) || l.amountCents < 0)) {
    throw new Error(`Invalid ledger amount for payment ${paymentId}`);
  }
  if (sum(lines, "DEBIT") !== sum(lines, "CREDIT")) {
    throw new Error(`Unbalanced ledger entry for payment ${paymentId}`);
  }
  const nonZero = lines.filter((l) => l.amountCents > 0);
  await tx.ledgerEntry.createMany({ data: nonZero.map((l) => ({ ...l, paymentId })) });
}

export function recordPaymentReceived(
  tx: Prisma.TransactionClient,
  paymentId: string,
  amountCents: number,
  hostId: string,
) {
  const { feeCents, hostCents } = splitPayment(amountCents);
  return postEntries(tx, paymentId, [
    { account: ACCOUNTS.cash, direction: "DEBIT", amountCents },
    { account: ACCOUNTS.hostPayable(hostId), direction: "CREDIT", amountCents: hostCents },
    { account: ACCOUNTS.revenue, direction: "CREDIT", amountCents: feeCents },
  ]);
}

// A late payment whose seats were gone: we hold the money but owe it all back.
export function recordRefundOwed(tx: Prisma.TransactionClient, paymentId: string, amountCents: number) {
  return postEntries(tx, paymentId, [
    { account: ACCOUNTS.cash, direction: "DEBIT", amountCents },
    { account: ACCOUNTS.refunds, direction: "CREDIT", amountCents },
  ]);
}