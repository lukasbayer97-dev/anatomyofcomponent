import type { SectionId } from "./accent";

/**
 * One abstract shape per chapter, from one family of square diamonds. A single diamond is a component;
 * grouped diamonds are patterns; bigger groups in a frame are templates and pages. Tones (the shape's own
 * colour at lower opacity, never a new hue) separate the parts of a group. Purely decorative (aria-hidden),
 * drawn in currentColor on a 200 × 200 box.
 */

type Part = { d: string; o?: number };

const SQRT2 = Math.SQRT2;

/** A square standing on its corner, by centre and half-diagonal. */
const diamond = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`;

/** A diamond outline: an outer diamond with a smaller one cut out (even-odd). */
const frame = (cx: number, cy: number, r: number, t: number) =>
  diamond(cx, cy, r) + diamond(cx, cy, r - t * SQRT2);

/** A square turned to any angle: a block placed off-true. */
const turned = (cx: number, cy: number, side: number, deg: number) => {
  const a = ((deg + 45) * Math.PI) / 180;
  const r = side / SQRT2;
  const pts = [0, 1, 2, 3].map((k) => {
    const b = a + (k * Math.PI) / 2;
    return `${(cx + r * Math.cos(b)).toFixed(1)} ${(cy + r * Math.sin(b)).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
};

/**
 * An n × n group of diamonds that together form one diamond of half-diagonal r around (cx, cy).
 * `tone(i, j)` gives each cell's opacity, or null to leave it out.
 */
const group = (
  cx: number,
  cy: number,
  n: number,
  r: number,
  gap: number,
  tone: (i: number, j: number) => number | null = () => 1,
): Part[] => {
  const side = (r * SQRT2 - (n - 1) * gap) / n;
  const step = (side + gap) / SQRT2;
  const parts: Part[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const o = tone(i, j);
      if (o === null) continue;
      const a = i - (n - 1) / 2;
      const b = j - (n - 1) / 2;
      parts.push({ d: diamond(cx + (a - b) * step, cy + (a + b) * step, side / SQRT2), o });
    }
  return parts;
};

/** A flattened diamond: a plane seen from above at an angle. */
const plane = (cx: number, cy: number, w: number, h: number) =>
  `M${cx} ${cy - h}L${cx + w} ${cy}L${cx} ${cy + h}L${cx - w} ${cy}Z`;

const SHAPES: Record<SectionId, Part[]> = {
  // The ladder: one diamond, a group of four, a group of nine.
  overview: [{ d: diamond(18, 100, 16) }, ...group(70, 100, 2, 30, 5), ...group(152, 100, 3, 46, 5)],
  // An outline only: the button before anyone decided what it is.
  intro: [{ d: frame(100, 100, 90, 14) }],
  // Blocks that should be one: different sizes, angles and tones.
  audit: [
    { d: turned(54, 54, 56, 0) },
    { d: turned(146, 46, 40, -25), o: 0.6 },
    { d: turned(148, 132, 64, -8) },
    { d: turned(56, 144, 46, 17), o: 0.35 },
    { d: turned(104, 96, 24, -35), o: 0.6 },
  ],
  // The layers everything stands on.
  foundations: [
    { d: plane(100, 46, 88, 24), o: 0.35 },
    { d: plane(100, 100, 88, 24), o: 0.6 },
    { d: plane(100, 154, 88, 24) },
  ],
  // One value passed down three tiers: primitive, semantic, component.
  tokens: [
    { d: diamond(46, 46, 36), o: 0.35 },
    { d: diamond(100, 100, 36), o: 0.6 },
    { d: diamond(154, 154, 36) },
  ],
  // A component: one diamond.
  atoms: [{ d: diamond(100, 100, 90) }],
  // A pattern: four diamonds grouped.
  molecules: group(100, 100, 2, 90, 12),
  // A bigger group: nine.
  organisms: group(100, 100, 3, 92, 9),
  // A page template in a frame: header, side and content as tones.
  templates: [
    { d: frame(100, 100, 96, 5) },
    ...group(100, 100, 4, 78, 6, (i, j) => (i === 0 ? 1 : j === 0 ? 0.6 : 0.35)),
  ],
  // A living system: the whole page in its frame, every part in use and governed.
  living: [{ d: frame(100, 100, 96, 5) }, ...group(100, 100, 4, 78, 6)],
  // What I learned: a solid core, with new pieces still arriving around it.
  outro: group(100, 100, 4, 92, 6, (i, j) => {
    if (i >= 1 && i <= 2 && j >= 1 && j <= 2) return 1;
    const grow: Record<string, number> = { "0,2": 0.6, "1,0": 0.35, "3,1": 0.6, "2,3": 0.35, "3,3": 0.35 };
    return grow[`${i},${j}`] ?? null;
  }),
};

export function ChapterShape({ id, className = "" }: { id: SectionId; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={`shape-boil ${className}`} fill="currentColor">
      {SHAPES[id].map((p, k) => (
        <path key={k} d={p.d} fillRule="evenodd" fillOpacity={p.o} />
      ))}
    </svg>
  );
}

/** The site mark: four diamonds grouped, the pattern every chapter builds towards. Also the favicon. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className} fill="currentColor">
      {group(100, 100, 2, 90, 18).map((p, k) => (
        <path key={k} d={p.d} />
      ))}
    </svg>
  );
}
