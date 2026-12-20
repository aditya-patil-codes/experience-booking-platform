import Link from "next/link";
import { Photo } from "@/components/Photo";
import { formatDate, formatPrice } from "@/lib/format";
import { photoFor } from "@/lib/photos";
import type { HostExperience } from "@/lib/types";
import { SeatsBar } from "./SeatsBar";

// One line per experience. Hosts scan their list for work to do, they do not shop for photos.
export function HostExperienceRow({ experience: e }: { experience: HostExperience }) {
  const taken = e.slots.reduce((sum, s) => sum + s.seatsTaken, 0);
  const capacity = e.slots.reduce((sum, s) => sum + s.capacity, 0);
  const next = e.slots[0];
  const photo = photoFor(e);

  return (
    <div className="grid grid-cols-[5rem_1fr] items-center gap-x-5 gap-y-3 py-4 md:grid-cols-[5rem_1fr_11rem_12rem_auto] md:gap-x-8">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-sand">
        {photo && <Photo src={photo} alt="" sizes="7rem" className="object-cover" />}
      </div>
      <div className="min-w-0">
        <Link href={`/host/experiences/${e.id}`} className="text-lg font-medium underline-offset-4 hover:underline">
          {e.title}
        </Link>
        <p className="text-muted">
          {e.city}, {formatPrice(e.priceCents, e.currency)}
        </p>
      </div>
      <p className={next ? "max-md:col-span-2" : "text-accent max-md:col-span-2"}>
        {next ? `Next: ${formatDate(next.startsAt, e.timeZone)}` : "No dates, add one"}
      </p>
      <div className="max-md:col-span-2">{next && <SeatsBar taken={taken} capacity={capacity} />}</div>
      <Link
        href={`/experiences/${e.id}`}
        aria-label={`Public page of ${e.title}`}
        className="text-muted underline underline-offset-4 hover:text-ink max-md:col-span-2 max-md:justify-self-start"
      >
        Public page
      </Link>
    </div>
  );
}
