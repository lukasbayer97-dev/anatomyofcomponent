"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ModeKey, TokenName } from "@/tokens";
import { TokenChain } from "./TokenChain";
import { fade } from "@/motion/springs";

/**
 * Token inspector. Hover or focus the wrapped part to see the token chain behind it, drawn as an
 * annotation callout. Works with the keyboard: the part itself is focusable (or the focusable child is
 * used), and the callout is linked with aria-describedby.
 */
export function Inspectable({
  label,
  tokens,
  mode,
  children,
  focusable = true,
  placement = "bottom",
  className = "",
}: {
  label: string;
  tokens: TokenName[];
  mode: ModeKey;
  children: ReactNode;
  /** Make the wrapper itself focusable. Turn off when the child is already focusable. */
  focusable?: boolean;
  placement?: "bottom" | "top";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      tabIndex={focusable ? 0 : undefined}
      aria-label={focusable ? `${label}: inspect tokens` : undefined}
      aria-describedby={id}
      data-inspectable
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            id={id}
            initial={{ opacity: 0, y: placement === "bottom" ? -4 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className={`absolute left-1/2 z-30 w-max max-w-[min(22rem,80vw)] -translate-x-1/2 ${
              placement === "bottom" ? "top-full mt-3" : "bottom-full mb-3"
            }`}
          >
            <span
              aria-hidden
              className={`absolute left-1/2 h-3 border-l border-dashed border-wayfinding-annotation-line ${
                placement === "bottom" ? "bottom-full" : "top-full"
              }`}
            />
            <span className="block rounded-card border border-wayfinding-annotation-line bg-surface-raised p-3 text-left text-text-default shadow-overlay">
              <span className="annotation-label mb-2">{label}</span>
              <span className="flex flex-col gap-3">
                {tokens.map((t) => (
                  <TokenChain key={t} name={t} mode={mode} />
                ))}
              </span>
            </span>
          </motion.span>
        )}
      </AnimatePresence>
      {/* Keep the description in the accessibility tree even while the callout is hidden. */}
      {!open && (
        <span id={id} className="sr-only">
          {tokens.join(", ")}
        </span>
      )}
    </span>
  );
}
