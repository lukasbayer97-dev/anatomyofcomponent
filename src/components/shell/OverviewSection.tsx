import type { ChapterId } from "@/content";
import { content } from "@/content";
import { chapterStyle, pad2 } from "./accent";
import { ChapterShape } from "./ChapterShape";

/**
 * Where each chapter sits in the contents bento (two columns on phones, six on tablets, ten from 64rem). The
 * sizes follow the story: the opening question is the big first tile, the audit and the foundations sit beside
 * it, and from atoms on the tiles grow with the component (an atom is small, organisms and pages are large).
 * Large tiles also carry the chapter's promise.
 */
const CELLS: Record<ChapterId, { span: string; large?: boolean }> = {
  intro: { span: "col-span-2 md:col-span-4 md:row-span-2 lg:col-span-4 lg:row-span-2", large: true },
  audit: { span: "md:col-span-2 lg:col-span-3" },
  foundations: { span: "md:col-span-2 lg:col-span-3" },
  tokens: { span: "col-span-2 md:col-span-6 lg:col-span-6", large: true },
  atoms: { span: "md:col-span-2 lg:col-span-2" },
  molecules: { span: "md:col-span-4 lg:col-span-3" },
  organisms: { span: "col-span-2 md:col-span-3 md:row-span-2 lg:col-span-5 lg:row-span-2", large: true },
  templates: { span: "col-span-2 md:col-span-3 md:row-span-2 lg:col-span-5 lg:row-span-2", large: true },
  living: { span: "md:col-span-3 lg:col-span-3" },
  outro: { span: "md:col-span-3 lg:col-span-2" },
};

/** The three "about" tiles: one black statement, two outlined. */
const SCOPE = [
  "col-span-2 md:col-span-6 lg:col-span-4 bg-surface-inverse text-text-inverse",
  "col-span-2 md:col-span-3 lg:col-span-2 tile--line",
  "col-span-2 md:col-span-3 lg:col-span-2 tile--line",
];

/**
 * The contents: a page of its own, not squeezed into one screen. The title as a poster beside three tiles that
 * say in plain words what this is, who it's for and how to read it, then every chapter as a tile in its colour
 * and shape, sized by its place in the story. A map for skimmers and a promise for players.
 */
export function OverviewSection() {
  const copy = content.copy.splash;
  const { chapters, ui } = content;
  return (
    <section
      id="contents"
      data-palette="overview"
      aria-labelledby="contents-title"
      style={chapterStyle("overview")}
      className="chapter-section"
    >
      <div className="mx-auto grid min-h-svh max-w-[100rem] content-start gap-(--ds-space-section) px-(--ds-space-gutter) py-(--ds-space-section)">
        <header className="bento items-stretch">
          <div className="col-span-2 grid content-end gap-5 pb-(--ds-space-gutter) md:col-span-6 lg:col-span-6 lg:row-span-2">
            <p className="type-eyebrow">{copy.contentsLabel}</p>
            <h2 id="contents-title" className="type-h2">
              {copy.contents}
            </h2>
            <p className="type-lead">{copy.contentsPromise}</p>
          </div>
          {copy.scope.map((item, i) => (
            <section key={item.title} aria-label={item.title} className={`tile bento-tile ${SCOPE[i]}`}>
              <h3 className="type-eyebrow">{item.title}</h3>
              <p className="text-pretty">{item.text}</p>
            </section>
          ))}
        </header>

        <nav aria-labelledby="contents-title">
          <ol className="bento bento--contents">
            {chapters.map((c) => {
              const cell = CELLS[c.id];
              return (
                <li key={c.id} style={chapterStyle(c.id)} className={`grid ${cell.span}`}>
                  <a href={`#${c.id}`} className="nav-tile group">
                    <ChapterShape id={c.id} className="nav-tile__shape" />
                    <span className="type-h3 relative tabular-nums">{pad2(c.number)}</span>
                    <span className="relative grid max-w-xl gap-2 pr-[20%]">
                      <span className="font-semibold text-pretty">
                        <span className="sr-only">{ui.nav.chapter(c.number)}: </span>
                        {c.title}
                      </span>
                      {cell.large && <span className="text-pretty">{c.promise}</span>}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </section>
  );
}
