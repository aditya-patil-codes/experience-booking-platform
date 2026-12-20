import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";
import { formatDuration, formatPrice } from "@/lib/format";

type Props = {
  title: string;
  city: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  photo?: StaticImageData;
  wide?: boolean; // 4:3 for grids, 4:5 for the tall cards on the landing page
  heading?: "h2" | "h3";
  note?: string; // one extra line, for example the next date
};

// How an experience looks everywhere: landing page, browse page and the host preview.
export function PhotoCard({ title, city, priceCents, currency, durationMinutes, photo, wide, heading: Heading = "h3", note }: Props) {
  return (
    <>
      <div className={cn("relative overflow-hidden rounded-2xl bg-sand", wide ? "aspect-4/3" : "aspect-4/5")}>
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            placeholder="blur"
            sizes={wide ? "(min-width: 1024px) 23rem, (min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 25rem, 75vw"}
            className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center p-6 text-center font-display text-2xl font-bold text-muted">
            {city}
          </span>
        )}
      </div>
      <Heading className="mt-4 text-lg leading-snug font-bold">{title}</Heading>
      <p className="mt-1 text-muted">
        {city}, {formatDuration(durationMinutes)}
      </p>
      {note && <p className="text-muted">{note}</p>}
      <p className="mt-1 font-medium">{formatPrice(priceCents, currency)} per seat</p>
    </>
  );
}
