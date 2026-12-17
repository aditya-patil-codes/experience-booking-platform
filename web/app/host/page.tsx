import type { Metadata } from "next";
import { HostDashboard } from "./HostDashboard";

export const metadata: Metadata = { title: "Host dashboard" };

export default function HostPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Host dashboard</h1>
      <HostDashboard />
    </main>
  );
}