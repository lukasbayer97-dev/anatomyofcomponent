"use client";

import { Fragment, useEffect, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { content } from "@/content";
import { cssVar } from "@/tokens";
import { springs } from "@/motion/springs";
import { Icon } from "@/components/Icon";
import { CubeAnchor } from "@/components/cube/CubeStage";

const SETTLE_MS = 1800;

/**
 * The title fills the screen in every layout: as wide as its longest line allows (Erica One sets about
 * 0.65 em per character) and as tall as its number of lines allows, whichever is smaller.
 */
const fit = (lines: readonly (readonly string[])[]) => {
  const longest = Math.max(...lines.map((l) => l.join(" ").length));
  const byWidth = (90 / (longest * 0.65)).toFixed(2);
  const byHeight = (62 / (lines.length * 0.95)).toFixed(2);
  return `min(${byWidth}vw, ${byHeight}svh, 16rem)`;
};

/**
 * The home page: one full screen on the foil stage (ink on a holographic gradient), nothing but the title, the byline and the way in. The
 * title starts on two lines and, once, re-sets itself on one (same words, different layout: what a component
 * has to survive); the glass cube beside it moves to the middle as it does. It is a palette section like every chapter ("stage"), so scrolling on grows the contents' colour
 * over it.
 */
export function Splash() {
  const copy = content.copy.splash;
  const reduced = useReducedMotion();
  const [layout, setLayout] = useState(0);

  useEffect(() => {
    if (reduced) return;
    // On a narrow screen the one-line layout would be too small to read: it keeps two lines.
    if (window.matchMedia("(max-width: 40rem)").matches) return;
    // Once, a moment after the page opens: two lines become one, and the cube moves to the middle.
    const timer = window.setTimeout(() => setLayout(copy.layouts.length - 1), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, copy.layouts.length]);

  const palette = {
    "--base": cssVar("color-stage-bg"),
    "--fg": cssVar("color-stage-text"),
  } as CSSProperties;

  return (
    <section
      id="top"
      aria-labelledby="splash-title"
      data-palette="stage"
      style={palette}
      className="chapter-section relative isolate grid text-stage-text"
    >
      <CubeAnchor id="stage" className={layout > 0 ? "hero-cube hero-cube--centre" : "hero-cube"} />
      <div className="mx-auto flex w-full max-w-[100rem] flex-col justify-end gap-10 p-(--ds-space-gutter) pb-[8svh]">
        <h1 id="splash-title" className="type-h1">
          <span className="sr-only">{copy.title}</span>
          <span aria-hidden className="block leading-[0.95]" style={{ fontSize: fit(copy.layouts[layout]) }}>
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
          className="page-grid grid justify-items-start gap-8"
        >
          <p className="type-lead text-stage-muted lg:col-span-full">{copy.byline}</p>
          <a
            href="#contents"
            className="pill-primary pill-primary--stage lg:col-span-6 lg:col-start-1 lg:justify-self-start"
          >
            {copy.start}
            <Icon name="arrowDown" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
