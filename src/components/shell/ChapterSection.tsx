import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { chapterStyle } from "./accent";
import { ChapterTiles } from "./ChapterHeader";

export function ChapterSection({
  chapter,
  children,
  lead,
}: {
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
      className="chapter-section scroll-mt-18"
    >
      <div className="mx-auto grid max-w-[100rem] gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-20 sm:pb-28">
        <ChapterTiles chapter={chapter} headingId={headingId} />
        {lead}
        {children}
      </div>
    </section>
  );
}
