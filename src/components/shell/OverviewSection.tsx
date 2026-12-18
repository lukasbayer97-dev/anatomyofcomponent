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
      <div className="mx-auto flex min-h-svh max-w-[100rem] flex-col gap-(--ds-space-gutter) px-(--ds-space-gutter) pt-(--ds-space-gutter) pb-20 sm:pb-28 lg:pb-(--ds-space-gutter) xl:h-svh">
        <header className="group relative isolate grid grid-cols-[minmax(0,1fr)] gap-(--ds-space-gutter) pt-[10svh] lg:grid-cols-5 lg:items-start lg:pt-[2svh]">
          <div className="grid gap-5 lg:col-span-3">
            <p className="type-eyebrow">{copy.contentsLabel}</p>
            <h2 id="contents-title" className="type-h2 max-w-[14ch]">
              {copy.contents}
            </h2>
            <p className="type-lead max-w-[40ch]">{copy.contentsPromise}</p>
          </div>
          <section
            aria-label={copy.scopeLabel}
            className="tile grid content-start gap-5 bg-surface-inverse text-text-inverse lg:col-span-2 lg:gap-4 lg:p-6"
          >
            {copy.scope.map((item) => (
              <div key={item.title} className="grid gap-1">
                <h3 className="type-eyebrow">{item.title}</h3>
                <p className="text-pretty">{item.text}</p>
              </div>
            ))}
          </section>
        </header>

        <nav aria-labelledby="contents-title" className="flex flex-1 flex-col">
          <ol className="grid flex-1 auto-rows-fr grid-cols-2 gap-(--ds-space-gutter) md:grid-cols-3 lg:grid-cols-5">
            {chapters.map((c) => (
              <li key={c.id} style={chapterStyle(c.id)} className="grid xl:min-h-0">
                <a href={`#${c.id}`} className="nav-tile group lg:gap-2 lg:p-4 xl:min-h-0">
                  <ChapterShape id={c.id} className="absolute -top-[24%] -right-[10%] w-[46%]" />
                  <span className="type-h3 relative tabular-nums">{pad2(c.number)}</span>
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
