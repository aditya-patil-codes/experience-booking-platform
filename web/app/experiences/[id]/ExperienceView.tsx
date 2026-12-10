"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useExperience } from "@/lib/experiences";
import { ApiError } from "@/lib/api";
import { formatDate, formatDuration, formatPrice } from "@/lib/format";

export function ExperienceView() {
  const { id } = useParams<{ id: string }>();
  const { data: experience, isPending, isError, error } = useExperience(id);

  if (isPending) return <p>Loading experience...</p>;

  if (isError) {
    const notFound =
      error instanceof ApiError && (error.status === 404 || error.status === 400);
    return (
      <div>
        <p className="text-red-600">
          {notFound ? "This experience does not exist." : "Could not load this experience. Try again later."}
        </p>
        <Link href="/experiences" className="underline">
          Back to all experiences
        </Link>
      </div>
    );
  }

  return (
    <article>
      <h1 className="text-3xl font-bold">{experience.title}</h1>
      <p className="mt-2 text-gray-600">
        {experience.city} · {formatDuration(experience.durationMinutes)} · hosted by{" "}
        {experience.host.name}
      </p>
      <p className="mt-4 text-2xl font-semibold">
        {formatPrice(experience.priceCents, experience.currency)}{" "}
        <span className="text-base font-normal text-gray-600">per person</span>
      </p>

      <p className="mt-6 whitespace-pre-line">{experience.description}</p>

      <h2 className="mb-3 mt-8 text-xl font-semibold">Upcoming dates</h2>
      {experience.slots.length === 0 ? (
        <p>No upcoming dates right now.</p>
      ) : (
        <ul className="divide-y rounded border">
          {experience.slots.map((slot) => (
            <li key={slot.id} className="flex items-center justify-between p-3">
              <span>{formatDate(slot.startsAt)}</span>
              <span
                className={
                  slot.seatsLeft === 0
                    ? "text-red-600"
                    : slot.seatsLeft <= 3
                      ? "text-amber-600"
                      : "text-gray-600"
                }
              >
                {slot.seatsLeft === 0 ? "Sold out" : `${slot.seatsLeft} of ${slot.capacity} seats left`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}