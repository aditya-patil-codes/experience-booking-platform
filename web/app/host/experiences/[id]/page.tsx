import { Suspense } from "react";
import type { Metadata } from "next";
import { ManageExperience } from "./ManageExperience";
import { ManageSkeleton } from "./ManageSkeleton";

export const metadata: Metadata = { title: "Manage experience" };

export default function ManageExperiencePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-4 sm:pt-8">
      <Suspense fallback={<ManageSkeleton />}>
        <ManageExperience />
      </Suspense>
    </main>
  );
}
