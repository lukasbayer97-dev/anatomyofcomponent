import type { CSSProperties } from "react";
import { motion } from "motion/react";
import type { PaintRole } from "./rebrand-data";
import { springs } from "@/motion/springs";

/**
 * A small, generic B2B screen used as the rebrand specimen. It is a picture of a UI (role="img"), not a
 * working one, so nothing inside is focusable. Every brand-colored part reads its color from `paint`.
 */
export function MiniOrderScreen({
  paint,
  label,
  showEmailNote = true,
}: {
  paint: Record<PaintRole, string>;
  label: string;
  showEmailNote?: boolean;
}) {
  const c = (role: PaintRole) => ({
    transition: "background-color 300ms, color 300ms, border-color 300ms",
    ...paintStyle(role, paint[role]),
  });
  return (
    <div
      role="img"
      aria-label={label}
      className="overflow-hidden rounded-card border border-border-default bg-surface-default text-left shadow-flat select-none"
    >
      <div
        className="flex items-center gap-2 border-b-[3px] px-4 py-3"
        style={{ borderBottomColor: paint.appBarAccent, transition: "border-color 300ms" }}
      >
        <span className="rounded-sm size-5" style={c("logoBg")} />
        <span className="text-label font-semibold">Orders</span>
        <span className="ml-auto size-6 rounded-pill bg-surface-sunken" />
      </div>
      <div className="flex gap-4 border-b border-border-subtle px-4 text-label">
        <span
          className="-mb-px border-b-2 py-2 font-medium"
          style={{ ...c("tabFg"), borderBottomColor: paint.tabUnderline }}
        >
          Overview
        </span>
        <span className="py-2 text-text-muted">Items</span>
        <span className="py-2 text-text-muted">History</span>
      </div>
      <div className="grid gap-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold">Order 4711</span>
          <span
            className="rounded-pill border px-2 py-0.5 text-caption font-medium"
            style={{ ...c("chipBg"), color: paint.chipFg, borderColor: paint.chipBorder }}
          >
            In review
          </span>
        </div>
        <div className="flex items-end justify-between gap-4">
          <div className="grid gap-1">
            <span className="text-caption text-text-muted">Total</span>
            <span className="text-heading font-semibold tabular-nums" style={c("totalFg")}>
              € 12.480,00
            </span>
          </div>
          <div className="flex h-10 items-end gap-1" aria-hidden>
            {[40, 65, 50, 85, 70].map((h, i) => (
              <motion.span
                key={i}
                className="rounded-t-sm w-2"
                style={{
                  height: `${h}%`,
                  ...(i === 3 ? c("chartSeries") : { background: "var(--ds-color-border-default)" }),
                }}
                layout
                transition={springs.settle}
              />
            ))}
          </div>
        </div>
        <div className="grid gap-1">
          <span className="text-caption text-text-muted">Approval 2 of 3</span>
          <span className="block h-1.5 overflow-hidden rounded-pill bg-surface-sunken">
            <span className="block h-full w-2/3 rounded-pill" style={c("progressFill")} />
          </span>
        </div>
        <span
          className="block rounded-control border-2 bg-surface-default px-3 py-2 text-label"
          style={{
            borderColor: paint.inputFocusBorder,
            outline: `2px solid ${paint.focusRing}`,
            outlineOffset: 2,
            transition: "border-color 300ms, outline-color 300ms",
          }}
        >
          Note to supplier…
        </span>
        <span className="flex items-center gap-2 text-label">
          <span className="rounded-sm grid size-4 place-items-center" style={c("checkboxBg")}>
            <svg viewBox="0 0 12 12" className="size-3 text-text-inverse dark:text-text-default" aria-hidden>
              <path
                d="M2.5 6.5l2.2 2L9.5 3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          Notify supplier
        </span>
        <div className="flex items-center justify-between gap-3">
          <span className="text-label font-medium underline underline-offset-2" style={c("linkFg")}>
            View invoice
          </span>
          <span
            className="rounded-control px-4 py-2 text-label font-semibold"
            style={{ ...c("primaryBg"), color: "var(--ds-button-fg-default)" }}
          >
            Approve order
          </span>
        </div>
      </div>
      {showEmailNote && (
        <div className="flex items-center gap-2 border-t border-dashed border-border-default bg-surface-sunken px-4 py-2 text-caption text-text-muted">
          <span className="size-2.5 rounded-pill" style={c("emailLink")} />
          Approval email link (not on this screen)
        </div>
      )}
    </div>
  );
}

function paintStyle(role: PaintRole, value: string): CSSProperties {
  switch (role) {
    case "tabFg":
    case "totalFg":
    case "linkFg":
      return { color: value };
    default:
      return { background: value };
  }
}
