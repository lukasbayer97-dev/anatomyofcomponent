import type { ReactNode } from "react";

/**
 * One row of the reading order: its label on the left, its content on the right (stacked on small screens).
 * Rows follow each other top to bottom, each opened by a rule, so a reader always reads label, then content,
 * then the next row. Used for every chapter part, the intro extras, the challenge header and the outro.
 */
export function ReadRow({
  label,
  wide = false,
  className = "",
  children,
}: {
  /** Let the content run to the right edge (a specimen that needs the room); text rows keep the last tile open. */
  wide?: boolean;
  /** The section label; leave it out for a row that continues the one above. */
  label?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={typeof label === "string" ? label : undefined}
      className={`read-row ${wide ? "read-row--wide" : ""} ${className}`}
    >
      <div className="read-row__label">{label && <p className="type-eyebrow">{label}</p>}</div>
      <div className="read-row__body">{children}</div>
    </section>
  );
}
