import type { Tier } from "@/tokens";

const styles: Record<Tier, string> = {
  primitive: "bg-wayfinding-primitive-subtle text-wayfinding-primitive-strong",
  semantic: "bg-wayfinding-semantic-subtle text-wayfinding-semantic-strong",
  component: "bg-wayfinding-component-subtle text-wayfinding-component-strong",
};

/** Tier label in its wayfinding color. Always carries the tier name as text, never color alone. */
export function TierTag({ tier, className = "" }: { tier: Tier; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-control px-1.5 py-0.5 font-mono text-caption tracking-wide uppercase ${styles[tier]} ${className}`}
    >
      {tier}
    </span>
  );
}

export const tierBorder: Record<Tier, string> = {
  primitive: "border-wayfinding-primitive-line",
  semantic: "border-wayfinding-semantic-line",
  component: "border-wayfinding-component-line",
};
