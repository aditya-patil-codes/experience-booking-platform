import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { prisma } from "../src/lib/prisma";
import { paymentProvider } from "../src/payments";
import { FakeProvider } from "../src/payments/fake";
import {
  handlePaymentEvent,
  reconcilePayments,
  GIVE_UP_AFTER_MS,
} from "../src/services/payments";
import { resetDb, loginAgent, setupSlot } from "./helpers";

// In tests the provider is always the fake one.
const fake = paymentProvider as FakeProvider;

// A customer holds 2 seats and starts paying. Price 4500 cents, so 9000 in total.
async function startPaying(email = "rahul@example.com", slotId?: string) {
  const id = slotId ?? (await setupSlot(8)).slot.id;
  const customer = await loginAgent("CUSTOMER", email);
  const booked = await customer
    .post("/bookings")
    .send({ slotId: id, seats: 2 })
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

// Pretend the payment was created `ms` ago, so it is past the webhook grace period.
const ageBy = (orderId: string, ms: number) =>
  prisma.payment.update({
    where: { providerOrderId: orderId },
    data: { createdAt: new Date(Date.now() - ms) },
  });

const loadBooking = (id: string) =>
  prisma.booking.findUnique({
    where: { id },
    include: { payment: { include: { ledgerEntries: true } } },
  });

describe("payment reconciliation", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("confirms a paid booking whose webhook never arrived", async () => {
    const { bookingId, orderId } = await startPaying();
    fake.markPaid(orderId, 9000); // the customer paid, the webhook was lost
    await ageBy(orderId, 5 * 60_000);

    const result = await reconcilePayments();

    expect(result).toMatchObject({ checked: 1, outcomes: { paid: 1 }, errors: 0 });
    const booking = await loadBooking(bookingId);
    expect(booking?.status).toBe("PAID");
    expect(booking?.payment?.status).toBe("SUCCEEDED");
    expect(booking?.payment?.ledgerEntries).toHaveLength(3);
  });

  it("does nothing when the real webhook arrives after reconciliation", async () => {
    const { bookingId, orderId } = await startPaying();
    fake.markPaid(orderId, 9000);
    await ageBy(orderId, 5 * 60_000);
    await reconcilePayments();

    // The late webhook carries the same event. It must not book or record twice.
    const lateWebhook = await fake.fetchPaidEvent(orderId);
    expect(await handlePaymentEvent(lateWebhook)).toBe("duplicate");

    const booking = await loadBooking(bookingId);
    expect(booking?.payment?.ledgerEntries).toHaveLength(3);
  });

  it("leaves fresh payments to the webhook", async () => {
    const { bookingId, orderId } = await startPaying();
    fake.markPaid(orderId, 9000); // paid, but only seconds ago

    const result = await reconcilePayments();

    expect(result.checked).toBe(0);
    expect((await loadBooking(bookingId))?.status).toBe("PENDING");
  });

  it("keeps asking about an unpaid order until it is a day old, then gives up", async () => {
    const { bookingId, orderId } = await startPaying();
    await ageBy(orderId, 5 * 60_000);

    expect(await reconcilePayments()).toMatchObject({ checked: 1, abandoned: 0 });
    expect((await loadBooking(bookingId))?.payment?.status).toBe("PENDING");

    await ageBy(orderId, GIVE_UP_AFTER_MS + 60_000);
    expect(await reconcilePayments()).toMatchObject({ checked: 1, abandoned: 1 });
    expect((await loadBooking(bookingId))?.payment?.status).toBe("FAILED");

    // A FAILED payment is never asked about again.
    expect((await reconcilePayments()).checked).toBe(0);
  });

  it("still records money that arrives after we gave up", async () => {
    const { bookingId, orderId } = await startPaying();
    await ageBy(orderId, GIVE_UP_AFTER_MS + 60_000);
    await reconcilePayments(); // marks it FAILED

    fake.markPaid(orderId, 9000);
    const outcome = await handlePaymentEvent(await fake.fetchPaidEvent(orderId));

    expect(outcome).toBe("paid"); // the seats were still free
    const booking = await loadBooking(bookingId);
    expect(booking?.payment?.status).toBe("SUCCEEDED");
    expect(booking?.payment?.ledgerEntries).toHaveLength(3);
  });

  it("keeps going when one lookup fails", async () => {
    const first = await startPaying("first@example.com");
    const second = await startPaying("second@example.com", first.slotId);
    await ageBy(first.orderId, 10 * 60_000); // oldest, so checked first
    await ageBy(second.orderId, 5 * 60_000);
    fake.markPaid(second.orderId, 9000);

    vi.spyOn(fake, "fetchPaidEvent").mockRejectedValueOnce(new Error("provider is down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await reconcilePayments();
    vi.restoreAllMocks(); // undo both spies

    expect(result).toMatchObject({ checked: 2, errors: 1, outcomes: { paid: 1 } });
    expect((await loadBooking(first.bookingId))?.status).toBe("PENDING"); // retried next run
    expect((await loadBooking(second.bookingId))?.status).toBe("PAID");
  });
});
