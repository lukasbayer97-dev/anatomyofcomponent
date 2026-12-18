"use client";

import { Fragment, useEffect, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { content } from "@/content";
import { cssVar } from "@/tokens";
import { springs } from "@/motion/springs";
import { Icon } from "@/components/Icon";
import { CubeAnchor } from "@/components/cube/CubeStage";

const SETTLE_MS = 1400;

/**
 * The title fills the screen in every layout: as wide as its longest line allows (Pliant at 115% width sets
 * about 0.75 em per character) and as tall as its number of lines allows, whichever is smaller.
 */
const fit = (lines: readonly (readonly string[])[]) => {
  const longest = Math.max(...lines.map((l) => l.join(" ").length));
  const byWidth = (90 / (longest * 0.75)).toFixed(2);
  const byHeight = (62 / (lines.length * 0.95)).toFixed(2);
  return `min(${byWidth}vw, ${byHeight}svh, 16rem)`;
};

/**
 * The home page: one full screen on the black stage, nothing but the title, the byline and the way in. The
 * title starts on two lines and, once, re-sets itself on one (same words, different layout: what a component
 * has to survive); the glass cube beside it moves to the middle as it does. It is a palette section like every chapter ("stage"), so scrolling on grows the contents' colour
 * over it. The type-field animation plays once in front of it (EntrySplash).
 */
export function Splash() {
  const copy = content.copy.splash;
  const reduced = useReducedMotion();
  const [layout, setLayout] = useState(0);

  useEffect(() => {
    if (reduced) return;
    // On a narrow screen the one-line layout would be too small to read: it keeps two lines.
    if (window.matchMedia("(max-width: 40rem)").matches) return;
    // Once, a moment after the entry animation has gone: two lines become one, and the cube moves to the middle.
    const root = document.documentElement;
    let timer = 0;
    const arm = () => {
      if (root.dataset.entry === "on" || timer) return;
      timer = window.setTimeout(() => setLayout(copy.layouts.length - 1), SETTLE_MS);
    };
    const mo = new MutationObserver(arm);
    mo.observe(root, { attributes: true, attributeFilter: ["data-entry"] });
    // The entry animation marks itself on <html> in its own effect, after this one: look a frame later.
    const first = requestAnimationFrame(arm);
    return () => {
      mo.disconnect();
      cancelAnimationFrame(first);
      window.clearTimeout(timer);
    };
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
        <h1 id="splash-title" className="display-type">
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
          className="flex max-w-2xl flex-wrap items-center gap-x-8 gap-y-4"
        >
          <p className="max-w-md flex-1 basis-64 text-pretty text-stage-muted">{copy.byline}</p>
          <a href="#contents" className="pill-primary pill-primary--stage">
            {copy.start}
            <Icon name="arrowDown" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
