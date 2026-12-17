"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * The small, earned success moment: one ring in the chapter's color expands from the element and fades.
 * Render it inside a `relative` parent and change `trigger` to fire it.
 */
export function Pulse({ trigger, className = "" }: { trigger: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {trigger > 0 && (
        <motion.span
          key={trigger}
          aria-hidden
          className={`pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-(--accent) ${className}`}
          initial={{ opacity: 0.9, scale: 1 }}
          animate={{ opacity: 0, scale: reduce ? 1 : 1.18 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
        />
      )}
    </AnimatePresence>
  );
}
