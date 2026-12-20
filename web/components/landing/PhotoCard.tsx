import Image from "next/image";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Activity } from "@/lib/photos";

type Props = {
  title: string;
  city: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  activity?: Activity;
};

// How an experience looks on the landing page. The host preview uses the same card,
// so what a host sees while typing is what customers get.
export function PhotoCard({ title, city, priceCents, currency, durationMinutes, activity }: Props) {
  return (
    <>
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-sand">
        {activity ? (
          <Image
            src={activity.photo}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 640px) 20rem, 75vw"
            className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center p-6 text-center font-display text-2xl font-bold text-muted">
            {city}
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg leading-snug font-bold">{title}</h3>
      <p className="mt-1 text-muted">
        {city}, {formatDuration(durationMinutes)}
      </p>
      <p className="mt-1 font-medium">{formatPrice(priceCents, currency)} per seat</p>
    </>
  );
}
