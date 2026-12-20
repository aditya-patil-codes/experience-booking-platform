"use client";

import { Button } from "@/components/ui/Button";
import { formatDay } from "@/lib/dates";
import { useCities, type ExperienceFilters } from "@/lib/experiences";
import { ACTIVITIES } from "@/lib/photos";
import { suggest } from "@/lib/suggest";
import type { ChangeFilters } from "./useFilters";

// An empty page should teach the next step: fix a typo, or drop the filter that is in the way.
export function EmptyResults({ filters, change }: { filters: ExperienceFilters; change: ChangeFilters }) {
  const cities = useCities();
  const { q, city, date } = filters;
  const fixed = q ? suggest(q, [...(cities.data ?? []), ...ACTIVITIES.map((a) => a.match)]) : null;

  return (
    <div className="max-w-xl py-10">
      <h2 className="text-3xl font-bold">
        {fixed ? `Did you mean “${fixed}”?` : "Nothing matches yet"}
      </h2>
      <p className="mt-3 text-lg text-muted">
        {fixed
          ? `We found nothing for “${q}”.`
          : date
            ? "Most experiences run on a few dates only. Try another day."
            : "Try fewer words, or look in another city."}
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        {fixed && <Button onClick={() => change({ q: fixed })}>Search for {fixed}</Button>}
        {date && (
          <Button variant={fixed ? "secondary" : "primary"} onClick={() => change({ date: "" })}>
            Any date, not only {formatDay(date)}
          </Button>
        )}
        {city && (
          <Button variant="secondary" onClick={() => change({ city: "" })}>
            Look outside {city}
          </Button>
        )}
        <Button variant="secondary" onClick={() => change({ q: "", city: "", date: "" })}>
          Show everything
        </Button>
      </div>
    </div>
  );
}
