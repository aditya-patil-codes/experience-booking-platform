import { Suspense } from "react";
import type { Metadata } from "next";
import { ManageExperience } from "./ManageExperience";

export const metadata: Metadata = { title: "Manage experience" };

export default function ManageExperiencePage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <ManageExperience />
      </Suspense>
    </main>
  );
}