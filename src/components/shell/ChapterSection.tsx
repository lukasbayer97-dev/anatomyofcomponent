import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { chapterStyle } from "./accent";
import { ChapterTiles } from "./ChapterHeader";

export function ChapterSection({
  chapter,
  children,
  lead,
  primer,
}: {
  /** A first row before "why it matters" (chapter 00's primer for newcomers). */
  primer?: ReactNode;
  chapter: Chapter;
  children?: ReactNode;
  /** Rendered after the opener tiles (the intro's specimen). */
  lead?: ReactNode;
}) {
  const headingId = `${chapter.id}-title`;
  return (
    <section
      id={chapter.id}
      aria-labelledby={headingId}
      data-chapter={chapter.id}
      data-palette={chapter.id}
      style={chapterStyle(chapter.id)}
      className="chapter-section"
    >
      <div className="mx-auto grid max-w-[100rem] gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-28">
        <ChapterTiles chapter={chapter} headingId={headingId} rows={lead} primer={primer} />
        {children}
      </div>
    </section>
  );
}
