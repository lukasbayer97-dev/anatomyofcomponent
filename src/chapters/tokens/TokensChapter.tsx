import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { ChallengeFrame } from "@/game/ChallengeFrame";
import { challengeRegistry } from "@/game/registry";
import { TokenFlow } from "./TokenFlow";

export function TokensChapter() {
  const chapter = content.chapterById.tokens;
  const spec = chapter.challenge!;
  return (
    <ChapterSection chapter={chapter}>
      <TokenFlow />
      <ChallengeFrame spec={spec} definition={challengeRegistry[spec.id]!} />
    </ChapterSection>
  );
}
