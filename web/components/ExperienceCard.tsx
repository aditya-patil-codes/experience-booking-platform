import Link from "next/link";
import type { ExperienceListItem } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { photoFor } from "@/lib/photos";
import { BookmarkButton } from "./BookmarkButton";
import { PhotoCard } from "./PhotoCard";

export function ExperienceCard({ experience }: { experience: ExperienceListItem }) {
  const next = experience.slots[0];
  return (
    // The heart sits next to the link, not inside it: a button inside a link is invalid HTML.
    <div className="relative">
    <Link href={`/experiences/${experience.id}`} className="group block rounded-2xl">
      <PhotoCard
        {...experience}
        photo={photoFor(experience)}
        heading="h2"
        wide
        note={next && `Next: ${formatDate(next.startsAt)}`}
      />
    </Link>
      <div className="absolute top-3 right-3">
        <BookmarkButton experience={experience} />
      </div>
    </div>
  );
}

// The same shape as the real card, so nothing jumps when the card arrives.
export function ExperienceCardSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="aspect-4/3 rounded-2xl bg-sand" />
      <div className="mt-4 h-6 w-4/5 rounded-md bg-sand" />
      <div className="mt-2 h-5 w-2/5 rounded-md bg-sand" />
      <div className="mt-1.5 h-5 w-3/5 rounded-md bg-sand" />
      <div className="mt-2 h-5 w-1/3 rounded-md bg-sand" />
    </div>
  );
}
