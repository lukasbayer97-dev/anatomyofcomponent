import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { content } from "@/content";
import { hasContent, RichBlock, RichBlocks } from "../RichText";
import { pad2 } from "./accent";
import { CubeAnchor } from "../cube/CubeStage";
import { ReadRow } from "./ReadRow";

/**
 * A chapter reads the same in every chapter, top to bottom: the opener (a poster that fills the first screen:
 * outlined number and glass cube as decoration, then the title and promise), then rows, each with its label on
 * the left and its content on the right: why it matters (a black box), the story, the lesson, then any extra
 * rows the chapter brings. Skimmers read the opener and the black box and move on.
 */
export function ChapterTiles({
  chapter,
  headingId,
  rows,
  primer,
}: {
  /** A first row before "why it matters" (chapter 00's primer for newcomers). */
  primer?: ReactNode;
  chapter: Chapter;
  headingId: string;
  /** Extra rows after the lesson (chapter 00's anatomy, count and reading choice). */
  rows?: ReactNode;
}) {
  const { ui } = content;
  return (
    <>
      <header className="chapter-opener group relative isolate grid grid-cols-[minmax(0,1fr)] content-end lg:grid-cols-10 lg:gap-x-(--ds-space-gutter)">
        <p aria-hidden className="outline-number display-type absolute top-0 left-0 -z-10 tabular-nums">
          {pad2(chapter.number)}
        </p>
        <CubeAnchor
          id={chapter.id}
          className="absolute top-0 right-0 w-[min(48%,52svh)] lg:w-[min(calc(40%-0.6*var(--ds-space-gutter)),52svh)]"
        />
        <div className="grid gap-5 pt-[30svh] lg:col-span-full">
          <h2 id={headingId} className="type-h2 max-w-[14ch]">
            <span className="sr-only">{ui.nav.chapter(chapter.number)}: </span>
            {chapter.title}
          </h2>
          <p className="type-lead">{chapter.promise}</p>
        </div>
      </header>

      <div className="read-rows">
        {primer}
        <ReadRow label={ui.sections.why}>
          <div className="tile bg-surface-inverse text-text-inverse">
            <RichBlock block={chapter.why} className="type-lead" />
          </div>
        </ReadRow>
        {hasContent(chapter.beat) && (
          <ReadRow label={ui.sections.story}>
            <RichBlocks blocks={chapter.beat} className="text-pretty" />
          </ReadRow>
        )}
        <ReadRow label={ui.sections.lesson}>
          <h3 className="type-h3">{chapter.lesson.title}</h3>
          <RichBlocks blocks={chapter.lesson.body} className="text-pretty" />
        </ReadRow>
        {rows}
      </div>
    </>
  );
}
