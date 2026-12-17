"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export type ForcedState = "hover" | "active" | "focus";
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive";

interface SystemButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  variant?: ButtonVariant;
  /** Pin a visual state for specimens and state matrices. The real states still work. */
  forceState?: ForcedState;
}

/**
 * The protagonist. Every value it uses is a component token (see styles/components.css → .ds-button),
 * so it changes with brand and theme without knowing either exists.
 */
export const SystemButton = forwardRef<HTMLButtonElement, SystemButtonProps>(function SystemButton(
  { icon, variant = "primary", forceState, children, className = "", type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-force={forceState}
      className={`ds-button ${variantClass(variant)} ${className}`}
      {...props}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
});

/** Class for a variant, for specimens that render the button's look on a non-button element. */
export const variantClass = (variant: ButtonVariant) =>
  variant === "primary" ? "" : `ds-button--${variant}`;
