import type { SectionId } from "./accent";

/**
 * One abstract cut-out shape per chapter, read as a family: the atomic design ladder drawn in rectangles.
 * The unit is the atom, a rounded square ring around a square nucleus; chapters combine it the way the
 * story does (one atom, three bonded, a grid of them, a grid in a frame, the frame in versions). The
 * earlier chapters are the raw material: a loose button, mismatched blocks, the spacing scale, the token
 * chain. Purely decorative (aria-hidden). Drawn in currentColor on a 200 × 200 box as one even-odd path,
 * so nested shapes alternate between filled and cut out.
 */

/** A rounded rectangle as a path. */
const rr = (x: number, y: number, w: number, h: number, r: number) => {
  const k = Math.min(r, w / 2, h / 2);
  if (k === 0) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  const arc = (ex: number, ey: number) => `A${k} ${k} 0 0 1 ${ex} ${ey}`;
  return `M${x + k} ${y}H${x + w - k}${arc(x + w, y + k)}V${y + h - k}${arc(x + w - k, y + h)}H${x + k}${arc(x, y + h - k)}V${y + k}${arc(x + k, y)}Z`;
};

/** A sharp rectangle turned a few degrees around its centre: something placed off-true. */
const tilted = (cx: number, cy: number, w: number, h: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const corners = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ];
  const pts = corners.map(([x, y]) => {
    const px = cx + x * Math.cos(a) - y * Math.sin(a);
    const py = cy + x * Math.sin(a) + y * Math.cos(a);
    return `${px.toFixed(1)} ${py.toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
};

/** The atom: a rounded square ring around a square nucleus. */
const atom = (x: number, y: number, s: number) =>
  rr(x, y, s, s, s * 0.26) +
  rr(x + s * 0.18, y + s * 0.18, s * 0.64, s * 0.64, s * 0.16) +
  rr(x + s * 0.34, y + s * 0.34, s * 0.32, s * 0.32, s * 0.08);

/** A template in miniature: a frame with a header bar and a content block. */
const page = (x: number, y: number, s: number) =>
  rr(x, y, s, s, s * 0.16) +
  rr(x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8, s * 0.08) +
  rr(x + s * 0.2, y + s * 0.2, s * 0.6, s * 0.14, s * 0.05) +
  rr(x + s * 0.2, y + s * 0.42, s * 0.6, s * 0.38, s * 0.06);

const grid = (rows: number, cols: number, cell: (row: number, col: number) => string) =>
  Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => cell(row, col)).join(""),
  ).join("");

const SHAPES: Record<SectionId, string> = {
  // The ladder at a glance: one block becomes two, three, four.
  overview: grid(4, 4, (row, col) => (col <= row ? rr(13 + col * 46, 14 + row * 46, 36, 36, 7) : "")),
  // Before atoms: a lone button with its label slot, and one loose piece that hasn't bonded yet.
  intro: rr(12, 78, 148, 60, 30) + rr(42, 102, 76, 12, 6) + rr(168, 46, 20, 20, 5),
  // Six blocks that should be one: different sizes, radii and angles.
  audit:
    rr(12, 22, 76, 34, 17) +
    rr(104, 14, 84, 44, 3) +
    tilted(52, 100, 70, 36, -8) +
    rr(112, 80, 76, 38, 12) +
    rr(14, 146, 58, 40, 20) +
    tilted(138, 160, 88, 32, 6),
  // The spacing scale: square bars stepping up from one baseline.
  foundations: [16, 28, 44, 68, 100, 148].map((h, i) => rr(14 + i * 30, 186 - h, 22, h, 0)).join(""),
  // The token chain: a value passed down three tiers, from a plain block to a finished atom.
  tokens:
    rr(12, 16, 54, 54, 10) +
    rr(30, 70, 12, 26, 0) +
    rr(30, 96, 44, 12, 0) +
    rr(74, 72, 54, 54, 10) +
    rr(92, 90, 18, 18, 4) +
    rr(94, 126, 12, 26, 0) +
    rr(94, 152, 42, 12, 0) +
    atom(136, 130, 54),
  // One atom: the button, decided once.
  atoms: atom(24, 24, 152),
  // Three atoms bonded: label, input and hint working as one.
  molecules:
    atom(65, 20, 70) +
    atom(24, 108, 70) +
    atom(106, 108, 70) +
    rr(72, 90, 14, 18, 0) +
    rr(114, 90, 14, 18, 0) +
    rr(94, 136, 12, 14, 0),
  // Organisms: a grid of atoms, bonded in rows.
  organisms: grid(
    3,
    3,
    (row, col) =>
      atom(10 + col * 63, 10 + row * 63, 54) + (col < 2 ? rr(64 + col * 63, 31 + row * 63, 9, 12, 0) : ""),
  ),
  // Templates: atoms placed in a page layout, with a header and a sidebar.
  templates:
    rr(8, 8, 184, 184, 28) +
    rr(22, 22, 156, 156, 16) +
    rr(34, 39, 132, 20, 6) +
    rr(34, 70, 30, 91, 6) +
    grid(2, 2, (row, col) => atom(76 + col * 48, 70 + row * 51, 40)),
  // The living system: the same page in versions, growing.
  living: page(2, 118, 36) + page(46, 96, 58) + page(112, 68, 86),
  // Shipped: the whole page, with the button landed in its slot.
  outro:
    rr(10, 10, 180, 180, 28) +
    rr(28, 28, 144, 26, 8) +
    rr(28, 64, 40, 108, 8) +
    rr(78, 64, 94, 108, 8) +
    rr(90, 76, 70, 34, 6) +
    rr(90, 128, 70, 30, 15),
};

export function ChapterShape({ id, className = "" }: { id: SectionId; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={`shape-boil ${className}`} fill="currentColor">
      <path d={SHAPES[id]} fillRule="evenodd" />
    </svg>
  );
}
