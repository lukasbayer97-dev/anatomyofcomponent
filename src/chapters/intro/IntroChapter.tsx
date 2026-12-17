import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { Anatomy } from "./Anatomy";
import { DecisionTally } from "./DecisionTally";
import { HealthIntro } from "./HealthIntro";

export function IntroChapter() {
  const chapter = content.chapterById.intro;
  return (
    <ChapterSection chapter={chapter} lead={<Anatomy />}>
      <DecisionTally />
      <HealthIntro />
    </ChapterSection>
  );
}
