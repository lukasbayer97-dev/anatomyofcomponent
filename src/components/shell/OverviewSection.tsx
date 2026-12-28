import type { ChapterId } from "@/content";
import { content } from "@/content";
import { chapterStyle, pad2 } from "./accent";
import { ChapterShape } from "./ChapterShape";

/**
 * Where each chapter sits in the contents bento, always in reading order, 00 to 09, left to right and top to
 * bottom: two columns by five rows on phones, six columns by five rows on tablets, ten columns by three rows from
 * 64rem, so every chapter is on one screen. The sizes follow the story: the opening question and the token chain
 * are wide, and the component's own growth (molecules, organisms, templates) gets wider tiles than the atom.
 * Large tiles also carry the chapter's promise on wide screens.
 */
const CELLS: Record<ChapterId, { span: string; large?: boolean }> = {
  intro: { span: "md:col-span-4 lg:col-span-4", large: true },
  audit: { span: "md:col-span-2 lg:col-span-3" },
  foundations: { span: "md:col-span-2 lg:col-span-3" },
  tokens: { span: "md:col-span-4 lg:col-span-4", large: true },
  atoms: { span: "md:col-span-2 lg:col-span-2" },
  molecules: { span: "md:col-span-4 lg:col-span-4", large: true },
  organisms: { span: "md:col-span-3 lg:col-span-3", large: true },
  templates: { span: "md:col-span-3 lg:col-span-3", large: true },
  living: { span: "md:col-span-3 lg:col-span-2" },
  outro: { span: "md:col-span-3 lg:col-span-2" },
};

/** The three "about" tiles: one black statement, full height beside the title, two outlined under it. */
const SCOPE = [
  "contents-hero__what bg-surface-inverse text-text-inverse",
  "contents-hero__who tile--line",
  "contents-hero__how tile--line",
];

/**
 * The contents, as two screens. The first: the title as a poster beside three tiles that say in plain words
 * what this is, who it's for and how to read it. The second: every chapter as a tile in its colour and shape,
 * in reading order, sized by its place in the story, all on one screen. A map for skimmers and a promise for
 * players.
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
      {/* Screen one: what this is. */}
      <div className="contents-screen mx-auto grid max-w-[100rem] px-(--ds-space-gutter) py-(--ds-space-section)">
        <header className="contents-hero">
          <div className="contents-intro contents-hero__title grid content-end gap-5">
            <p className="type-label">{copy.contentsLabel}</p>
            <h2 id="contents-title" className="type-h1">
              {copy.contents}
            </h2>
            <p className="type-body">{copy.contentsPromise}</p>
          </div>
          {copy.scope.map((item, i) => (
            <section key={item.title} aria-label={item.title} className={`tile bento-tile ${SCOPE[i]}`}>
              <h3 className="type-label">{item.title}</h3>
              {/* The statement tile carries the ten as a poster number, outlined like a chapter opener's. */}
              {i === 0 && (
                <p aria-hidden className="contents-hero__ten display-type tabular-nums">
                  {pad2(chapters.length)}
                </p>
              )}
              <p className="text-pretty">{item.text}</p>
              {/* "Each with its own colour": the ten chapter colours in order. */}
              {i === 2 && (
                <ol aria-hidden className="contents-hero__chips">
                  {chapters.map((c) => (
                    <li key={c.id} style={chapterStyle(c.id)} className="contents-hero__chip" />
                  ))}
                </ol>
              )}
            </section>
          ))}
        </header>
      </div>

      {/* Screen two: every chapter, on one screen. */}
      <nav
        aria-labelledby="contents-title"
        className="contents-screen contents-screen--chapters mx-auto max-w-[100rem] px-(--ds-space-gutter) py-(--ds-space-gutter)"
      >
        <ol className="bento bento--contents">
          {chapters.map((c) => {
            const cell = CELLS[c.id];
            return (
              <li key={c.id} style={chapterStyle(c.id)} className={`grid ${cell.span}`}>
                <a href={`#${c.id}`} className="nav-tile group">
                  <ChapterShape id={c.id} className="nav-tile__shape" />
                  <span aria-hidden className="nav-tile__number display-type relative tabular-nums">
                    {pad2(c.number)}
                  </span>
                  <span className="relative grid max-w-xl gap-2 pr-[20%]">
                    <span className="font-semibold text-pretty">
                      <span className="sr-only">{ui.nav.chapter(c.number)}: </span>
                      <TileTitle title={c.title} />
                    </span>
                    {cell.large && <span className="hidden text-pretty lg:block">{c.promise}</span>}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </section>
  );
}

/** A chapter title in a tile: the part before a colon semibold, the rest regular ("Molecules: the text field"). */
function TileTitle({ title }: { title: string }) {
  const at = title.indexOf(": ");
  if (at < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, at + 1)} <span className="font-regular">{title.slice(at + 2)}</span>
    </>
  );
}
