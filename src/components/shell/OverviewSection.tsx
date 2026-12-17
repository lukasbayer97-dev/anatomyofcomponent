import { content } from "@/content";
import { chapterStyle, pad2 } from "./accent";
import { ChapterShape } from "./ChapterShape";

/**
 * The contents, a full screen of its own built like a chapter opener: the title as a poster, an outlined tile
 * that explains how to read the page, then every chapter as a numbered tile in its colour and shape filling
 * the rest of the screen. A map for skimmers and a promise for players.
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
      className="chapter-section scroll-mt-18"
    >
      <div className="mx-auto flex min-h-svh max-w-[100rem] flex-col gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-20 sm:pb-28">
        <header className="group relative isolate grid grid-cols-[minmax(0,1fr)] gap-(--ds-space-gutter) pt-[10svh] lg:grid-cols-3 lg:items-end">
          <ChapterShape
            id="overview"
            className="chapter-shape absolute top-0 right-0 -z-10 w-[min(26%,14rem,24svh)]"
          />
          <div className="grid gap-5 lg:col-span-2">
            <p className="text-heading font-semibold">{copy.contentsLabel}</p>
            <h2
              id="contents-title"
              className="display-type max-w-[14ch] text-display text-balance lg:text-poster"
            >
              {copy.contents}
            </h2>
            <p className="max-w-[40ch] text-heading text-pretty sm:text-title sm:leading-snug">
              {copy.contentsPromise}
            </p>
          </div>
          <section aria-label={copy.contentsHowLabel} className="tile tile--line grid content-end gap-4">
            <h3 className="text-label font-semibold">{copy.contentsHowLabel}</h3>
            <p className="text-heading text-pretty">{copy.contentsHow}</p>
          </section>
        </header>

        <nav aria-labelledby="contents-title" className="flex flex-1 flex-col">
          <ol className="grid flex-1 auto-rows-fr grid-cols-2 gap-(--ds-space-gutter) md:grid-cols-3 lg:grid-cols-5">
            {chapters.map((c) => (
              <li key={c.id} style={chapterStyle(c.id)} className="grid">
                <a href={`#${c.id}`} className="nav-tile group">
                  <ChapterShape id={c.id} className="absolute -top-[24%] -right-[10%] w-[46%]" />
                  <span className="display-type relative text-title tabular-nums">{pad2(c.number)}</span>
                  <span className="relative max-w-[64%] font-semibold text-pretty">
                    <span className="sr-only">{ui.nav.chapter(c.number)}: </span>
                    {c.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
