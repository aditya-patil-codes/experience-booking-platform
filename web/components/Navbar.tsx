"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMe, useLogout } from "@/lib/auth";

export function Navbar() {
  const me = useMe();
  const logout = useLogout();
  const router = useRouter();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => router.push("/"),
    });
  };

  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Link href="/" className="text-xl font-bold">
          Wonderly
        </Link>

        {me.isPending ? null : me.data ? (
          <div className="flex items-center gap-4">
            {me.data.role === "CUSTOMER" && (
              <Link href="/bookings" className="text-sm underline">
                My bookings
              </Link>
            )}

            {me.data.role === "HOST" && (
              <Link href="/host" className="text-sm underline">
                Dashboard
              </Link>
            )}

            <span className="text-sm">Hi, {me.data.name}</span>
            <button
              onClick={handleLogout}
              disabled={logout.isPending}
              className="rounded border px-3 py-1 text-sm disabled:opacity-50"
            >
              {logout.isPending ? "Logging out..." : "Log out"}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4 text-sm">
            <Link href="/login" className="underline">
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded bg-black px-3 py-1 text-white"
            >
              Register
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
