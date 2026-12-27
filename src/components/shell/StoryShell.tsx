"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { content, type ChapterId } from "@/content";
import { ProgressNav } from "./ProgressNav";

/**
 * The story shell: tracks which chapter is in view, renders the progress bar, and adds J/K keyboard
 * navigation between chapters. Chapters themselves are plain sections in reading order, so the story
 * works with scrolling, the keyboard, links and screen-reader landmarks alike.
 */
export function StoryShell({ children }: { children: ReactNode }) {
  const { chapters } = content;
  const [active, setActive] = useState<ChapterId>(chapters[0].id);

  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as ChapterId);
      },
      // A chapter is "current" when it crosses a line ~40% down the viewport.
      { rootMargin: "-40% 0px -59% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [chapters]);

  const go = useCallback(
    (direction: -1 | 1) => {
      const i = chapters.findIndex((c) => c.id === active);
      const target = chapters[Math.min(chapters.length - 1, Math.max(0, i + direction))];
      const el = document.getElementById(target.id);
      if (!el) return;
      el.scrollIntoView({ block: "start" });
      // Move focus to the chapter heading so keyboard and screen-reader users land in the right place.
      const heading = el.querySelector<HTMLElement>("h2");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
      history.replaceState(null, "", `#${target.id}`);
    },
    [active, chapters],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], dialog[open]")) return;
      if (e.key === "j") go(1);
      if (e.key === "k") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <>
      <ProgressNav active={active} />
      <main id="story" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <div aria-hidden className="snap-end" />
    </>
  );
}
