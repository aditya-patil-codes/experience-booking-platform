import Link from "next/link";
import type { ExperienceListItem } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { setClickedCard } from "@/lib/clickedCard";
import { photoFor } from "@/lib/photos";
import { BookmarkButton } from "./BookmarkButton";
import { PhotoCard } from "./PhotoCard";

export function ExperienceCard({ experience }: { experience: ExperienceListItem }) {
  const next = experience.slots[0];
  return (
    // The heart sits next to the link, not inside it: a button inside a link is invalid HTML.
    <div className="relative">
      <Link
        href={`/experiences/${experience.id}`}
        onNavigate={() => setClickedCard(experience)}
        className="group block rounded-2xl"
      >
        <PhotoCard
          {...experience}
          photo={photoFor(experience)}
          heading="h2"
          shape="list"
          morphId={experience.id}
          note={next && `Next: ${formatDate(next.startsAt, experience.timeZone)}`}
        />
      </Link>
      {/* On phones the photo is 8.5rem wide, so the heart stays inside its corner. */}
      <div className="absolute top-3 right-3 max-sm:top-[calc(50%-3.9rem)] max-sm:right-auto max-sm:left-[5.4rem]">
        <BookmarkButton experience={experience} />
      </div>
    </div>
  );
}

// The same shape as the real card, so nothing jumps when the card arrives.
export function ExperienceCardSkeleton() {
  return (
    <div aria-hidden className="animate-pulse max-sm:grid max-sm:grid-cols-[8.5rem_1fr] max-sm:items-center max-sm:gap-4">
      <div className="aspect-4/3 rounded-2xl bg-sand max-sm:aspect-square" />
      <div className="sm:mt-4">
        <div className="h-6 w-4/5 rounded-md bg-sand" />
        <div className="mt-2 h-5 w-2/5 rounded-md bg-sand" />
        <div className="mt-1.5 h-5 w-3/5 rounded-md bg-sand" />
        <div className="mt-2 h-5 w-1/3 rounded-md bg-sand" />
      </div>
    </div>
  );
}
