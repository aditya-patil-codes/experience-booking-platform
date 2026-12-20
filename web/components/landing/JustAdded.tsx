"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useFeatured } from "@/lib/useFeatured";
import { PhotoCard } from "@/components/PhotoCard";
import { setClickedCard } from "@/lib/clickedCard";
import { photoFor } from "@/lib/photos";

const CARD = "w-[72vw] shrink-0 snap-start sm:w-72 lg:w-80";

export function JustAdded() {
  const { items, isPending, isError } = useFeatured();
  const rail = useRef<HTMLUListElement>(null);

  const move = (direction: 1 | -1) =>
    rail.current?.scrollBy({ left: direction * rail.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <section aria-labelledby="added-heading" className="pt-20 lg:pt-28">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-5">
        <h2 id="added-heading" className="text-4xl font-bold sm:text-5xl">
          Just added
        </h2>
        <div className="hidden gap-2 sm:flex">
          <RailButton label="Show previous experiences" onClick={() => move(-1)}>
            <ChevronLeft className="size-5" aria-hidden />
          </RailButton>
          <RailButton label="Show more experiences" onClick={() => move(1)}>
            <ChevronRight className="size-5" aria-hidden />
          </RailButton>
        </div>
      </div>

      {isError ? (
        <p className="mx-auto mt-8 max-w-6xl px-5 text-muted">
          We could not load experiences. Check your connection and refresh the page.
        </p>
      ) : (
        // Native scrolling, so touch, trackpad and keyboard all work. The buttons only help.
        <ul
          ref={rail}
          aria-busy={isPending}
          className="mt-8 flex snap-x scroll-px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] gap-5 overflow-x-auto px-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] pt-1 pb-4 [scrollbar-width:none]"
        >
          {isPending
            ? // Skeleton handoff: same size as the real card, so nothing jumps when it arrives.
              Array.from({ length: 5 }, (_, i) => (
                <li key={i} className={CARD} aria-hidden>
                  <div className="aspect-4/5 animate-pulse rounded-2xl bg-sand" />
                  <div className="mt-4 h-6 w-4/5 animate-pulse rounded-md bg-sand" />
                  <div className="mt-2 h-5 w-2/5 animate-pulse rounded-md bg-sand" />
                  <div className="mt-2 h-5 w-1/3 animate-pulse rounded-md bg-sand" />
                </li>
              ))
            : items.map((experience) => (
                <li key={experience.id} className={CARD}>
                  <Link
                    href={`/experiences/${experience.id}`}
                    onNavigate={() => setClickedCard(experience)}
                    className="group block"
                  >
                    <PhotoCard {...experience} photo={photoFor(experience)} morphId={experience.id} />
                  </Link>
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full border border-line bg-surface transition-colors hover:bg-sand"
    >
      {children}
    </button>
  );
}
