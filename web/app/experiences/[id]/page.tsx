import { Suspense } from "react";
import type { Metadata } from "next";
import { ExperienceView } from "./ExperienceView";

export const metadata: Metadata = { title: "Experience" };

export default function ExperiencePage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Suspense fallback={<p>Loading experience...</p>}>
        <ExperienceView />
      </Suspense>
    </main>
  );
}