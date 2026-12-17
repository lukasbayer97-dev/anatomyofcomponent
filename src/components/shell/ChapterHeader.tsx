import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { content } from "@/content";
import { RichBlock, RichBlocks } from "../RichText";
import { pad2 } from "./accent";

/**
 * Every chapter answers three questions up front: where am I in the story, what am I learning, and why
 * does it matter. The margin labels make the three answers scannable for skimmers.
 */
export function ChapterHeader({
  chapter,
  headingId,
  level = 2,
  eyebrow,
  lead,
}: {
  chapter: Chapter;
  headingId: string;
  /** The intro is the page's h1; every other chapter is an h2. */
  level?: 1 | 2;
  eyebrow?: string;
  lead?: ReactNode;
}) {
  const { ui } = content;
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <header className="grid gap-10">
      <div className="grid gap-4">
        <p className="flex items-center gap-3 font-mono text-label text-(--accent)">
          <span className="text-heading leading-none font-medium">{pad2(chapter.number)}</span>
          <span aria-hidden className="h-px w-8 bg-(--accent-line)" />
          <span>{ui.nav.chapter(chapter.number)}</span>
        </p>
        {eyebrow && <p className="text-label text-text-muted">{eyebrow}</p>}
        <Heading
          id={headingId}
          className={`max-w-[18ch] font-semibold tracking-tight text-balance ${level === 1 ? "text-display" : "text-title"}`}
        >
          {chapter.title}
        </Heading>
        <p className="max-w-[46ch] text-heading text-pretty text-text-muted">{chapter.promise}</p>
      </div>

      {lead}

      <dl className="grid max-w-3xl gap-6 border-t border-border-subtle pt-6">
        {(
          [
            [ui.sections.story, <RichBlocks key="b" blocks={chapter.beat} className="text-pretty" />],
            [
              ui.sections.lesson,
              <>
                <p className="font-semibold">{chapter.lesson.title}</p>
                <RichBlocks blocks={chapter.lesson.body} className="text-pretty text-text-muted" />
              </>,
            ],
            [ui.sections.why, <RichBlock key="w" block={chapter.why} className="text-pretty" />],
          ] as const
        ).map(([label, body]) => (
          <div key={label} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-6">
            <dt className="pt-0.5 font-mono text-caption tracking-wide text-text-muted uppercase">{label}</dt>
            <dd className="grid gap-3">{body}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
