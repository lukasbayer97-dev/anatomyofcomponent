"use client";

import { useEffect, useState } from "react";
import { INTRO_DONE, INTRO_SEEN_KEY } from "./intro-events";
import { content, type ChapterId } from "@/content";
import { cssVar } from "@/tokens";
import type { TokenName } from "@/tokens";

/** Matches the CSS timeline in components.css ("Entry intro"); the overlay is gone after this. */
const TOTAL_MS = 5450;
const LEAVE_MS = 760;

/** Ring radii in the 1000-unit viewBox, inside out. */
const RINGS = [70, 140, 215, 295, 380, 470];
/** The ten tiles in reading order, one per chapter, laid out like the contents grid (5 × 2). */
const TILES: ChapterId[] = [
  "intro",
  "audit",
  "foundations",
  "tokens",
  "atoms",
  "molecules",
  "organisms",
  "templates",
  "living",
  "outro",
];

type Phase = "play" | "leave" | "gone";

/**
 * The entry: "component" and "anatomy" spin in white, alternating concentric rings on the home page's black stage, and the
 * rings settle into the page grid as ten chapter-colour tiles spelling "anatomy ◆ of". Those lift away, left
 * to right, onto "component ◆" in the colours the other way round, which lifts away to uncover the home page. The whole timeline is CSS, so it also ends without
 * JavaScript; this component only skips it (any key, click, scroll or the pill), plays it once per
 * session, and leaves it out for deep links. Under reduced motion it never shows. Decorative:
 * the home page underneath carries the same title.
 */
export function EntryIntro() {
  const t = content.copy.splash.intro;
  const [phase, setPhase] = useState<Phase>("play");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The head script marks a visit that has seen the intro, or opens on a deep link, before first paint.
    const skip = document.documentElement.dataset.intro === "skip";
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      /* private mode: play it every time */
    }
    if (reduce || skip) {
      // Before the first paint, so a returning visitor or a deep link never sees the stage.
      queueMicrotask(() => setPhase("gone"));
      return;
    }
    let leaveTimer: number | undefined;
    const leave = () => {
      setPhase((p) => (p === "play" ? "leave" : p));
      leaveTimer = window.setTimeout(() => setPhase("gone"), LEAVE_MS);
    };
    const onKey = (e: KeyboardEvent) => {
      // Tab moves focus to the skip pill; every other key skips.
      if (e.key !== "Tab" && e.key !== "Shift") leave();
    };
    const done = window.setTimeout(() => setPhase("gone"), TOTAL_MS);
    const opts = { passive: true, once: true } as const;
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", leave, opts);
    window.addEventListener("wheel", leave, opts);
    window.addEventListener("touchmove", leave, opts);
    window.addEventListener("scroll", leave, opts);
    return () => {
      window.clearTimeout(done);
      window.clearTimeout(leaveTimer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("wheel", leave);
      window.removeEventListener("touchmove", leave);
      window.removeEventListener("scroll", leave);
    };
  }, []);

  // Once it is gone, the page may start its heavy work (the glass cube waits for this).
  useEffect(() => {
    if (phase === "gone") window.dispatchEvent(new Event(INTRO_DONE));
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <>
      <div aria-hidden className="entry-intro" data-leaving={phase === "leave" || undefined}>
        {/* Each ring is its own layer, so its spin runs on the compositor even while the page loads. */}
        <div className="entry-intro__rings">
          {RINGS.map((r, i) => {
            const word = t.rings[i % t.rings.length];
            const size = Math.round(r * 0.19 + 14);
            const count = Math.max(2, Math.round((2 * Math.PI * r) / (size * word.length * 0.66)));
            return (
              <div key={r} className="entry-intro__ring" style={{ ["--i" as string]: i }}>
                <svg
                  viewBox="-500 -500 1000 1000"
                  className={i % 2 ? "entry-intro__spin entry-intro__spin--back" : "entry-intro__spin"}
                >
                  <path
                    id={`entry-ring-${r}`}
                    fill="none"
                    d={`M ${-r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0`}
                  />
                  <text
                    className={`display-type ${i % 2 ? "entry-intro__word--line" : ""}`}
                    fontSize={size}
                    textLength={2 * Math.PI * r - 1}
                    lengthAdjust="spacing"
                  >
                    <textPath href={`#entry-ring-${r}`}>{Array(count).fill(word).join(" ")} </textPath>
                  </text>
                </svg>
              </div>
            );
          })}
        </div>

        {/* "anatomy ◆ of" first, its tiles in the chapter colours reversed; it lifts away onto "component ◆". */}
        {t.grids.map((letters, g) => {
          const colours = g === 0 ? [...TILES].reverse() : TILES;
          return (
            <ol key={g} className={`entry-intro__grid entry-intro__grid--${g === 0 ? "first" : "second"}`}>
              {colours.map((id, n) => {
                const col = n % 5;
                const row = Math.floor(n / 5);
                // Tiles arrive from the centre outwards, the way the rings left them.
                const fromCentre = Math.abs(col - 2) + row * 0.5;
                const letter = letters[n];
                return (
                  <li
                    key={id}
                    className="entry-intro__tile"
                    style={{
                      background: cssVar(`color-chapter-${id}-swatch` as TokenName),
                      color: cssVar(`color-chapter-${id}-on-swatch` as TokenName),
                      ["--d" as string]: fromCentre,
                      ["--x" as string]: col,
                    }}
                  >
                    {letter ? (
                      <span className="display-type entry-intro__letter">{letter}</span>
                    ) : (
                      <svg className="entry-intro__mark" viewBox="-10 -10 20 20">
                        <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ol>
          );
        })}
      </div>
      {phase === "play" && (
        <button type="button" className="ui-control entry-intro__skip" onClick={() => setPhase("gone")}>
          {t.skip}
        </button>
      )}
    </>
  );
}
