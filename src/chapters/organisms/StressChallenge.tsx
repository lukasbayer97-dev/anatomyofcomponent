"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { DsScope } from "@/components/specimen/DsScope";
import { Icon } from "@/components/Icon";

const t = content.copy.organisms;
type RegionId = keyof typeof t.regions;
const BROKEN = (Object.keys(t.regions) as RegionId[]).filter((id) => t.regions[id].broken);
type Rule = (typeof t.rules)[number]["id"];
/** What a rule costs: one written rule is the point; Sie is the expected default for this audience. */
const PENALTY: Record<Rule, number> = { sie: 0, du: 0.15, team: 0.3 };

/**
 * "German stress test". The filter dialog, designed in English, switched to German. Three parts break
 * the way real components do (a truncated label, a chip that cuts its second line, a button clipped to
 * its English width); two hold up. Every part of the dialog is a button: click or Tab + Enter to flag
 * it. A flagged part is fixed in place, so the dialog repairs itself as you go. Step 2 opens once the
 * layout holds: the dialog's messages mix du and Sie, and the player picks the rule the system writes
 * down. Any rule completes the challenge; the feedback says what it costs.
 */
export function StressChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
}: ChallengeProps) {
  const [lang, setLang] = useState<"en" | "de">("en");
  const [fixed, setFixed] = useState<RegionId[]>([]);
  const [wrong, setWrong] = useState<RegionId[]>([]);
  const [rule, setRule] = useState<Rule | null>(null);
  const finished = useRef(false);

  function flag(id: RegionId) {
    if (solutionRevealed || finished.current) return;
    const r = t.regions[id];
    if (lang === "en") return onFeedback({ tone: "neutral", message: t.inEnglish });
    if (fixed.includes(id)) return onFeedback({ tone: "neutral", message: t.already(r.name) });
    if (!r.broken) {
      if (!wrong.includes(id)) setWrong((w) => [...w, id]);
      return onFeedback({ tone: "neutral", message: t.fine(r.name) });
    }
    const next = [...fixed, id];
    setFixed(next);
    const left = BROKEN.length - next.length;
    onFeedback({
      tone: "positive",
      message: `${"fix" in r ? r.fix : ""}${left ? ` ${t.remaining(left)}` : ""}`,
    });
  }

  useEffect(() => {
    if (finished.current || solutionRevealed || fixed.length < BROKEN.length || !rule) return;
    finished.current = true;
    onComplete({
      score: Math.max(0.5, 1 - wrong.length * 0.1 - PENALTY[rule]),
      stats: { found: fixed.length, wrong: wrong.length, address: t.rules.findIndex((r) => r.id === rule) },
      feedback: { tone: rule === "sie" ? "positive" : "neutral", message: t.done(wrong.length, rule) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixed, rule]);

  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    setLang("de");
    setFixed(BROKEN);
    setRule("sie");
    onSolutionShown({
      stats: { found: BROKEN.length, wrong: 0, address: 0 },
      feedback: { tone: "neutral", message: t.solutionResult },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  const text = (id: RegionId) => t.regions[id][lang];
  const isBroken = (id: RegionId) => lang === "de" && t.regions[id].broken && !fixed.includes(id);

  const region = (id: RegionId, children: ReactNode, className = "") => (
    <button
      type="button"
      onClick={() => flag(id)}
      aria-label={t.regionLabel(t.regions[id].name, text(id))}
      aria-pressed={fixed.includes(id) || wrong.includes(id) || undefined}
      disabled={solutionRevealed}
      className={`relative min-w-0 text-left outline-offset-4 hover:outline-2 hover:outline-text-default hover:outline-dashed ${className}`}
    >
      {children}
      {fixed.includes(id) && (
        <span
          aria-hidden
          className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-pill bg-text-default text-surface-default"
        >
          <Icon name="check" size={12} />
        </span>
      )}
    </button>
  );

  const layoutDone = fixed.length === BROKEN.length;
  const chosen = t.rules.find((r) => r.id === rule);

  function choose(id: Rule) {
    if (finished.current || solutionRevealed) return;
    setRule(id);
    const r = t.rules.find((x) => x.id === id)!;
    onFeedback({ tone: r.tone, message: r.result });
  }

  return (
    <div className="grid gap-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
        <div className="grid gap-4">
          <div role="radiogroup" aria-label={t.languageLabel} className="flex gap-2">
            {(["en", "de"] as const).map((l) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={lang === l}
                onClick={() => setLang(l)}
                disabled={solutionRevealed}
                className={lang === l ? "pill-primary" : "ui-control"}
              >
                {l === "en" ? t.english : t.german}
              </button>
            ))}
          </div>

          <DsScope
            theme="light"
            brand="cobalt"
            lang={lang}
            role="group"
            aria-label={t.dialogLabel}
            className="grid w-full max-w-[22rem] gap-5 border-2 border-text-default p-6"
          >
            {region("title", <span className="display-type block text-heading">{text("title")}</span>)}

            <div className="grid gap-1.5">
              {region(
                "label",
                <span
                  className={`block text-label font-semibold ${isBroken("label") ? "w-32 truncate" : "break-words hyphens-auto"}`}
                >
                  {text("label")}
                </span>,
                "justify-self-start",
              )}
              <span className="rounded-control border-2 border-text-default px-3 py-2">{t.fieldValue}</span>
            </div>

            <div className="flex flex-wrap items-start gap-2">
              <span className="rounded-pill border-2 border-text-default px-3 py-1 text-label">
                {t.otherChip[lang]}
              </span>
              {region(
                "chip",
                <span
                  className={`block rounded-pill border-2 border-text-default px-3 py-1 text-label ${
                    isBroken("chip") ? "h-8 w-36 overflow-hidden" : ""
                  }`}
                >
                  {text("chip")}
                </span>,
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {region(
                "cancel",
                <span className="ds-button ds-button--secondary !min-h-0 !px-4 !py-2 text-label">
                  {text("cancel")}
                </span>,
              )}
              {region(
                "primary",
                <span
                  className={`ds-button !min-h-0 !py-2 text-label ${
                    isBroken("primary")
                      ? "w-24 !justify-start overflow-hidden !px-4 whitespace-nowrap"
                      : "!px-4 text-balance"
                  }`}
                >
                  {text("primary")}
                </span>,
                "max-w-full",
              )}
            </div>
          </DsScope>
        </div>

        <section aria-labelledby="org-found" className="grid gap-3">
          <p className="text-label text-pretty text-text-muted">{t.intro}</p>
          <h4 id="org-found" className="font-semibold">
            {t.foundList} ({fixed.length}/{BROKEN.length})
          </h4>
          {fixed.length === 0 ? (
            <p className="text-label text-text-muted">{t.noneYet}</p>
          ) : (
            <ul className="grid gap-2">
              {fixed.map((id) => {
                const r = t.regions[id];
                return (
                  <li key={id} className="grid gap-0.5 border-l-4 border-text-default pl-3">
                    <span className="font-semibold">{r.name}</span>
                    <span className="text-label text-pretty">{"fix" in r ? r.fix : ""}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="org-address" className="grid gap-5">
        <div className="grid max-w-[60ch] gap-1">
          <h4 id="org-address" className="font-semibold">
            {t.addressHeading}
          </h4>
          <p className="text-label text-pretty text-text-muted">
            {layoutDone ? t.addressIntro : t.addressLocked}
          </p>
        </div>
        {layoutDone && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
            <ul aria-label={t.messagesLabel} className="grid gap-3">
              {t.messages.map((m) => {
                const form = rule === "sie" || rule === "du" ? rule : m.mixed;
                return (
                  <li key={m.where} className="grid gap-1 border-2 border-text-default p-4">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-label text-text-muted">
                      <span>
                        {m.where}, {m.team}
                      </span>
                      <span className="font-semibold text-text-default">
                        {t.mixedTag(form === "sie" ? "Sie" : "du")}
                      </span>
                    </span>
                    <span lang="de" className="text-pretty">
                      {m[form]}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="grid gap-3">
              <p id="org-rule" className="font-semibold">
                {t.ruleLabel}
              </p>
              <div role="radiogroup" aria-labelledby="org-rule" className="grid gap-2">
                {t.rules.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={rule === r.id}
                    disabled={solutionRevealed || (rule !== null && rule !== r.id)}
                    onClick={() => choose(r.id)}
                    className="grid gap-1 border-2 border-border-subtle p-3 text-left aria-checked:border-text-default aria-checked:bg-(--field) aria-checked:text-(--on-field)"
                  >
                    <span className="font-semibold">{r.label}</span>
                    <span className="text-label text-pretty">{r.detail}</span>
                  </button>
                ))}
              </div>
              {chosen && <p className="text-label text-pretty">{chosen.result}</p>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
