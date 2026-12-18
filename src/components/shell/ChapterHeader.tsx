import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { content } from "@/content";
import { RichBlock, RichBlocks } from "../RichText";
import { pad2 } from "./accent";
import { CubeAnchor } from "../cube/CubeStage";
import { TravellerAnchor } from "../traveller/TravellerAnchor";

/**
 * The chapter opener, a poster that fills the first screen: a giant outlined chapter number and the travelling
 * glass cube behind (its anchor; the cube itself is drawn by CubeStage), the title and promise at the bottom (where am I), and the ink tile beside them (why
 * it matters). Skimmers read this screen and move on. Below the fold: the story and the lesson.
 */
export function ChapterTiles({
  chapter,
  headingId,
  travellerInOpener = true,
}: {
  chapter: Chapter;
  headingId: string;
  /** False where the chapter places its own TravellerAnchor (the outro's landing slot). */
  travellerInOpener?: boolean;
}) {
  const { ui } = content;
  return (
    <>
      <header className="chapter-opener group relative isolate grid grid-cols-[minmax(0,1fr)] content-end gap-(--ds-space-gutter) lg:grid-cols-3 lg:items-end">
        <p aria-hidden className="outline-number display-type absolute top-0 left-0 -z-10 tabular-nums">
          {pad2(chapter.number)}
        </p>
        <CubeAnchor id={chapter.id} className="absolute top-0 right-0 w-[min(48%,32rem,52svh)]" />
        {travellerInOpener && (
          <TravellerAnchor
            id={chapter.id}
            className="absolute top-28 left-0 lg:top-[26%] lg:left-1/2 lg:-translate-x-1/2"
          />
        )}
        <div className="grid gap-5 pt-[30svh] lg:col-span-2">
          <h2
            id={headingId}
            className="display-type max-w-[14ch] text-title text-balance min-[420px]:text-display lg:text-poster"
          >
            <span className="sr-only">{ui.nav.chapter(chapter.number)}: </span>
            {chapter.title}
          </h2>
          <p className="max-w-[40ch] text-heading text-pretty sm:text-title sm:leading-snug">
            {chapter.promise}
          </p>
        </div>
        <Tile label={ui.sections.why} className="content-end bg-surface-inverse text-text-inverse">
          <RichBlock block={chapter.why} className="text-heading text-pretty" />
        </Tile>
      </header>

      <div className="grid gap-(--ds-space-gutter) lg:grid-cols-3">
        <Tile label={ui.sections.story} className="tile--line content-start">
          <RichBlocks blocks={chapter.beat} className="text-pretty" />
        </Tile>
        <Tile label={ui.sections.lesson} className="tile--line content-start lg:col-span-2">
          <p className="display-type text-heading sm:text-title">{chapter.lesson.title}</p>
          <RichBlocks blocks={chapter.lesson.body} className="max-w-[62ch] text-pretty" />
        </Tile>
      </div>
    </>
  );
}

function Tile({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={`tile grid gap-4 ${className}`}>
      <h3 className="text-label font-semibold">{label}</h3>
      <div className="grid gap-3">{children}</div>
    </section>
  );
}
