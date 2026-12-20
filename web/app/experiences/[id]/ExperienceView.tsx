"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useExperience } from "@/lib/experiences";
import { ApiError } from "@/lib/api";
import { addRecent } from "@/lib/recent";
import { formatDuration, formatPrice } from "@/lib/format";
import { BookingPanel } from "./BookingPanel";

export function ExperienceView() {
  const { id } = useParams<{ id: string }>();
  const { data: experience, isPending, isError, error } = useExperience(id);

  // Remember it for "Recently viewed", but only once we know it exists.
  const loadedId = experience?.id;
  useEffect(() => {
    if (loadedId) addRecent(loadedId);
  }, [loadedId]);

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
      <div className="mt-8">
        <BookingPanel experienceId={experience.id} slots={experience.slots} />
      </div>

    </article>
  );
}