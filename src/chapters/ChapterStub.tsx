import type { Chapter } from "@/content";
import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { RichBlock } from "@/components/RichText";

/**
 * A chapter that isn't built yet: its story, lesson and a written spec of its challenge. No filler UI.
 * The spec doubles as the build brief for the chapter.
 */
export function ChapterStub({ chapter }: { chapter: Chapter }) {
  const { ui } = content;
  const spec = chapter.challenge;
  return (
    <ChapterSection chapter={chapter}>
      {spec && (
        <section
          aria-labelledby={`${spec.id}-spec`}
          className="tile grid gap-6 border-2 border-dashed border-border-default bg-surface-default"
        >
          <header className="grid gap-1">
            <p className="justify-self-start rounded-pill border-2 border-current px-2.5 py-0.5 text-label font-semibold">
              {ui.stub.status}
            </p>
            <h3 id={`${spec.id}-spec`} className="display-type text-title">
              {ui.stub.specHeading}: {spec.title}
            </h3>
          </header>
          <dl className="grid gap-4">
            {(
              [
                [ui.stub.goal, spec.goal],
                [ui.stub.interaction, spec.interaction],
                [ui.stub.keyboard, spec.keyboard],
                [ui.stub.success, spec.success],
                [ui.stub.solution, spec.solution],
                [ui.stub.explanation, spec.explanation],
                [ui.stub.card, `${spec.card.title}: ${spec.card.summary}`],
              ] as const
            ).map(([label, text]) => (
              <div key={label} className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-label font-semibold text-text-muted">{label}</dt>
                <dd className="max-w-3xl text-pretty">{text}</dd>
              </div>
            ))}
            <div className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label font-semibold text-text-muted">{ui.challenge.inPractice}</dt>
              <dd className="max-w-3xl">
                <RichBlock block={spec.inPractice} />
              </dd>
            </div>
          </dl>
        </section>
      )}
      {chapter.flags && chapter.flags.length > 0 && (
        <aside aria-label={ui.stub.flags} className="tile grid gap-2 bg-surface-default">
          <p className="text-label font-semibold text-wayfinding-annotation-strong">{ui.stub.flags}</p>
          <ul className="grid max-w-3xl list-disc gap-1 pl-5 text-label text-text-muted">
            {chapter.flags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </aside>
      )}
    </ChapterSection>
  );
}
