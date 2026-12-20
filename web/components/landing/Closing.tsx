import Image from "next/image";
import Link from "next/link";
import boat from "@/public/photos/boat.jpg";
import { ACTIVITIES } from "@/lib/photos";
import { ButtonLink } from "@/components/ui/Button";

export function Closing() {
  return (
    <section aria-labelledby="closing-heading" className="mx-auto w-full max-w-6xl px-5 pt-28 lg:pt-40">
      <div className="grid overflow-hidden rounded-[2rem] bg-ink text-paper lg:grid-cols-[6fr_7fr]">
        <div className="flex flex-col justify-center p-8 sm:p-14">
          <h2 id="closing-heading" className="text-4xl font-bold sm:text-5xl">
            Find something to look forward to
          </h2>
          <ButtonLink href="/experiences" size="lg" className="mt-8 self-start focus-visible:outline-paper">
            Explore experiences
          </ButtonLink>
        </div>
        <div className="relative min-h-72 lg:min-h-[30rem]">
          <Image
            src={boat}
            alt="A small boat crossing a wide city canal"
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 38rem, 100vw"
            className="object-cover object-[60%_50%]"
          />
        </div>
      </div>
    </section>
  );
}

const link = "underline underline-offset-4 hover:text-ink";

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 pt-20 pb-12 text-muted">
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
      <p className="mt-8 max-w-[90ch] text-sm">
        Photos from{" "}
        <a href="https://unsplash.com" className={link}>
          Unsplash
        </a>{" "}
        by {ACTIVITIES.map((a) => a.by).join(", ")}.
      </p>
    </footer>
  );
}
