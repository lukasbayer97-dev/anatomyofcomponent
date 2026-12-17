import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { ChallengeFrame } from "@/game/ChallengeFrame";
import { challengeRegistry } from "@/game/registry";

export function AuditChapter() {
  const chapter = content.chapterById.audit;
  const spec = chapter.challenge!;
  return (
    <ChapterSection chapter={chapter}>
      <ChallengeFrame spec={spec} definition={challengeRegistry[spec.id]!} />
    </ChapterSection>
  );
}
