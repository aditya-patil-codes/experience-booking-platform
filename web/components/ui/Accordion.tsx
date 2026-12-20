"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = { items: { q: string; a: string }[]; startOpen?: boolean };

// Accordion glide: the height animates, so the questions below slide instead of jump.
export function Accordion({ items, startOpen }: Props) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(startOpen ? 0 : null);

  return (
    <div>
      {items.map(({ q, a }, i) => {
        const expanded = open === i;
        return (
          <div key={q} className="border-b border-line">
            <h3 className="font-sans tracking-normal">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(expanded ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-xl font-medium"
              >
                {q}
                <ChevronDown
                  aria-hidden
                  className={cn("size-5 shrink-0 text-muted transition-transform duration-300", expanded && "rotate-180")}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  id={`${id}-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[60ch] pb-6 text-lg text-muted">{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
