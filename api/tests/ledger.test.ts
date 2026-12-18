import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { prisma } from "../src/lib/prisma";
import { postEntries, splitPayment } from "../src/services/ledger";
import { resetDb } from "./helpers";

describe("ledger", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("splits a payment into fee and host share without losing a cent", () => {
    expect(splitPayment(9000)).toEqual({ feeCents: 900, hostCents: 8100 });

    const odd = splitPayment(4999); // 10% is 499.9 cents
    expect(odd).toEqual({ feeCents: 500, hostCents: 4499 });
    expect(odd.feeCents + odd.hostCents).toBe(4999);
  });

  it("refuses to post entries that do not balance", async () => {
    await expect(
      postEntries(prisma, "any-payment", [
        { account: "cash_at_provider", direction: "DEBIT", amountCents: 9000 },
        { account: "platform_revenue", direction: "CREDIT", amountCents: 8999 },
      ]),
    ).rejects.toThrow(/Unbalanced/);

    expect(await prisma.ledgerEntry.count()).toBe(0);
  });
});
