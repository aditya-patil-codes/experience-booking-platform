import { Photo } from "@/components/Photo";
import { PhotoMorph } from "@/components/PhotoCard";
import { photoFor } from "@/lib/photos";
import type { ExperienceListItem } from "@/lib/types";

// The same layout as the real page, so nothing jumps when it loads. When you come from a list,
// the title and photo are already known and the card's photo grows into this one.
export function ExperienceSkeleton({ preview }: { preview?: ExperienceListItem }) {
  const photo = preview && photoFor(preview);
  const block = "animate-pulse bg-sand";
  return (
    <div aria-busy>
      <div className="h-6 w-32" />
      {preview ? (
        <h1 className="mt-3 max-w-[20ch] text-4xl leading-[1.05] font-bold sm:text-6xl">{preview.title}</h1>
      ) : (
        <div className={`mt-3 h-12 w-4/5 max-w-2xl rounded-xl sm:h-16 ${block}`} />
      )}
      <div className={`mt-5 h-7 w-3/5 max-w-md rounded-md ${block}`} />
      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_24rem] lg:gap-x-16">
        {photo ? (
          <PhotoMorph id={preview.id}>
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-sand">
              <Photo src={photo} alt="" sizes="(min-width: 1024px) 45rem, 100vw" className="object-cover" />
            </div>
          </PhotoMorph>
        ) : (
          <div className={`aspect-4/3 rounded-3xl ${block}`} />
        )}
        <div className={`h-[32rem] rounded-3xl max-lg:hidden ${block}`} />
      </div>
    </div>
  );
}
