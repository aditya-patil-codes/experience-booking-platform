"use client";

import Link from "next/link";
import { useMe } from "@/lib/auth";
import { useMyBookings } from "@/lib/bookings";
import { BookingCard } from "./BookingCard";

export function BookingsView() {
  const me = useMe();
  const isCustomer = me.data?.role === "CUSTOMER";
  const bookings = useMyBookings(isCustomer);

  if (me.isPending) return <p>Loading...</p>;

  if (!me.data) {
    return (
      <p>
        Please{" "}
        <Link href="/login" className="underline">
          log in
        </Link>{" "}
        to see your bookings.
      </p>
    );
  }

  if (!isCustomer) {
    return (
      <p className="text-gray-600">
        Hosts do not make bookings. Go to your{" "}
        <Link href="/host" className="underline">
          host dashboard
        </Link>
        .
      </p>
    );
  }

  if (bookings.isPending) return <p>Loading your bookings...</p>;
  if (bookings.isError)
    return (
      <p className="text-red-600">
        Could not load your bookings. Try again later.
      </p>
    );

  if (bookings.data.length === 0) {
    return (
      <div>
        <p>You have no bookings yet.</p>
        <Link href="/experiences" className="mt-2 inline-block underline">
          Browse experiences
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {bookings.data.map((b) => (
        <BookingCard key={b.id} booking={b} />
      ))}
    </ul>
  );
}
