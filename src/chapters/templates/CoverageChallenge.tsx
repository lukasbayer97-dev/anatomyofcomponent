"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { Icon } from "@/components/Icon";
import { springs } from "@/motion/springs";

const t = content.copy.templates;
type RegionId = (typeof t.regions)[number]["id"];
const AREA: Record<RegionId, string> = {
  header: "header",
  filters: "filters",
  list: "list",
  action: "action",
  pagination: "pagination",
};

/**
 * "Build with what you have". Fill each region of a list-page template with a system component or a
 * tempting one-off. A coverage meter shows how much of the page comes from the system; each one-off
 * names its hidden cost. Every region is a radio group, so it's all keyboard and click; the page preview
 * is a picture of the choices (aria-hidden), the meter has a live text value.
 */
export function CoverageChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
}: ChallengeProps) {
  const reduce = useReducedMotion();
  const [choice, setChoice] = useState<Partial<Record<RegionId, string>>>({});
  const finished = useRef(false);

  const filled = t.regions.filter((r) => choice[r.id]).length;
  const system = t.regions.filter((r) => r.options.find((o) => o.id === choice[r.id])?.system).length;
  const coverage = Math.round((system / t.regions.length) * 100);
  const locked = solutionRevealed;

  function choose(regionId: RegionId, optionId: string) {
    setChoice((c) => ({ ...c, [regionId]: optionId }));
    const o = t.regions.find((r) => r.id === regionId)!.options.find((x) => x.id === optionId)!;
    onFeedback({ tone: o.system ? "positive" : "negative", message: o.why });
  }

  useEffect(() => {
    if (finished.current || solutionRevealed || filled < t.regions.length) return;
    finished.current = true;
    onComplete({
      score: 0.5 + 0.5 * (system / t.regions.length),
      stats: { coverage },
      feedback: { tone: coverage === 100 ? "positive" : "neutral", message: t.done(coverage) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filled]);

  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    setChoice(Object.fromEntries(t.regions.map((r) => [r.id, "system"])));
    onSolutionShown({ stats: { coverage: 100 }, feedback: { tone: "neutral", message: t.solutionResult } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <div className="grid gap-6">
        <p className="text-label text-pretty text-text-muted">{t.intro}</p>
        <ul aria-label={t.regionsHeading} className="grid gap-5">
          {t.regions.map((r) => (
            <li key={r.id} className="grid gap-2">
              <span id={`tpl-${r.id}`} className="font-semibold">
                {r.name}
              </span>
              <div role="radiogroup" aria-labelledby={`tpl-${r.id}`} className="grid gap-2 sm:grid-cols-2">
                {r.options.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={choice[r.id] === o.id}
                    disabled={locked}
                    onClick={() => choose(r.id, o.id)}
                    className="grid gap-1 border-2 border-border-subtle p-3 text-left aria-checked:border-text-default aria-checked:bg-(--field) aria-checked:text-(--on-field)"
                  >
                    <span className="text-label font-semibold">{o.system ? t.systemTag : t.oneOffTag}</span>
                    <span>{o.label}</span>
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4 lg:sticky lg:top-28">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span id="tpl-coverage" className="font-semibold">
              {t.coverageLabel}
            </span>
            <span className="display-type text-title tabular-nums">{coverage}%</span>
          </div>
          <div
            role="meter"
            aria-labelledby="tpl-coverage"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={coverage}
            aria-valuetext={t.coverageValue(coverage)}
            className="h-4 border-2 border-text-default"
          >
            <motion.div
              initial={false}
              animate={{ width: `${coverage}%` }}
              transition={reduce ? { duration: 0 } : springs.snappy}
              className="h-full bg-text-default"
            />
          </div>
        </div>

        <div aria-hidden className="tpl-page grid gap-2 border-2 border-text-default p-3">
          {t.regions.map((r) => {
            const o = r.options.find((x) => x.id === choice[r.id]);
            return (
              <div
                key={r.id}
                style={{ gridArea: AREA[r.id] }}
                className={`grid min-h-12 content-between gap-1 p-2 text-label ${
                  !o
                    ? "border-2 border-dashed border-text-default/50 text-text-muted"
                    : o.system
                      ? "bg-text-default text-surface-default"
                      : "border-2 border-dashed border-text-default"
                }`}
              >
                <span className="font-semibold">{r.name}</span>
                <span className="flex items-center gap-1">
                  {o?.system && <Icon name="check" size={12} />}
                  {o ? (o.system ? t.systemTag : t.oneOffTag) : t.empty}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
