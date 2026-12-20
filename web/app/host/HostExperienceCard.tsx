import Link from "next/link";
import { PhotoCard } from "@/components/PhotoCard";
import { formatDate } from "@/lib/format";
import { photoFor } from "@/lib/photos";
import type { HostExperience } from "@/lib/types";
import { SeatsBar } from "./SeatsBar";

export function HostExperienceCard({ experience: e }: { experience: HostExperience }) {
  const taken = e.slots.reduce((sum, s) => sum + s.seatsTaken, 0);
  const capacity = e.slots.reduce((sum, s) => sum + s.capacity, 0);
  const next = e.slots[0];

  return (
    <div>
      <Link href={`/host/experiences/${e.id}`} className="group block rounded-2xl">
        <PhotoCard {...e} photo={photoFor(e)} wide note={next ? `Next: ${formatDate(next.startsAt)}` : "No upcoming dates"} />
      </Link>
      {next && <SeatsBar taken={taken} capacity={capacity} className="mt-3" />}
      <div className="mt-4 flex gap-5">
        <Link
          href={`/host/experiences/${e.id}`}
          aria-label={`Manage ${e.title}`}
          className="font-medium underline underline-offset-4"
        >
          {next ? "Manage" : "Add a date"}
        </Link>
        <Link
          href={`/experiences/${e.id}`}
          aria-label={`Public page of ${e.title}`}
          className="text-muted underline underline-offset-4 hover:text-ink"
        >
          Public page
        </Link>
      </div>
    </div>
  );
}
