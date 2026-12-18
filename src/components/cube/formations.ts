import type { ChapterId } from "@/content";

/** Where the cube can stand: the home page's stage, then every chapter opener. */
export type CubePlace = "stage" | ChapterId;

/**
 * One cluster (a whole 2×2×2 glass cube) in a formation. Positions are in units of the anchor's half width,
 * x right, y up, z towards the viewer; r is the cluster's reach in the same units. The turn is three angles
 * (about x, then y, then z) and `corner` how far it stands on its corner (1) or sits flat on a face (0).
 */
export interface Slot {
  p: [number, number, number];
  r: number;
  turn: [number, number, number];
  corner: number;
}

const slot = (
  x: number,
  y: number,
  r: number,
  turn: [number, number, number] = [0, 0, 0],
  z = 0,
  corner = 1,
) => ({
  p: [x, y, z] as [number, number, number],
  r,
  turn,
  corner,
});

/** The finished system: eight cubes as one 4×4×4 block, turning as one. Used on the home page and the outro. */
const block = (spin: number): Slot[] => {
  // reach of one cluster vs. the block: cells 0.96 apart, so neighbouring clusters sit 1.92 apart
  const r = 0.46;
  const step = (1.92 / 1.62) * r;
  const out: Slot[] = [];
  // the block stands on its corner and turns about the vertical; each cluster is placed by the same rotation
  const a = Math.acos(1 / Math.sqrt(3));
  const k = [-Math.SQRT1_2, 0, Math.SQRT1_2];
  for (let i = 0; i < 8; i++) {
    const v = [(i >> 2) - 0.5, ((i >> 1) & 1) - 0.5, (i & 1) - 0.5].map((c) => c * step);
    // Rodrigues: stand on the corner
    const c = Math.cos(a);
    const s = Math.sin(a);
    const dot = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
    const cross = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
    const w = v.map((x, j) => x * c + cross[j] * s + k[j] * dot * (1 - c));
    // then the turn about the vertical
    const x = w[0] * Math.cos(spin) + w[2] * Math.sin(spin);
    const z = -w[0] * Math.sin(spin) + w[2] * Math.cos(spin);
    out.push(slot(x, w[1], r, [0, spin, 0], z));
  }
  return out;
};

/**
 * The cube's formation in each place, at time t (seconds) with the shared spin. One cube at first; then the
 * audit's mess, one again once there are foundations, and more and more of them as atoms join into
 * molecules, organisms, templates and a living system; the outro closes them into the block again.
 */
export function formation(place: CubePlace, t: number, spin: number): Slot[] {
  switch (place) {
    case "stage":
    case "outro":
      return block(spin);
    case "audit":
      // five unrelated cubes, different sizes, each tipped its own way
      return [
        slot(-0.42, 0.38, 0.46, [0.5, spin, 0.4]),
        slot(0.5, 0.5, 0.3, [-0.7, spin * 1.3, 0.2]),
        slot(0.38, -0.36, 0.4, [1.1, -spin, -0.3]),
        slot(-0.55, -0.52, 0.26, [0.2, spin * 0.8, 0.9], 0.1),
        slot(0.02, 0.02, 0.2, [-0.6, -spin * 1.6, 0.5], 0.3),
      ];
    case "foundations":
      // on the grid: sitting flat on a face, square to the page
      return [slot(0, 0, 0.9, [0.42, spin * 0.5 + 0.62, 0], 0, 0)];
    case "molecules":
      return [-0.62, 0, 0.62].map((x, i) => slot(x, i === 1 ? 0.05 : -0.05, 0.34, [0, spin, 0]));
    case "organisms":
      return [0.33, -0.33].flatMap((y) => [-0.6, 0, 0.6].map((x) => slot(x, y, 0.3, [0, spin, 0])));
    case "templates":
      return [0.6, 0, -0.6].flatMap((y) => [-0.6, 0, 0.6].map((x) => slot(x, y, 0.26, [0, spin, 0])));
    case "living": {
      // one cube in the middle, ten more circling it on a tilted ring
      const ring = Array.from({ length: 10 }, (_, i) => {
        const a = t * 0.35 + (i / 10) * Math.PI * 2;
        const x = 0.78 * Math.cos(a);
        const z0 = 0.78 * Math.sin(a);
        return slot(x, -0.3 * z0, 0.15, [0, spin + a, 0], 0.9 * z0);
      });
      return [slot(0, 0, 0.36, [0, spin, 0]), ...ring];
    }
    default:
      return [slot(0, 0, 0.92, [0, spin, 0])];
  }
}
