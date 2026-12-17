import { getToken, isTokenName } from "@/tokens";

/** The spacing scale, read from the primitive space tokens (whole steps up to 48px). */
export const SCALE: { px: number; token: string }[] = Array.from({ length: 33 }, (_, i) => `space-${i}`)
  .filter(isTokenName)
  .map((name) => ({ px: parseFloat(String(getToken(name).values["light-cobalt"])), token: name }))
  .filter((s) => s.px > 0 && s.px <= 48)
  .sort((a, b) => a.px - b.px);

export const SCALE_MAX = 48;
export const tokenFor = (px: number) => SCALE.find((s) => s.px === px)?.token ?? null;
export const nearest = (px: number) =>
  SCALE.reduce((best, s) => (Math.abs(s.px - px) < Math.abs(best.px - px) ? s : best), SCALE[0]).px;
export const nextUp = (px: number) => SCALE.find((s) => s.px > px)?.px ?? SCALE.at(-1)!.px;
export const nextDown = (px: number) => [...SCALE].reverse().find((s) => s.px < px)?.px ?? SCALE[0].px;

export type GapId = "padding" | "titleMeta" | "metaBody" | "bodyActions" | "buttonGap";

/** Where the card started (built by eye), what counts as a good rhythm, and the solution. */
export const GAPS: { id: GapId; start: number; accepted: number[]; solution: number }[] = [
  { id: "padding", start: 22, accepted: [16, 20, 24, 32], solution: 24 },
  { id: "titleMeta", start: 7, accepted: [4, 8], solution: 4 },
  { id: "metaBody", start: 13, accepted: [12, 16], solution: 12 },
  { id: "bodyActions", start: 18, accepted: [20, 24, 32], solution: 24 },
  { id: "buttonGap", start: 10, accepted: [8, 12], solution: 8 },
];
