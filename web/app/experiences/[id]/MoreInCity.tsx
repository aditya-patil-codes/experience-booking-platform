"use client";

import Link from "next/link";
import { ExperienceCard } from "@/components/ExperienceCard";
import { useExperiences } from "@/lib/experiences";

export function MoreInCity({ city, currentId }: { city: string; currentId: string }) {
  const { data } = useExperiences({ city, limit: "4" }); // one extra, in case this one is in the list
  const others = data?.items.filter((e) => e.id !== currentId).slice(0, 3) ?? [];
  if (others.length === 0) return null;

  return (
    <section aria-labelledby="more-heading" className="mt-28">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="more-heading" className="text-3xl font-bold">
          More in {city}
        </h2>
        <Link href={`/experiences?city=${encodeURIComponent(city)}`} className="font-medium underline underline-offset-4">
          See all {data?.total}
        </Link>
      </div>
      <ul className="mt-8 grid gap-x-6 gap-y-6 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((e, i) => (
          <li key={e.id} className={i === 2 ? "sm:max-lg:hidden" : undefined}>
            <ExperienceCard experience={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}
