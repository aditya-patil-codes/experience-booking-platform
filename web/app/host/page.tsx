import type { Metadata } from "next";
import { HostDashboard } from "./HostDashboard";

export const metadata: Metadata = { title: "Host dashboard" };

export default function HostPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-6 sm:pt-10">
      <HostDashboard />
    </main>
  );
}
