"use client";

import { useExperiences } from "@/lib/experiences";
import { ExperienceCard } from "@/components/ExperienceCard";

export default function ExperiencesPage() {
  const { data, isPending, isError } = useExperiences({});

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Explore experiences</h1>

      {isPending ? (
        <p>Loading experiences...</p>
      ) : isError ? (
        <p className="text-red-600">Could not load experiences. Try again later.</p>
      ) : data.items.length === 0 ? (
        <p>No experiences found.</p>
      ) : (
        <>
          <p className="mb-4 text-sm text-gray-600">{data.total} experiences</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((e) => (
              <ExperienceCard key={e.id} experience={e} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}