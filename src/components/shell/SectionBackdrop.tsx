"use client";

import { useEffect, useRef } from "react";
import { cssVar, type TokenName } from "@/tokens";

/** The glide curve: half the distance in the first fifth, then a long soft settle. */
const GLIDE = "cubic-bezier(0.25, 0.75, 0.2, 1)";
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
    // base colour. Safari 26 tints its bars from fixed elements at the screen edges instead: the two
    // chrome-edge hairlines take --page-base, so both agree.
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
    let anim: Animation | null = null;
    let pending: string | null = null;

    base.style.background = colour(current);
    paintCanvas(current);
    root.dataset.backdrop = "on";

    const settle = () => {
      if (pending) base.style.background = colour(pending);
      pending = null;
      anim?.cancel();
      anim = null;
      reveal.style.background = "transparent";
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
      // A disc wide enough to cover the screen's corners once its soft edge (the outer fifth) has passed.
      const R = 1.15 * Math.hypot(window.innerWidth / 2, window.innerHeight / 2);
      reveal.style.setProperty("--disc", `${Math.ceil((2 * R) / 0.8)}px`);
      reveal.style.background = `radial-gradient(closest-side, ${colour(id)} 80%, transparent)`;
      // Transform only: the compositor runs it, so the page keeps scrolling at full speed meanwhile.
      anim = reveal.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], {
        duration: REVEAL_MS,
        easing: GLIDE,
        fill: "forwards",
      });
      anim.onfinish = settle;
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
      anim?.cancel();
      delete root.dataset.backdrop;
      root.style.removeProperty("--page-base");
      root.style.removeProperty("--page-fg");
    };
  }, []);

  return (
    <>
      <div aria-hidden className="section-backdrop">
        <div ref={baseRef} className="section-backdrop__layer" />
        <div ref={revealRef} className="section-backdrop__disc" />
      </div>
      <div aria-hidden className="chrome-edge chrome-edge--top" />
      <div aria-hidden className="chrome-edge chrome-edge--bottom" />
    </>
  );
}
