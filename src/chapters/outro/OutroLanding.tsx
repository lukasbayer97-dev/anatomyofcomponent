"use client";

import { useEffect, useRef, useState } from "react";
import { content, type ChapterId } from "@/content";
import { useGame, useHealth } from "@/game/store";
import { useHydrated } from "@/game/GameProvider";
import { chapterStyle, pad2 } from "@/components/shell/accent";
import { HealthMeter } from "@/components/shell/HealthMeter";
import { Icon } from "@/components/Icon";
import { ReadRow } from "@/components/shell/ReadRow";

/** Which chapter built which region of the final page. The open slot (atoms) is where the button takes its place. */
const PARTS: { id: ChapterId; area: string }[] = [
  { id: "tokens", area: "header" },
  { id: "foundations", area: "side" },
  { id: "organisms", area: "dialog" },
  { id: "molecules", area: "field" },
  { id: "templates", area: "list" },
  { id: "audit", area: "variants" },
  { id: "atoms", area: "action" },
  { id: "living", area: "footer" },
];

/**
 * The one big celebration. The final product page waits as a blueprint: every chapter's part drawn as a
 * dashed outline, named by that chapter's spec card and the decision
 * the visitor made there (or the system default). When the last open slot, the button's, scrolls well into
 * view, the parts fill with their chapter colours one after
 * another and the page is shipped. Each part says in words whose call it was, so colour never carries the
 * meaning alone. Reduced motion: the page simply appears assembled.
 */
export function OutroLanding() {
  const t = content.copy.outro;
  const { chapterById } = content;
  const hydrated = useHydrated();
  const records = useGame((s) => s.records);
  const announce = useGame((s) => s.announce);
  const health = useHealth();
  const [landed, setLanded] = useState(false);
  const pageRef = useRef<HTMLUListElement>(null);

  const recordOf = (id: ChapterId) => (hydrated ? records[chapterById[id].challenge!.id] : undefined);
  const statusOf = (id: ChapterId) => {
    const record = recordOf(id);
    return record?.status === "completed" ? "completed" : record?.status === "solution" ? "solution" : "none";
  };
  /** The decision in words: what the visitor chose (or the solution showed), else the system default. */
  const choiceOf = (id: ChapterId) => {
    const challenge = chapterById[id].challenge!;
    const record = recordOf(id);
    const format = t.choice[challenge.id];
    const own =
      record && record.status !== "skipped" && record.stats && format ? format(record.stats) : undefined;
    return own ?? challenge.card.summary;
  };
  const own = PARTS.filter((p) => statusOf(p.id) === "completed").length;

  useEffect(() => {
    if (landed) return;
    const land = () => setLanded(true);
    // Land once the open slot is well in view. The slot, not the whole page: on a phone the page is taller
    // than the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) land();
      },
      { threshold: 0.6 },
    );
    const slot = pageRef.current?.querySelector(".landing-part--action");
    if (slot) observer.observe(slot);
    return () => {
      observer.disconnect();
    };
  }, [landed]);

  useEffect(() => {
    if (landed) announce(t.announce(own, PARTS.length, health));
    // Announce once, at the landing; later record changes don't re-announce.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landed]);

  return (
    <section aria-labelledby="outro-landing-title" className="grid gap-12">
      <ReadRow label={t.label}>
        <h3 id="outro-landing-title" className="type-h3">
          {t.heading}
        </h3>
        <p className="type-lead">{t.intro}</p>
      </ReadRow>
      <ReadRow label={t.healthLabel}>
        <HealthMeter size="large" />
        <p>{t.summary(own, PARTS.length)}</p>
      </ReadRow>

      <ul ref={pageRef} aria-label={t.pageLabel} data-landed={landed || undefined} className="landing-page">
        {/* The colour starts in the slot the button lands in, then runs through the rest of the page. */}
        {PARTS.map((p, i) => {
          const chapter = chapterById[p.id];
          const status = statusOf(p.id);
          return (
            <li
              key={p.id}
              style={{
                ...chapterStyle(p.id),
                gridArea: p.area,
                ["--i" as string]: p.area === "action" ? 0 : i + 1,
              }}
              className={`landing-part ${p.area === "action" ? "landing-part--action" : ""}`}
            >
              <span className="display-type text-heading tabular-nums">{pad2(chapter.number)}</span>
              <span className="grid gap-1">
                <span className="font-semibold">
                  {p.area === "action" ? t.slot : chapter.challenge!.card.title}
                </span>
                <span className={`text-label ${status === "completed" ? "font-semibold" : ""}`}>
                  {t.status[status]}
                </span>
                <span className="landing-part__choice text-label">{choiceOf(p.id)}</span>
              </span>
              {p.area === "action" && (
                <span aria-hidden className="ds-button landing-part__button justify-self-center">
                  {t.shipped}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <ReadRow>
        <p aria-hidden className="type-h3">
          {landed ? t.landed : t.waiting}
        </p>
        <p className="text-pretty">{t.portfolio.text}</p>
        <div className="flex flex-wrap items-center gap-3">
          <a href={t.portfolio.href} className="pill-primary">
            {t.portfolio.label}
            <Icon name="arrowRight" />
          </a>
          <a href="#top" className="ui-control">
            {t.backToTop}
          </a>
        </div>
      </ReadRow>
    </section>
  );
}
