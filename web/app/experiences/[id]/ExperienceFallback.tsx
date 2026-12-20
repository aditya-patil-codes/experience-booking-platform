"use client";

import { getClickedCard } from "@/lib/clickedCard";
import { ExperienceSkeleton } from "./ExperienceSkeleton";

// Shown while the page itself is loading. On a fresh visit there is no clicked card.
export function ExperienceFallback() {
  return <ExperienceSkeleton preview={getClickedCard() ?? undefined} />;
}
