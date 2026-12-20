"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { controlClasses } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import type { ChangeFilters } from "./useFilters";

const WAIT_MS = 300; // search after a short pause in typing, not on every letter

export function SearchField({ q, change }: { q: string; change: ChangeFilters }) {
  const [text, setText] = useState(q);
  const [lastQ, setLastQ] = useState(q);
  const input = useRef<HTMLInputElement>(null);

  // The search changed from outside, for example by the navbar or the back button: show it here.
  if (q !== lastQ) {
    setLastQ(q);
    if (q !== text.trim()) setText(q);
  }

  useEffect(() => {
    if (text.trim() === q) return;
    const id = setTimeout(() => change({ q: text.trim() }, { replace: true }), WAIT_MS);
    return () => clearTimeout(id); // another letter was typed: start waiting again
  }, [text, q, change]);

  return (
    <form
      role="search"
      className="flex min-w-0 flex-1 flex-col gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        change({ q: text.trim() });
        input.current?.blur(); // closes the keyboard on phones
      }}
    >
      <label htmlFor="browse-search" className="text-sm font-medium">
        Search
      </label>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
        <input
          ref={input}
          id="browse-search"
          value={text}
          maxLength={100}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Try pottery or Lisbon"
          className={cn(controlClasses(), "pr-11 pl-11")}
        />
        {text && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText("");
              change({ q: "" });
              input.current?.focus();
            }}
            className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </form>
  );
}
