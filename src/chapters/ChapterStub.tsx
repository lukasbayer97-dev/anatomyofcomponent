import type { Chapter } from "@/content";
import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { RichBlock } from "@/components/RichText";

/**
 * A chapter whose challenge isn't built yet: its story and lesson, then one outlined tile that names the
 * challenge and its goal. The full spec (the build brief) folds away under "Read the plan". Open questions
 * are notes for Lukas, so they only render in development.
 */
export function ChapterStub({ chapter }: { chapter: Chapter }) {
  const { ui } = content;
  const spec = chapter.challenge;
  const showFlags = process.env.NODE_ENV === "development" && chapter.flags && chapter.flags.length > 0;
  return (
    <ChapterSection chapter={chapter}>
      {spec && (
        <section aria-labelledby={`${spec.id}-spec`} className="tile tile--line grid gap-6">
          <header className="grid gap-3">
            <p className="text-label font-semibold">{ui.stub.status}</p>
            <h3 id={`${spec.id}-spec`} className="display-type text-title sm:text-display">
              {spec.title}
            </h3>
            <p className="max-w-[52ch] text-heading text-pretty">{spec.goal}</p>
          </header>
          <details className="group">
            <summary className="ui-control cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              {ui.stub.plan}
            </summary>
            <dl className="mt-6 grid gap-4">
              {(
                [
                  [ui.stub.interaction, spec.interaction],
                  [ui.stub.keyboard, spec.keyboard],
                  [ui.stub.success, spec.success],
                  [ui.stub.solution, spec.solution],
                  [ui.stub.explanation, spec.explanation],
                  [ui.stub.card, `${spec.card.title}: ${spec.card.summary}`],
                ] as const
              ).map(([label, text]) => (
                <div key={label} className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="text-label font-semibold">{label}</dt>
                  <dd className="max-w-3xl text-pretty">{text}</dd>
                </div>
              ))}
              <div className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-label font-semibold">{ui.challenge.inPractice}</dt>
                <dd className="max-w-3xl">
                  <RichBlock block={spec.inPractice} />
                </dd>
              </div>
            </dl>
          </details>
        </section>
      )}
      {showFlags && (
        <aside aria-label={ui.stub.flags} className="tile grid gap-2 border-2 border-dashed border-current">
          <p className="text-label font-semibold">{ui.stub.flags}</p>
          <ul className="grid max-w-3xl list-disc gap-1 pl-5 text-label">
            {chapter.flags!.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </aside>
      )}
    </ChapterSection>
  );
}
