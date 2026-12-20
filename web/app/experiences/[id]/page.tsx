import { Suspense } from "react";
import type { Metadata } from "next";
import { ExperienceSkeleton } from "./ExperienceSkeleton";
import { ExperienceView } from "./ExperienceView";

export const metadata: Metadata = { title: "Experience" };

export default function ExperiencePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-4 sm:pt-8">
      <Suspense fallback={<ExperienceSkeleton />}>
        <ExperienceView />
      </Suspense>
    </main>
  );
}
