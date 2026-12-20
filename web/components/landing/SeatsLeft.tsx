"use client";

import Image from "next/image";
import Link from "next/link";
import sunriseHike from "@/public/photos/sunrise-hike.jpg";
import { useExperience } from "@/lib/experiences";
import { useFeatured } from "@/lib/useFeatured";
import { formatDate } from "@/lib/format";

export function SeatsLeft() {
  const { items } = useFeatured();
  const id = items[0]?.id;

  return (
    <section aria-labelledby="seats-heading" className="relative mt-20 lg:mt-28">
      <div className="relative h-[26rem] sm:h-[34rem] lg:h-[44rem]">
        <Image
          src={sunriseHike}
          alt="A small group hiking up a sunlit hill"
          fill
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[50%_70%]"
        />
      </div>
      <div className="mx-auto max-w-6xl px-5">
        <div className="relative -mt-16 rounded-3xl bg-paper p-6 sm:-mt-28 sm:max-w-xl sm:p-10 lg:ml-auto">
          <h2 id="seats-heading" className="text-3xl font-bold sm:text-4xl">
            See how many people are going
          </h2>
          <p className="mt-4 text-lg text-muted">
            Every date has a fixed number of seats, set by the host. You see what is left before you book.
          </p>
          {id && <LiveDates id={id} />}
        </div>
      </div>
    </section>
  );
}

// Real dates and seat counts from the newest experience.
function LiveDates({ id }: { id: string }) {
  const { data } = useExperience(id);
  if (!data) return null;

  return (
    <div className="mt-7">
      <Link href={`/experiences/${id}`} className="font-medium underline underline-offset-4">
        {data.title}
      </Link>
      <ul className="mt-3 space-y-4">
        {data.slots.slice(0, 3).map((slot) => (
          <li key={slot.id}>
            <div className="flex justify-between gap-4">
              <span>{formatDate(slot.startsAt, data.timeZone)}</span>
              <span className="tabular-nums">
                {slot.seatsLeft} of {slot.capacity} left
              </span>
            </div>
            <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-ink"
                style={{ width: `${(1 - slot.seatsLeft / slot.capacity) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
