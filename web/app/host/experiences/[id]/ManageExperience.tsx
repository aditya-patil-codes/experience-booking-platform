"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMe } from "@/lib/auth";
import { useMyExperiences } from "@/lib/host";
import { formatDuration, formatPrice } from "@/lib/format";
import { SlotRow } from "./SlotRow";
import { AddSlotForm } from "./AddSlotForm";
import { EditExperienceForm } from "./EditExperienceForm";
import { DeleteExperienceButton } from "./DeleteExperienceButton";

export function ManageExperience() {
  const { id } = useParams<{ id: string }>();
  const me = useMe();
  const isHost = me.data?.role === "HOST";
  const experiences = useMyExperiences(isHost);

  if (me.isPending) return <p>Loading...</p>;
  if (!isHost)
    return <p className="text-gray-600">Only hosts can manage experiences.</p>;
  if (experiences.isPending) return <p>Loading experience...</p>;
  if (experiences.isError) {
    return (
      <p className="text-red-600">
        Could not load this experience. Try again later.
      </p>
    );
  }

  const experience = experiences.data.find((e) => e.id === id);
  if (!experience) {
    return (
      <div>
        <p>This experience does not exist or is not yours.</p>
        <Link href="/host" className="underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/host" className="text-sm underline">
          ← Back to dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{experience.title}</h1>
        <p className="text-gray-600">
          {experience.city} ·{" "}
          {formatPrice(experience.priceCents, experience.currency)} ·{" "}
          {formatDuration(experience.durationMinutes)}
        </p>
        <Link
          href={`/experiences/${experience.id}`}
          className="text-sm underline"
        >
          View public page
        </Link>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Upcoming dates</h2>
        {experience.slots.length === 0 ? (
          <p className="text-sm text-gray-600">
            No upcoming dates yet. Add one below.
          </p>
        ) : (
          <ul className="divide-y rounded border">
            {experience.slots.map((s) => (
              <SlotRow key={s.id} experienceId={experience.id} slot={s} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Add a date</h2>
        <AddSlotForm experienceId={experience.id} />
      </section>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Details</h2>
        <EditExperienceForm experience={experience} />
      </section>

      <section className="border-t pt-6">
        <h2 className="mb-2 text-lg font-semibold text-red-600">Danger zone</h2>
        <DeleteExperienceButton id={experience.id} title={experience.title} />
      </section>
    </div>
  );
}
