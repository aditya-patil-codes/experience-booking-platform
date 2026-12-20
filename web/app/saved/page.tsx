import type { Metadata } from "next";
import { SavedView } from "./SavedView";

export const metadata: Metadata = { title: "Saved" };

export default function SavedPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-6 sm:pt-10">
      <h1 className="text-4xl font-bold sm:text-5xl">Saved</h1>
      <SavedView />
    </main>
  );
}
