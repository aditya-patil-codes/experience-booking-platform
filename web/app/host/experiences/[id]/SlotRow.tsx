"use client";

import { useDeleteSlot } from "@/lib/host";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { HostSlot } from "@/lib/types";

export function SlotRow({ experienceId, slot }: { experienceId: string; slot: HostSlot }) {
  const del = useDeleteSlot(experienceId);

  const handleDelete = () => {
    if (!confirm(`Remove ${formatDate(slot.startsAt)}?`)) return;
    del.mutate(slot.id);
  };

  const errorMessage =
    del.error instanceof ApiError && del.error.code === "HAS_BOOKINGS"
      ? "This date has bookings, so it cannot be removed."
      : "Could not remove this date, try again.";

  return (
    <li className="p-3 text-sm">
      <div className="flex items-center justify-between gap-4">
        <span>{formatDate(slot.startsAt)}</span>
        <span className="text-gray-600">
          {slot.seatsTaken} of {slot.capacity} taken
        </span>
        <button
          onClick={handleDelete}
          disabled={del.isPending}
          className="rounded border px-2 py-1 disabled:opacity-50"
        >
          {del.isPending ? "Removing..." : "Remove"}
        </button>
      </div>
      {del.isError && <p className="mt-1 text-red-600">{errorMessage}</p>}
    </li>
  );
}