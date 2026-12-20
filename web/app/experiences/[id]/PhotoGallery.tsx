"use client";

import { useState } from "react";
import { PhotoMorph } from "@/components/PhotoCard";
import { Photo, type PhotoSource } from "@/components/Photo";
import { cn } from "@/lib/cn";

// One large photo and small ones below it. Choosing a small one shows it large.
export function PhotoGallery({ id, title, photos }: { id: string; title: string; photos: PhotoSource[] }) {
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  if (!current) return null;

  return (
    <div className="mb-12">
      <PhotoMorph id={id}>
        <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-sand">
          {/* All photos stay stacked, so switching is a soft fade without a loading flash. */}
          {photos.map((photo, i) => (
            <Photo
              key={typeof photo === "string" ? photo : photo.src}
              src={photo}
              alt={i === index ? `${title}, photo ${i + 1} of ${photos.length}` : ""}
              aria-hidden={i !== index}
              preload={i === 0}
              sizes="(min-width: 1024px) 45rem, 100vw"
              className={cn("object-cover transition-opacity duration-500", photo === current ? "opacity-100" : "opacity-0")}
            />
          ))}
        </div>
      </PhotoMorph>
      {photos.length > 1 && (
        <ul className="mt-3 flex gap-3">
          {photos.map((photo, i) => (
            <li key={typeof photo === "string" ? photo : photo.src} className="w-1/5 max-w-28">
              <button
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={photo === current}
                onClick={() => setIndex(i)}
                className={cn(
                  "relative block aspect-4/3 w-full overflow-hidden rounded-xl ring-offset-2 ring-offset-paper transition-shadow",
                  photo === current ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line",
                )}
              >
                <Photo src={photo} alt="" sizes="9rem" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
