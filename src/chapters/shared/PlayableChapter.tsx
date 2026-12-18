import { content, type ChapterId } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { ChallengeFrame } from "@/game/ChallengeFrame";
import { challengeRegistry } from "@/game/registry";

/**
 * A chapter that is its opener and story plus one registered challenge. Open questions for Lukas
 * (chapter.flags) stay visible in development only, as on the stubs.
 */
export function PlayableChapter({ id }: { id: ChapterId }) {
  const chapter = content.chapterById[id];
  const spec = chapter.challenge!;
  const { ui } = content;
  const showFlags = process.env.NODE_ENV === "development" && chapter.flags && chapter.flags.length > 0;
  return (
    <ChapterSection chapter={chapter}>
      <ChallengeFrame spec={spec} definition={challengeRegistry[spec.id]!} />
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
