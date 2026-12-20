import Link from "next/link";
import { PHOTOGRAPHERS } from "@/lib/photos";

const link = "underline underline-offset-4 hover:text-ink";

export function Footer() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-6xl px-5 pt-20 pb-12 text-muted">
      <div className="grid gap-10 sm:grid-cols-[1fr_auto]">
        <p className="max-w-[52ch]">
          Wonderly is a portfolio project by Aditya Patil. Listings are samples and payments run in test mode.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/experiences" className={link}>
            Explore
          </Link>
          <a href="https://github.com/aditya-patil-codes/experience-booking-platform" className={link}>
            Source code
          </a>
          <a href="https://www.linkedin.com/in/adityapatilcodes/" className={link}>
            LinkedIn
          </a>
        </nav>
      </div>
      <details className="mt-8 text-sm">
        <summary className="w-fit cursor-pointer underline underline-offset-4 hover:text-ink">Photo credits</summary>
        <p className="mt-3 max-w-[90ch]">
          Photos from{" "}
          <a href="https://unsplash.com" className={link}>
            Unsplash
          </a>{" "}
          by {PHOTOGRAPHERS.join(", ")}.
        </p>
      </details>
    </footer>
  );
}
