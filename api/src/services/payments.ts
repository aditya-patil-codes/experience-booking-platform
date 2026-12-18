import { prisma } from "../lib/prisma";
import { AppError } from "../errors";
import { paymentProvider } from "../payments";

export async function startPayment(userId: string, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      payment: true,
      slot: { select: { experience: { select: { priceCents: true, currency: true } } } },
    },
  });
  if (!booking || booking.userId !== userId) {
    throw new AppError(404, "Booking not found", "NOT_FOUND");
  }

  const holdActive =
    booking.status === "PENDING" && booking.expiresAt !== null && booking.expiresAt > new Date();
  if (!holdActive) {
    throw new AppError(409, "This booking can no longer be paid", "CANNOT_PAY");
  }

  // Paying twice (double click, reopened page) reuses the same order.
  let payment = booking.payment;
  if (!payment) {
    const { priceCents, currency } = booking.slot.experience;
    const amountCents = priceCents * booking.seats; // calculated here, never sent by the browser

    // Called outside any transaction: never keep the database waiting on the internet.
    const order = await paymentProvider.createOrder({ amountCents, currency, receipt: booking.id });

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