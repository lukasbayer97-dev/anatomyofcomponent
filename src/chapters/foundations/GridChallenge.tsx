"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { DsScope } from "@/components/specimen/DsScope";
import { Icon } from "@/components/Icon";
import { contrastLevel, contrastRatio, formatRatio } from "@/lib/contrast";
import { springs } from "@/motion/springs";
import { cssVar, valueOf, type TokenName } from "@/tokens";
import { GAPS, nearest, tokenFor, type GapId } from "./scale";
import { ScaleSlider } from "./ScaleSlider";

const t = content.copy.foundations;
const MODE = "light-cobalt" as const;
const SURFACE: TokenName = "color-surface-default";
const SWATCHES: TokenName[] = [
  "color-neutral-400",
  "color-blue-400",
  "color-neutral-500",
  "color-neutral-600",
  "color-neutral-700",
];
const SOLUTION_COLOR: TokenName = "color-neutral-600";

type Gaps = Record<GapId, number>;
const startGaps = Object.fromEntries(GAPS.map((g) => [g.id, g.start])) as Gaps;
const accepted = Object.fromEntries(GAPS.map((g) => [g.id, g.accepted])) as Record<GapId, number[]>;

const ratioOf = (name: TokenName) => contrastRatio(valueOf(name, MODE), valueOf(SURFACE, MODE));
const passes = (name: TokenName) => ratioOf(name) >= 4.5;
const short = (name: TokenName) => name.replace("color-", "");

/**
 * "On the grid". Part 1: five gaps built by eye, moved onto the 4 pt scale with sliders that only stop
 * on scale steps; a gap counts once it's on the scale and keeps related things closer than separate
 * groups. Part 2: pick a secondary text color by its real contrast ratio. The card is pinned to the
 * light theme: it's a specimen of a product screen.
 */
