"use client";

import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { PhotoCard } from "@/components/PhotoCard";
import { experienceQuery } from "@/lib/experiences";
import { photoFor } from "@/lib/photos";
import { useRecentIds } from "@/lib/recent";

export function RecentlyViewed() {
  const ids = useRecentIds();
  const results = useQueries({ queries: ids.map((id) => experienceQuery(id)) });
  // An experience can be deleted after you looked at it. Those simply drop out.
  const experiences = results.flatMap((r) => (r.data ? [r.data] : []));
  if (experiences.length === 0) return null;

  return (
    <section aria-labelledby="recent-heading" className="mt-24">
      <h2 id="recent-heading" className="text-2xl font-bold">
        Recently viewed
      </h2>
      <ul className="-mx-5 mt-6 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pt-1 pb-2 [scrollbar-width:none]">
        {experiences.map((e) => (
          <li key={e.id} className="w-60 shrink-0 snap-start">
            <Link href={`/experiences/${e.id}`} className="group block rounded-2xl">
              <PhotoCard {...e} photo={photoFor(e)} shape="wide" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
