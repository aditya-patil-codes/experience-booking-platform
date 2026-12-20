"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { HoldButton } from "@/components/ui/HoldButton";
import { ApiError } from "@/lib/api";
import { bookingTotal, useCancelBooking } from "@/lib/bookings";
import { usePayment } from "@/lib/usePayment";
import type { MyBooking } from "@/lib/types";
import { HoldTimer } from "./HoldTimer";
import { TestCardNote } from "./TestCardNote";

// What you can do with seats on hold: pay, or give them back. Used on the experience page
// and in My bookings, so both work the same way.
export function PendingBooking({ booking }: { booking: MyBooking }) {
  const { stage, slow, error, pay } = usePayment(booking);
  const cancel = useCancelBooking();

  const onCancel = async () => {
    try {
      await cancel.mutateAsync(booking.id);
      toast("Hold cancelled. Your seats are free again.");
    } catch (err) {
      toast.error(
        err instanceof ApiError && err.code === "CANNOT_CANCEL"
          ? "This booking can no longer be cancelled."
          : "Could not cancel the hold. Try again.",
      );
    }
  };

  if (stage === "confirming") {
    return (
      <div aria-live="polite">
        <p className="text-lg font-medium">Payment received</p>
        <p className="mt-1 text-muted">
          {slow
            ? "This takes longer than usual. You can leave this page, your booking will update by itself."
            : "Razorpay is confirming it with us. This takes a few seconds."}
        </p>
        <Button className="mt-4" status="loading" loadingText="Confirming your seats">
          Pay
        </Button>
      </div>
    );
  }

  return (
    <div>
      {booking.expiresAt && <HoldTimer expiresAt={booking.expiresAt} />}
      <div className="mt-5 flex flex-wrap items-start gap-3">
        <Button onClick={pay} status={stage === "opening" ? "loading" : "idle"} loadingText="Opening payment">
          Pay {bookingTotal(booking)}
        </Button>
        <HoldButton onConfirm={onCancel} pending={cancel.isPending} pendingText="Cancelling" disabled={stage !== "idle"}>
          Cancel hold
        </HoldButton>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <TestCardNote />
    </div>
  );
}
