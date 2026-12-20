"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { StateMessage } from "@/components/StateMessage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useMyExperiences } from "@/lib/host";
import { formatDate } from "@/lib/format";
import type { HostExperience } from "@/lib/types";
import { HostExperienceRow } from "./HostExperienceRow";
import { HostGate } from "./HostGate";
import { SeatsBar } from "./SeatsBar";

const NEXT_DATES = 5;

export function HostDashboard() {
  return (
    <>
      <h1 className="text-4xl font-bold sm:text-5xl">Your dashboard</h1>
      <HostGate next="/host" loading={<DashboardSkeleton />}>
        <Dashboard />
      </HostGate>
    </>
  );
}

function Dashboard() {
  const experiences = useMyExperiences(true);

  if (experiences.isPending) return <DashboardSkeleton />;
  if (experiences.isError) {
    return (
      <StateMessage title="We could not load your experiences" text="Nothing is lost. Check your connection, then try again.">
        <Button onClick={() => experiences.refetch()}>Try again</Button>
      </StateMessage>
    );
  }
  if (experiences.data.length === 0) {
    return (
      <StateMessage
        title="List your first experience"
        text="Describe what you do and set a price. After that you add dates, and people can book."
      >
        <ButtonLink href="/host/new">Create an experience</ButtonLink>
      </StateMessage>
    );
  }
  return <Loaded experiences={experiences.data} />;
}

function Loaded({ experiences }: { experiences: HostExperience[] }) {
  const dates = experiences
    .flatMap((e) => e.slots.map((slot) => ({ ...slot, experience: e })))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt)); // ISO dates sort like text
  const taken = dates.reduce((sum, d) => sum + d.seatsTaken, 0);
  const capacity = dates.reduce((sum, d) => sum + d.capacity, 0);
  const withoutDates = experiences.filter((e) => e.slots.length === 0).length;

  return (
    <>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <p className="max-w-[46ch] text-lg text-muted">
          {dates.length === 0
            ? "You have no upcoming dates, so nobody can book yet. Open an experience and add one."
            : `${taken} of ${capacity} seats are taken on your ${dates.length} upcoming ${dates.length === 1 ? "date" : "dates"}.`}
          {dates.length > 0 && withoutDates > 0 &&
            ` ${withoutDates} ${withoutDates === 1 ? "experience has" : "experiences have"} no dates.`}
        </p>
        <ButtonLink href="/host/new">
          <Plus className="size-4" aria-hidden />
          New experience
        </ButtonLink>
      </div>

      {dates.length > 0 && (
        <section aria-labelledby="next-heading" className="mt-12">
          <h2 id="next-heading" className="text-2xl font-bold">
            Your next dates
          </h2>
          <ul className="mt-4">
            {dates.slice(0, NEXT_DATES).map((d) => (
              <li key={d.id} className="border-t border-line last:border-b">
                <Link
                  href={`/host/experiences/${d.experience.id}`}
                  className="group grid items-center gap-x-8 gap-y-2 py-4 sm:grid-cols-[11rem_1fr_15rem]"
                >
                  <span className="text-lg font-medium">{formatDate(d.startsAt, d.experience.timeZone)}</span>
                  <span className="text-lg underline-offset-4 group-hover:underline">{d.experience.title}</span>
                  <SeatsBar taken={d.seatsTaken} capacity={d.capacity} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all-heading" className="mt-16">
        <h2 id="all-heading" className="text-2xl font-bold">
          Your experiences ({experiences.length})
        </h2>
        <ul className="mt-4">
          {experiences.map((e) => (
            <li key={e.id} className="border-t border-line last:border-b">
              <HostExperienceRow experience={e} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-hidden className="mt-5 animate-pulse">
      <div className="h-7 w-4/5 max-w-md rounded-md bg-sand" />
      <div className="mt-14 space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-16 rounded-xl bg-sand" />
        ))}
      </div>
    </div>
  );
}
