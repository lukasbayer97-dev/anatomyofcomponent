import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { ReadRow } from "@/components/shell/ReadRow";
import { Anatomy } from "./Anatomy";
import { DecisionTally } from "./DecisionTally";
import { HealthIntro } from "./HealthIntro";

export function IntroChapter() {
  const chapter = content.chapterById.intro;
  const t = content.copy.intro;
  return (
    <ChapterSection
      chapter={chapter}
      lead={
        <>
          <ReadRow label={t.anatomyHeading} wide>
            <Anatomy />
          </ReadRow>
          <ReadRow label={t.tallyLabel}>
            <DecisionTally />
          </ReadRow>
          <ReadRow label={t.healthLabel}>
            <HealthIntro />
          </ReadRow>
        </>
      }
    />
  );
}
