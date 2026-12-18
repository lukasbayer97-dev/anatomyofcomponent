import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { chapterStyle } from "./accent";
import { ChapterTiles } from "./ChapterHeader";

export function ChapterSection({
  chapter,
  children,
  lead,
  travellerInOpener = true,
}: {
  chapter: Chapter;
  children?: ReactNode;
  /** Rendered after the opener tiles (the intro's specimen). */
  lead?: ReactNode;
  /** False where the chapter places its own TravellerAnchor. */
  travellerInOpener?: boolean;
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
      <div className="mx-auto grid max-w-[100rem] gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-28">
        <ChapterTiles chapter={chapter} headingId={headingId} travellerInOpener={travellerInOpener} />
        {lead}
        {children}
      </div>
    </section>
  );
}
