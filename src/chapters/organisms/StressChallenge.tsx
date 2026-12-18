"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { DsScope } from "@/components/specimen/DsScope";
import { Icon } from "@/components/Icon";

const t = content.copy.organisms;
type RegionId = keyof typeof t.regions;
const BROKEN = (Object.keys(t.regions) as RegionId[]).filter((id) => t.regions[id].broken);

/**
 * "German stress test". The filter dialog, designed in English, switched to German. Three parts break
 * the way real components do (a truncated label, a chip that cuts its second line, a button clipped to
 * its English width); two hold up. Every part of the dialog is a button: click or Tab + Enter to flag
 * it. A flagged part is fixed in place, so the dialog repairs itself as you go.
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
    if (finished.current || solutionRevealed || fixed.length < BROKEN.length) return;
    finished.current = true;
    onComplete({
      score: Math.max(0.5, 1 - wrong.length * 0.1),
      stats: { found: fixed.length, wrong: wrong.length },
      feedback: { tone: "positive", message: t.done(wrong.length) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixed]);

  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    setLang("de");
    setFixed(BROKEN);
    onSolutionShown({
      stats: { found: BROKEN.length, wrong: 0 },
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

  return (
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
  );
}
