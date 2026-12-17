import { DEFAULT_MODE, getToken, modeKey, type TokenName } from "@/tokens";
import type { Transition } from "motion/react";

const mode = modeKey(DEFAULT_MODE.theme, DEFAULT_MODE.brand);
const num = (name: TokenName) => Number(getToken(name).values[mode]);

const spring = (name: "snappy" | "settle" | "gentle"): Transition => ({
  type: "spring",
  stiffness: num(`spring-${name}-stiffness` as TokenName),
  damping: num(`spring-${name}-damping` as TokenName),
});

/**
 * Motion vocabulary, read from the motion tokens. Every animation should explain a relationship:
 * snappy  = direct response to input (snap to grid, toggle)
 * settle  = something arriving where it belongs (a card into the drawer, a layer into place)
 * gentle  = large layout changes (the anatomy taking itself apart)
 */
export const springs = {
  snappy: spring("snappy"),
  settle: spring("settle"),
  gentle: spring("gentle"),
} as const;

/** Fades are what remains when the visitor prefers reduced motion. */
export const fade: Transition = { duration: 0.16, ease: [0.2, 0, 0, 1] };
