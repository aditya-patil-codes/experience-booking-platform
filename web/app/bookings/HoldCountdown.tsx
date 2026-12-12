"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNow } from "@/lib/useNow";

export function HoldCountdown({ expiresAt }: { expiresAt: string }) {
  const now = useNow();
  const qc = useQueryClient();

  const msLeft = new Date(expiresAt).getTime() - now;
  const expired = msLeft <= 0;

  useEffect(() => {
    if (expired) qc.invalidateQueries({ queryKey: ["bookings", "mine"] });
  }, [expired, qc]);

  if (expired) return <p className="text-sm text-gray-600">Hold expired</p>;

  const totalSeconds = Math.ceil(msLeft / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return (
    <p role="timer" className={`text-sm ${msLeft < 2 * 60_000 ? "text-red-600" : "text-amber-700"}`}>
      Held for <span className="font-mono tabular-nums">{minutes}:{seconds}</span>
    </p>
  );
}