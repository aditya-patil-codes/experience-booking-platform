"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useMe } from "@/lib/auth";
import { useStartPayment } from "@/lib/bookings";
import { loadRazorpay } from "@/lib/razorpay";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { MyBooking } from "@/lib/types";

type Stage = "idle" | "opening" | "confirming";

export function PayButton({ booking }: { booking: MyBooking }) {
  const me = useMe();
  const qc = useQueryClient();
  const startPayment = useStartPayment();
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);

  // After the popup says "paid", ask the server every 2 seconds until the webhook confirms it.
  // When the booking turns PAID, this button disappears and the interval is cleaned up.
  useEffect(() => {
    if (stage !== "confirming") return;
    const id = setInterval(
      () => qc.invalidateQueries({ queryKey: ["bookings", "mine"] }),
      2000,
    );
    return () => clearInterval(id);
  }, [stage, qc]);

  const pay = async () => {
    setError(null);
    setStage("opening");
    try {
      // Create the order and load the script at the same time.
      const [checkout] = await Promise.all([
        startPayment.mutateAsync(booking.id),
        loadRazorpay(),
      ]);
      if (!window.Razorpay) throw new Error("Razorpay did not load");

      const secondsLeft = Math.floor(
        (new Date(booking.expiresAt!).getTime() - Date.now()) / 1000,
      );

      const popup = new window.Razorpay({
        key: checkout.keyId,
        amount: checkout.amountCents,
        currency: checkout.currency,
        order_id: checkout.orderId,
        name: "Wonderly",
        description: booking.slot.experience.title,
        timeout: secondsLeft, // the popup closes when the hold ends
        prefill: { name: me.data?.name, email: me.data?.email },
        handler: () => setStage("confirming"),
      });
      popup.on("payment.failed", (response) =>
        setError(response.error.description),
      );
      popup.open();
      setStage("idle"); // the popup is open now, so we are not "opening" anymore
    } catch (err) {
      setStage("idle");
      const code = err instanceof ApiError ? err.code : null;
      // For both codes useStartPayment refreshes the list, so the card updates by itself.
      setError(
        code === "ALREADY_PAID"
          ? "Already paid, updating your booking..."
          : code === "CANNOT_PAY"
            ? "This hold has expired."
            : "Could not start the payment, try again.",
      );
    }
  };

  if (stage === "confirming") {
    return (
      <p className="text-sm text-green-700">Payment received, confirming...</p>
    );
  }

  const total = formatPrice(
    booking.slot.experience.priceCents * booking.seats,
    booking.slot.experience.currency,
  );

  return (
    <div>
      <button
        onClick={pay}
        disabled={stage === "opening"}
        className="rounded bg-black px-3 py-1 text-sm text-white disabled:opacity-50"
      >
        {stage === "opening" ? "Opening..." : `Pay ${total}`}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
