import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { accentStyle } from "./accent";
import { ChapterHeader } from "./ChapterHeader";

export function ChapterSection({
  chapter,
  children,
  level,
  eyebrow,
  lead,
}: {
  chapter: Chapter;
  children?: ReactNode;
  level?: 1 | 2;
  eyebrow?: string;
  /** Rendered between the title block and the story rail (the intro's specimen). */
  lead?: ReactNode;
}) {
  const headingId = `${chapter.id}-title`;
  return (
    <section
      id={chapter.id}
      aria-labelledby={headingId}
      data-chapter={chapter.id}
      style={accentStyle(chapter.accent)}
      className="scroll-mt-24 border-t border-border-subtle py-24 first:border-t-0"
    >
      <div className="mx-auto grid max-w-6xl gap-16 px-6 sm:px-10">
        <ChapterHeader chapter={chapter} headingId={headingId} level={level} eyebrow={eyebrow} lead={lead} />
        {children}
      </div>
    </section>
  );
}
