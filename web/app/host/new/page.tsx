import type { Metadata } from "next";
import { NewExperienceForm } from "./NewExperienceForm";

export const metadata: Metadata = { title: "New experience" };

export default function NewExperiencePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-4 sm:pt-8">
      <NewExperienceForm />
    </main>
  );
}
