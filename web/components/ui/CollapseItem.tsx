"use client";

import { motion } from "motion/react";

// Delete collapse: a removed row folds away, so the rows below slide up instead of jumping.
// Use it inside <AnimatePresence initial={false}>. Put spacing inside the row, not between rows.
export function CollapseItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.li
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], opacity: { duration: 0.2 } }}
      className="overflow-hidden"
    >
      <div className={className}>{children}</div>
    </motion.li>
  );
}
