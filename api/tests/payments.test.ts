import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { prisma } from "../src/lib/prisma";
import { resetDb, loginAgent, setupSlot } from "./helpers";

async function holdTwoSeats() {
  const { slot } = await setupSlot(8); // experience price is 4500 cents
  const customer = await loginAgent("CUSTOMER", "rahul@example.com");
  const res = await customer.post("/bookings").send({ slotId: slot.id, seats: 2 }).expect(201);
  return { customer, bookingId: res.body.booking.id as string };
}

describe("payments", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("creates an order with the amount calculated on the server", async () => {
    const { customer, bookingId } = await holdTwoSeats();

    const res = await customer.post(`/bookings/${bookingId}/pay`);

    expect(res.status).toBe(200);
    expect(res.body.checkout).toMatchObject({ amountCents: 9000, currency: "EUR" });
    expect(res.body.checkout.orderId).toMatch(/^order_fake_/);

    const payment = await prisma.payment.findUnique({ where: { bookingId } });
    expect(payment).toMatchObject({ amountCents: 9000, status: "PENDING", provider: "fake" });
  });

  it("reuses the same order when paying twice", async () => {
    const { customer, bookingId } = await holdTwoSeats();

    const first = await customer.post(`/bookings/${bookingId}/pay`);
    const second = await customer.post(`/bookings/${bookingId}/pay`);

    expect(second.body.checkout.orderId).toBe(first.body.checkout.orderId);
    expect(await prisma.payment.count()).toBe(1);
  });

  it("does not let someone pay another person's booking", async () => {
    const { bookingId } = await holdTwoSeats();
    const stranger = await loginAgent("CUSTOMER", "stranger@example.com");

    const res = await stranger.post(`/bookings/${bookingId}/pay`);
    expect(res.status).toBe(404);
  });

  it("refuses to pay an expired hold", async () => {
    const { customer, bookingId } = await holdTwoSeats();
    await prisma.booking.update({
      where: { id: bookingId },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const res = await customer.post(`/bookings/${bookingId}/pay`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CANNOT_PAY");
  });
});