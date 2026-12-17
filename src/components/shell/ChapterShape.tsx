import type { SectionId } from "./accent";

/**
 * One monolithic cut-out shape per chapter, in the spirit of a category system: the chapter's colour tile
 * carries its own shape, so a chapter can be recognised by colour and silhouette. Shapes are hand-cut
 * (slightly uneven edges on purpose) and loosely say what the chapter is about. Purely decorative.
 * Drawn in currentColor on a 200 × 200 box, so they take the tile's on-field colour.
 */
const SHAPES: Record<SectionId, string> = {
  // Uneven slabs stacked like lines in a table of contents.
  overview:
    "M10 18l150 4-2 30-148-2zM12 64l108 2-1 30-107-1zM10 110l170-3 2 32-172 2zM14 156l84 2-2 30-82-2z",
  // A fat slab with a notch: the button before anyone decided anything.
  intro:
    "M18 62c2-16 14-24 34-25l98-3c20 0 33 9 34 27l2 74c0 19-12 29-31 30l-41 1c-8 0-12-4-14-11-2-7-6-10-12-10s-10 3-12 10c-2 7-6 11-14 11l-15-1c-19-1-29-12-30-30z",
  // Mismatched blocks stacked off-true: fourteen buttons that should be one.
  audit:
    "M12 30l82-6 2 46-78 5zM104 20l86 4-3 50-82-3zM22 86l64-2 1 40-63 3zM96 82l94 3-2 44-91-2zM10 138l72 3-3 46-70-4zM90 140l100-4 2 48-104 2z",
  // A staircase on the 4 pt grid.
  foundations: "M14 186V140h40V98h42V56h42V14h48v172z",
  // Two masses joined by a narrow neck: a value passed down the chain.
  tokens:
    "M60 30c30 0 50 22 50 52 0 9-2 15 4 15s7-6 9-14c5-22 21-36 44-35 18 1 29 16 29 37v40c0 24-15 41-40 41-21 0-34-13-38-32-1-6-3-9-8-9s-6 4-7 10c-5 27-24 45-49 45-27 0-44-20-44-48V82c0-31 20-52 50-52z",
  // One dense round mass with a bite: the atom.
  atoms:
    "M104 16c48 2 82 38 80 86-1 20-8 36-20 50-6-9-15-14-26-13-14 2-22 13-21 27 0 6 3 12 7 16-8 2-16 3-24 2-46-3-80-40-78-86 2-48 37-84 82-82z",
  // Three rounds fused: atoms that now work together.
  molecules:
    "M58 40c24 0 40 15 44 34 9-12 22-19 38-19 27 0 46 20 46 46 0 23-15 40-36 45 4 6 6 12 6 20 0 18-15 31-34 31-17 0-30-10-33-25-7 3-15 5-23 5-31 0-52-22-52-52 0-14 5-26 13-35-7-7-11-17-11-28 0-11 10-22 42-22z",
  // A wide block with an arch cut out: the dialog that holds the rest.
  organisms:
    "M10 34c0-12 8-20 22-20h136c14 0 22 8 22 21v130c0 12-7 19-19 19h-26c-9 0-13-6-13-15v-14c0-22-15-38-34-38s-34 16-34 38v14c0 9-5 15-14 15H31c-14 0-21-7-21-20z",
  // A tall block with a window: the layout everything slots into.
  templates:
    "M36 8l128 3c10 0 16 6 16 17l-3 152c0 9-6 14-15 14l-126-2c-10 0-16-6-16-16l2-150c0-12 5-18 14-18zM62 44l-1 58 78 2 2-58z",
  // A leaning, growing form: a system that keeps changing.
  living:
    "M24 178c-12-28-6-62 14-88 18-24 44-40 72-60 14-10 26-18 40-20 16-2 28 10 30 26 3 22-6 44-20 64-12 17-18 30-14 48 3 14 0 26-14 30-34 10-74 12-108 0z",
  // A flag on a pole: done, signed off.
  outro:
    "M30 12c10 0 16 6 16 16v6c22-12 50-14 76-6 18 6 36 6 56-2 8-3 14 2 14 10v78c0 8-4 13-12 16-22 9-44 10-66 3-24-8-46-6-68 6v47c0 10-6 16-16 16s-16-6-16-16V28c0-10 6-16 16-16z",
};

export function ChapterShape({ id, className = "" }: { id: SectionId; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={`shape-boil ${className}`} fill="currentColor">
      <path d={SHAPES[id]} fillRule="evenodd" />
    </svg>
  );
}
