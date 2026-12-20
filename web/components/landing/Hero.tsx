"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import cookingClass from "@/public/photos/cooking-class.jpg";
import { ButtonLink } from "@/components/ui/Button";
import { SplitFlap } from "@/components/SplitFlap";

// The board changes twice and then rests, so nothing on the page moves for longer than 5 seconds.
const CITIES = ["Paris", "Berlin", "Lisbon"];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index === CITIES.length - 1) return;
    const id = setTimeout(() => setIndex(index + 1), 1500);
    return () => clearTimeout(id);
  }, [index]);

  return (
    <section className="grid lg:min-h-[min(calc(100svh-5rem),46rem)] lg:grid-cols-[46fr_54fr]">
      <div className="flex flex-col justify-center px-5 pt-6 pb-10 lg:py-12 lg:pr-10 lg:pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))]">
        <h1 className="text-[clamp(2.6rem,4.9vw,4.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
          Spend an afternoon in <span className="sr-only">Paris, Berlin or Lisbon</span>
        </h1>
        <SplitFlap word={CITIES[index]!} size={6} className="mt-5 w-full max-w-md" />
        <p className="mt-7 max-w-[34ch] text-lg text-muted sm:text-xl">
          Book food walks, workshops and tours in a small group, led by a local host.
        </p>
        <ButtonLink href="/experiences" size="lg" className="mt-8 self-start">
          Explore experiences
        </ButtonLink>
      </div>

      <div className="relative max-lg:mx-5 max-lg:aspect-4/3">
        <Image
          src={cookingClass}
          alt="Three friends shaping pizza dough together at a floured table"
          fill
          preload
          placeholder="blur"
          sizes="(min-width: 1024px) 78vw, 100vw"
          className="rounded-3xl object-cover object-[78%_50%] lg:rounded-none lg:rounded-bl-[2.5rem]"
        />
      </div>
    </section>
  );
}
