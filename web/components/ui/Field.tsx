"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, CircleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

// The ids that link a label, its hint and its error to the input for screen readers.
function useFieldIds(id: string | undefined, hint?: ReactNode, error?: string) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  // The hint hides while an error is shown, so the same advice is never read twice.
  const describedBy = error ? errorId : hint ? hintId : "";
  return { inputId, hintId, errorId, describedBy: describedBy || undefined };
}

export const controlClasses = (invalid?: boolean) =>
  cn(
    "h-12 w-full rounded-xl border bg-surface px-4 text-base text-ink placeholder:text-muted/70",
    "transition-[border-color,box-shadow] duration-200 outline-none",
    "focus:border-ink focus:shadow-[0_0_0_4px_rgb(29_27_24/0.08)]",
    invalid
      ? "border-danger focus:border-danger focus:shadow-[0_0_0_4px_rgb(180_35_24/0.12)]"
      : "border-line hover:border-muted/50",
  );

// Inline validation: the error slides in under its own field, never only at the top of the form.
function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          key="error"
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="flex items-start gap-1.5 overflow-hidden text-sm text-danger"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{message}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

type FieldShellProps = {
  label: string;
  inputId: string;
  hint?: ReactNode;
  hintId: string;
  error?: string;
  errorId: string;
  children: ReactNode;
};

// Labels sit above the input, so they stay visible while typing.
function FieldShell({ label, inputId, hint, hintId, error, errorId, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
};

export function TextField({ label, hint, error, id, className, ...rest }: TextFieldProps) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldShell label={label} hint={hint} error={error} {...ids}>
      <input
        id={ids.inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(controlClasses(Boolean(error)), className)}
        {...rest}
      />
    </FieldShell>
  );
}

type TextAreaFieldProps = ComponentProps<"textarea"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
};

export function TextAreaField({ label, hint, error, id, className, ...rest }: TextAreaFieldProps) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldShell label={label} hint={hint} error={error} {...ids}>
      <textarea
        id={ids.inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(controlClasses(Boolean(error)), "h-auto min-h-36 resize-y py-3 leading-relaxed", className)}
        {...rest}
      />
    </FieldShell>
  );
}

type SelectFieldProps = ComponentProps<"select"> & {
  label: string;
  hint?: ReactNode;
  error?: string;
};

export function SelectField({ label, hint, error, id, className, children, ...rest }: SelectFieldProps) {
  const ids = useFieldIds(id, hint, error);
  return (
    <FieldShell label={label} hint={hint} error={error} {...ids}>
      <div className="relative">
        <select
          id={ids.inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          className={cn(controlClasses(Boolean(error)), "appearance-none pr-10", className)}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>
    </FieldShell>
  );
}
