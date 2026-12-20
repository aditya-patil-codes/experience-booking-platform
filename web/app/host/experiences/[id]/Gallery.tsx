"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Photo } from "@/components/Photo";
import { cn } from "@/lib/cn";
import { photoErrorMessage, useAddPhoto, useRemovePhoto } from "@/lib/host";
import { IMAGE_ACCEPT, imageProblem, imageUrl } from "@/lib/image";
import type { HostExperience } from "@/lib/types";

const MAX = 4; // the same limit as MAX_GALLERY in the API

// Up to 4 more photos. Each one saves right away, like the main photo.
export function Gallery({ experience }: { experience: HostExperience }) {
  const id = useId();
  const add = useAddPhoto(experience.id);
  const remove = useRemovePhoto(experience.id);
  const keys = experience.galleryKeys;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) return void toast.error(problem);
    try {
      await add.mutateAsync(file);
    } catch (err) {
      toast.error(photoErrorMessage(err as Error));
    }
  };

  return (
    <div>
      <p id={id} className="text-sm font-medium">
        More photos ({keys.length} of {MAX})
      </p>
      <ul aria-labelledby={id} className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {keys.map((key, i) => (
            <motion.li
              key={key}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn("relative aspect-4/3 overflow-hidden rounded-xl bg-sand", remove.variables === key && remove.isPending && "opacity-50")}
            >
              <Photo src={imageUrl(key)} alt={`Extra photo ${i + 1}`} sizes="11rem" className="object-cover" />
              <button
                type="button"
                aria-label={`Remove extra photo ${i + 1}`}
                disabled={remove.isPending}
                onClick={() => remove.mutate(key, { onError: () => toast.error("Could not remove the photo. Try again.") })}
                className="absolute top-1.5 right-1.5 flex size-9 items-center justify-center rounded-full bg-surface/95 hover:bg-surface"
              >
                <X className="size-4" aria-hidden />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        {keys.length < MAX && (
          <li>
            <label
              className={cn(
                "flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-muted/60 text-sm font-medium transition-colors hover:border-ink",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                add.isPending && "cursor-wait opacity-60",
              )}
            >
              <input
                type="file"
                accept={IMAGE_ACCEPT}
                disabled={add.isPending}
                className="sr-only"
                onChange={(e) => {
                  void pick(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {add.isPending ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <ImagePlus className="size-5" aria-hidden />}
              {add.isPending ? "Uploading" : "Add a photo"}
            </label>
          </li>
        )}
      </ul>
    </div>
  );
}
