"use client";

import type { ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { useTheme } from "@/components/shell/useTheme";

/**
 * The one root Astryx Theme. Astryx is the design system the story is about: every specimen is built from its
 * components. The root Theme follows the site's own light/dark switch (it writes the same data-theme to <html>),
 * so the two never disagree. Specimens that pin a mode nest an AstryxScope inside it.
 */
export function AstryxRoot({ children }: { children: ReactNode }) {
  const [theme] = useTheme();
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={theme}>
      {children}
    </Theme>
  );
}

/** A specimen in Astryx, optionally pinned to light or dark whatever the page is in. */
export function AstryxScope({ mode, children }: { mode?: "light" | "dark"; children: ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode ?? "system"}>
      {children}
    </Theme>
  );
}
