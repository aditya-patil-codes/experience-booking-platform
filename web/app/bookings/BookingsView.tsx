"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { StateMessage } from "@/components/StateMessage";
import { Suggestions } from "@/components/Suggestions";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CollapseItem } from "@/components/ui/CollapseItem";
import { PillGroup } from "@/components/ui/PillGroup";
import { useMe } from "@/lib/auth";
import { useMyBookings } from "@/lib/bookings";
import { loginHref } from "@/lib/nextPath";
import { useNow } from "@/lib/useNow";
import type { MyBooking } from "@/lib/types";
import { BookingCard } from "./BookingCard";

export function BookingsView() {
  const me = useMe();
  const isCustomer = me.data?.role === "CUSTOMER";
  const bookings = useMyBookings(isCustomer);

  if (!me.isPending && !me.data) {
    return (
      <StateMessage title="Log in to see your bookings" text="Your holds, payments and dates are all in one place.">
        <ButtonLink href={loginHref("/bookings")}>Log in</ButtonLink>
      </StateMessage>
    );
  }
  if (me.data && !isCustomer) {
    return (
      <StateMessage title="Hosts do not make bookings" text="Your dates and the seats people booked are on your dashboard.">
        <ButtonLink href="/host">Go to your dashboard</ButtonLink>
      </StateMessage>
    );
  }
  if (bookings.isError) {
    return (
      <StateMessage title="We could not load your bookings" text="They are safe. Check your connection, then try again.">
        <Button onClick={() => bookings.refetch()}>Try again</Button>
      </StateMessage>
    );
  }
  if (bookings.isPending) {
    return (
      <div aria-hidden className="mt-8 animate-pulse space-y-4">
        <div className="h-12 w-56 rounded-full bg-sand" />
        <div className="h-40 rounded-3xl bg-sand" />
        <div className="h-40 rounded-3xl bg-sand" />
      </div>
    );
  }
  if (bookings.data.length === 0) {
    return (
      <>
        <StateMessage title="No bookings yet" text="Pick something you like, choose a date and hold your seats.">
          <ButtonLink href="/experiences">Explore experiences</ButtonLink>
        </StateMessage>
        <Suggestions />
      </>
    );
  }
  return <BookingList bookings={bookings.data} />;
}

type Tab = "upcoming" | "past";

function BookingList({ bookings }: { bookings: MyBooking[] }) {
  const now = useNow(30_000);
  const [tab, setTab] = useState<Tab>("upcoming");

  const time = (b: MyBooking) => new Date(b.slot.startsAt).getTime();
  const isUpcoming = (b: MyBooking) =>
    b.status === "PENDING" || ((b.status === "PAID" || b.status === "CONFIRMED") && time(b) > now);

  // Unpaid holds first, because their time is running out. Then the nearest date.
  const upcoming = bookings
    .filter(isUpcoming)
    .sort((a, b) => Number(b.status === "PENDING") - Number(a.status === "PENDING") || time(a) - time(b));
  const past = bookings.filter((b) => !isUpcoming(b)).sort((a, b) => time(b) - time(a));
  const shown = tab === "upcoming" ? upcoming : past;

  return (
    <>
      <div className="mt-8">
        <PillGroup<Tab>
          label="Show"
          value={tab}
          onChange={setTab}
          options={[
            { value: "upcoming", label: `Upcoming (${upcoming.length})` },
            { value: "past", label: `Past and cancelled (${past.length})` },
          ]}
        />
      </div>

      {shown.length === 0 && (
        <StateMessage
          title={tab === "upcoming" ? "Nothing coming up" : "Nothing here yet"}
          text={
            tab === "upcoming"
              ? "Your next experience will show up here."
              : "Bookings move here after their date, or when a hold ends."
          }
        >
          {tab === "upcoming" && <ButtonLink href="/experiences">Explore experiences</ButtonLink>}
        </StateMessage>
      )}

      {/* The key starts a fresh list per tab, so switching tabs does not play the fold animation. */}
      <ul key={tab} className="mt-6">
        <AnimatePresence initial={false}>
          {shown.map((b) => (
            <CollapseItem key={b.id} className="pb-4">
              <BookingCard booking={b} past={tab === "past"} />
            </CollapseItem>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
