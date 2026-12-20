"use client";

import Link from "next/link";
import { useCityCounts } from "@/lib/experiences";
import { ACTIVITIES, PHOTOGRAPHERS } from "@/lib/photos";

const link = "underline-offset-4 hover:text-ink hover:underline";

export function Footer() {
  const counts = useCityCounts();
  const cities = [...(counts.data ?? [])].sort((a, b) => b.count - a.count).slice(0, 6);

  return (
    <footer className="mt-auto pt-24 lg:pt-32">
      <div className="bg-sand">
        <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-12 px-5 pt-16 pb-12 text-muted sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <p className="font-display text-3xl font-extrabold tracking-tight text-ink">Wonderly</p>
            <p className="mt-4 max-w-[34ch]">
              A portfolio project by Aditya Patil. The listings are samples and payments run in test mode.
            </p>
          </div>

          <Column title="Cities">
            {cities.length > 0
              ? cities.map(({ city }) => (
                  <li key={city}>
                    <Link href={`/experiences?city=${encodeURIComponent(city)}`} className={link}>
                      {city}
                    </Link>
                  </li>
                ))
              : // Keeps the height while the cities load.
                Array.from({ length: 6 }, (_, i) => <li key={i} aria-hidden>&nbsp;</li>)}
          </Column>
          <Column title="Activities">
            {ACTIVITIES.slice(0, 6).map((a) => (
              <li key={a.name}>
                <Link href={`/experiences?q=${encodeURIComponent(a.match)}`} className={link}>
                  {a.name}
                </Link>
              </li>
            ))}
          </Column>
          <Column title="Wonderly">
            <li>
              <Link href="/experiences" className={link}>
                All experiences
              </Link>
            </li>
            <li>
              <Link href="/host" className={link}>
                Host an experience
              </Link>
            </li>
            <li>
              <a href="https://github.com/aditya-patil-codes/experience-booking-platform" className={link}>
                Source code
              </a>
            </li>
            <li>
              <a href="https://www.linkedin.com/in/adityapatilcodes/" className={link}>
                LinkedIn
              </a>
            </li>
          </Column>

          <details className="text-sm sm:col-span-full">
            <summary className="w-fit cursor-pointer hover:text-ink">Photo credits</summary>
            <p className="mt-3 max-w-[90ch]">
              Photos from{" "}
              <a href="https://unsplash.com" className="underline underline-offset-4 hover:text-ink">
                Unsplash
              </a>{" "}
              by {PHOTOGRAPHERS.join(", ")}.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="font-medium text-ink">{title}</p>
      <ul className="mt-3 space-y-2">{children}</ul>
    </nav>
  );
}
