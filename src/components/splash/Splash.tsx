"use client";

import { Fragment, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { content, type ChapterId } from "@/content";
import { valueOf, type TokenName } from "@/tokens";
import { springs } from "@/motion/springs";
import { WaveType, type WaveTypePalette, type WaveTypeScene } from "@/components/ui/wave-type";

const SCENES: WaveTypeScene[] = [
  "wave",
  "swell",
  "lattice",
  "confetti",
  "hourglass",
  "split",
  "grid",
  "ripple",
  "vase",
  "sway",
  "flow",
];

// The splash is a poster, so it always uses the light values: the canvas can't read CSS variables.
const MODE = "light-cobalt";
const chapterColor = (id: ChapterId, part: "field" | "on-field") =>
  valueOf(`color-chapter-${id}-${part}` as TokenName, MODE);
const field = (id: ChapterId): WaveTypePalette => ({
  background: chapterColor(id, "field"),
  ink: chapterColor(id, "on-field"),
});

const ids = content.chapters.map((c) => c.id);
// One scene per chapter, in story order. The confetti scene sets every chapter color on the canvas at once.
const PALETTES: WaveTypePalette[] = [
  field("intro"),
  field("audit"),
  field("foundations"),
  {
    background: valueOf("color-surface-canvas" as TokenName, MODE),
    ink: ids.map((id) => chapterColor(id, "field")),
  },
  field("tokens"),
  field("atoms"),
  field("molecules"),
  field("organisms"),
  field("templates"),
  field("living"),
  field("outro"),
];

const FONT = "sans-serif";
const CYCLE_MS = 2800;

/**
 * The entry screen. A live type field runs through every chapter's color, and the title re-sets itself
 * through three line breaks. Same words, different layout: what a component has to survive.
 */
export function Splash() {
  const copy = content.copy.splash;
  const reduced = useReducedMotion();
  const [layout, setLayout] = useState(0);
  const [font, setFont] = useState(FONT);

  useEffect(() => {
    // Canvas text needs a real family name, not a CSS variable.
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-dm-sans").trim();
    if (family) queueMicrotask(() => setFont(`${family}, sans-serif`));
  }, []);

  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setLayout((l) => (l + 1) % copy.layouts.length), CYCLE_MS);
    return () => window.clearInterval(t);
  }, [reduced, copy.layouts.length]);

  return (
    <section aria-labelledby="splash-title" className="relative isolate h-svh overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <WaveType
          className="h-full w-full"
          phrases={[...copy.phrases]}
          scenes={SCENES}
          palettes={PALETTES}
          font={font}
        />
      </div>

      <motion.div
        layout
        transition={springs.gentle}
        className="absolute bottom-0 left-0 grid max-w-full gap-6 bg-surface-canvas p-6 sm:p-10"
      >
        <h1 id="splash-title" className="font-semibold tracking-tight">
          <span className="sr-only">{copy.title}</span>
          <span aria-hidden className="block text-title sm:text-display lg:text-poster">
            {copy.layouts[layout].map((line, i) => (
              <span key={i} className="block whitespace-nowrap">
                {line.map((word, j) => (
                  <Fragment key={word}>
                    {j > 0 && " "}
                    <motion.span
                      layoutId={`splash-${word}`}
                      transition={springs.gentle}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </Fragment>
                ))}
              </span>
            ))}
          </span>
        </h1>
        <motion.div layout="position" transition={springs.gentle} className="grid max-w-md gap-5">
          <p className="text-pretty text-text-muted">{copy.byline}</p>
          <a href="#intro" className="ds-button justify-self-start">
            {copy.start}
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
