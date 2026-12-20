"use client";

import { AnimatePresence, motion } from "motion/react";
import { CircleAlert } from "lucide-react";

// An error about the whole form (wrong password, no connection), shown right above the main button.
export function FormError({ message }: { message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <p className="flex items-start gap-2 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{message}</span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
