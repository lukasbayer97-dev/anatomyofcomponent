"use client";

import { useEffect, useRef } from "react";
import { cssVar, type TokenName } from "@/tokens";

/** The glide curve: half the distance in the first fifth, then a long soft settle. */
const glide = cubicBezier(0.25, 0.75, 0.2, 1);
const REVEAL_MS = 720;

/**
 * One background for the whole story. Every section (the contents and each chapter) names its palette in
 * data-palette; this layer sits fixed behind the page and always shows the base colour of the section that
 * crosses the line 40% down the viewport (the same line the progress bar uses). When that section changes,
 * the new colour grows out of the middle of the screen as a soft-edged circle, so a chapter change reads as
 * one move rather than a hard seam. Sections are transparent while it runs; without JavaScript they keep
 * their own background. Reduced motion: the colour swaps at once.
 */
export function SectionBackdrop() {
  const baseRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const base = baseRef.current;
    const reveal = revealRef.current;
    if (!base || !reveal) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-palette]"));
    if (!sections.length) return;

    // The home page is the black stage; every other section is a chapter palette.
    const colour = (id: string) =>
      id === "stage" ? cssVar("color-stage-bg") : cssVar(`color-chapter-${id}-base` as TokenName);
    const ink = (id: string) =>
      id === "stage" ? cssVar("color-stage-text") : cssVar(`color-chapter-${id}-fg` as TokenName);
    // The page canvas follows the active section too, so the browser's scrollbar track (painted on the
    // canvas, outside this layer) matches the backdrop and its thumb takes the section's foreground.
    const root = document.documentElement;
    // The browser's bars follow too: theme-color (Safari, Chrome on Android) takes the section's resolved
    // base colour. Safari also tints its bars from fixed elements at the screen edges; this layer is the
    // only one there, so both agree.
    const meta =
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]') ??
      document.head.appendChild(Object.assign(document.createElement("meta"), { name: "theme-color" }));
    let painted = "";
    const paintCanvas = (id: string) => {
      painted = id;
      root.style.setProperty("--page-base", colour(id));
      root.style.setProperty("--page-fg", ink(id));
      meta.content = getComputedStyle(root).getPropertyValue("--page-base").trim();
    };
    // Switching between light and dark changes the colours under the same section.
    const themeWatch = new MutationObserver(() => painted && paintCanvas(painted));
    themeWatch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const line = window.innerHeight * 0.4;
    const first = sections.find((s) => s.getBoundingClientRect().bottom > line) ?? sections[0];
    let current = first.dataset.palette!;
    let frame = 0;
    let pending: string | null = null;

    base.style.background = colour(current);
    paintCanvas(current);
    root.dataset.backdrop = "on";

    const settle = () => {
      cancelAnimationFrame(frame);
      if (pending) base.style.background = colour(pending);
      pending = null;
      reveal.style.background = "transparent";
      reveal.style.maskImage = "";
      reveal.style.webkitMaskImage = "";
    };

    const show = (id: string) => {
      paintCanvas(id);
      if (id === current) return;
      current = id;
      settle();
      if (reduce.matches) {
        base.style.background = colour(id);
        return;
      }
      pending = id;
      reveal.style.background = colour(id);
      const w = window.innerWidth;
      const h = window.innerHeight;
      const R = 1.15 * Math.hypot(w / 2, h / 2);
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / REVEAL_MS);
        const r = R * glide(t);
        const f = Math.max(60, 0.35 * r);
        const mask = `radial-gradient(circle at 50% 50%, black ${Math.max(0, r - f)}px, transparent ${r}px)`;
        reveal.style.maskImage = mask;
        reveal.style.webkitMaskImage = mask;
        if (t < 1) frame = requestAnimationFrame(step);
        else settle();
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          show((e.target as HTMLElement).dataset.palette!);
        }
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    sections.forEach((s) => observer.observe(s));

    return () => {
      observer.disconnect();
      themeWatch.disconnect();
      cancelAnimationFrame(frame);
      delete root.dataset.backdrop;
      root.style.removeProperty("--page-base");
      root.style.removeProperty("--page-fg");
    };
  }, []);

  return (
    <div aria-hidden className="section-backdrop">
      <div ref={baseRef} className="section-backdrop__layer" />
      <div ref={revealRef} className="section-backdrop__layer" />
    </div>
  );
}

/** A CSS cubic-bezier timing function, solved per frame (Newton steps on x, then y). */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const coord = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (t: number, a: number, b: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = slope(t, x1, x2);
      if (Math.abs(d) < 1e-6) break;
      t -= (coord(t, x1, x2) - x) / d;
      t = Math.min(1, Math.max(0, t));
    }
    return coord(t, y1, y2);
  };
}
