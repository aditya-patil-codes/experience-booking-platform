import type { Metadata } from "next";
import { BookingsView } from "./BookingsView";

export const metadata: Metadata = { title: "My bookings" };

export default function BookingsPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">My bookings</h1>
      <BookingsView />
    </main>
  );
}