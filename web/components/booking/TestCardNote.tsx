"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { TEST_CARD, testCardExpiry } from "@/lib/testCard";

// Payments run in Razorpay's test mode, which refuses real cards and many foreign test cards.
// We fill the test card in for people. If Razorpay leaves a field empty, they can copy it here.
export function TestCardNote() {
  const rows = [
    { label: "Card number", value: TEST_CARD.number },
    { label: "Expiry", value: testCardExpiry() },
    { label: "CVV", value: TEST_CARD.cvv },
    { label: "OTP", value: TEST_CARD.otp },
  ];

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value.replaceAll(" ", ""));
      toast(`${label} copied`);
    } catch {
      toast.error("Could not copy. Select the text and copy it yourself.");
    }
  };

  return (
    <details className="group mt-5 rounded-xl bg-sand px-4 py-3 text-sm text-muted">
      <summary className="cursor-pointer list-none">
        <span className="font-medium text-ink">Test mode, no real money.</span> We fill in a test card for you.{" "}
        <span className="text-ink underline underline-offset-4 group-open:hidden">Show the card</span>
      </summary>
      <dl className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1">
        {rows.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt>{label}</dt>
            <dd className="font-medium text-ink tabular-nums">{value}</dd>
            <dd>
              <button
                type="button"
                onClick={() => copy(label, value)}
                aria-label={`Copy ${label.toLowerCase()}`}
                className="flex size-9 items-center justify-center rounded-full hover:bg-paper hover:text-ink"
              >
                <Copy className="size-4" aria-hidden />
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
