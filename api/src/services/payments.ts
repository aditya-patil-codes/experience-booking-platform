import { prisma } from "../lib/prisma";
import { AppError } from "../errors";
import { paymentProvider } from "../payments";
import type { PaymentEvent } from "../payments/provider";
import { seatsTaken } from "./bookings";
import { recordPaymentReceived, recordRefundOwed } from "./ledger";

// A failed lookup must not block paying: if Razorpay is down for a moment, we just
// reopen the checkout as before. Razorpay never takes money twice for one order.
async function fetchPaidEventSafely(orderId: string) {
  try {
    const event = await paymentProvider.fetchPaidEvent(orderId);
    return event.type === "paid" ? event : null;
  } catch (err) {
    console.error(`Could not check order ${orderId} before paying`, err);
    return null;
  }
}

export async function startPayment(userId: string, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      payment: true,
      slot: {
        select: {
          experience: { select: { priceCents: true, currency: true } },
        },
      },
    },
  });
  if (!booking || booking.userId !== userId) {
    throw new AppError(404, "Booking not found", "NOT_FOUND");
  }

  const holdActive =
    booking.status === "PENDING" &&
    booking.expiresAt !== null &&
    booking.expiresAt > new Date();
  if (!holdActive) {
    throw new AppError(409, "This booking can no longer be paid", "CANNOT_PAY");
  }

  // Paying twice (double click, reopened page) reuses the same order.
  let payment = booking.payment;

  // The customer may have paid already while the webhook is late. Ask before reopening the
  // checkout, because Razorpay refuses to open a paid order and shows an error screen.
  if (payment) {
    const paid = await fetchPaidEventSafely(payment.providerOrderId);
    if (paid) {
      await handlePaymentEvent(paid);
      throw new AppError(409, "This booking is already paid", "ALREADY_PAID");
    }
  }

  if (!payment) {
    const { priceCents, currency } = booking.slot.experience;
    const amountCents = priceCents * booking.seats; // calculated here, never sent by the browser

    // Called outside any transaction: never keep the database waiting on the internet.
    const order = await paymentProvider.createOrder({
      amountCents,
      currency,
      receipt: booking.id,
    });

    payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider: paymentProvider.name,
        providerOrderId: order.orderId,
        amountCents,
        currency,
      },
    });
  }

  return {
    orderId: payment.providerOrderId,
    amountCents: payment.amountCents,
    currency: payment.currency,
    keyId: paymentProvider.publicKey,
  };
}

// What handling one event did. The webhook ignores it; reconciliation counts it.
export type PaymentOutcome =
  | "ignored"
  | "unknown_order"
  | "amount_mismatch"
  | "duplicate"
  | "paid"
  | "refund_owed";

export async function handlePaymentEvent(
  event: PaymentEvent,
): Promise<PaymentOutcome> {
  if (event.type !== "paid") return "ignored";

  return prisma.$transaction(async (tx): Promise<PaymentOutcome> => {
    const payment = await tx.payment.findUnique({
      where: { providerOrderId: event.orderId },
      include: {
        booking: {
          include: {
            slot: { select: { experience: { select: { hostId: true } } } },
          },
        },
      },
    });
    if (!payment) {
      console.warn(`Payment event for unknown order ${event.orderId}`);
      return "unknown_order";
    }

    if (
      event.amountCents !== payment.amountCents ||
      event.currency !== payment.currency
    ) {
      console.error(
        `Amount mismatch on payment ${payment.id}: needs manual review`,
      );
      return "amount_mismatch";
    }

    // Lock the date's row: the same lock as booking, so the seat count below is safe.
    const [slot] = await tx.$queryRaw<{ capacity: number }[]>`
      SELECT capacity FROM "Slot" WHERE id = ${payment.booking.slotId} FOR UPDATE`;
    if (!slot) throw new Error(`Slot ${payment.booking.slotId} not found`);

    // Idempotency: only the first delivery can move the payment to SUCCEEDED.
    // FAILED is included because reconciliation gives up on abandoned payments:
    // if money arrives after that, it must still be recorded, never lost.
    const claimed = await tx.payment.updateMany({
      where: { id: payment.id, status: { in: ["PENDING", "FAILED"] } },
      data: { status: "SUCCEEDED", providerPaymentId: event.paymentId },
    });
    if (claimed.count === 0) return "duplicate"; // already handled

    // Keep the booking if the seats are free. This is always true for an active hold,
    // and decides the case of a payment that arrived after the hold expired.
    const booking = payment.booking;
    const takenByOthers = await seatsTaken(
      tx,
      booking.slotId,
      new Date(),
      booking.id,
    );

    if (takenByOthers + booking.seats <= slot.capacity) {
      await tx.booking.update({
        where: { id: booking.id },
        data: { status: "PAID" },
      });
      await recordPaymentReceived(
        tx,
        payment.id,
        payment.amountCents,
        booking.slot.experience.hostId,
      );
      return "paid";
    } else {
      await tx.booking.update({
        where: { id: booking.id },
        data: { status: "CANCELLED" },
      });
      await recordRefundOwed(tx, payment.id, payment.amountCents);
      console.error(
        `Payment ${payment.id} succeeded but the seats are gone: refund needed`,
      );
      return "refund_owed";
    }
  });
}

// Wait this long before asking the provider: the webhook usually arrives within seconds.
export const WEBHOOK_GRACE_MS = 2 * 60_000;
// An order still unpaid after this was abandoned. Stop asking about it.
export const GIVE_UP_AFTER_MS = 24 * 60 * 60_000;
const BATCH_SIZE = 100;

export type ReconcileResult = {
  checked: number;
  outcomes: Partial<Record<PaymentOutcome, number>>;
  abandoned: number;
  errors: number;
};

// The safety net for lost webhooks: ask the provider about every open payment
// and send what it says through the same path a webhook takes.
export async function reconcilePayments(
  now = new Date(),
): Promise<ReconcileResult> {
  const open = await prisma.payment.findMany({
    where: {
      status: "PENDING",
      createdAt: { lt: new Date(now.getTime() - WEBHOOK_GRACE_MS) },
    },
    select: { id: true, providerOrderId: true, createdAt: true },
    orderBy: { createdAt: "asc" },
    take: BATCH_SIZE,
  });

  const result: ReconcileResult = {
    checked: open.length,
    outcomes: {},
    abandoned: 0,
    errors: 0,
  };

  // One at a time, outside any transaction: each provider call is a network request.
  for (const payment of open) {
    try {
      const event = await paymentProvider.fetchPaidEvent(
        payment.providerOrderId,
      );

      if (event.type === "paid") {
        const outcome = await handlePaymentEvent(event);
        result.outcomes[outcome] = (result.outcomes[outcome] ?? 0) + 1;
      } else if (now.getTime() - payment.createdAt.getTime() > GIVE_UP_AFTER_MS) {
        const marked = await prisma.payment.updateMany({
          where: { id: payment.id, status: "PENDING" },
          data: { status: "FAILED" },
        });
        result.abandoned += marked.count;
      }
    } catch (err) {
      // One failed lookup must not stop the others. It is retried on the next run.
      result.errors += 1;
      console.error(`Reconcile failed for payment ${payment.id}`, err);
    }
  }

  return result;
}
