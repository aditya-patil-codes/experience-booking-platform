"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ACTIVITIES } from "@/lib/photos";
import { cn } from "@/lib/cn";

export function ActivityIndex() {
  const [active, setActive] = useState(ACTIVITIES[0]!);

  return (
    <section aria-labelledby="activity-heading" className="mx-auto w-full max-w-6xl px-5 pt-28 lg:pt-40">
      <h2 id="activity-heading" className="max-w-[16ch] text-4xl font-bold sm:text-5xl">
        What do you feel like doing?
      </h2>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_32rem]">
        <ul className="max-lg:grid max-lg:grid-cols-2 max-lg:gap-4">
          {ACTIVITIES.map((activity) => {
            const selected = activity.name === active.name;
            return (
              <li key={activity.name}>
                {/* Mouse and keyboard both change the photo: hover or focus. */}
                <Link
                  href={`/experiences?q=${encodeURIComponent(activity.match)}`}
                  onPointerEnter={() => setActive(activity)}
                  onFocus={() => setActive(activity)}
                  className={cn(
                    "block font-display font-bold tracking-tight transition-[color,translate] duration-300 ease-out-soft",
                    "lg:py-1 lg:text-[2.6rem] lg:leading-[1.15]",
                    selected ? "lg:translate-x-3 lg:text-accent" : "lg:text-ink",
                  )}
                >
                  {/* Phones have no hover, so every activity shows its own photo. */}
                  <span className="relative mb-2 block aspect-4/3 overflow-hidden rounded-2xl lg:hidden">
                    <Image src={activity.photo} alt="" fill placeholder="blur" sizes="50vw" className="object-cover" />
                  </span>
                  {activity.name}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="sticky top-24 hidden h-[38rem] overflow-hidden rounded-3xl bg-sand lg:block">
          <AnimatePresence initial={false}>
            <motion.div
              key={active.name}
              className="absolute inset-0"
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
              exit={{ opacity: 0.99 }} // keep the old photo behind until the new one covers it
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={active.photo}
                alt={active.alt}
                fill
                placeholder="blur"
                sizes="57rem"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
