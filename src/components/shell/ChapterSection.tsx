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
      style={chapterStyle(chapter.id)}
      className="mx-auto grid max-w-[100rem] scroll-mt-20 gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-16 sm:pb-24"
    >
      <ChapterTiles chapter={chapter} headingId={headingId} />
      {lead}
      {children}
    </section>
  );
}
