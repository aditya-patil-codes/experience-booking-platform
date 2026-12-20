"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/cn";
import { useNow } from "@/lib/useNow";

const HOLD_MS = 15 * 60_000; // the same 15 minutes as HOLD_MINUTES in the API

export function HoldTimer({ expiresAt }: { expiresAt: string }) {
  const now = useNow();
  const qc = useQueryClient();
  const msLeft = Math.max(0, new Date(expiresAt).getTime() - now);
  const ended = msLeft === 0;

  // When the time is up, ask the server for the new status.
  useEffect(() => {
    if (ended) qc.invalidateQueries({ queryKey: ["bookings", "mine"] });
  }, [ended, qc]);

  const seconds = Math.ceil(msLeft / 1000);
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const hurry = msLeft < 2 * 60_000;

  return (
    <div>
      <p className="flex items-baseline justify-between gap-4">
        <span>{ended ? "Your hold has ended" : "Seats held for you"}</span>
        <span role="timer" className={cn("font-display text-2xl font-bold tabular-nums", hurry && "text-danger")}>
          {clock}
        </span>
      </p>
      <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={cn("h-full origin-left rounded-full transition-transform duration-1000 ease-linear", hurry ? "bg-danger" : "bg-accent")}
          style={{ transform: `scaleX(${Math.min(1, msLeft / HOLD_MS)})` }}
        />
      </div>
    </div>
  );
}
