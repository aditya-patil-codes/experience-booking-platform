"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";

const HOLD_MS = 900;

type Props = {
  children: string; // "Cancel hold"
  onConfirm: () => void;
  pending?: boolean;
  pendingText?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
};

// Hold to confirm, for things that cannot be undone. The button fills while you hold it and
// only acts when it is full, so one wrong tap never deletes anything.
export function HoldButton({ children, onConfirm, pending, pendingText, disabled, size = "md", className }: Props) {
  const [holding, setHolding] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const armed = useRef(false);
  const hintId = useId();

  useEffect(() => () => clearTimeout(timer.current ?? undefined), []);

  const start = () => {
    if (disabled || pending || timer.current) return;
    setHolding(true);
    setHint(null);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onConfirm();
    }, HOLD_MS);
  };

  const stop = () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
    setHint("Press and hold to confirm");
  };

  // Screen readers cannot hold a button, they only send a click (detail is 0, and no key
  // or pointer is down). For them it takes two presses instead.
  const onClick = (e: React.MouseEvent) => {
    if (e.detail !== 0) return;
    if (armed.current) {
      armed.current = false;
      setHint(null);
      onConfirm();
    } else {
      armed.current = true;
      setHint("Press again to confirm");
    }
  };

  const isKey = (key: string) => key === " " || key === "Enter";

  return (
    <span className={cn("inline-flex flex-col items-start gap-1.5", className)}>
      <button
        type="button"
        disabled={disabled || pending}
        aria-describedby={hint ? hintId : undefined}
        onPointerDown={(e) => e.button === 0 && start()}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()} // a long press on a phone opens a menu otherwise
        onKeyDown={(e) => {
          if (!isKey(e.key)) return;
          e.preventDefault();
          if (!e.repeat) start();
        }}
        onKeyUp={(e) => {
          if (!isKey(e.key)) return;
          e.preventDefault();
          stop();
        }}
        onBlur={stop}
        onClick={onClick}
        className={cn(
          "relative inline-flex touch-manipulation items-center justify-center overflow-hidden rounded-full border border-danger/30 bg-surface font-medium whitespace-nowrap text-danger select-none",
          "transition-[background-color,scale] duration-200 hover:bg-danger-soft active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55",
          size === "sm" ? "h-10 px-4 text-sm" : "h-11 px-5 text-[0.95rem]",
        )}
      >
        {pending ? (
          <span className="inline-flex items-center gap-2">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            {pendingText ?? children}
          </span>
        ) : (
          children
        )}
        {/* The same label in white on red, uncovered from left to right while holding. */}
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-danger text-white"
          style={{
            clipPath: holding ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
            transition: `clip-path ${holding ? `${HOLD_MS}ms linear` : "200ms ease-out"}`,
          }}
        >
          {children}
        </span>
      </button>
      <span id={hintId} role="status" className={cn("text-sm text-muted", !hint && "sr-only")}>
        {hint}
      </span>
    </span>
  );
}
