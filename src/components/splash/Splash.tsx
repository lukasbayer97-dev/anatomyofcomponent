"use client";

import { Fragment, type CSSProperties } from "react";
import { content } from "@/content";
import { cssVar } from "@/tokens";
import { Icon } from "@/components/Icon";
import { CubeAnchor } from "@/components/cube/CubeStage";

/**
 * The title fills the screen: as wide as its longest line allows and as tall as its two lines allow, whichever
 * is smaller. Widths per character, measured: Erica One sets about 0.7 em, the light sans about 0.5 em.
 */
const fit = (lines: readonly (readonly string[])[], light: readonly string[]) => {
  const width = (line: readonly string[]) =>
    line.reduce((w, word, i) => w + word.length * (light.includes(word) ? 0.5 : 0.7) + (i ? 0.25 : 0), 0);
  const longest = Math.max(...lines.map(width));
  const byWidth = (92 / longest).toFixed(2);
  const byHeight = (76 / (lines.length * 0.92)).toFixed(2);
  // The page is at most 100rem wide (less its gutters), so the title stops growing there too.
  const byPage = ((0.92 * 100) / longest).toFixed(2);
  return `min(${byWidth}vw, ${byHeight}svh, ${byPage}rem)`;
};

/**
 * The home page: one full screen on the black stage, nothing but the title, the byline and the way in. The
 * title runs as big as the screen allows, the two nouns in the display face and "of" and "a" light in the sans;
 * the glass cube stands beside it. It is a palette section like every chapter ("stage"), so scrolling on grows
 * the contents' colour over it.
 */
export function Splash() {
  const copy = content.copy.splash;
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
      <CubeAnchor id="stage" className="hero-cube" />
      <div className="mx-auto flex w-full max-w-[100rem] flex-col justify-end gap-10 p-(--ds-space-gutter) pb-[8svh]">
        <h1 id="splash-title" className="type-h1">
          <span className="sr-only">{copy.title}</span>
          <span
            aria-hidden
            className="block leading-[0.92]"
            style={{ fontSize: fit(copy.lines, copy.light) }}
          >
            {copy.lines.map((line, i) => (
              <span key={i} className="block whitespace-nowrap">
                {line.map((word, j) => (
                  <Fragment key={word}>
                    {j > 0 && " "}
                    <span className={copy.light.includes(word) ? "splash-title__light" : undefined}>
                      {word}
                    </span>
                  </Fragment>
                ))}
              </span>
            ))}
          </span>
        </h1>
        <div className="page-grid grid justify-items-start gap-8">
          <p className="type-body text-stage-muted lg:col-span-full">{copy.byline}</p>
          <a
            href="#contents"
            className="pill-primary pill-primary--stage lg:col-span-6 lg:col-start-1 lg:justify-self-start"
          >
            {copy.start}
            <Icon name="arrowDown" />
          </a>
        </div>
      </div>
    </section>
  );
}
