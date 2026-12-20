"use client";

import { useId, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { CheckDraw } from "./CheckDraw";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  // One primary style per screen: the single most important action.
  primary: "bg-accent text-white hover:bg-accent-strong",
  secondary: "border border-line bg-surface text-ink hover:bg-sand",
  ghost: "text-ink hover:bg-sand",
  danger: "border border-danger/30 bg-surface text-danger hover:bg-danger-soft",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5",
  md: "h-11 px-5 text-[0.95rem] gap-2",
  lg: "h-13 px-7 text-base gap-2.5",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap select-none",
    "transition-[background-color,color,transform] duration-200 active:scale-[0.97]",
    "disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export type ButtonStatus = "idle" | "loading" | "done";

type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  /** Button to progress: "loading" shows a spinner, "done" draws a check mark. */
  status?: ButtonStatus;
  loadingText?: ReactNode;
  doneText?: ReactNode;
  /** Shown under a disabled button, so people know what to do instead of guessing. */
  disabledReason?: string;
};

export function Button({
  children,
  variant,
  size,
  className,
  status = "idle",
  loadingText,
  doneText,
  disabled,
  disabledReason,
  ...rest
}: ButtonProps) {
  const reasonId = useId();
  const busy = status !== "idle";
  const showReason = Boolean(disabled && disabledReason && !busy);

  const content =
    status === "loading" ? (
      <>
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
        {loadingText ?? children}
      </>
    ) : status === "done" ? (
      <>
        <CheckDraw />
        {doneText ?? children}
      </>
    ) : (
      children
    );

  const button = (
    <motion.button
      // `layout` animates the width when the label changes, instead of jumping.
      layout
      transition={{ type: "spring", bounce: 0, duration: 0.35 }}
      style={{ borderRadius: 999 }}
      disabled={disabled || busy}
      aria-busy={status === "loading" || undefined}
      aria-describedby={showReason ? reasonId : undefined}
      className={buttonClasses({ variant, size, className })}
      {...rest}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={status}
          // `position` stops the text from stretching while the button resizes.
          layout="position"
          className="inline-flex items-center gap-[inherit]"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {content}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );

  if (!showReason) return button;

  return (
    <span className="inline-flex flex-col items-start gap-1.5">
      {button}
      <span id={reasonId} className="text-sm text-muted">
        {disabledReason}
      </span>
    </span>
  );
}

type ButtonLinkProps = React.ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
};

// A link that looks like a button, for actions that go to another page.
export function ButtonLink({ variant, size, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...rest} />;
}
