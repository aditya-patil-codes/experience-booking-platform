import { Suspense } from "react";
import type { Metadata } from "next";
import { ExperiencesBrowser, ResultsSkeleton } from "./ExperiencesBrowser";

export const metadata: Metadata = { title: "Explore experiences" };

export default function ExperiencesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-6 pb-24 sm:pt-10">
      <h1 className="mb-8 text-4xl font-bold sm:text-5xl">Explore experiences</h1>
      <Suspense
        fallback={
          <>
            {/* Same heights as the real filters, so the cards do not move when they load. */}
            <div aria-hidden className="h-[4.625rem] animate-pulse rounded-xl bg-sand" />
            <div className="mt-6 h-28" />
            <div className="mt-8 h-12" />
            <div className="mt-6">
              <ResultsSkeleton />
            </div>
          </>
        }
      >
        <ExperiencesBrowser />
      </Suspense>
    </main>
  );
}
