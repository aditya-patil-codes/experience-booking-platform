"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Tap pill glide: the dark pill slides to the option you choose.
export function PillGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  const id = useId(); // two groups on one page must not share a pill
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full bg-sand p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative isolate h-10 rounded-full px-3.5 text-[0.95rem] font-medium transition-colors duration-200 sm:px-4",
              selected ? "text-paper" : "text-muted hover:text-ink",
            )}
          >
            {selected && (
              <motion.span
                layoutId={id}
                className="absolute inset-0 -z-10 bg-ink"
                style={{ borderRadius: 999 }}
                transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
