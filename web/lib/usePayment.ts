import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError } from "./api";
import { useMe } from "./auth";
import { useStartPayment } from "./bookings";
import { loadRazorpay } from "./razorpay";
import { isTestKey, TEST_CARD, testCardExpiry } from "./testCard";
import type { MyBooking } from "./types";

export type PaymentStage = "idle" | "opening" | "confirming";

const SLOW_AFTER_MS = 30_000;

// Everything about paying for one hold, without any design. The browser never decides that a
// booking is paid: after the popup says yes, we only wait for the webhook to tell the server.
export function usePayment(booking: MyBooking) {
  const me = useMe();
  const qc = useQueryClient();
  const startPayment = useStartPayment();
  const [stage, setStage] = useState<PaymentStage>("idle");
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ask the server every 2 seconds. Once the booking is PAID this component goes away,
  // and the cleanup stops both timers.
  useEffect(() => {
    if (stage !== "confirming") return;
    const poll = setInterval(() => qc.invalidateQueries({ queryKey: ["bookings", "mine"] }), 2000);
    const patience = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      clearInterval(poll);
      clearTimeout(patience);
    };
  }, [stage, qc]);

  const pay = async () => {
    setError(null);
    setStage("opening");
    try {
      // Create the order and load the script at the same time.
      const [checkout] = await Promise.all([startPayment.mutateAsync(booking.id), loadRazorpay()]);
      if (!window.Razorpay) throw new Error("Razorpay did not load");

      const popup = new window.Razorpay({
        key: checkout.keyId,
        amount: checkout.amountCents,
        currency: checkout.currency,
        order_id: checkout.orderId,
        name: "Wonderly",
        description: booking.slot.experience.title,
        // The popup closes when the hold ends.
        timeout: Math.floor((new Date(booking.expiresAt!).getTime() - Date.now()) / 1000),
        prefill: {
          name: me.data?.name,
          email: me.data?.email,
          // Demo help: in test mode the window opens on Card with the test card filled in.
          // Razorpay only jumps to Card when the contact is filled too.
          ...(isTestKey(checkout.keyId) && {
            contact: TEST_CARD.contact,
            method: "card" as const,
            "card[number]": TEST_CARD.number.replaceAll(" ", ""),
            "card[expiry]": testCardExpiry(),
            "card[cvv]": TEST_CARD.cvv,
          }),
        },
        handler: () => setStage("confirming"),
      });
      popup.on("payment.failed", (response) => setError(response.error.description));
      popup.open();
      setStage("idle"); // the popup is open now, so we are not "opening" anymore
    } catch (err) {
      setStage("idle");
      const code = err instanceof ApiError ? err.code : null;
      // For the first two codes useStartPayment refreshes the list, so the card updates by itself.
      setError(
        code === "ALREADY_PAID"
          ? "Already paid. Updating your booking."
          : code === "CANNOT_PAY"
            ? "This hold has ended. Choose a date again to get new seats."
            : "Could not open the payment. Check your connection and try again.",
      );
    }
  };

  return { stage, slow, error, pay };
}
