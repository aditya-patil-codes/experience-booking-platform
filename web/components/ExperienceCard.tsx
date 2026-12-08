import Link from "next/link";
import type { ExperienceListItem } from "@/lib/types";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";

export function ExperienceCard({ experience }: { experience: ExperienceListItem }) {
  const next = experience.slots[0];

  return (
    <Link
      href={`/experiences/${experience.id}`}
      className="block rounded-lg border p-4 transition hover:shadow-md"
    >
      <h2 className="font-semibold">{experience.title}</h2>
      <p className="text-sm text-gray-600">
        {experience.city} · {formatDuration(experience.durationMinutes)} · by {experience.host.name}
      </p>
      {next && <p className="mt-2 text-sm">Next: {formatDate(next.startsAt)}</p>}
      <p className="mt-2 font-semibold">{formatPrice(experience.priceCents, experience.currency)}</p>
    </Link>
  );
}