"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { springs } from "@/motion/springs";

const t = content.copy.living;
type Decision = keyof typeof t.decisions;
const DECISIONS: Decision[] = ["accept", "adapt", "reject"];
const clamp = (v: number) => Math.max(0, Math.min(100, v));

/**
 * "Governance call". Three contribution requests, each with its own best answer (one accept, one adapt,
 * one keep local) and a defensible second choice for half credit. Two gauges sum the effects, so
 * rejecting everything visibly costs adoption and accepting everything costs consistency. Each request
 * is a radio group; the gauges are meters with text values.
 */
export function GovernanceChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
}: ChallengeProps) {
  const [calls, setCalls] = useState<Partial<Record<string, Decision>>>({});
  const finished = useRef(false);

  const outcomes = t.requests.map((r) => (calls[r.id] ? r.outcomes[calls[r.id]!] : null));
  const consistency = clamp(t.start + outcomes.reduce((s, o) => s + (o?.consistency ?? 0), 0));
  const adoption = clamp(t.start + outcomes.reduce((s, o) => s + (o?.adoption ?? 0), 0));
  const decided = outcomes.filter(Boolean).length;
  const locked = solutionRevealed;

  function decide(requestId: string, d: Decision) {
    setCalls((c) => ({ ...c, [requestId]: d }));
    const o = t.requests.find((r) => r.id === requestId)!.outcomes[d];
    onFeedback({ tone: o.credit === 1 ? "positive" : o.credit > 0 ? "neutral" : "negative", message: o.why });
  }

  const tally = (c: Partial<Record<string, Decision>>) => ({
    accepted: t.requests.filter((r) => c[r.id] === "accept").length,
    adapted: t.requests.filter((r) => c[r.id] === "adapt").length,
    local: t.requests.filter((r) => c[r.id] === "reject").length,
    ideal: t.requests.filter((r) => c[r.id] === r.ideal).length,
  });

  useEffect(() => {
    if (finished.current || solutionRevealed || decided < t.requests.length) return;
    finished.current = true;
    const credit = outcomes.reduce((s, o) => s + (o?.credit ?? 0), 0) / t.requests.length;
    const stats = tally(calls);
    onComplete({
      score: Math.max(0.4, credit),
      stats,
      feedback: { tone: stats.ideal === 3 ? "positive" : "neutral", message: t.done(stats.ideal) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decided]);

  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    const ideal = Object.fromEntries(t.requests.map((r) => [r.id, r.ideal as Decision]));
    setCalls(ideal);
    onSolutionShown({ stats: tally(ideal), feedback: { tone: "neutral", message: t.solutionResult } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
      <div className="grid gap-5">
        <p className="text-label text-pretty text-text-muted">{t.intro}</p>
        <ul aria-label={t.requestsLabel} className="grid gap-4">
          {t.requests.map((r) => {
            const chosen = calls[r.id];
            return (
              <li key={r.id} className="grid gap-3 border-2 border-text-default p-4">
                <div className="grid gap-1">
                  <span className="text-label">
                    {t.from} {r.team}
                  </span>
                  <span id={`gov-${r.id}`} className="font-semibold text-pretty">
                    {r.title}
                  </span>
                </div>
                <div role="radiogroup" aria-labelledby={`gov-${r.id}`} className="flex flex-wrap gap-2">
                  {DECISIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={chosen === d}
                      disabled={locked}
                      onClick={() => decide(r.id, d)}
                      className={chosen === d ? "pill-primary" : "ui-control"}
                    >
                      {t.decisions[d]}
                    </button>
                  ))}
                </div>
                {chosen && <p className="text-label text-pretty">{r.outcomes[chosen].why}</p>}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid gap-5 lg:sticky lg:top-28">
        <Gauge id="consistency" label={t.gauges.consistency} value={consistency} />
        <Gauge id="adoption" label={t.gauges.adoption} value={adoption} />
      </div>
    </div>
  );
}

function Gauge({ id, label, value }: { id: string; label: string; value: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <span id={`gauge-${id}`} className="font-semibold">
          {label}
        </span>
        <span className="display-type text-title tabular-nums">{value}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={`gauge-${id}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={t.gaugeValue(label, value)}
        className="h-4 border-2 border-text-default"
      >
        <motion.div
          initial={false}
          animate={{ width: `${value}%` }}
          transition={reduce ? { duration: 0 } : springs.snappy}
          className="h-full bg-text-default"
        />
      </div>
    </div>
  );
}
