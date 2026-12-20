"use client";

import { toast } from "sonner";

const CARD = "4100 2800 0000 1007";

// Payments run in Razorpay's test mode, which refuses real cards and many foreign test cards.
// Without this note, visitors would think the site is broken.
export function TestCardNote() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CARD.replaceAll(" ", ""));
      toast("Card number copied");
    } catch {
      toast.error("Could not copy. Select the number and copy it yourself.");
    }
  };

  return (
    <div className="mt-5 rounded-xl bg-sand px-4 py-3 text-sm text-muted">
      <p className="font-medium text-ink">Test mode, no real money</p>
      <p className="mt-1">
        Choose Card and use{" "}
        <span className="whitespace-nowrap text-ink tabular-nums">{CARD}</span>{" "}
        <button type="button" onClick={copy} aria-label="Copy card number" className="font-medium text-ink underline underline-offset-4">
          Copy
        </button>
      </p>
      <p>Any future date, any CVV, and 1234 as the OTP.</p>
    </div>
  );
}