export function GridChallenge({ onComplete, onFeedback, solutionRevealed, onSolutionShown }: ChallengeProps) {
  const reduce = useReducedMotion();
  const [gaps, setGaps] = useState<Gaps>(startGaps);
  const [color, setColor] = useState<TokenName | null>(null);
  const [failedPicks, setFailedPicks] = useState(0);
  const [focused, setFocused] = useState<GapId | null>(null);
  const finished = useRef(false);

  const gapOk = (id: GapId) => accepted[id].includes(gaps[id]);
  const allGapsOk = GAPS.every((g) => gapOk(g.id));
  const colorOk = color !== null && passes(color);

  function setGap(id: GapId, px: number) {
    const from = gaps[id];
    setGaps((g) => ({ ...g, [id]: px }));
    const token = tokenFor(px)!;
    const ok = accepted[id].includes(px);
    // First touch of an off-scale gap: tell the visitor it snapped.
    if (!tokenFor(from))
      onFeedback({
        tone: ok ? "positive" : "neutral",
        message: `${t.snapped(from, px, token)} ${ok ? "" : t.rhythmHint[id]}`,
      });
    else if (!ok) onFeedback({ tone: "neutral", message: t.rhythmHint[id] });
  }

  function pick(name: TokenName) {
    setColor(name);
    const ratio = formatRatio(ratioOf(name));
    const level = contrastLevel(ratioOf(name));
    if (level === "fail") {
      setFailedPicks((n) => n + 1);
      onFeedback({ tone: "negative", message: t.colorFail(short(name), ratio) });
    } else if (level === "AA large") {
      setFailedPicks((n) => n + 1);
      onFeedback({ tone: "negative", message: t.colorLarge(short(name), ratio) });
    } else if (level === "AAA") onFeedback({ tone: "positive", message: t.colorAAA(short(name), ratio) });
    else onFeedback({ tone: "positive", message: t.colorPass(short(name), ratio) });
  }

  useEffect(() => {
    if (finished.current || !allGapsOk || !colorOk || solutionRevealed) return;
    finished.current = true;
    onComplete({
      score: Math.max(0.5, 1 - failedPicks * 0.1),
      stats: { failedPicks, ratio: Math.round(ratioOf(color!) * 100) / 100 },
      feedback: { tone: "positive", message: t.done(failedPicks) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allGapsOk, colorOk]);

  // "Show me the solution": snap each gap to its intended step, then choose the passing color.
  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    const step = reduce ? 0 : 260;
    const timers = GAPS.map((g, i) =>
      setTimeout(() => setGaps((s) => ({ ...s, [g.id]: g.solution })), step * (i + 1)),
    );
    timers.push(
      setTimeout(
        () => {
          setColor(SOLUTION_COLOR);
          onSolutionShown({
            stats: { failedPicks: 0, ratio: Math.round(ratioOf(SOLUTION_COLOR) * 100) / 100 },
            feedback: { tone: "neutral", message: t.solutionResult },
          });
        },
        step * (GAPS.length + 1),
      ),
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  const locked = solutionRevealed;
  const metaColor = color ? cssVar(color) : cssVar("color-neutral-400");

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      {/* The specimen */}
      <DsScope
        theme="light"
        brand="cobalt"
        role="img"
        aria-label={t.specimenLabel(GAPS.map((g) => `${t.gaps[g.id].label} ${gaps[g.id]}px`).join(", "))}
        className="relative justify-self-center rounded-card border border-border-default shadow-raised lg:sticky lg:top-28 lg:justify-self-stretch"
      >
        <motion.div
          initial={false}
          animate={{ padding: gaps.padding }}
          transition={springs.snappy}
          className="relative"
        >
          <Measure px={gaps.padding} active={focused === "padding"} ok={gapOk("padding")} />
          <p className="text-heading leading-tight font-semibold">{t.card.title}</p>
          <Gap px={gaps.titleMeta} active={focused === "titleMeta"} ok={gapOk("titleMeta")} />
          <p className="text-label" style={{ color: metaColor, transition: "color 200ms" }}>
            {t.card.meta}
          </p>
          <Gap px={gaps.metaBody} active={focused === "metaBody"} ok={gapOk("metaBody")} />
          <p className="text-label leading-normal">{t.card.body}</p>
          <Gap px={gaps.bodyActions} active={focused === "bodyActions"} ok={gapOk("bodyActions")} />
          <div className="flex items-center">
            <span className="ds-button !min-h-0 !px-4 !py-2 text-label">{t.card.primary}</span>
            <HGap px={gaps.buttonGap} active={focused === "buttonGap"} ok={gapOk("buttonGap")} />
            <span className="ds-button ds-button--secondary !min-h-0 !px-4 !py-2 text-label">
              {t.card.secondary}
            </span>
          </div>
        </motion.div>
      </DsScope>

      {/* Controls */}
      <div className="grid gap-10">
        <fieldset className="grid gap-4" disabled={locked}>
          <legend className="mb-1 font-semibold">{t.spacingHeading}</legend>
          <p className="text-label text-pretty text-text-muted">{t.spacingIntro}</p>
          <ul className="grid gap-4">
            {GAPS.map((g) => {
              const px = gaps[g.id];
              const token = tokenFor(px);
              const ok = gapOk(g.id);
              const labelId = `gap-${g.id}`;
              return (
                <li key={g.id} className="grid gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span id={labelId} className="text-label font-medium">
                      {t.gaps[g.id].label}{" "}
                      <span className="font-normal text-text-muted">· {t.gaps[g.id].hint}</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-caption">
                      <span className="tabular-nums">{px}px</span>
                      {token ? (
                        <span className={ok ? "text-feedback-success-fg" : "text-text-muted"}>
                          {ok && <Icon name="check" size={12} className="mr-0.5 inline" />}
                          {ok ? `${t.onScale(token)} · ${t.rhythmOk}` : t.onScale(token)}
                        </span>
                      ) : (
                        <span className="text-wayfinding-annotation-strong">{t.offScale}</span>
                      )}
                    </span>
                  </div>
                  <ScaleSlider
                    value={px}
                    labelledBy={labelId}
                    disabled={locked}
                    onChange={(v) => setGap(g.id, v)}
                    onFocus={() => setFocused(g.id)}
                    onBlur={() => setFocused(null)}
                  />
                </li>
              );
            })}
          </ul>
        </fieldset>

        <fieldset className="grid gap-3" disabled={locked}>
          <legend className="mb-1 font-semibold">{t.colorHeading}</legend>
          <p className="text-label text-pretty text-text-muted">{t.colorIntro}</p>
          <div role="radiogroup" aria-label={t.colorHeading} className="grid gap-2 sm:grid-cols-2">
            {SWATCHES.map((name) => {
              const ratio = ratioOf(name);
              const level = contrastLevel(ratio);
              const verdict =
                level === "AAA"
                  ? t.verdict.aaa
                  : level === "AA"
                    ? t.verdict.aa
                    : level === "AA large"
                      ? t.verdict.large
                      : t.verdict.fail;
              const ok = ratio >= 4.5;
              return (
                <button
                  key={name}
                  type="button"
                  role="radio"
                  aria-checked={color === name}
                  aria-label={t.swatchLabel(short(name), formatRatio(ratio), verdict)}
                  onClick={() => pick(name)}
                  className="flex items-center gap-3 rounded-card border-2 border-border-subtle bg-surface-default p-2 text-left aria-checked:border-text-default"
                >
                  <span
                    aria-hidden
                    className="grid size-10 shrink-0 place-items-center rounded-control border border-border-default bg-surface-default text-label font-semibold"
                    style={{ color: cssVar(name) }}
                  >
                    Aa
                  </span>
                  <span className="grid gap-0.5">
                    <code className="token-name">{short(name)}</code>
                    <span className="flex items-center gap-1 font-mono text-caption">
                      <span className="tabular-nums">{formatRatio(ratio)}</span>
                      <span className={ok ? "text-feedback-success-fg" : "text-feedback-danger-fg"}>
                        <Icon name={ok ? "check" : "cross"} size={12} className="mr-0.5 inline" />
                        {verdict}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

/** A vertical red-line measurement that *is* the gap: its height is the spacing value. */
function Gap({ px, active, ok }: { px: number; active: boolean; ok: boolean }) {
  return (
    <motion.div
      aria-hidden
      initial={false}
      animate={{ height: px }}
      transition={springs.snappy}
      className="relative"
    >
      <RedLine px={px} active={active} ok={ok} />
    </motion.div>
  );
}

function HGap({ px, active, ok }: { px: number; active: boolean; ok: boolean }) {
  return (
    <motion.div
      aria-hidden
      initial={false}
      animate={{ width: px }}
      transition={springs.snappy}
      className="relative self-stretch"
    >
      <span
        className={`absolute inset-x-0 top-1/2 border-t ${active ? "border-(--accent)" : ok ? "border-border-strong" : "border-wayfinding-annotation-line"}`}
      />
      <span
        className={`annotation-label absolute top-full left-1/2 mt-1 -translate-x-1/2 ${active ? "ring-2 ring-(--accent)" : ""}`}
      >
        {px}
      </span>
    </motion.div>
  );
}

/** Padding: measured from the card's top edge to the content. */
function Measure({ px, active, ok }: { px: number; active: boolean; ok: boolean }) {
  return (
    <motion.div
      aria-hidden
      initial={false}
      animate={{ height: px }}
      transition={springs.snappy}
      className="absolute top-0 right-6 w-0"
    >
      <RedLine px={px} active={active} ok={ok} />
    </motion.div>
  );
}

function RedLine({ px, active, ok }: { px: number; active: boolean; ok: boolean }) {
  const line = active
    ? "border-(--accent)"
    : ok
      ? "border-border-strong"
      : "border-wayfinding-annotation-line";
  return (
    <>
      <span className={`absolute inset-y-0 left-0 border-l ${line}`} />
      <span className={`absolute top-0 -left-1 w-2 border-t ${line}`} />
      <span className={`absolute bottom-0 -left-1 w-2 border-t ${line}`} />
      <span
        className={`annotation-label absolute top-1/2 left-2 -translate-y-1/2 ${active ? "ring-2 ring-(--accent)" : ""} ${
          px < 10 ? "scale-90" : ""
        }`}
      >
        {px}
        {nearest(px) === px && tokenFor(px) ? "" : " ?"}
      </span>
    </>
  );
}
