"use client";

import { useState } from "react";
import Link from "next/link";
import { useMe } from "@/lib/auth";
import { useCreateBooking } from "@/lib/bookings";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SlotWithSeats } from "@/lib/types";

type Props = { experienceId: string; slots: SlotWithSeats[] };

export function BookingPanel({ experienceId, slots }: Props) {
  const me = useMe();
  const booking = useCreateBooking(experienceId);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [seats, setSeats] = useState(1);

  const selected = slots.find((s) => s.id === slotId);
  const maxSeats = selected ? Math.min(10, selected.seatsLeft) : 1;
  const canBook = selected !== undefined && seats <= selected.seatsLeft;

  if (slots.length === 0) return <p>No upcoming dates right now.</p>;

  if (booking.isSuccess) {
    return (
      <div className="rounded border border-green-600 bg-green-50 p-4">
        <p className="font-semibold">Your seats are held 🎉</p>
        <p className="mt-1 text-sm">
          {booking.data.seats} {booking.data.seats === 1 ? "seat is" : "seats are"} reserved for you
          {booking.data.expiresAt && <> until {formatDate(booking.data.expiresAt)}</>}.
        </p>
        <button onClick={() => booking.reset()} className="mt-3 text-sm underline">
          Book another date
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (selected) booking.mutate({ slotId: selected.id, seats });
      }}
    >
      <fieldset>
        <legend className="mb-3 text-xl font-semibold">Pick a date</legend>
        <ul className="divide-y rounded border">
          {slots.map((slot) => {
            const soldOut = slot.seatsLeft === 0;
            return (
              <li key={slot.id}>
                <label
                  className={`flex items-center justify-between gap-3 p-3 ${
                    soldOut ? "opacity-50" : "cursor-pointer hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="slot"
                      checked={slotId === slot.id}
                      disabled={soldOut}
                      onChange={() => {
                        setSlotId(slot.id);
                        setSeats(1);
                        booking.reset();
                      }}
                    />
                    {formatDate(slot.startsAt)}
                  </span>
                  <span className={seatColor(slot.seatsLeft)}>
                    {soldOut ? "Sold out" : `${slot.seatsLeft} of ${slot.capacity} seats left`}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {me.isPending ? null : !me.data ? (
        <Link href="/login" className="mt-4 inline-block rounded bg-black px-4 py-2 text-white">
          Log in to book
        </Link>
      ) : me.data.role === "HOST" ? (
        <p className="mt-4 text-sm text-gray-600">
          You are logged in as a host. Hosts cannot book experiences.
        </p>
      ) : (
        <div className="mt-4 flex items-center gap-3">
          <select
            value={seats}
            onChange={(e) => setSeats(Number(e.target.value))}
            disabled={!selected}
            aria-label="Number of seats"
            className="rounded border p-2"
          >
            {Array.from({ length: Math.max(maxSeats, 1) }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "seat" : "seats"}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!canBook || booking.isPending}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            {booking.isPending ? "Booking..." : "Book"}
          </button>
        </div>
      )}

      {booking.isError && (
        <p className="mt-3 text-sm text-red-600">{bookingErrorMessage(booking.error)}</p>
      )}
    </form>
  );
}

function seatColor(left: number) {
  return left === 0 ? "text-red-600" : left <= 3 ? "text-amber-600" : "text-gray-600";
}

function bookingErrorMessage(error: Error) {
  if (!(error instanceof ApiError)) return "Something went wrong, try again.";
  switch (error.code) {
    case "NOT_ENOUGH_SEATS":
      return `${error.message}. The seat counts above are now up to date.`;
    case "SLOT_CLOSED":
      return "This date has already started. Please pick another one.";
    case "UNAUTHORIZED":
      return "Your session has expired. Please log in again.";
    case "FORBIDDEN":
      return "Only customers can book experiences.";
    default:
      return "Something went wrong, try again.";
  }
}