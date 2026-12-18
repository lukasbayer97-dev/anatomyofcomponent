import { content } from "@/content";
import { chapterStyle, pad2 } from "./accent";
import { ChapterShape } from "./ChapterShape";

/**
 * The contents, a full screen of its own built like a chapter opener: the title as a poster, an outlined tile
 * that says in plain words what this is, who it's for and how to read it, then every chapter as a numbered
 * tile in its colour and shape filling the rest of the screen. A map for skimmers and a promise for players.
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
      <div className="mx-auto flex min-h-svh max-w-[100rem] flex-col gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-20 sm:pb-28 lg:h-svh lg:pb-(--ds-space-gutter)">
        <header className="group relative isolate grid grid-cols-[minmax(0,1fr)] gap-(--ds-space-gutter) pt-[10svh] lg:grid-cols-3 lg:items-end lg:pt-[2svh]">
          <div className="grid gap-5 lg:col-span-2">
            <p className="text-heading font-semibold">{copy.contentsLabel}</p>
            <h2 id="contents-title" className="display-type max-w-[14ch] text-display text-balance">
              {copy.contents}
            </h2>
            <p className="max-w-[40ch] text-heading text-pretty sm:text-title sm:leading-snug lg:text-heading">
              {copy.contentsPromise}
            </p>
          </div>
          <section
            aria-label={copy.scopeLabel}
            className="tile tile--line grid content-start gap-4 lg:gap-2 lg:p-5"
          >
            {copy.scope.map((item) => (
              <div key={item.title} className="grid gap-1">
                <h3 className="text-label font-semibold">{item.title}</h3>
                <p className="text-pretty lg:text-label">{item.text}</p>
              </div>
            ))}
          </section>
        </header>

        <nav aria-labelledby="contents-title" className="flex flex-1 flex-col">
          <ol className="grid flex-1 auto-rows-fr grid-cols-2 gap-(--ds-space-gutter) md:grid-cols-3 lg:grid-cols-5">
            {chapters.map((c) => (
              <li key={c.id} style={chapterStyle(c.id)} className="grid lg:min-h-0">
                <a href={`#${c.id}`} className="nav-tile group lg:min-h-0 lg:gap-2 lg:p-4">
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
