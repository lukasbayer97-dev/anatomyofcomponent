import type { CSSProperties } from "react";
import type { Wayfinding } from "@/content";
import { cssVar, type TokenName } from "@/tokens";

/**
 * Sets --accent / --accent-subtle / --accent-line for a subtree from a wayfinding color. Utilities then use
 * text-(--accent) etc., so a chapter's color is applied the same way everywhere, including feedback.
 */
export function accentStyle(accent: Wayfinding): CSSProperties {
  return {
    ["--accent" as string]: cssVar(`color-wayfinding-${accent}-strong` as TokenName),
    ["--accent-subtle" as string]: cssVar(`color-wayfinding-${accent}-subtle` as TokenName),
    ["--accent-line" as string]: cssVar(`color-wayfinding-${accent}-line` as TokenName),
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
