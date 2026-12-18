"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { content, type ChallengeSpec } from "@/content";
import { Icon } from "@/components/Icon";
import { RichBlock } from "@/components/RichText";
import { fade, springs } from "@/motion/springs";
import { Pulse } from "@/motion/Pulse";
import type { ChallengeDefinition, ChallengeResult, Feedback } from "./contract";
import { useHydrated } from "./GameProvider";
import { systemHealth } from "./policy";
import { useGame } from "./store";

/**
 * The reusable challenge frame: intro, play area, "Show me the solution", skip, and a feedback panel.
 * It owns everything the story needs (persistence, System Health, announcements, the spec card), so
 * challenge components only implement play.
 *
 * Never blocking: the play area is optional in skim mode, skipping is always one click, and nothing
 * below the frame waits for it.
 */
export function ChallengeFrame({
  spec,
  definition,
}: {
  spec: ChallengeSpec;
  definition: ChallengeDefinition;
}) {
  const { ui } = content;
  const hydrated = useHydrated();
  const record = useGame((s) => (hydrated ? s.records[spec.id] : undefined));
  const pace = useGame((s) => (hydrated ? s.pace : "play"));
  const save = useGame((s) => s.record);
  const announce = useGame((s) => s.announce);

  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [live, setLive] = useState<Feedback | null>(null);
  const [result, setResult] = useState<ChallengeResult | null>(null);
  const [expanded, setExpanded] = useState<boolean | null>(null);
  const [pulse, setPulse] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);

  // Folded by default when skimming or once skipped; the visitor can always open it.
  const isOpen = expanded ?? (pace === "play" && record?.status !== "skipped");
  const finished = result !== null || record?.status === "completed" || record?.status === "solution";

  const healthAfter = useCallback(
    (status: "completed" | "solution", score: number) =>
      systemHealth({ ...useGame.getState().records, [spec.id]: { status, score, at: Date.now() } }),
    [spec.id],
  );

  const onComplete = useCallback(
    (r: ChallengeResult) => {
      setResult(r);
      setLive(null);
      setPulse((p) => p + 1);
      const health = healthAfter("completed", r.score);
      save(spec.id, { status: "completed", score: r.score, stats: r.stats });
      announce(
        `${r.feedback.message} ${ui.health.announce(health, spec.title)} ${ui.challenge.cardEarned(spec.card.title)}`,
      );
    },
    [announce, healthAfter, save, spec, ui],
  );

  const onSolutionShown = useCallback(
    (r: Omit<ChallengeResult, "score">) => {
      setResult({ ...r, score: 1 });
      setLive(null);
      const health = healthAfter("solution", 1);
      save(spec.id, { status: "solution", score: 1, stats: r.stats });
      announce(`${r.feedback.message} ${ui.health.announce(health, spec.title)}`);
    },
    [announce, healthAfter, save, spec, ui],
  );

  const onSkip = useCallback(() => {
    save(spec.id, { status: "skipped", score: 0 });
    setExpanded(false);
    announce(ui.challenge.skippedNote);
  }, [announce, save, spec.id, ui]);

  const onFeedback = useCallback(
    (f: Feedback) => {
      setLive(f);
      announce(f.message);
    },
    [announce],
  );

  const replay = () => {
    setResult(null);
    setLive(null);
    setSolutionRevealed(false);
    setExpanded(true);
    setAttempt((a) => a + 1);
  };

  useEffect(() => {
    if (result) resultRef.current?.focus({ preventScroll: false });
  }, [result]);

  const Component = definition.Component;
  const statusLabel =
    record?.status === "completed"
      ? ui.challenge.completed
      : record?.status === "solution"
        ? ui.challenge.solved
        : record?.status === "skipped"
          ? ui.challenge.skipped
          : null;

  return (
    <section aria-labelledby={`${spec.id}-title`} className="challenge-band">
      <div className="challenge-band__inner relative grid gap-6">
        <Pulse trigger={pulse} />
        <header className="read-row">
          <div className="read-row__label">
            <p className="type-eyebrow flex flex-wrap items-center gap-2">
              {ui.challenge.eyebrow}
              {statusLabel && (
                <span className="font-normal inline-flex items-center gap-1 rounded-pill border-2 border-current px-2.5 py-0.5">
                  {record?.status !== "skipped" && <Icon name="check" size={14} />}
                  {statusLabel}
                </span>
              )}
            </p>
          </div>
          <div className="read-row__body">
            <h3 id={`${spec.id}-title`} className="type-h3">
              {spec.title}
            </h3>
            <p className="max-w-[62ch] text-pretty">{spec.goal}</p>
            <div className="flex flex-wrap gap-2">
              {!isOpen && (
                <button type="button" className="ui-control" onClick={() => setExpanded(true)}>
                  {ui.challenge.playAnyway}
                </button>
              )}
              {!finished && !solutionRevealed && (
                <button
                  type="button"
                  className="ui-control"
                  onClick={() => {
                    setExpanded(true);
                    setSolutionRevealed(true);
                  }}
                >
                  {ui.challenge.showSolution}
                </button>
              )}
              {isOpen && !finished && !solutionRevealed && (
                <button type="button" className="ui-control ui-control--quiet" onClick={onSkip}>
                  {ui.challenge.skip}
                </button>
              )}
              {finished && (
                <button type="button" className="ui-control ui-control--quiet" onClick={replay}>
                  <Icon name="reset" size={16} />
                  {ui.challenge.replay}
                </button>
              )}
            </div>
          </div>
        </header>

        {record?.status === "skipped" && !isOpen && (
          <p className="text-label text-text-muted">{ui.challenge.skippedNote}</p>
        )}

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="play"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={springs.settle}
              className="overflow-hidden"
            >
              <Component
                key={attempt}
                id={spec.id}
                attempt={attempt}
                onComplete={onComplete}
                onSkip={onSkip}
                onFeedback={onFeedback}
                solutionRevealed={solutionRevealed}
                onSolutionShown={onSolutionShown}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          {live && !result && (
            <motion.p
              key={live.message}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className={`flex items-start gap-2 rounded-card border p-3 text-label ${toneClass(live.tone)}`}
            >
              <ToneIcon tone={live.tone} />
              <span>{live.message}</span>
            </motion.p>
          )}
        </AnimatePresence>

        {(result || (finished && isOpen)) && (
          <div
            ref={resultRef}
            tabIndex={-1}
            className="grid gap-4 rounded-(--ds-radius-tile) bg-(--field) p-(--ds-space-tile) text-(--on-field) outline-none"
          >
            {result && (
              <p className="flex items-start gap-2 font-medium">
                <ToneIcon tone={result.feedback.tone} />
                <span>{result.feedback.message}</span>
              </p>
            )}
            <p className="text-pretty">{spec.explanation}</p>
            <div className="grid gap-1">
              <p className="type-eyebrow">{ui.challenge.inPractice}</p>
              <RichBlock block={spec.inPractice} />
            </div>
            <p className="flex items-center gap-2 text-label">
              <Icon name="cards" size={16} />
              {ui.challenge.cardEarned(spec.card.title)}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function toneClass(tone: Feedback["tone"]) {
  if (tone === "positive")
    return "border-feedback-success-border bg-feedback-success-bg text-feedback-success-fg";
  if (tone === "negative")
    return "border-feedback-danger-border bg-feedback-danger-bg text-feedback-danger-fg";
  return "border-border-default bg-surface-sunken text-text-default";
}

/** Tone is always carried by an icon and words, never by color alone. */
function ToneIcon({ tone }: { tone: Feedback["tone"] }) {
  const name = tone === "positive" ? "check" : tone === "negative" ? "cross" : "info";
  const label = tone === "positive" ? "Right:" : tone === "negative" ? "Not quite:" : "Note:";
  return (
    <span className="mt-0.5 inline-flex shrink-0">
      <Icon name={name} size={18} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
