import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { createHmac } from "node:crypto";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { TEST_WEBHOOK_SECRET } from "../src/payments/fake";
import { resetDb, loginAgent, setupSlot } from "./helpers";

const sign = (body: string) =>
  createHmac("sha256", TEST_WEBHOOK_SECRET).update(body).digest("hex");

function paidEvent(orderId: string, amount: number, paymentId = "pay_test_1") {
  return JSON.stringify({
    event: "order.paid",
    payload: {
      payment: {
        entity: { id: paymentId, order_id: orderId, amount, currency: "EUR" },
      },
    },
  });
}

function sendWebhook(body: string, signature = sign(body)) {
  return request(app)
    .post("/webhooks/payments")
    .set("Content-Type", "application/json")
    .set("x-razorpay-signature", signature)
    .send(body);
}

// A customer holds `seats` seats and starts paying. Experience price is 4500 cents.
async function holdAndStartPaying(
  capacity: number,
  seats: number,
  email = "rahul@example.com",
  slotId?: string,
) {
  const id = slotId ?? (await setupSlot(capacity)).slot.id;
  const customer = await loginAgent("CUSTOMER", email);
  const booked = await customer
    .post("/bookings")
    .send({ slotId: id, seats })
    .expect(201);
  const paid = await customer
    .post(`/bookings/${booked.body.booking.id}/pay`)
    .expect(200);
  return {
    slotId: id,
    bookingId: booked.body.booking.id as string,
    orderId: paid.body.checkout.orderId as string,
  };
}

const expireHold = (id: string) =>
  prisma.booking.update({
    where: { id },
    data: { expiresAt: new Date(Date.now() - 60_000) },
  });

async function ledgerFor(bookingId: string) {
  const payment = await prisma.payment.findUnique({
    where: { bookingId },
    include: { ledgerEntries: true },
  });
  return payment?.ledgerEntries ?? [];
}

const total = (
  entries: { direction: string; amountCents: number }[],
  direction: string,
) =>
  entries
    .filter((e) => e.direction === direction)
    .reduce((s, e) => s + e.amountCents, 0);
describe("payment webhooks", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("rejects a webhook with a wrong signature", async () => {
    const { bookingId, orderId } = await holdAndStartPaying(8, 2);

    const res = await sendWebhook(
      paidEvent(orderId, 9000),
      "not_a_real_signature",
    );

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_SIGNATURE");
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });
    expect(booking?.status).toBe("PENDING");
  });

  it("marks the payment SUCCEEDED and the booking PAID", async () => {
    const { bookingId, orderId } = await holdAndStartPaying(8, 2);

    const res = await sendWebhook(paidEvent(orderId, 9000));

    expect(res.status).toBe(200);
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true },
    });
    expect(booking?.status).toBe("PAID");
    expect(booking?.payment).toMatchObject({
      status: "SUCCEEDED",
      providerPaymentId: "pay_test_1",
    });
    const entries = await ledgerFor(bookingId);
    expect(entries).toHaveLength(3);
    expect(total(entries, "DEBIT")).toBe(9000);
    expect(total(entries, "CREDIT")).toBe(9000);
    expect(
      entries.find((e) => e.account === "platform_revenue")?.amountCents,
    ).toBe(900);
  });

  it("handles the same webhook twice as if it came once", async () => {
    const { bookingId, orderId } = await holdAndStartPaying(8, 2);
    const body = paidEvent(orderId, 9000);

    const [first, second] = await Promise.all([
      sendWebhook(body),
      sendWebhook(body),
    ]);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true },
    });
    expect(booking?.status).toBe("PAID");
    expect(booking?.payment?.status).toBe("SUCCEEDED");
    expect(await ledgerFor(bookingId)).toHaveLength(3); // recorded once, not twice
  });

  it("keeps a late payment when the seats are still free", async () => {
    const { bookingId, orderId } = await holdAndStartPaying(8, 2);
    await expireHold(bookingId);

    await sendWebhook(paidEvent(orderId, 9000)).expect(200);

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });
    expect(booking?.status).toBe("PAID");
  });

  it("cancels a late payment when someone else took the seats", async () => {
    const late = await holdAndStartPaying(2, 2);
    await expireHold(late.bookingId);
    await holdAndStartPaying(2, 2, "fast@example.com", late.slotId); // takes the freed seats

    await sendWebhook(paidEvent(late.orderId, 9000)).expect(200);

    const booking = await prisma.booking.findUnique({
      where: { id: late.bookingId },
      include: { payment: true },
    });
    expect(booking?.status).toBe("CANCELLED");
    expect(booking?.payment?.status).toBe("SUCCEEDED"); // money taken: refund needed
    const entries = await ledgerFor(late.bookingId);
    expect(entries.map((e) => [e.account, e.direction, e.amountCents])).toEqual(
      expect.arrayContaining([
        ["cash_at_provider", "DEBIT", 9000],
        ["refunds_payable", "CREDIT", 9000],
      ]),
    );
    expect(entries).toHaveLength(2);
  });

  it("ignores events it does not handle", async () => {
    const body = JSON.stringify({ event: "payment.authorized", payload: {} });
    const res = await sendWebhook(body);
    expect(res.status).toBe(200);
  });
});
