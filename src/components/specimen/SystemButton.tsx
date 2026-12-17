"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export type ForcedState = "hover" | "active" | "focus";

interface SystemButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  /** Pin a visual state for specimens and state matrices. The real states still work. */
  forceState?: ForcedState;
}

/**
 * The protagonist. Every value it uses is a component token (see styles/components.css → .ds-button),
 * so it changes with brand and theme without knowing either exists.
 */
export const SystemButton = forwardRef<HTMLButtonElement, SystemButtonProps>(function SystemButton(
  { icon, forceState, children, className = "", type = "button", ...props },
  ref,
) {
  return (
    <button ref={ref} type={type} data-force={forceState} className={`ds-button ${className}`} {...props}>
      {icon}
      <span>{children}</span>
    </button>
  );
});
