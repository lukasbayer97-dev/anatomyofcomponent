import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { chapterStyle, pad2 } from "./accent";

/** A spec card: a small spec-sheet of what the visitor decided in one chapter. */
export function SpecCard({
  chapter,
  earned,
  visual,
  note,
}: {
  chapter: Chapter;
  earned: boolean;
  visual?: ReactNode;
  note?: string;
}) {
  const card = chapter.challenge?.card;
  if (!card) return null;
  return (
    <article
      style={chapterStyle(chapter.id)}
      className={`relative grid gap-3 rounded-(--ds-radius-tile) p-5 ${
        earned
          ? "bg-(--field) text-(--on-field)"
          : "border-2 border-dashed border-border-default bg-transparent text-text-muted"
      }`}
    >
      <header className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold">{card.title}</h3>
        <span className="text-caption tabular-nums">
          {pad2(chapter.number)} {chapter.title}
        </span>
      </header>
      {earned ? (
        <>
          {visual ?? <p className="font-mono text-label">{card.summary}</p>}
          {note && <p className="text-label">{note}</p>}
        </>
      ) : (
        <p className="text-label">{note}</p>
      )}
    </article>
  );
}
