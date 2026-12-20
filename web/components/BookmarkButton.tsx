"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useMe } from "@/lib/auth";
import { useBookmarks, useToggleBookmark } from "@/lib/bookmarks";
import { cn } from "@/lib/cn";
import { loginHref } from "@/lib/nextPath";
import type { ExperienceListItem } from "@/lib/types";

type Props = { experience: ExperienceListItem; labelled?: boolean };

export function BookmarkButton({ experience, labelled }: Props) {
  const me = useMe();
  const router = useRouter();
  const bookmarks = useBookmarks();
  const toggle = useToggleBookmark(experience);

  if (me.data?.role === "HOST") return null; // hosts cannot book, so saving makes no sense

  const saved = bookmarks.data?.some((e) => e.id === experience.id) ?? false;

  const onClick = () => {
    if (me.isPending) return;
    if (!me.data) {
      toast("Log in to save experiences", {
        action: { label: "Log in", onClick: () => router.push(loginHref(window.location.pathname + window.location.search)) },
      });
      return;
    }
    toggle.mutate(!saved);
    if (saved) {
      toast("Removed from saved", {
        action: { label: "Undo", onClick: () => toggle.mutate(true) },
      });
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={labelled ? undefined : `Save ${experience.title}`}
      className={cn(
        "inline-flex items-center justify-center rounded-full transition-[background-color,scale] duration-200 active:scale-90",
        labelled
          ? "h-11 gap-2 border border-line bg-surface px-5 font-medium hover:bg-sand"
          : "size-11 bg-surface/95 shadow-[0_1px_6px_rgb(29_27_24/0.18)] hover:bg-surface",
      )}
    >
      <LiquidHeart full={saved} />
      {labelled && (saved ? "Saved" : "Save")}
    </button>
  );
}

const HEART =
  "M12 20.6 4.1 12.9a5.1 5.1 0 0 1 0-7.3 5.2 5.2 0 0 1 7.3 0l.6.6.6-.6a5.2 5.2 0 0 1 7.3 0 5.1 5.1 0 0 1 0 7.3Z";

// Liquid heart: the heart is a glass, and a wave of color rises inside it.
function LiquidHeart({ full }: { full: boolean }) {
  const id = useId();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-5 shrink-0 text-accent"
      initial={false}
      animate={{ scale: full ? [1, 0.86, 1.16, 1] : 1 }}
      transition={{ duration: 0.5 }}
    >
      <clipPath id={id}>
        <path d={HEART} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <motion.path
          // Wider than the heart, so it can slide sideways like water while it rises.
          d="M-24 3 q6 -5 12 0 t12 0 t12 0 t12 0 V36 H-24 Z"
          fill="currentColor"
          initial={false}
          animate={full ? { y: -4, x: [-12, 6, 0] } : { y: 24, x: 0 }}
          transition={{ duration: full ? 0.6 : 0.3, ease: "easeOut" }}
        />
      </g>
      <path d={HEART} fill="none" stroke={full ? "currentColor" : "var(--color-ink)"} strokeWidth={1.8} strokeLinejoin="round" />
    </motion.svg>
  );
}
