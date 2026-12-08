import { Suspense } from "react";
import type { Metadata } from "next";
import { ExperiencesBrowser } from "./ExperiencesBrowser";

export const metadata: Metadata = { title: "Explore experiences" };

export default function ExperiencesPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Explore experiences</h1>
      <Suspense fallback={<p>Loading experiences...</p>}>
        <ExperiencesBrowser />
      </Suspense>
    </main>
  );
}