"use client";

import { useEffect } from "react";
import { useIsFetching } from "@tanstack/react-query";
import { toast } from "sonner";

const AFTER_MS = 4000;

// The demo API runs on a free server that sleeps when nobody uses it, and waking up takes up to
// a minute. Without this message, a slow first visit looks like a broken site.
export function WakeUpNotice() {
  const loading = useIsFetching() > 0;

  useEffect(() => {
    if (!loading) return;
    const id = setTimeout(
      () =>
        toast.loading("Waking up the demo server", {
          id: "wake-up",
          description: "It sleeps when nobody uses it. This can take up to a minute, only the first time.",
        }),
      AFTER_MS,
    );
    return () => {
      clearTimeout(id);
      toast.dismiss("wake-up");
    };
  }, [loading]);

  return null;
}
