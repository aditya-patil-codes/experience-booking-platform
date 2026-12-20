"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Clock, MapPin, UserRound } from "lucide-react";
import { BookmarkButton } from "@/components/BookmarkButton";
import { StateMessage } from "@/components/StateMessage";
import { Accordion } from "@/components/ui/Accordion";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button, ButtonLink } from "@/components/ui/Button";
import { clearClickedCard } from "@/lib/clickedCard";
import { ApiError } from "@/lib/api";
import { useExperience, useListPreview } from "@/lib/experiences";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";
import { galleryFor } from "@/lib/photos";
import { addRecent } from "@/lib/recent";
import type { ExperienceDetail } from "@/lib/types";
import { BookingChoices, BookingSubmit } from "./BookingForm";
import { BookingResult } from "./BookingResult";
import { ExperienceSkeleton } from "./ExperienceSkeleton";
import { MoreInCity } from "./MoreInCity";
import { PhotoGallery } from "./PhotoGallery";
import { Plan } from "./Plan";
import { useBookingFlow } from "./useBookingFlow";

export function ExperienceView() {
  const { id } = useParams<{ id: string }>();
  const { data: experience, isPending, isError, error, refetch } = useExperience(id);
  const preview = useListPreview(id);

  // Remember it for "Recently viewed", but only once we know it exists.
  const loadedId = experience?.id;
  useEffect(() => {
    if (!loadedId) return;
    addRecent(loadedId);
    clearClickedCard(); // used once: the next page must not show this photo
  }, [loadedId]);

  if (isPending) return <ExperienceSkeleton preview={preview} />;

  if (isError) {
    const missing = error instanceof ApiError && (error.status === 404 || error.status === 400);
    return missing ? (
      <StateMessage
        heading="h1"
        title="This experience is gone"
        text="The host may have removed it, or the link is not complete. There is plenty more to do."
      >
        <ButtonLink href="/experiences">Explore experiences</ButtonLink>
      </StateMessage>
    ) : (
      <StateMessage heading="h1" title="We could not load this page" text="Check your connection, then try again.">
        <Button onClick={() => refetch()}>Try again</Button>
      </StateMessage>
    );
  }

  // The key gives every experience its own booking, so a date chosen on one never shows on another.
  return <Loaded key={experience.id} experience={experience} />;
}

// What the app really does, so people are not surprised later.
const GOOD_TO_KNOW = [
  {
    q: "When do I pay?",
    a: "Right after you hold your seats. You have 15 minutes, and nobody else can take them during that time.",
  },
  {
    q: "Can I cancel?",
    a: "Yes, until you pay. Cancelling a paid booking is not possible in the app yet.",
  },
  {
    q: "Which time zone are the dates in?",
    a: "Always the local time of the place, like on a train ticket. You do not need to convert anything.",
  },
];

function Loaded({ experience }: { experience: ExperienceDetail }) {
  const flow = useBookingFlow(experience);
  const [sheet, setSheet] = useState(false);
  const hasDates = experience.slots.length > 0;
  const soldOut = hasDates && !flow.slot;

  return (
    <>
      <article>
        <Link href="/experiences" className="text-muted underline-offset-4 hover:text-ink hover:underline">
          All experiences
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
          <h1 className="max-w-[20ch] text-4xl leading-[1.05] font-bold sm:text-6xl">{experience.title}</h1>
          <BookmarkButton experience={experience} labelled />
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-lg text-muted">
          <Fact Icon={MapPin}>{experience.city}</Fact>
          <Fact Icon={Clock}>{formatDuration(experience.durationMinutes)}</Fact>
          <Fact Icon={UserRound}>Hosted by {experience.host.name}</Fact>
        </ul>

        {/* The panel starts next to the photo, so the price and dates are on the first screen. */}
        <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_24rem] lg:gap-x-16">
          <div>
            <PhotoGallery id={experience.id} title={experience.title} photos={galleryFor(experience)} />
            <h2 className="text-2xl font-bold">About this experience</h2>
            <p className="mt-4 max-w-[62ch] text-lg leading-relaxed whitespace-pre-line">{experience.description}</p>
            <Plan experience={experience} />
            <h2 className="mt-14 text-2xl font-bold">Good to know</h2>
            <div className="mt-2">
              <Accordion items={GOOD_TO_KNOW} />
            </div>
          </div>

          {/* Desktop: always here. Phones: only once there is a booking, the form is in the sheet. */}
          <aside aria-label="Booking" className={flow.booking || !hasDates || soldOut ? "max-lg:order-first" : "max-lg:hidden"}>
            <div className="rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-20">
              {flow.booking ? (
                <BookingResult booking={flow.booking} justBooked={flow.justBooked} onStartOver={flow.startOver} />
              ) : !hasDates ? (
                <p className="text-lg">No dates right now. Save it and check again later.</p>
              ) : (
                <>
                  <p className="mb-5 text-lg">
                    <span className="font-display text-2xl font-bold">
                      {formatPrice(experience.priceCents, experience.currency)}
                    </span>{" "}
                    per seat
                  </p>
                  <BookingChoices experience={experience} flow={flow} />
                  {soldOut ? (
                    <p role="status" className="mt-6 rounded-xl bg-sand px-4 py-3">
                      {flow.error ? "Someone was faster and took the last seats, so every date is sold out." : "Every date is sold out."} Holds that are not paid come back within 15 minutes, so it can help to check again.
                    </p>
                  ) : (
                    <div className="mt-6 border-t border-line pt-5">
                      <BookingSubmit experience={experience} flow={flow} />
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </article>

      <MoreInCity city={experience.city} currentId={experience.id} />

      {/* Sticky action bar for phones. Sticky, not fixed, so it never covers the footer. */}
      {flow.slot && !flow.booking && (
        <div className="sticky bottom-0 z-30 -mx-5 mt-12 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
          <div>
            <p className="font-medium">{formatPrice(experience.priceCents, experience.currency)} per seat</p>
            <p className="text-sm text-muted">{formatDate(flow.slot.startsAt, experience.timeZone)}</p>
          </div>
          <BottomSheet
            open={sheet}
            onOpenChange={setSheet}
            title="Choose your seats"
            trigger={<Button>Choose a date</Button>}
            footer={<BookingSubmit experience={experience} flow={flow} />}
          >
            <BookingChoices experience={experience} flow={flow} />
          </BottomSheet>
        </div>
      )}
    </>
  );
}

function Fact({ Icon, children }: { Icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-5" aria-hidden />
      <span>{children}</span>
    </li>
  );
}
