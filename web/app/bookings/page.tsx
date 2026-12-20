import type { Metadata } from "next";
import { BookingsView } from "./BookingsView";

export const metadata: Metadata = { title: "My bookings" };

export default function BookingsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-6 sm:pt-10">
      <h1 className="text-4xl font-bold sm:text-5xl">My bookings</h1>
      <BookingsView />
    </main>
  );
}
