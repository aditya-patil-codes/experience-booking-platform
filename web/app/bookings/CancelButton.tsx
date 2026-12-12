"use client";

import { useCancelBooking } from "@/lib/bookings";
import { ApiError } from "@/lib/api";

export function CancelButton({ bookingId }: { bookingId: string }) {
  const cancel = useCancelBooking();

  const onClick = () => {
    if (window.confirm("Cancel this hold? Your seats will be released.")) {
      cancel.mutate(bookingId);
    }
  };

  return (
    <div>
      <button
        onClick={onClick}
        disabled={cancel.isPending}
        className="text-sm text-red-600 underline disabled:opacity-50"
      >
        {cancel.isPending ? "Cancelling..." : "Cancel hold"}
      </button>
      {cancel.isError && (
        <p className="text-xs text-red-600">
          {cancel.error instanceof ApiError &&
          cancel.error.code === "CANNOT_CANCEL"
            ? "This booking can no longer be cancelled."
            : "Could not cancel, try again."}
        </p>
      )}
    </div>
  );
}
