"use client";

import { useEffect, useRef } from "react";
import { CheckDraw } from "@/components/ui/CheckDraw";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PendingBooking } from "@/components/booking/PendingBooking";
import { bookingTotal } from "@/lib/bookings";
import { formatDate } from "@/lib/format";
import type { MyBooking } from "@/lib/types";

// Takes the place of the form once you have seats: pay here, then see the confirmation.
type Props = { booking: MyBooking; justBooked: boolean; onStartOver: () => void };

export function BookingResult({ booking, justBooked, onStartOver }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const paid = booking.status === "PAID" || booking.status === "CONFIRMED";
  const held = booking.status === "PENDING";
  const refundOwed = !paid && booking.payment?.status === "SUCCEEDED";

  // When something just happened, move keyboard and screen reader users to the news. Not when
  // the page simply opens with an old hold: then nobody asked to be moved.
  const lastStatus = useRef(justBooked ? null : booking.status);
  useEffect(() => {
    if (lastStatus.current === booking.status) return;
    lastStatus.current = booking.status;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center" });
  }, [booking.status]);

  const seats = `${booking.seats} ${booking.seats === 1 ? "seat" : "seats"}`;

  return (
    <div>
      {paid && (
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckDraw className="size-8" />
        </span>
      )}
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">
        {paid ? "You are going" : held ? "Your seats are waiting" : "This hold has ended"}
      </h2>
      <p className="mt-2 text-muted">
        {paid
          ? `${seats} on ${formatDate(booking.slot.startsAt, booking.slot.experience.timeZone)}. You paid ${bookingTotal(booking)}.`
          : held
            ? `${seats} on ${formatDate(booking.slot.startsAt, booking.slot.experience.timeZone)}`
            : refundOwed
              ? `Your payment of ${bookingTotal(booking)} arrived after the seats were gone. We owe you a refund.`
              : "The seats are back on sale and you paid nothing. You can choose a date again."}
      </p>

      <div className="mt-6">
        {paid ? (
          <ButtonLink href="/bookings" variant="secondary">
            See my bookings
          </ButtonLink>
        ) : held ? (
          <PendingBooking booking={booking} />
        ) : (
          <Button onClick={onStartOver}>Choose a date</Button>
        )}
      </div>

      {(paid || held) && (
        <button type="button" onClick={onStartOver} className="mt-5 text-muted underline underline-offset-4 hover:text-ink">
          Book another date
        </button>
      )}
    </div>
  );
}
