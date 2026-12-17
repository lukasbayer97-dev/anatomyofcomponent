"use client";

import { Fragment, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { content, type ChapterId } from "@/content";
import { valueOf, type TokenName } from "@/tokens";
import { springs } from "@/motion/springs";
import { Icon } from "@/components/Icon";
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
const chapterColor = (id: ChapterId, part: "swatch" | "on-swatch") =>
  valueOf(`color-chapter-${id}-${part}` as TokenName, MODE);
const field = (id: ChapterId): WaveTypePalette => ({
  background: chapterColor(id, "swatch"),
  ink: chapterColor(id, "on-swatch"),
});

const ids = content.chapters.map((c) => c.id);
// One scene per chapter tile colour, in story order. The confetti scene sets every tile colour on the ground.
const PALETTES: WaveTypePalette[] = [
  field("intro"),
  field("audit"),
  field("foundations"),
  {
    background: valueOf("color-surface-canvas" as TokenName, MODE),
    ink: ids.filter((id) => id !== "outro").map((id) => chapterColor(id, "swatch")),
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
 * The cover: a black stage, like a poster wall. A live type field runs through every chapter's colour, and
 * the title re-sets itself through three line breaks (same words, different layout: what a component has to
 * survive). The contents follow as their own section (OverviewSection).
 */
export function Splash() {
  const copy = content.copy.splash;
  const reduced = useReducedMotion();
  const [layout, setLayout] = useState(0);
  const [font, setFont] = useState(FONT);

  useEffect(() => {
    // Canvas text needs a real family name, not a CSS variable.
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-pliant").trim();
    if (family) queueMicrotask(() => setFont(`${family}, sans-serif`));
  }, []);

  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setLayout((l) => (l + 1) % copy.layouts.length), CYCLE_MS);
    return () => window.clearInterval(t);
  }, [reduced, copy.layouts.length]);

  return (
    <section id="top" aria-labelledby="splash-title" className="bg-stage-bg text-stage-text">
      <div className="mx-auto grid max-w-[100rem] gap-(--ds-space-gutter) p-(--ds-space-gutter)">
        <div className="relative isolate h-[calc(100svh-2*var(--ds-space-gutter))] min-h-[32rem]">
          <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-(--ds-radius-tile)">
            <WaveType
              className="h-full w-full"
              phrases={[...copy.phrases]}
              scenes={SCENES}
              palettes={PALETTES}
              font={font}
              weight={700}
            />
          </div>

          {/* A ground-coloured plate cut into the tile's corner, so the title sits on the page, not on the art. */}
          <motion.div
            layout
            transition={springs.gentle}
            className="absolute bottom-0 left-0 grid max-w-[calc(100%-var(--ds-radius-tile))] gap-6 rounded-tr-(--ds-radius-tile) bg-stage-bg pt-(--ds-space-tile) pr-(--ds-space-tile)"
          >
            <h1 id="splash-title" className="display-type">
              <span className="sr-only">{copy.title}</span>
              <span aria-hidden className="block text-[clamp(1.75rem,6vw,5.5rem)]">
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
            <motion.div
              layout="position"
              transition={springs.gentle}
              className="flex max-w-xl flex-wrap items-center gap-x-6 gap-y-4"
            >
              <p className="max-w-md flex-1 basis-64 text-pretty text-stage-muted">{copy.byline}</p>
              <a href="#intro" className="pill-primary pill-primary--stage">
                {copy.start}
                <Icon name="arrowDown" />
              </a>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
