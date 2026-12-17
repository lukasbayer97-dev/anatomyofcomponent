import type { CSSProperties, ReactNode } from "react";
import type { Brand, Theme } from "@/tokens";

/**
 * An isolated specimen. `.ds-scope` re-declares the whole token chain on this element, so a brand, theme or
 * primitive override set here flows through every tier inside it and nowhere else.
 */
export function DsScope({
  theme,
  brand,
  overrides,
  className = "",
  children,
  ...rest
}: {
  theme: Theme;
  brand: Brand;
  /** CSS custom property overrides, e.g. { "--ds-color-blue-600": value }. */
  overrides?: Record<`--ds-${string}`, string>;
  className?: string;
  children: ReactNode;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "className" | "children">) {
  return (
    <div
      className={`ds-scope bg-surface-default text-text-default ${className}`}
      data-theme={theme}
      data-brand={brand}
      style={overrides as CSSProperties | undefined}
      {...rest}
    >
      {children}
    </div>
  );
}
