"use client";

import { useId, useState } from "react";
import { CircleAlert, ImagePlus, LoaderCircle } from "lucide-react";
import { Photo, type PhotoSource } from "@/components/Photo";
import { cn } from "@/lib/cn";
import { IMAGE_ACCEPT, imageProblem } from "@/lib/image";

type Props = {
  photo?: PhotoSource; // the host's own photo, never the stock one
  onPick: (file: File) => void;
  onRemove: () => void;
  pending?: boolean;
  error?: string | null; // for example when the upload failed
};

// Pick a photo by clicking, with the keyboard, or by dropping a file on it.
export function PhotoField({ photo, onPick, onRemove, pending, error }: Props) {
  const id = useId();
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const message = problem ?? error;

  const take = (file: File | undefined) => {
    if (!file || pending) return;
    const found = imageProblem(file);
    setProblem(found);
    if (!found) onPick(file);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium" id={`${id}-label`}>
        Photo
      </span>
      <label
        onDragOver={(e) => {
          e.preventDefault(); // without this the browser opens the file instead
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
        className={cn(
          "relative flex aspect-21/9 cursor-pointer items-center justify-center overflow-hidden rounded-xl border bg-surface transition-colors duration-200",
          "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
          photo ? "border-line" : "border-dashed border-muted/60 hover:border-ink",
          over && "border-accent bg-accent-soft",
          pending && "cursor-wait",
        )}
      >
        <input
          type="file"
          accept={IMAGE_ACCEPT}
          disabled={pending}
          aria-labelledby={`${id}-label ${id}-action`}
          aria-describedby={`${id}-help`}
          className="sr-only"
          onChange={(e) => {
            take(e.target.files?.[0]);
            e.target.value = ""; // so picking the same file again still counts as a change
          }}
        />
        {photo && <Photo src={photo} alt="" sizes="42rem" className="object-cover" />}
        <span
          id={`${id}-action`}
          className={cn(
            "relative inline-flex items-center gap-2 px-4 py-2.5 font-medium",
            photo && "rounded-full bg-surface/95 shadow-[0_1px_6px_rgb(29_27_24/0.18)]",
          )}
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : (
            <ImagePlus className="size-4" aria-hidden />
          )}
          {pending ? "Uploading" : over ? "Drop it here" : photo ? "Change photo" : "Choose a photo or drop it here"}
        </span>
      </label>
      <div className="flex items-start justify-between gap-4 text-sm">
        {message ? (
          <p id={`${id}-help`} role="alert" className="flex items-start gap-1.5 text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {message}
          </p>
        ) : (
          <p id={`${id}-help`} className="text-muted">
            JPG, PNG or WebP, up to 8 MB. Without your own photo, we choose one that fits the title.
          </p>
        )}
        {photo && !pending && (
          <button
            type="button"
            onClick={() => {
              setProblem(null);
              onRemove();
            }}
            className="shrink-0 text-muted underline underline-offset-4 hover:text-ink"
          >
            Remove photo
          </button>
        )}
      </div>
    </div>
  );
}
