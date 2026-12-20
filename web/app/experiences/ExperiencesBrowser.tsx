"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExperienceCard, ExperienceCardSkeleton } from "@/components/ExperienceCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/dates";
import { useExperiences, type ExperienceFilters } from "@/lib/experiences";
import { ActivityShortcuts } from "./ActivityShortcuts";
import { EmptyResults } from "./EmptyResults";
import { FiltersBar, SortPills } from "./FiltersBar";
import { Pagination } from "./Pagination";
import { RecentlyViewed } from "./RecentlyViewed";
import { useFilters } from "./useFilters";

export const GRID = "grid gap-x-6 gap-y-6 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

// "16 experiences for “food” in Berlin on Mon 4 Jan"
function summary(total: number, { q, city, date }: ExperienceFilters) {
  return [
    total === 1 ? "1 experience" : `${total} experiences`,
    q && `for “${q}”`,
    city && `in ${city}`,
    date && `on ${formatDay(date)}`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function ExperiencesBrowser() {
  const { filters, change } = useFilters();
  const { data, isPending, isError, isPlaceholderData, refetch, isFetching } = useExperiences(filters);
  const top = useRef<HTMLDivElement>(null);
  const filtered = Boolean(filters.q || filters.city || filters.date);

  const goToPage = (page: number) => {
    change({ page: page === 1 ? "" : String(page) });
    top.current?.scrollIntoView(); // a new page starts at its first card
  };

  return (
    <>
      <FiltersBar filters={filters} change={change} total={isPlaceholderData ? undefined : data?.total} />

      <ActivityShortcuts q={filters.q} change={change} />

      <div ref={top} className="mt-8 flex min-h-12 scroll-mt-20 flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p aria-live="polite" className="text-lg font-medium">
            {data && !isPlaceholderData ? summary(data.total, filters) : isError ? "" : "Looking for experiences"}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={() => change({ q: "", city: "", date: "" })}
              className="text-muted underline underline-offset-4 hover:text-ink"
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="max-md:hidden">
          <SortPills sort={filters.sort} change={change} />
        </div>
      </div>

      <div className="mt-6">
        {isPending ? (
          <ResultsSkeleton />
        ) : isError ? (
          <div className="max-w-xl py-10">
            <h2 className="text-3xl font-bold">We could not load the experiences</h2>
            <p className="mt-3 text-lg text-muted">Check your connection, then try again.</p>
            <Button className="mt-7" status={isFetching ? "loading" : "idle"} loadingText="Trying again" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : data.total === 0 ? (
          <EmptyResults filters={filters} change={change} />
        ) : data.items.length === 0 ? (
          <div className="max-w-xl py-10">
            <h2 className="text-3xl font-bold">There is no page {data.page}</h2>
            <p className="mt-3 text-lg text-muted">
              {data.totalPages === 1 ? "Everything fits on one page." : `The last page is ${data.totalPages}.`}
            </p>
            <Button className="mt-7" onClick={() => goToPage(1)}>
              Go to the first page
            </Button>
          </div>
        ) : (
          <>
            {/* Filter reflow: cards that stay glide to their new place, others fade in and out. */}
            <ul className={cn(GRID, "relative transition-opacity duration-200", isPlaceholderData && "opacity-60")}>
              <AnimatePresence mode="popLayout" initial={false}>
                {data.items.map((e) => (
                  <motion.li
                    key={e.id}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.45, opacity: { duration: 0.2 } }}
                  >
                    <ExperienceCard experience={e} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={goToPage} />
          </>
        )}
      </div>

      <RecentlyViewed />
    </>
  );
}

export function ResultsSkeleton() {
  return (
    <div className={GRID}>
      {Array.from({ length: 6 }, (_, i) => (
        <ExperienceCardSkeleton key={i} />
      ))}
    </div>
  );
}
