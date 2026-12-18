"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { DsScope } from "@/components/specimen/DsScope";
import { SystemButton } from "@/components/specimen/SystemButton";
import { Icon } from "@/components/Icon";
import type { Theme } from "@/tokens";

const t = content.copy.atoms;
const STATES = ["default", "hover", "focus", "active", "disabled", "loading"] as const;
const THEMES: Theme[] = ["light", "dark"];
type State = (typeof STATES)[number];
const HINT_AFTER_MS = 20000;

/**
 * "Spot the broken state". A live button and its full state matrix (six states in two themes). Each round
 * breaks one cell in the system: the focus ring, the disabled label, or the loading width. The live
 * button carries the same bug, so the keyboard finds what the mockup hides. The matrix is a grid with
 * roving focus: arrow keys move, Enter flags. Rounds rotate with "Play again".
 */
export function StateChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
  attempt,
}: ChallengeProps) {
  const round = t.rounds[attempt % t.rounds.length];
  const roundIndex = attempt % t.rounds.length;
  const [cursor, setCursor] = useState({ row: 0, col: 0 });
  const [checked, setChecked] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const cells = useRef<(HTMLDivElement | null)[]>([]);
  const finished = useRef(false);

  const isBroken = (state: State, theme: Theme) => state === round.state && theme === round.theme;
  const key = (state: State, theme: Theme) => `${theme}-${state}`;

  // A gentle nudge, not a timer: shown once if nothing is found for a while.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!finished.current) onFeedback({ tone: "neutral", message: round.hint });
    }, HINT_AFTER_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function flag(state: State, theme: Theme) {
    if (found || solutionRevealed) return;
    if (isBroken(state, theme)) {
      setFound(true);
      finished.current = true;
      const mistakes = checked.length;
      onComplete({
        score: Math.max(0.5, 1 - mistakes * 0.15),
        stats: { round: roundIndex, mistakes },
        feedback: { tone: "positive", message: `${round.found} ${t.done(mistakes)}` },
      });
      return;
    }
    if (!checked.includes(key(state, theme))) setChecked((c) => [...c, key(state, theme)]);
    onFeedback({ tone: "neutral", message: t.wrongCell(t.states[state], t.themes[theme]) });
  }

  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    setFound(true);
    onSolutionShown({
      stats: { round: roundIndex, mistakes: 0 },
      feedback: { tone: "neutral", message: t.solutionResult(round.name) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  function move(e: KeyboardEvent, row: number, col: number) {
    const next = { row, col };
    if (e.key === "ArrowRight") next.col = Math.min(STATES.length - 1, col + 1);
    else if (e.key === "ArrowLeft") next.col = Math.max(0, col - 1);
    else if (e.key === "ArrowDown") next.row = Math.min(THEMES.length - 1, row + 1);
    else if (e.key === "ArrowUp") next.row = Math.max(0, row - 1);
    else if (e.key === "Home") next.col = 0;
    else if (e.key === "End") next.col = STATES.length - 1;
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      flag(STATES[col], THEMES[row]);
      return;
    } else return;
    e.preventDefault();
    setCursor(next);
    cells.current[next.row * STATES.length + next.col]?.focus();
  }

  const liveBroken = round.theme;

  return (
    <div className="grid gap-10">
      <section className="grid gap-4" aria-labelledby="atoms-live">
        <div className="grid max-w-[60ch] gap-1">
          <h4 id="atoms-live" className="font-semibold">
            {t.liveHeading}
          </h4>
          <p className="text-label text-pretty text-text-muted">{t.liveIntro}</p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <DsScope
            theme={liveBroken}
            brand="cobalt"
            className="grid min-h-28 min-w-64 place-items-center border-2 border-text-default p-8"
          >
            <SystemButton
              disabled={disabled}
              aria-busy={loading || undefined}
              className={round.state === "focus" && !found ? "focus-visible:outline-none" : ""}
            >
              <ButtonContent
                state={loading ? "loading" : disabled ? "disabled" : "default"}
                broken={
                  !found && (loading ? round.state === "loading" : disabled && round.state === "disabled")
                }
                label={loading ? t.loadingLabel : t.liveLabel}
              />
            </SystemButton>
          </DsScope>
          <div className="flex flex-wrap gap-2">
            <Toggle label={t.disabledToggle} on={disabled} onChange={setDisabled} />
            <Toggle label={t.loadingToggle} on={loading} onChange={setLoading} />
          </div>
        </div>
      </section>

      <section className="grid gap-4" aria-labelledby="atoms-matrix">
        <div className="grid max-w-[60ch] gap-1">
          <h4 id="atoms-matrix" className="font-semibold">
            {t.matrixHeading}
          </h4>
          <p className="text-label text-pretty text-text-muted">{t.matrixIntro}</p>
        </div>
        <div className="overflow-x-auto">
          <div
            role="grid"
            aria-label={t.matrixLabel}
            className="grid min-w-[44rem] grid-cols-[auto_repeat(6,minmax(0,1fr))] gap-2"
          >
            <div role="row" className="contents">
              <span role="columnheader">
                <span className="sr-only">{t.matrixLabel}</span>
              </span>
              {STATES.map((s) => (
                <span key={s} role="columnheader" className="px-1 text-label font-semibold">
                  {t.states[s]}
                </span>
              ))}
            </div>
            {THEMES.map((theme, row) => (
              <div key={theme} role="row" className="contents">
                <span role="rowheader" className="self-center pr-2 text-label font-semibold">
                  {t.themes[theme]}
                </span>
                {STATES.map((state, col) => {
                  const fine = checked.includes(key(state, theme));
                  const broken = isBroken(state, theme);
                  const reveal = found && broken;
                  return (
                    <div
                      key={state}
                      ref={(el) => {
                        cells.current[row * STATES.length + col] = el;
                      }}
                      role="gridcell"
                      tabIndex={cursor.row === row && cursor.col === col ? 0 : -1}
                      aria-label={t.cellLabel(t.states[state], t.themes[theme], fine)}
                      aria-selected={reveal || undefined}
                      onClick={() => {
                        setCursor({ row, col });
                        flag(state, theme);
                      }}
                      onKeyDown={(e) => move(e, row, col)}
                      className={`relative cursor-pointer outline-offset-2 ${reveal ? "ring-4 ring-text-default" : ""}`}
                    >
                      <DsScope
                        theme={theme}
                        brand="cobalt"
                        aria-hidden
                        className="grid min-h-24 place-items-center px-2 py-5"
                      >
                        <StateSpecimen state={state} broken={broken} />
                      </DsScope>
                      {fine && (
                        <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-pill bg-text-default text-surface-default">
                          <Icon name="check" size={12} />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {found && (
        <section className="tile tile--line grid gap-4" aria-label={round.name}>
          <div className="grid gap-6 sm:grid-cols-2">
            {(["before", "after"] as const).map((which) => (
              <figure key={which} className="grid gap-2">
                <figcaption className="text-label font-semibold">
                  {which === "before" ? t.beforeLabel : t.afterLabel}
                </figcaption>
                <DsScope
                  theme={round.theme as Theme}
                  brand="cobalt"
                  aria-hidden
                  className="grid min-h-28 place-items-center border-2 border-text-default p-6"
                >
                  <StateSpecimen state={round.state as State} broken={which === "before"} />
                </DsScope>
              </figure>
            ))}
          </div>
          <dl className="grid gap-3 sm:grid-cols-[auto_1fr] sm:gap-x-6">
            <dt className="text-label font-semibold">{t.ruleLabel}</dt>
            <dd className="text-pretty">{round.rule}</dd>
            <dt className="text-label font-semibold">{t.fixLabel}</dt>
            <dd className="text-pretty">{round.fix}</dd>
          </dl>
          <p className="text-label text-text-muted">{t.nextRound}</p>
        </section>
      )}
    </div>
  );
}

/** One cell of the matrix: the button's look pinned to a state, with this round's bug when broken. */
function StateSpecimen({ state, broken }: { state: State; broken: boolean }) {
  const force = state === "hover" || state === "active" || state === "focus" ? state : undefined;
  return (
    <span
      data-force={force}
      aria-disabled={state === "disabled" || undefined}
      className={`ds-button !min-h-0 !px-4 !py-2 text-label ${broken && state === "focus" ? "!outline-none" : ""}`}
    >
      <ButtonContent
        state={state}
        broken={broken}
        label={state === "loading" ? t.loadingLabel : t.liveLabel}
      />
    </span>
  );
}

/**
 * The label. Loading keeps the label in place (invisible) under the spinner so the width stays; the broken
 * version drops it. The broken disabled label fades almost to nothing.
 */
function ButtonContent({ state, broken, label }: { state: State; broken: boolean; label: string }) {
  if (state === "loading")
    return broken ? (
      <Spinner />
    ) : (
      <span className="relative inline-grid place-items-center">
        <span className="invisible">{label}</span>
        <span className="absolute">
          <Spinner />
        </span>
      </span>
    );
  return <span className={broken && state === "disabled" ? "opacity-20" : ""}>{label}</span>;
}

function Spinner() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className="size-4 motion-safe:animate-spin"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path d="M10 2.5a7.5 7.5 0 107.5 7.5" strokeLinecap="round" />
    </svg>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="ui-control"
    >
      <span
        aria-hidden
        className={`grid size-4 place-items-center rounded-pill border-2 border-current ${on ? "bg-current" : ""}`}
      />
      {label}
    </button>
  );
}
