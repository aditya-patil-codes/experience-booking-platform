import { ViewTransition } from "react";
import { Photo, type PhotoSource } from "@/components/Photo";
import { cn } from "@/lib/cn";
import { formatDuration, formatPrice } from "@/lib/format";

type Props = {
  title: string;
  city: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  photo?: PhotoSource;
  // tall: 4:5 for the landing page. wide: 4:3 for grids.
  // list: like wide, but on phones a small photo next to the text, so more fit on one screen.
  shape?: "tall" | "wide" | "list";
  heading?: "h2" | "h3";
  note?: string; // one extra line, for example the next date
  // Give the same id here and on the experience page, and the photo grows from one into the
  // other. Only one card per page may use an id.
  morphId?: string;
};

const SIZES = {
  tall: "(min-width: 640px) 25rem, 75vw",
  wide: "(min-width: 1024px) 23rem, (min-width: 640px) 50vw, 100vw",
  list: "(min-width: 1024px) 23rem, (min-width: 640px) 50vw, 12rem",
};

// How an experience looks everywhere: landing page, browse page and the host preview.
export function PhotoCard({
  title,
  city,
  priceCents,
  currency,
  durationMinutes,
  photo,
  shape = "tall",
  heading: Heading = "h3",
  note,
  morphId,
}: Props) {
  const list = shape === "list";
  return (
    <div className={cn(list && "max-sm:grid max-sm:grid-cols-[8.5rem_1fr] max-sm:items-center max-sm:gap-4")}>
      <PhotoMorph id={morphId}>
        <div
          className={cn(
            "relative overflow-hidden rounded-2xl bg-sand",
            shape === "tall" ? "aspect-4/5" : "aspect-4/3",
            list && "max-sm:aspect-square",
          )}
        >
          {photo ? (
            <Photo
              src={photo}
              alt=""
              sizes={SIZES[shape]}
              className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center p-4 text-center font-display text-2xl font-bold text-muted">
              {city}
            </span>
          )}
        </div>
      </PhotoMorph>
      <div className={cn(list ? "sm:mt-4" : "mt-4")}>
        <Heading className="text-lg leading-snug font-bold">{title}</Heading>
        <p className="mt-1 text-muted">
          {city}, {formatDuration(durationMinutes)}
        </p>
        {note && <p className="text-muted">{note}</p>}
        <p className="mt-1 font-medium">{formatPrice(priceCents, currency)} per seat</p>
      </div>
    </div>
  );
}

export function PhotoMorph({ id, children }: { id?: string; children: React.ReactNode }) {
  if (!id) return children;
  return (
    <ViewTransition name={`photo-${id}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
