import type { ReactNode } from "react";
import type { Chapter } from "@/content";
import { content } from "@/content";
import { RichBlock, RichBlocks } from "../RichText";
import { pad2 } from "./accent";
import { ChapterShape } from "./ChapterShape";

/**
 * The chapter opener as a row of tiles. The big tile in the chapter's colour says where I am (number,
 * title, promise) and carries the chapter's cut-out shape; the ink tile next to it says why it matters. Below it, the story and the lesson.
 * Skimmers read the coloured tile and the ink tile and can move on.
 */
export function ChapterTiles({ chapter, headingId }: { chapter: Chapter; headingId: string }) {
  const { ui } = content;
  return (
    <div className="grid gap-(--ds-space-gutter) lg:grid-cols-3">
      <header className="tile group relative isolate grid min-h-[22rem] content-between gap-10 overflow-hidden bg-(--field) text-(--on-field) lg:col-span-2">
        <ChapterShape id={chapter.id} className="absolute -top-[14%] -right-[3%] -z-10 w-[min(34%,17rem)]" />
        <p aria-hidden className="display-type text-display tabular-nums lg:text-poster">
          {pad2(chapter.number)}
        </p>
        <div className="grid gap-4">
          <h2 id={headingId} className="display-type max-w-[18ch] text-title text-balance sm:text-display">
            <span className="sr-only">{ui.nav.chapter(chapter.number)}: </span>
            {chapter.title}
          </h2>
          <p className="max-w-[46ch] text-heading text-pretty">{chapter.promise}</p>
        </div>
      </header>

      <Tile label={ui.sections.why} className="content-end bg-surface-inverse text-text-inverse">
        <RichBlock block={chapter.why} className="text-heading text-pretty" />
      </Tile>

      <Tile label={ui.sections.story} className="content-start bg-surface-default">
        <RichBlocks blocks={chapter.beat} className="text-pretty" />
      </Tile>

      <Tile label={ui.sections.lesson} className="content-start bg-(--accent-subtle) lg:col-span-2">
        <p className="display-type text-heading sm:text-title">{chapter.lesson.title}</p>
        <RichBlocks blocks={chapter.lesson.body} className="max-w-[62ch] text-pretty" />
      </Tile>
    </div>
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
