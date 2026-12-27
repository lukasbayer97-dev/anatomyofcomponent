"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { content, type ChapterId } from "@/content";
import { useGame } from "@/game/store";
import { earnsCard, challengeIds } from "@/game/policy";
import { useHydrated } from "@/game/GameProvider";
import { springs } from "@/motion/springs";
import { Icon } from "../Icon";
import { chapterStyle, pad2 } from "./accent";
import { LogoMark } from "./ChapterShape";
import { HealthMeter } from "./HealthMeter";
import { SpecDrawer, type SpecDrawerHandle } from "./SpecDrawer";
import { useTheme } from "./useTheme";

/**
 * The top bar, after the Stride nav: the wordmark, one outlined pill of chapter numbers with an ink
 * highlight that slides to the chapter in view, and plain pills for System Health and the spec cards. It
 * takes the current section's colours, so it reads as part of the page rather than a bar on top of it. On
 * small screens the number pill moves to a bar at the bottom of the screen; like the header, it only
 * shows once the story starts, never over the home page or the contents (hidden, not just transparent, so
 * Safari doesn't tint its bottom bar from it). J and K still move between
 * chapters (StoryShell).
 */
export function ProgressNav({ active }: { active: ChapterId }) {
  const { ui, chapters, chapterById } = content;
  const current = chapterById[active];
  const drawer = useRef<SpecDrawerHandle>(null);
  const header = useRef<HTMLElement>(null);
  // The header sits after the home page and contents, so it is on screen only once the story starts.
  const [inStory, setInStory] = useState(false);
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const observer = new IntersectionObserver(([e]) => setInStory(e.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const hydrated = useHydrated();
  const records = useGame((s) => s.records);
  const [theme, setTheme] = useTheme();
  const cardCount = hydrated ? challengeIds.filter((id) => earnsCard(records[id])).length : 0;

  return (
    <header
      ref={header}
      style={chapterStyle(current.id)}
      className="sticky top-0 z-40 bg-surface-canvas text-text-default transition-colors duration-500"
    >
      <div className="mx-auto flex h-18 max-w-[100rem] items-center gap-3 px-(--ds-space-gutter)">
        <a href="#top" className="display-type flex min-w-0 flex-1 items-center gap-2 text-body">
          <LogoMark className="size-5 shrink-0" />
          <span className="min-w-0 leading-tight text-balance">{ui.siteTitle}</span>
        </a>

        <nav
          aria-label={ui.nav.label}
          title={ui.nav.shortcuts}
          inert={!inStory}
          className={`fixed inset-x-0 bottom-[max(0.875rem,env(safe-area-inset-bottom))] flex justify-center transition-[translate,opacity,visibility] duration-300 motion-reduce:transition-none md:static ${
            inStory
              ? ""
              : "max-md:pointer-events-none max-md:invisible max-md:translate-y-full max-md:opacity-0"
          }`}
        >
          <ol className="flex items-center rounded-pill border-2 border-current bg-surface-canvas p-1 transition-colors duration-500">
            {chapters.map((c) => {
              const done = c.challenge ? earnsCard(hydrated ? records[c.challenge.id] : undefined) : false;
              const isCurrent = c.id === active;
              return (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    title={c.title}
                    aria-current={isCurrent ? "location" : undefined}
                    className={`relative isolate grid h-8 w-7 place-items-center rounded-pill font-mono text-label tabular-nums transition-colors duration-300 min-[360px]:w-8 ${
                      isCurrent ? "text-text-inverse" : ""
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="nav-highlight"
                        transition={springs.snappy}
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-pill bg-surface-inverse"
                      />
                    )}
                    <span aria-hidden className="relative">
                      {pad2(c.number)}
                    </span>
                    {done && (
                      <span aria-hidden className="absolute bottom-0.5 h-1 w-1 rounded-pill bg-current" />
                    )}
                    <span className="sr-only">
                      {ui.nav.chapter(c.number)}: {c.title}
                      {done ? ` (${ui.challenge.completed})` : ""}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-1 items-center justify-end gap-2">
          <HealthMeter />
          <button
            type="button"
            className="ui-control !min-h-10 !py-1"
            onClick={() => drawer.current?.open()}
            aria-haspopup="dialog"
          >
            <span className="hidden lg:inline">{ui.cards.open}</span>
            <Icon name="cards" className="lg:hidden" />
            <span className="font-mono tabular-nums">{ui.cards.count(cardCount, challengeIds.length)}</span>
          </button>
          <button
            type="button"
            className="ui-control !min-h-10 !min-w-10 !p-0"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={`${ui.theme.label}: ${theme === "dark" ? ui.theme.dark : ui.theme.light}`}
            aria-pressed={theme === "dark"}
          >
            <Icon name={theme === "dark" ? "moon" : "sun"} />
          </button>
        </div>
      </div>
      <SpecDrawer ref={drawer} />
    </header>
  );
}
