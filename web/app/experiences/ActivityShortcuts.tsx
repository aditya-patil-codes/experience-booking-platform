"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import { ACTIVITIES } from "@/lib/photos";
import type { ChangeFilters } from "./useFilters";

// One tap searches for an activity, a second tap clears it.
export function ActivityShortcuts({ q, change }: { q?: string; change: ChangeFilters }) {
  return (
    <div
      role="group"
      aria-label="Activities"
      className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] lg:mx-0 lg:justify-between lg:gap-1 lg:px-0"
    >
      {ACTIVITIES.map((a) => {
        const selected = q?.toLowerCase() === a.match.toLowerCase();
        return (
          <button
            key={a.name}
            type="button"
            aria-pressed={selected}
            onClick={() => change({ q: selected ? "" : a.match })}
            className="group w-20 shrink-0 text-center text-sm leading-tight"
          >
            <span
              className={cn(
                "relative mx-auto block size-16 overflow-hidden rounded-full ring-offset-2 ring-offset-paper transition-shadow duration-200",
                selected ? "ring-2 ring-ink" : "group-hover:ring-2 group-hover:ring-line",
              )}
            >
              <Image src={a.photo} alt="" fill placeholder="blur" sizes="6rem" className="object-cover" />
            </span>
            <span className={cn("mt-2 block", selected ? "font-medium text-ink" : "text-muted group-hover:text-ink")}>
              {a.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
