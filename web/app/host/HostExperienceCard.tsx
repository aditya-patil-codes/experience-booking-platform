import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import type { HostExperience } from "@/lib/types";

export function HostExperienceCard({
  experience: e,
}: {
  experience: HostExperience;
}) {
  const totalTaken = e.slots.reduce((sum, s) => sum + s.seatsTaken, 0);
  const totalCapacity = e.slots.reduce((sum, s) => sum + s.capacity, 0);

  return (
    <li className="rounded border p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href={`/experiences/${e.id}`} className="font-medium underline">
            {e.title}
          </Link>
          <p className="text-sm text-gray-600">
            {e.city} · {formatPrice(e.priceCents, e.currency)}
          </p>
          <Link
            href={`/host/experiences/${e.id}`}
            className="text-sm underline"
          >
            Manage
          </Link>
        </div>
        <p className="text-right text-sm">
          {totalTaken} / {totalCapacity}
          <br />
          <span className="text-gray-600">seats taken</span>
        </p>
      </div>

      {e.slots.length === 0 ? (
        <p className="mt-3 text-sm text-gray-600">No upcoming dates.</p>
      ) : (
        <ul className="mt-3 space-y-1 text-sm">
          {e.slots.map((s) => (
            <li key={s.id} className="flex justify-between">
              <span>{formatDate(s.startsAt)}</span>
              <span
                className={s.seatsLeft === 0 ? "font-medium text-red-600" : ""}
              >
                {s.seatsLeft === 0
                  ? "Sold out"
                  : `${s.seatsTaken} of ${s.capacity} taken`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
