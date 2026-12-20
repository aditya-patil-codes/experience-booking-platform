"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useCityCounts, useExperiences } from "@/lib/experiences";
import { photoFor } from "@/lib/photos";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";
import { Photo } from "@/components/Photo";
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
      className="mt-20 bg-ink py-16 text-paper [--flap-bg:#322e29] lg:mt-28 lg:py-24"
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
              className={cn(
                "mt-6 grid gap-x-6 gap-y-8 transition-opacity duration-300 sm:grid-cols-3",
                list.isPlaceholderData && "opacity-40",
              )}
            >
              {list.data?.items.map((e) => {
                const photo = photoFor(e);
                return (
                  <li key={e.id}>
                    <Link href={`/experiences/${e.id}`} className="group block rounded-2xl focus-visible:outline-paper">
                      <span className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-paper/10">
                        {photo && (
                          <Photo
                            src={photo}
                            alt=""
                            sizes="(min-width: 640px) 25rem, 100vw"
                            className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
                          />
                        )}
                      </span>
                      <span className="mt-4 block text-lg font-medium">{e.title}</span>
                      <span className="mt-1 flex justify-between gap-4 text-paper/75">
                        <span>{e.slots[0] && formatDate(e.slots[0].startsAt, e.timeZone)}</span>
                        <span>{formatPrice(e.priceCents, e.currency)}</span>
                      </span>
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
