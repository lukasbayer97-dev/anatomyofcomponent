"use client";

import { Fragment, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { content, type ChapterId } from "@/content";
import { valueOf, type TokenName } from "@/tokens";
import { springs } from "@/motion/springs";
import { Icon } from "@/components/Icon";
import { chapterStyle, pad2 } from "@/components/shell/accent";
import { ChapterShape } from "@/components/shell/ChapterShape";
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
// One scene per chapter tile colour, in story order. The confetti scene sets every tile colour on the ground.
const PALETTES: WaveTypePalette[] = [
  field("intro"),
  field("audit"),
  field("foundations"),
  {
    background: valueOf("color-surface-canvas" as TokenName, MODE),
    ink: ids.filter((id) => id !== "outro").map((id) => chapterColor(id, "field")),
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
 * The entry screen: a black stage, like a poster wall, built from the same tiles as the story. A live type field runs through every chapter's
 * colour, the title re-sets itself through three line breaks (same words, different layout: what a component
 * has to survive), and below it the ten chapters sit as numbered colour tiles, each with its cut-out shape:
 * a map for skimmers.
 */
export function Splash() {
  const copy = content.copy.splash;
  const { chapters, ui } = content;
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
      <div className="mx-auto grid max-w-[100rem] gap-(--ds-space-gutter) p-(--ds-space-gutter) pb-16">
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

        <nav aria-labelledby="splash-contents" className="grid gap-(--ds-space-gutter) pt-6">
          <h2 id="splash-contents" className="display-type text-title">
            {copy.contents}
          </h2>
          <ol className="grid grid-cols-2 gap-(--ds-space-gutter) md:grid-cols-3 lg:grid-cols-5">
            {chapters.map((c) => (
              <li key={c.id} style={chapterStyle(c.id)} className="grid">
                <a
                  href={`#${c.id}`}
                  className={`nav-tile group ${c.id === "outro" ? "border-2 border-(--on-field)" : ""}`}
                >
                  <ChapterShape id={c.id} className="absolute -top-[24%] -right-[10%] w-[46%]" />
                  <span className="display-type relative text-title tabular-nums">{pad2(c.number)}</span>
                  <span className="relative max-w-[64%] font-semibold text-pretty">
                    <span className="sr-only">{ui.nav.chapter(c.number)}: </span>
                    {c.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
