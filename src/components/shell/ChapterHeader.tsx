import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { content } from "@/content";
import { RichBlock, RichBlocks } from "../RichText";
import { pad2 } from "./accent";
import { CubeAnchor } from "../cube/CubeStage";

/**
 * A chapter reads in one column, top to bottom, the same in every chapter:
 * the opener (a poster that fills the first screen: outlined number and glass cube as decoration, then the
 * title and promise), then "why it matters" in a black box, then the story, then the lesson. Skimmers read
 * the opener and the black box and move on. Everything sits in the left two thirds, under the title.
 */
export function ChapterTiles({ chapter, headingId }: { chapter: Chapter; headingId: string }) {
  const { ui } = content;
  return (
    <>
      <header className="chapter-opener group relative isolate grid grid-cols-[minmax(0,1fr)] content-end lg:grid-cols-3">
        <p aria-hidden className="outline-number display-type absolute top-0 left-0 -z-10 tabular-nums">
          {pad2(chapter.number)}
        </p>
        <CubeAnchor id={chapter.id} className="absolute top-0 right-0 w-[min(48%,32rem,52svh)]" />
        <div className="grid gap-5 pt-[30svh] lg:col-span-2">
          <h2 id={headingId} className="type-h2 max-w-[14ch]">
            <span className="sr-only">{ui.nav.chapter(chapter.number)}: </span>
            {chapter.title}
          </h2>
          <p className="type-lead max-w-[40ch]">{chapter.promise}</p>
        </div>
      </header>

      <div className="read-column">
        <Part label={ui.sections.why} className="tile bg-surface-inverse text-text-inverse">
          <RichBlock block={chapter.why} className="type-lead" />
        </Part>
        <Part label={ui.sections.story}>
          <RichBlocks blocks={chapter.beat} className="max-w-[62ch] text-pretty" />
        </Part>
        <Part label={ui.sections.lesson}>
          <h3 className="type-h3">{chapter.lesson.title}</h3>
          <RichBlocks blocks={chapter.lesson.body} className="max-w-[62ch] text-pretty" />
        </Part>
      </div>
    </>
  );
}

/** One step of the reading column: its label, then its content. */
function Part({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className={`grid gap-3 ${className}`}>
      <p className="type-eyebrow">{label}</p>
      {children}
    </section>
  );
}
