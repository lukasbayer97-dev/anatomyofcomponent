import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { Anatomy } from "./Anatomy";
import { DecisionTally } from "./DecisionTally";
import { HealthIntro } from "./HealthIntro";

export function IntroChapter() {
  const chapter = content.chapterById.intro;
  return (
    <ChapterSection
      chapter={chapter}
      lead={
        <div className="grid gap-(--ds-space-gutter) lg:grid-cols-[3fr_2fr]">
          <Anatomy />
          <DecisionTally />
        </div>
      }
    >
      <HealthIntro />
    </ChapterSection>
  );
}
