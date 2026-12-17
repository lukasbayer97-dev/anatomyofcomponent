import type { CSSProperties } from "react";
import type { ChapterId } from "@/content";
import { cssVar, type TokenName } from "@/tokens";

/** A section with its own palette: every chapter, plus the overview. */
export type SectionId = ChapterId | "overview";

/**
 * Every section has one palette (tokens: color-chapter-<id>-*): a base background, one foreground and one
 * accent, plus tones of them. This puts it on a subtree in two ways:
 *
 * - Section variables for chapter-specific styling: --base, --fg, --field (the accent fill), --on-field,
 *   --accent (the accent as a readable line or text), --accent-subtle (a sunken panel) and --swatch /
 *   --on-swatch (the chapter's identity colour in every mode, for the nav rail and the contents tiles).
 * - It remaps the page's semantic colours (surface, text, border, inverse) onto that palette, so every
 *   component inside the section, panels, muted text, borders, the ink pill, follows the chapter without
 *   knowing about it. Specimens are unaffected: they sit in a .ds-scope that sets its own values.
 */
export function chapterStyle(id: SectionId): CSSProperties {
  const v = (part: string) => cssVar(`color-chapter-${id}-${part}` as TokenName);
  return {
    ["--base" as string]: v("base"),
    ["--fg" as string]: v("fg"),
    ["--accent" as string]: v("ink"),
    ["--accent-subtle" as string]: v("tint"),
    ["--accent-line" as string]: v("ink"),
    ["--field" as string]: v("field"),
    ["--on-field" as string]: v("on-field"),
    ["--swatch" as string]: v("swatch"),
    ["--muted" as string]: v("muted"),
    ["--on-swatch" as string]: v("on-swatch"),
    ["--ds-color-surface-canvas" as string]: v("base"),
    ["--ds-color-surface-default" as string]: v("base"),
    ["--ds-color-surface-sunken" as string]: v("tint"),
    ["--ds-color-surface-inverse" as string]: v("fg"),
    ["--ds-color-text-default" as string]: v("fg"),
    ["--ds-color-text-muted" as string]: v("muted"),
    ["--ds-color-text-inverse" as string]: v("base"),
    ["--ds-color-border-subtle" as string]: v("line"),
    ["--ds-color-border-default" as string]: v("line"),
    ["--ds-color-border-strong" as string]: v("line-strong"),
    // The brand focus ring can vanish on a chapter's colour; the section foreground always reads on its base.
    ["--ds-color-focus-ring" as string]: v("fg"),
    // Annotation labels and lines follow the section too: ink labels on white, ink lines.
    ["--ds-color-wayfinding-annotation-strong" as string]: v("fg"),
    ["--ds-color-wayfinding-annotation-line" as string]: v("fg"),
    ["--ds-color-wayfinding-annotation-subtle" as string]: v("base"),
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
