import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { chapterStyle } from "./accent";
import { ChapterBand, ChapterBrief } from "./ChapterHeader";

export function ChapterSection({
  chapter,
  children,
  lead,
}: {
  chapter: Chapter;
  children?: ReactNode;
  /** Rendered between the opener and the story rail (the intro's specimen). */
  lead?: ReactNode;
}) {
  const headingId = `${chapter.id}-title`;
  return (
    <section
      id={chapter.id}
      aria-labelledby={headingId}
      data-chapter={chapter.id}
      style={chapterStyle(chapter.id)}
      className="scroll-mt-14"
    >
      <ChapterBand chapter={chapter} headingId={headingId} />
      <div className="mx-auto grid max-w-6xl gap-16 px-6 pt-16 pb-24 sm:px-10 sm:pt-20 sm:pb-32">
        {lead}
        <ChapterBrief chapter={chapter} />
        {children}
      </div>
    </section>
  );
}
