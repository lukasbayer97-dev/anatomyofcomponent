"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ChallengeProps } from "@/game/contract";
import { DsScope } from "@/components/specimen/DsScope";
import { Icon } from "@/components/Icon";
import { cssVar, valueOf, type Brand } from "@/tokens";
import { springs } from "@/motion/springs";
import { MiniOrderScreen } from "./MiniOrderScreen";
import {
  FIND,
  REPLACE_TOKEN,
  hardCodedLines,
  isFindMatch,
  tokenizedPaint,
  type PaintRole,
} from "./rebrand-data";
import { content } from "@/content";

const t = content.copy.tokens.rebrand;

const MODE = "light-cobalt" as const;
const hex = (name: Parameters<typeof valueOf>[0]) => valueOf(name, MODE).toUpperCase();
const TOTAL = hardCodedLines.length;
const FILES = new Set(hardCodedLines.map((l) => l.file)).size;
const FAST_FORWARD_AFTER = 3;

/**
 * "Survive the rebrand". Two identical screens, one hard-coded and one on tokens. The visitor rebrands
 * both and feels the difference: the hard-coded one needs a search, a replace and then a hunt for every
 * value that was typed differently; the tokenized one needs one alias.
 */
export function RebrandChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
}: ChallengeProps) {
  const reduce = useReducedMotion();
  const [changed, setChanged] = useState<Set<string>>(new Set());
  const [usedFind, setUsedFind] = useState(false);
  const [manualEdits, setManualEdits] = useState(0);
  const [brand, setBrand] = useState<Brand>("cobalt");
  const [done, setDone] = useState(false);
  const playing = useRef(false);

  const remaining = TOTAL - changed.size;
  const hardDone = remaining === 0;
  const tokensDone = brand === "ember";
  const filesTouched = new Set(hardCodedLines.filter((l) => changed.has(l.id)).map((l) => l.file)).size;
  const stats = { hardValues: TOTAL, hardFiles: FILES, tokenEdits: 1 };

  const hardPaint = useMemo(() => {
    const paint = {} as Record<PaintRole, string>;
    for (const l of hardCodedLines) paint[l.role] = changed.has(l.id) ? hex(l.after) : l.before;
    return paint;
  }, [changed]);
  const tokenPaint = useMemo(() => {
    const paint = {} as Record<PaintRole, string>;
    for (const [role, token] of Object.entries(tokenizedPaint)) paint[role as PaintRole] = cssVar(token);
    return paint;
  }, []);

  // Finish once both sides are rebranded (by playing).
  useEffect(() => {
    if (done || playing.current || !hardDone || !tokensDone) return;
    setDone(true);
    onComplete({
      score: 1,
      stats,
      feedback: { tone: "positive", message: t.result(TOTAL, FILES) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hardDone, tokensDone, done]);

  // "Show me the solution": play both rebrands, line by line, then the alias.
  useEffect(() => {
    if (!solutionRevealed || done) return;
    playing.current = true;
    const todo = hardCodedLines.filter((l) => !changed.has(l.id));
    const step = reduce ? 0 : 90;
    const timers = todo.map((l, i) =>
      setTimeout(() => setChanged((s) => new Set(s).add(l.id)), step * (i + 1)),
    );
    timers.push(
      setTimeout(
        () => {
          setBrand("ember");
          setDone(true);
          playing.current = false;
          onSolutionShown({ stats, feedback: { tone: "neutral", message: t.result(TOTAL, FILES) } });
        },
        step * (todo.length + 2),
      ),
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  const findReplace = () => {
    const matches = hardCodedLines.filter((l) => isFindMatch(l) && !changed.has(l.id));
    setChanged((s) => {
      const next = new Set(s);
      matches.forEach((l) => next.add(l.id));
      return next;
    });
    setUsedFind(true);
    const left = TOTAL - changed.size - matches.length;
    onFeedback({ tone: "neutral", message: t.afterFind(matches.length, left) });
  };

  const fixLine = (id: string) => {
    const line = hardCodedLines.find((l) => l.id === id)!;
    setChanged((s) => new Set(s).add(id));
    setManualEdits((n) => n + 1);
    const left = remaining - 1;
    if (left === 0) onFeedback({ tone: "positive", message: t.hardDone(tokensDone) });
    else if (line.miss) onFeedback({ tone: "neutral", message: t.missed(line.miss, left) });
  };

  const fastForward = () => {
    const left = remaining;
    setChanged(new Set(hardCodedLines.map((l) => l.id)));
    onFeedback({ tone: "positive", message: t.fastForwarded(left, tokensDone) });
  };

  const switchBrand = (next: Brand) => {
    setBrand(next);
    if (next === "ember") onFeedback({ tone: "positive", message: t.tokensDone(hardDone) });
  };

  const byFile = useMemo(() => {
    const map = new Map<string, typeof hardCodedLines>();
    for (const l of hardCodedLines) map.set(l.file, [...(map.get(l.file) ?? []), l]);
    return [...map.entries()];
  }, []);

  return (
    <div className="grid gap-8">
      <p className="max-w-2xl rounded-card border border-border-default bg-surface-sunken p-4 text-pretty">
        <span className="font-mono text-caption tracking-wide text-text-muted uppercase">{t.briefLabel}</span>
        <br />
        {t.brief}{" "}
        <span className="inline-flex items-center gap-1 font-mono text-label">
          <span aria-hidden className="rounded-sm size-3" style={{ background: cssVar("color-ember-600") }} />
          {hex("color-ember-600")}
        </span>
      </p>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* ---------------- Hard-coded ---------------- */}
        <section aria-labelledby="rebrand-hard" className="grid content-start gap-4">
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 id="rebrand-hard" className="font-semibold">
              {t.hardTitle}
            </h4>
            <Counter value={changed.size} total={TOTAL} files={filesTouched} label={t.valuesLabel} />
          </header>
          <DsScope theme="light" brand="cobalt" className="rounded-card">
            <MiniOrderScreen paint={hardPaint} label={t.previewLabel(t.hardTitle, changed.size, TOTAL)} />
          </DsScope>

          <div className="grid gap-3 rounded-card border border-border-default bg-surface-canvas p-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-caption">
              <Icon name="search" size={16} className="text-text-muted" />
              <span className="rounded-sm border border-border-default bg-surface-default px-1.5 py-1">
                {FIND}
              </span>
              <Icon name="arrowRight" size={16} className="text-text-muted" />
              <span className="rounded-sm border border-border-default bg-surface-default px-1.5 py-1">
                {hex(REPLACE_TOKEN)}
              </span>
              <button
                type="button"
                className="ui-control ml-auto"
                onClick={findReplace}
                disabled={usedFind || hardDone || solutionRevealed}
              >
                {t.replaceAll}
              </button>
            </div>
            <ul
              className="grid max-h-80 gap-3 overflow-x-hidden overflow-y-auto pr-1"
              aria-label={t.searchResults}
            >
              {byFile.map(([file, lines]) => (
                <li key={file} className="grid gap-1">
                  <span className="font-mono text-caption text-text-muted">{file}</span>
                  <ul className="grid gap-1">
                    {lines.map((l) => {
                      const isChanged = changed.has(l.id);
                      return (
                        <li key={l.id} className="flex items-center gap-2">
                          <span className="w-6 shrink-0 text-right font-mono text-caption text-text-muted">
                            {l.line}
                          </span>
                          <code className="min-w-0 flex-1 truncate text-caption" title={l.code}>
                            {isChanged ? (
                              <>
                                <span className="sr-only">{t.changedTo}</span>
                                {l.code.replace(l.before, hex(l.after))}
                              </>
                            ) : (
                              l.code
                            )}
                          </code>
                          {isChanged ? (
                            <span className="inline-flex shrink-0 items-center gap-1 text-caption text-feedback-success-fg">
                              <Icon name="check" size={14} />
                              {t.updated}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="ui-control !min-h-0 shrink-0 !px-2 !py-1 text-caption"
                              onClick={() => fixLine(l.id)}
                              disabled={solutionRevealed}
                              aria-label={t.fixLabel(l.file, l.line)}
                            >
                              {t.fix}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
            <AnimatePresence>
              {!hardDone &&
                !solutionRevealed &&
                (manualEdits >= FAST_FORWARD_AFTER || (usedFind && manualEdits >= 1)) && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <button type="button" className="ui-control w-full justify-center" onClick={fastForward}>
                      <Icon name="forward" size={16} />
                      {t.fastForward(remaining)}
                    </button>
                  </motion.div>
                )}
            </AnimatePresence>
          </div>
        </section>

        {/* ---------------- Tokens ---------------- */}
        <section aria-labelledby="rebrand-tokens" className="grid content-start gap-4">
          <header className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 id="rebrand-tokens" className="font-semibold">
              {t.tokenTitle}
            </h4>
            <Counter value={tokensDone ? 1 : 0} total={1} files={tokensDone ? 1 : 0} label={t.aliasLabel} />
          </header>
          <DsScope theme="light" brand={brand} className="rounded-card">
            <MiniOrderScreen paint={tokenPaint} label={t.previewLabel(t.tokenTitle, tokensDone ? 1 : 0, 1)} />
          </DsScope>
          <fieldset className="grid gap-3 rounded-card border border-border-default bg-surface-canvas p-3">
            <legend className="sr-only">{t.aliasLegend}</legend>
            <p className="font-mono text-caption text-text-muted">tokens/brand.json</p>
            <pre className="overflow-x-auto font-mono text-caption leading-relaxed">
              <span className="text-wayfinding-primitive-strong">&quot;color.brand.*&quot;</span>
              {": "}
              <span>&quot;{`{color.${brand === "cobalt" ? "blue" : "ember"}.*}`}&quot;</span>
            </pre>
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={t.aliasLegend}>
              <span className="text-label text-text-muted" aria-hidden>
                {t.pointAt}
              </span>
              {(["cobalt", "ember"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  role="radio"
                  aria-checked={brand === b}
                  className="ui-control"
                  disabled={solutionRevealed}
                  onClick={() => switchBrand(b)}
                >
                  <span
                    aria-hidden
                    className="rounded-sm size-3"
                    style={{ background: cssVar(b === "cobalt" ? "color-blue-600" : "color-ember-600") }}
                  />
                  {b === "cobalt" ? t.blueRamp : t.emberRamp}
                </button>
              ))}
            </div>
          </fieldset>
        </section>
      </div>

      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.settle}
            className="grid gap-3"
          >
            <h4 className="font-semibold">{t.compareTitle}</h4>
            <CompareBar label={t.hardTitle} value={TOTAL} max={TOTAL} detail={t.compareHard(TOTAL, FILES)} />
            <CompareBar label={t.tokenTitle} value={1} max={TOTAL} detail={t.compareTokens} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Counter({
  value,
  total,
  files,
  label,
}: {
  value: number;
  total: number;
  files: number;
  label: string;
}) {
  return (
    <p className="font-mono text-caption text-text-muted" aria-live="off">
      <motion.span
        key={value}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
        className="text-label font-medium text-text-default tabular-nums"
      >
        {value}/{total}
      </motion.span>{" "}
      {label} · {files} {files === 1 ? "file" : "files"}
    </p>
  );
}

function CompareBar({
  label,
  value,
  max,
  detail,
}: {
  label: string;
  value: number;
  max: number;
  detail: string;
}) {
  return (
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-4">
      <span className="text-label font-medium">{label}</span>
      <span className="flex items-center gap-3">
        <motion.span
          className="block h-3 rounded-pill bg-(--accent)"
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(2, (value / max) * 100)}%` }}
          transition={springs.gentle}
        />
        <span className="shrink-0 font-mono text-caption">{detail}</span>
      </span>
    </div>
  );
}
