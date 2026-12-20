"use client";

import { ExperienceCard } from "./ExperienceCard";
import { useFeatured } from "@/lib/useFeatured";

// Fills an empty page with something to start from.
export function Suggestions() {
  const { items } = useFeatured(3);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="ideas-heading" className="mt-12 border-t border-line pt-12">
      <h2 id="ideas-heading" className="text-2xl font-bold">
        New on Wonderly
      </h2>
      <ul className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
        {items.map((e, i) => (
          <li key={e.id} className={i === 2 ? "sm:max-lg:hidden" : undefined}>
            <ExperienceCard experience={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}
