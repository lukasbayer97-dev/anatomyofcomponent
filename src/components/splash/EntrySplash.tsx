"use client";

import { useEffect, useRef, useState } from "react";
import { content, type ChapterId } from "@/content";
import { valueOf, type TokenName } from "@/tokens";
import { WaveType, type WaveTypePalette, type WaveTypeScene } from "@/components/ui/wave-type";

// The opening run: four scenes, about a second each, then the field wipes up off the home page.
const SCENES: WaveTypeScene[] = ["wave", "swell", "lattice", "confetti", "flow"];

// The canvas can't read CSS variables, so the field always uses the light values.
const MODE = "light-cobalt";
const chapterColor = (id: ChapterId, part: "swatch" | "on-swatch") =>
  valueOf(`color-chapter-${id}-${part}` as TokenName, MODE);
const field = (id: ChapterId): WaveTypePalette => ({
  background: chapterColor(id, "swatch"),
  ink: chapterColor(id, "on-swatch"),
});
const ids = content.chapters.map((c) => c.id);
const PALETTES: WaveTypePalette[] = [
  field("intro"),
  field("audit"),
  field("foundations"),
  {
    background: valueOf("color-surface-canvas" as TokenName, MODE),
    ink: ids.filter((id) => id !== "outro").map((id) => chapterColor(id, "swatch")),
  },
  field("tokens"),
];

/**
 * The entry animation: a full-screen type field in the chapter colours plays once in front of the home page,
 * then wipes up and is gone. The timing lives in CSS (.entry-splash), so it leaves on its own even before
 * hydration; a click, a key or the skip button ends it at once. Skipped entirely under reduced motion, when
 * the page opens on a chapter link, and without JavaScript (layout.tsx). Decorative: the canvas is hidden from
 * assistive tech, and the home page's h1 is the real title.
 */
export function EntrySplash() {
  const copy = content.copy.splash;
  const [gone, setGone] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [font, setFont] = useState("sans-serif");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.entry === "off") {
      queueMicrotask(() => setGone(true));
      return;
    }
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-pliant").trim();
    if (family) queueMicrotask(() => setFont(`${family}, sans-serif`));
    root.dataset.entry = "on";
    const skip = () => setSkipping(true);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    return () => {
      delete root.dataset.entry;
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, []);

  // Hand the page back as soon as the field has gone.
  useEffect(() => {
    if (gone && document.documentElement.dataset.entry === "on")
      delete document.documentElement.dataset.entry;
  }, [gone]);

  if (gone) return null;

  return (
    <div
      ref={ref}
      className={skipping ? "entry-splash entry-splash--skip" : "entry-splash"}
      onClick={() => setSkipping(true)}
      onAnimationEnd={(e) => {
        if (e.target === ref.current) setGone(true);
      }}
    >
      <div aria-hidden className="absolute inset-0">
        <WaveType
          className="h-full w-full"
          phrases={[...copy.phrases]}
          scenes={SCENES}
          palettes={PALETTES}
          font={font}
          weight={700}
        />
      </div>
      <button type="button" className="ui-control entry-splash__skip" onClick={() => setSkipping(true)}>
        {copy.skipIntro}
      </button>
    </div>
  );
}
