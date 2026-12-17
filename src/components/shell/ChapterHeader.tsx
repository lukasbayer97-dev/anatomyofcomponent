import type { Chapter } from "@/content";
import { content } from "@/content";
import { RichBlock, RichBlocks } from "../RichText";
import { pad2 } from "./accent";

/**
 * The chapter opener: a full-width band in the chapter's main color. Where am I (the number, in the
 * chapter color the nav also carries), and what's this chapter about (title and one-line promise).
 */
export function ChapterBand({ chapter, headingId }: { chapter: Chapter; headingId: string }) {
  const { ui } = content;
  return (
    <header className="bg-(--field) text-(--on-field)">
      <div className="mx-auto grid max-w-6xl items-end gap-x-10 gap-y-2 px-6 pt-20 pb-12 sm:px-10 sm:pt-28 sm:pb-16 md:grid-cols-[auto_1fr]">
        <p aria-hidden className="font-light text-display leading-none tabular-nums lg:text-poster">
          {pad2(chapter.number)}
        </p>
        <div className="grid gap-4 md:pb-2">
          <h2
            id={headingId}
            className="max-w-[20ch] text-title font-semibold tracking-tight text-balance sm:text-display"
          >
            <span className="sr-only">{ui.nav.chapter(chapter.number)}: </span>
            {chapter.title}
          </h2>
          <p className="max-w-[46ch] text-heading text-pretty">{chapter.promise}</p>
        </div>
      </div>
    </header>
  );
}

/**
 * The three questions every chapter answers up front: the story, the lesson, and why it matters. Labels in
 * the chapter color make them scannable for skimmers.
 */
export function ChapterBrief({ chapter }: { chapter: Chapter }) {
  const { ui } = content;
  return (
    <dl className="grid max-w-3xl gap-8">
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
        <div key={label} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-8">
          <dt className="text-label font-semibold text-(--accent)">{label}</dt>
          <dd className="grid gap-3">{body}</dd>
        </div>
      ))}
    </dl>
  );
}
