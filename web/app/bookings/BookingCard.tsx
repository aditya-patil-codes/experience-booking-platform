import Link from "next/link";
import type { BookingStatus, MyBooking } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/format";
import { HoldCountdown } from "./HoldCountdown";
import { CancelButton } from "./CancelButton";
import { PayButton } from "./PayButton";

const STATUS_STYLES: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  PENDING: { label: "On hold", className: "bg-amber-100 text-amber-800" },
  PAID: { label: "Paid", className: "bg-green-100 text-green-800" },
  CONFIRMED: { label: "Confirmed", className: "bg-green-100 text-green-800" },
  CANCELLED: { label: "Cancelled", className: "bg-gray-100 text-gray-600" },
  REFUNDED: { label: "Refunded", className: "bg-gray-100 text-gray-600" },
  EXPIRED: { label: "Expired", className: "bg-gray-100 text-gray-600" },
};

export function BookingCard({ booking }: { booking: MyBooking }) {
  const { experience, startsAt } = booking.slot;
  const status = STATUS_STYLES[booking.status];

  return (
    <li className="rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/experiences/${experience.id}`}
            className="font-semibold hover:underline"
          >
            {experience.title}
          </Link>
          <p className="text-sm text-gray-600">
            {experience.city} · {formatDate(startsAt)}
          </p>
          <p className="mt-1 text-sm">
            {booking.seats} {booking.seats === 1 ? "seat" : "seats"} ·{" "}
            {formatPrice(
              experience.priceCents * booking.seats,
              experience.currency,
            )}
          </p>
          {booking.status === "PENDING" && booking.expiresAt && (
            <div className="mt-3 flex items-center gap-4">
              <PayButton booking={booking} />
              <HoldCountdown expiresAt={booking.expiresAt} />
              <CancelButton bookingId={booking.id} />
            </div>
          )}
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
        >
          {status.label}
        </span>
      </div>
    </li>
  );
}
