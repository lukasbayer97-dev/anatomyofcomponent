"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { content, type ChapterId } from "@/content";
import { useGame } from "@/game/store";
import { earnsCard, challengeIds } from "@/game/policy";
import { useHydrated } from "@/game/GameProvider";
import { fade } from "@/motion/springs";
import { Icon } from "../Icon";
import { accentStyle, pad2 } from "./accent";
import { HealthMeter } from "./HealthMeter";
import { SpecDrawer, type SpecDrawerHandle } from "./SpecDrawer";
import { useTheme } from "./useTheme";

/**
 * Persistent progress bar: where am I (chapter number and name), how far along (chapter rail), and how
 * healthy is my system (System Health). Always visible, never in the way.
 */
export function ProgressNav({
  active,
  onNavigate,
}: {
  active: ChapterId;
  onNavigate: (direction: -1 | 1) => void;
}) {
  const { ui, chapters, chapterById } = content;
  const current = chapterById[active];
  const index = chapters.findIndex((c) => c.id === active);
  const drawer = useRef<SpecDrawerHandle>(null);
  const hydrated = useHydrated();
  const records = useGame((s) => s.records);
  const reset = useGame((s) => s.reset);
  const announce = useGame((s) => s.announce);
  const [theme, setTheme] = useTheme();
  const cardCount = hydrated ? challengeIds.filter((id) => earnsCard(records[id])).length : 0;

  return (
    <header
      style={accentStyle(current.accent)}
      className="sticky top-0 z-40 border-b border-border-subtle bg-surface-canvas/90 backdrop-blur-sm supports-[not(backdrop-filter:blur(0))]:bg-surface-canvas"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:gap-4 sm:px-10">
        <a href="#intro" className="hidden shrink-0 text-label font-semibold 2xl:inline">
          {ui.siteTitle}
        </a>

        <nav aria-label={ui.nav.label} className="flex min-w-0 flex-1 items-center gap-3">
          <ol className="hidden shrink-0 items-center gap-1 xl:flex">
            {chapters.map((c, i) => {
              const done = c.challenge ? earnsCard(hydrated ? records[c.challenge.id] : undefined) : false;
              const isCurrent = c.id === active;
              return (
                <li key={c.id} style={accentStyle(c.accent)}>
                  <a
                    href={`#${c.id}`}
                    aria-current={isCurrent ? "location" : undefined}
                    className="group flex h-8 items-center px-0.5"
                  >
                    <span className="sr-only">
                      {ui.nav.chapter(c.number)}: {c.title}
                      {done ? ` (${ui.challenge.completed})` : ""}
                    </span>
                    <span
                      aria-hidden
                      className={`block h-1.5 rounded-pill transition-all duration-200 ${
                        isCurrent
                          ? "w-6 bg-(--accent)"
                          : done
                            ? "w-3 bg-text-default"
                            : i < index
                              ? "w-3 bg-border-strong"
                              : "w-3 bg-border-default group-hover:bg-border-strong"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ol>
          <p className="min-w-0 flex-1 truncate text-label" aria-live="off">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={fade}
                className="flex min-w-0 items-baseline gap-2"
              >
                <span className="font-mono text-(--accent)">{pad2(current.number)}</span>
                <span className="truncate font-medium">{current.title}</span>
              </motion.span>
            </AnimatePresence>
          </p>
          <div className="flex shrink-0 items-center" title={ui.nav.shortcuts}>
            <button
              type="button"
              className="ui-control ui-control--icon ui-control--quiet"
              onClick={() => onNavigate(-1)}
              disabled={index === 0}
              aria-label={ui.nav.previous}
              aria-keyshortcuts="k"
            >
              <Icon name="chevronUp" />
            </button>
            <button
              type="button"
              className="ui-control ui-control--icon ui-control--quiet"
              onClick={() => onNavigate(1)}
              disabled={index === chapters.length - 1}
              aria-label={ui.nav.next}
              aria-keyshortcuts="j"
            >
              <Icon name="chevronDown" />
            </button>
          </div>
        </nav>

        <HealthMeter />

        <button
          type="button"
          className="ui-control"
          onClick={() => drawer.current?.open()}
          aria-haspopup="dialog"
        >
          <Icon name="cards" />
          <span className="hidden sm:inline">{ui.cards.open}</span>
          <span className="font-mono tabular-nums">{ui.cards.count(cardCount, challengeIds.length)}</span>
        </button>
        <button
          type="button"
          className="ui-control ui-control--icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={`${ui.theme.label}: ${theme === "dark" ? ui.theme.dark : ui.theme.light}`}
          aria-pressed={theme === "dark"}
        >
          <Icon name={theme === "dark" ? "moon" : "sun"} />
        </button>
        <button
          type="button"
          className="ui-control ui-control--icon ui-control--quiet hidden sm:inline-flex"
          aria-label={ui.reset.label}
          title={ui.reset.label}
          onClick={() => {
            if (window.confirm(ui.reset.confirm)) {
              reset();
              announce(ui.reset.done);
            }
          }}
        >
          <Icon name="reset" />
        </button>
      </div>
      <SpecDrawer ref={drawer} />
    </header>
  );
}
