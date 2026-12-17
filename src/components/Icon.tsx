import type { SVGProps } from "react";

const paths = {
  check: "M4 10.5l4 4 8-9",
  cross: "M5 5l10 10M15 5L5 15",
  arrowRight: "M4 10h12M11 5l5 5-5 5",
  arrowDown: "M10 4v12M5 11l5 5 5-5",
  arrowUp: "M10 16V4M5 9l5-5 5 5",
  chevronUp: "M5 12.5l5-5 5 5",
  chevronDown: "M5 7.5l5 5 5-5",
  cards: "M3 6.5h10v10H3zM6 3.5h11v10",
  sun: "M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4",
  moon: "M15.5 12.5A6.5 6.5 0 017.5 4.5a6.5 6.5 0 108 8z",
  reset: "M4 10a6 6 0 106-6H7M7 1.5L4.5 4 7 6.5",
  search: "M8.5 3a5.5 5.5 0 104.2 9.1L17 16.5M8.5 3",
  link: "M8 12l4-4M7 9.5l-2 2a2.5 2.5 0 003.5 3.5l2-2M13 10.5l2-2A2.5 2.5 0 0011.5 5l-2 2",
  forward: "M3 5l6 5-6 5zM10 5l6 5-6 5z",
  info: "M10 9v5M10 6.2v.1M10 2.5a7.5 7.5 0 110 15 7.5 7.5 0 010-15z",
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 20,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d={paths[name]} />
    </svg>
  );
}
