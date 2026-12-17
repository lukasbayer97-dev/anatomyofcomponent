import type { CSSProperties } from "react";
import type { ChapterId } from "@/content";
import { cssVar, type TokenName } from "@/tokens";

/**
 * Every chapter has one main color (tokens: color-chapter-<id>-*). This sets it for a subtree:
 * --accent (ink on the canvas), --accent-subtle (a quiet chapter-colored surface), --accent-line,
 * and --field / --on-field for the chapter opener band. Utilities then use text-(--accent) etc., so a
 * chapter's color is applied the same way everywhere, including feedback.
 */
export function chapterStyle(id: ChapterId): CSSProperties {
  const v = (part: string) => cssVar(`color-chapter-${id}-${part}` as TokenName);
  return {
    ["--accent" as string]: v("ink"),
    ["--accent-subtle" as string]: v("tint"),
    ["--accent-line" as string]: v("ink"),
    ["--field" as string]: v("field"),
    ["--on-field" as string]: v("on-field"),
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
