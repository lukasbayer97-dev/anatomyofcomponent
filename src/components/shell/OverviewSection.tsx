import { content } from "@/content";
import { chapterStyle, pad2 } from "./accent";
import { ChapterShape } from "./ChapterShape";

/**
 * The contents, as a section of its own with its own palette, built like a chapter opener: an accent block
 * with the title, an outlined tile that explains how to read the page, then every chapter as a numbered
 * tile in its colour and shape. A map for skimmers and a promise for players.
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
      <div className="mx-auto grid max-w-[100rem] gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-20 sm:pb-28">
        <div className="grid gap-(--ds-space-gutter) lg:grid-cols-3">
          <header className="tile group relative isolate grid min-h-[22rem] content-between gap-10 overflow-hidden bg-(--field) text-(--on-field) lg:col-span-2">
            <ChapterShape id="overview" className="absolute -top-[6%] -right-[4%] -z-10 w-[min(24%,12rem)]" />
            <p className="display-type text-title sm:text-display">{copy.contentsLabel}</p>
            <div className="grid gap-4">
              <h2
                id="contents-title"
                className="display-type max-w-[18ch] text-title text-balance sm:text-display"
              >
                {copy.contents}
              </h2>
              <p className="max-w-[46ch] text-heading text-pretty">{copy.contentsPromise}</p>
            </div>
          </header>
          <section aria-label={copy.contentsHowLabel} className="tile tile--line grid content-end gap-4">
            <h3 className="text-label font-semibold">{copy.contentsHowLabel}</h3>
            <p className="text-heading text-pretty">{copy.contentsHow}</p>
          </section>
        </div>

        <nav aria-labelledby="contents-title">
          <ol className="grid grid-cols-2 gap-(--ds-space-gutter) md:grid-cols-3 lg:grid-cols-5">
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
