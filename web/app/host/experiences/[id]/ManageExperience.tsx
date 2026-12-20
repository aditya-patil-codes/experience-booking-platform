"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { StateMessage } from "@/components/StateMessage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useMyExperiences } from "@/lib/host";
import { HostGate } from "../../HostGate";
import { AddSlotForm } from "./AddSlotForm";
import { DeleteExperienceButton } from "./DeleteExperienceButton";
import { EditExperienceForm } from "./EditExperienceForm";
import { ManageSkeleton } from "./ManageSkeleton";
import { SlotRow } from "./SlotRow";

export function ManageExperience() {
  const { id } = useParams<{ id: string }>();
  return (
    <HostGate next={`/host/experiences/${id}`} loading={<ManageSkeleton />}>
      <Manage id={id} />
    </HostGate>
  );
}

function Manage({ id }: { id: string }) {
  const experiences = useMyExperiences(true);

  if (experiences.isPending) return <ManageSkeleton />;
  if (experiences.isError) {
    return (
      <StateMessage heading="h1" title="We could not load this experience" text="Check your connection, then try again.">
        <Button onClick={() => experiences.refetch()}>Try again</Button>
      </StateMessage>
    );
  }

  const experience = experiences.data.find((e) => e.id === id);
  if (!experience) {
    return (
      <StateMessage heading="h1" title="This is not one of your experiences" text="It may be deleted, or it belongs to another host.">
        <ButtonLink href="/host">Go to your dashboard</ButtonLink>
      </StateMessage>
    );
  }

  return (
    <>
      <Link href="/host" className="text-muted underline-offset-4 hover:text-ink hover:underline">
        Your dashboard
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <h1 className="max-w-[24ch] text-4xl font-bold sm:text-5xl">{experience.title}</h1>
        <ButtonLink href={`/experiences/${experience.id}`} variant="secondary">
          See public page
        </ButtonLink>
      </div>

      <section aria-labelledby="dates-heading" className="mt-12 grid items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-20">
        <div>
          <h2 id="dates-heading" className="text-2xl font-bold">
            Upcoming dates
          </h2>
          {experience.slots.length === 0 && (
            <p className="mt-3 text-lg text-muted">
              No dates yet, so customers cannot find this experience in the search. Add the first one.
            </p>
          )}
          <ul className="mt-4">
            <AnimatePresence initial={false}>
              {experience.slots.map((s) => (
                <SlotRow key={s.id} experienceId={experience.id} timeZone={experience.timeZone} slot={s} />
              ))}
            </AnimatePresence>
          </ul>
        </div>
        <AddSlotForm experienceId={experience.id} timeZone={experience.timeZone} />
      </section>

      <section aria-labelledby="details-heading" className="mt-20">
        <h2 id="details-heading" className="text-2xl font-bold">
          Details
        </h2>
        <EditExperienceForm key={experience.id} experience={experience} />
      </section>

      {/* Destructive actions stay far away from the everyday ones. */}
      <section aria-labelledby="delete-heading" className="mt-24 border-t border-line pt-10">
        <h2 id="delete-heading" className="text-2xl font-bold">
          Delete this experience
        </h2>
        <p className="mt-2 max-w-[56ch] text-muted">
          This removes the page and all its dates, and it cannot be undone. Experiences that have bookings cannot be deleted.
        </p>
        <DeleteExperienceButton id={experience.id} title={experience.title} />
      </section>
    </>
  );
}
