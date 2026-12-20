import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useMe } from "@/lib/auth";
import { useCreateBooking, useMyBookings } from "@/lib/bookings";
import type { ExperienceDetail } from "@/lib/types";

const MAX_SEATS = 10; // the API allows at most 10 seats per booking

// One booking in progress. The desktop panel and the phone sheet share this,
// so they can never disagree about the date or the number of seats.
export function useBookingFlow(experience: ExperienceDetail) {
  const me = useMe();
  const create = useCreateBooking(experience.id);
  const mine = useMyBookings(me.data?.role === "CUSTOMER");
  const [slotId, setSlotId] = useState<string | null>(null);
  const [wanted, setWanted] = useState(1);
  const [shownId, setShownId] = useState<string | null>(null);
  const [hiddenId, setHiddenId] = useState<string | null>(null);

  // Smart default: the first date that still has seats.
  const open = experience.slots.filter((s) => s.seatsLeft > 0);
  const slot = open.find((s) => s.id === slotId) ?? open[0];
  const maxSeats = slot ? Math.min(MAX_SEATS, slot.seatsLeft) : 1;
  const seats = Math.min(wanted, maxSeats); // someone else may have booked in the meantime

  // A hold you have here: the one you just made, or one from before a refresh.
  const hold = mine.data?.find(
    (b) => b.status === "PENDING" && b.slot.experience.id === experience.id && b.id !== hiddenId,
  );
  // Remember which one we show, so it stays on screen after it turns PAID or runs out.
  if (hold && hold.id !== shownId) setShownId(hold.id);
  const booking = mine.data?.find((b) => b.id === shownId && b.id !== hiddenId);

  return {
    role: me.isPending ? "loading" : (me.data?.role ?? "VISITOR"),
    slot,
    seats,
    maxSeats,
    totalCents: experience.priceCents * seats,
    booking,
    justBooked: booking !== undefined && booking.id === create.data?.id,
    error: create.error ? errorMessage(create.error) : null,
    status: create.isPending ? "loading" : create.isSuccess && create.data.id !== hiddenId ? "done" : "idle",
    chooseSlot: (id: string) => {
      setSlotId(id);
      create.reset(); // an old error is about the old date
    },
    setSeats: setWanted,
    submit: () => slot && create.mutate({ slotId: slot.id, seats }),
    startOver: () => {
      if (booking) setHiddenId(booking.id);
      create.reset();
    },
  } as const;
}

export type BookingFlow = ReturnType<typeof useBookingFlow>;

function errorMessage(error: Error) {
  switch (error instanceof ApiError ? error.code : null) {
    case "NOT_ENOUGH_SEATS":
      return "Someone was faster and there are not enough seats left. The numbers are up to date now, so choose again.";
    case "SLOT_CLOSED":
      return "This date has already started. Choose another one.";
    case "UNAUTHORIZED":
      return "Your session has ended. Log in again to book.";
    default:
      return "Could not hold your seats. Check your connection and try again.";
  }
}
