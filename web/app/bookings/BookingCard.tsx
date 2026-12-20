import Link from "next/link";
import { CheckCircle2, CircleSlash, Clock, Undo2, type LucideIcon } from "lucide-react";
import { Photo } from "@/components/Photo";
import { PendingBooking } from "@/components/booking/PendingBooking";
import { bookingTotal } from "@/lib/bookings";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { photoFor } from "@/lib/photos";
import type { BookingStatus, MyBooking } from "@/lib/types";

// An icon and a word for each status, so it is clear without seeing the color.
const STATUS: Record<BookingStatus, { label: string; Icon: LucideIcon; className: string }> = {
  PENDING: { label: "Waiting for payment", Icon: Clock, className: "bg-accent-soft text-accent-strong" },
  PAID: { label: "Paid", Icon: CheckCircle2, className: "bg-success-soft text-success" },
  CONFIRMED: { label: "Confirmed", Icon: CheckCircle2, className: "bg-success-soft text-success" },
  CANCELLED: { label: "Cancelled", Icon: CircleSlash, className: "bg-sand text-muted" },
  EXPIRED: { label: "Hold ended", Icon: Clock, className: "bg-sand text-muted" },
  REFUNDED: { label: "Refunded", Icon: Undo2, className: "bg-sand text-muted" },
};

export function BookingCard({ booking, past }: { booking: MyBooking; past: boolean }) {
  const { experience, startsAt } = booking.slot;
  const { label, Icon, className } = STATUS[booking.status];
  const photo = photoFor(experience);
  const refundOwed = booking.status === "CANCELLED" && booking.payment?.status === "SUCCEEDED";
  const ended = booking.status === "CANCELLED" || booking.status === "EXPIRED";

  return (
    <article
      className={cn(
        "grid gap-x-7 gap-y-5 rounded-3xl border bg-surface p-4 sm:grid-cols-[13rem_1fr] sm:p-5",
        booking.status === "PENDING" ? "border-accent" : "border-line",
      )}
    >
      <div className={cn("relative aspect-21/9 overflow-hidden rounded-2xl bg-sand sm:aspect-4/3", ended && "opacity-60 grayscale")}>
        {photo && <Photo src={photo} alt="" sizes="(min-width: 640px) 13rem, 100vw" className="object-cover" />}
      </div>

      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <h2 className="text-xl font-bold">
            <Link href={`/experiences/${experience.id}`} className="underline-offset-4 hover:underline">
              {experience.title}
            </Link>
          </h2>
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium", className)}>
            <Icon className="size-4" aria-hidden />
            {label}
          </span>
        </div>

        <p className="mt-2 text-lg">{formatDate(startsAt, experience.timeZone)} <span className="text-base text-muted">local time</span></p>
        <p className="text-muted">
          {experience.city}, {booking.seats} {booking.seats === 1 ? "seat" : "seats"}
          {!ended && `, ${bookingTotal(booking)}`}
        </p>

        {refundOwed && (
          <p className="mt-3 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
            Your payment of {bookingTotal(booking)} arrived after the seats were gone. We owe you a refund.
          </p>
        )}

        {booking.status === "PENDING" ? (
          <div className="mt-5 max-w-md">
            <PendingBooking booking={booking} />
          </div>
        ) : (
          past && (
            <Link
              href={`/experiences/${experience.id}`}
              className="mt-auto self-start pt-4 font-medium underline underline-offset-4"
            >
              {ended ? "See other dates" : "Book it again"}
            </Link>
          )
        )}
      </div>
    </article>
  );
}
