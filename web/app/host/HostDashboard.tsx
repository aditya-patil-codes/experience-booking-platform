"use client";

import Link from "next/link";
import { useMe } from "@/lib/auth";
import { useMyExperiences } from "@/lib/host";
import { HostExperienceCard } from "./HostExperienceCard";

export function HostDashboard() {
  const me = useMe();
  const isHost = me.data?.role === "HOST";
  const experiences = useMyExperiences(isHost);

  if (me.isPending) return <p>Loading...</p>;

  if (!me.data) {
    return (
      <p>
        Please{" "}
        <Link href="/login" className="underline">
          log in
        </Link>{" "}
        as a host to see your dashboard.
      </p>
    );
  }

  if (!isHost) return <p className="text-gray-600">The dashboard is for hosts only.</p>;

  if (experiences.isPending) return <p>Loading your experiences...</p>;
  if (experiences.isError) {
    return <p className="text-red-600">Could not load your experiences. Try again later.</p>;
  }

  if (experiences.data.length === 0) {
    return <p>You have not listed any experiences yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {experiences.data.map((e) => (
        <HostExperienceCard key={e.id} experience={e} />
      ))}
    </ul>
  );
}