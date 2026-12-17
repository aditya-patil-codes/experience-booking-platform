import type { Metadata } from "next";
import { NewExperienceForm } from "./NewExperienceForm";

export const metadata: Metadata = { title: "New experience" };

export default function NewExperiencePage() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">New experience</h1>
      <NewExperienceForm />
    </main>
  );
}