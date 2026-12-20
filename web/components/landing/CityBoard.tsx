"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useCityCounts, useExperiences } from "@/lib/experiences";
import { activityFor } from "@/lib/photos";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";
import { SplitFlap } from "@/components/SplitFlap";

const MAX_CITIES = 10;

export function CityBoard() {
  const counts = useCityCounts();
  const cities = [...(counts.data ?? [])].sort((a, b) => b.count - a.count).slice(0, MAX_CITIES);

  const [picked, setPicked] = useState<string | null>(null);
  const current = cities.find((c) => c.city === picked) ?? cities[0];
  const list = useExperiences({ city: current?.city, limit: "3" });

  return (
    <section
      aria-labelledby="city-heading"
      className="mt-28 bg-ink py-20 text-paper [--flap-bg:#322e29] lg:mt-40 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5">
        <h2 id="city-heading" className="text-3xl font-bold sm:text-4xl">
          Pick a city
        </h2>

        {/* Tap pill glide: the light pill slides to the city you choose. */}
        <div role="group" aria-label="City" className="mt-6 flex flex-wrap gap-x-1 gap-y-2">
          {cities.map(({ city }) => {
            const selected = city === current?.city;
            return (
              <button
                key={city}
                type="button"
                aria-pressed={selected}
                onClick={() => setPicked(city)}
                className={cn(
                  "relative isolate h-11 rounded-full px-4 font-medium transition-colors duration-200 focus-visible:outline-paper",
                  selected ? "text-ink" : "text-paper/80 hover:text-paper",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="city-pill"
                    className="absolute inset-0 -z-10 bg-paper"
                    style={{ borderRadius: 999 }}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
                  />
                )}
                {city}
              </button>
            );
          })}
        </div>

        <SplitFlap word={current?.city ?? ""} className="mt-10" />

        {current ? (
          <>
            <p aria-live="polite" className="mt-8 text-lg text-paper/80">
              {current.count} {current.count === 1 ? "experience" : "experiences"} in {current.city} with open dates
            </p>
            <ul
              className={cn("mt-4 transition-opacity duration-300", list.isPlaceholderData && "opacity-40")}
            >
              {list.data?.items.map((e) => {
                const activity = activityFor(e.title);
                return (
                  <li key={e.id} className="border-t border-paper/15 last:border-b">
                    <Link
                      href={`/experiences/${e.id}`}
                      className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-1 py-4 focus-visible:outline-paper sm:grid-cols-[6rem_1fr_auto_6rem]"
                    >
                      <span className="relative row-span-2 aspect-4/3 overflow-hidden rounded-lg bg-paper/10 sm:row-span-1">
                        {activity && (
                          <Image src={activity.photo} alt="" fill sizes="6rem" className="object-cover" />
                        )}
                      </span>
                      <span className="text-lg font-medium underline-offset-4 group-hover:underline">{e.title}</span>
                      <span className="text-paper/75 max-sm:col-start-2">
                        {e.slots[0] && `Next: ${formatDate(e.slots[0].startsAt)}`}
                      </span>
                      <span className="max-sm:col-start-2 sm:text-right">{formatPrice(e.priceCents, e.currency)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href={`/experiences?city=${encodeURIComponent(current.city)}`}
              className="mt-8 inline-block text-lg font-medium underline underline-offset-4 focus-visible:outline-paper"
            >
              See everything in {current.city}
            </Link>
          </>
        ) : counts.isError ? (
          <p className="mt-8 text-paper/80">We could not load the cities. Refresh the page to try again.</p>
        ) : null}
      </div>
    </section>
  );
}
