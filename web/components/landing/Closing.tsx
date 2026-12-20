import Image from "next/image";
import boat from "@/public/photos/boat.jpg";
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
