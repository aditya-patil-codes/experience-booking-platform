"use client";

import { toast } from "sonner";
import { CollapseItem } from "@/components/ui/CollapseItem";
import { HoldButton } from "@/components/ui/HoldButton";
import { useDeleteSlot } from "@/lib/host";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { HostSlot } from "@/lib/types";
import { SeatsBar } from "../../SeatsBar";

export function SlotRow({ experienceId, timeZone, slot }: { experienceId: string; timeZone: string; slot: HostSlot }) {
  const del = useDeleteSlot(experienceId);

  const remove = async () => {
    try {
      await del.mutateAsync(slot.id);
      toast(`${formatDate(slot.startsAt, timeZone)} removed`);
    } catch (err) {
      toast.error(
        err instanceof ApiError && err.code === "HAS_BOOKINGS"
          ? "Someone has booked this date before, so it cannot be removed."
          : "Could not remove this date. Try again.",
      );
    }
  };

  return (
    <CollapseItem className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 border-t border-line py-4 sm:grid-cols-[11rem_1fr_auto]">
      <span className="text-lg font-medium">{formatDate(slot.startsAt, timeZone)}</span>
      <SeatsBar taken={slot.seatsTaken} capacity={slot.capacity} className="max-sm:order-last max-sm:col-span-2" />
      {slot.seatsTaken > 0 ? (
        <span className="text-sm text-muted">Has bookings</span>
      ) : (
        <HoldButton size="sm" onConfirm={remove} pending={del.isPending} pendingText="Removing">
          Remove
        </HoldButton>
      )}
    </CollapseItem>
  );
}
