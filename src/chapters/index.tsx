import type { ComponentType } from "react";
import { content, type ChapterId } from "@/content";
import { AuditChapter } from "./audit/AuditChapter";
import { ChapterStub } from "./ChapterStub";
import { FoundationsChapter } from "./foundations/FoundationsChapter";
import { IntroChapter } from "./intro/IntroChapter";
import { OutroChapter } from "./outro/OutroChapter";
import { PlayableChapter } from "./shared/PlayableChapter";
import { TokensChapter } from "./tokens/TokensChapter";

/** Built chapters by id. Everything else renders as a stub from its content file. */
const built: Partial<Record<ChapterId, ComponentType>> = {
  intro: IntroChapter,
  audit: AuditChapter,
  foundations: FoundationsChapter,
  tokens: TokensChapter,
  atoms: () => <PlayableChapter id="atoms" />,
  molecules: () => <PlayableChapter id="molecules" />,
  organisms: () => <PlayableChapter id="organisms" />,
  templates: () => <PlayableChapter id="templates" />,
  living: () => <PlayableChapter id="living" />,
  outro: OutroChapter,
};

export function Chapters() {
  return (
    <>
      {content.chapters.map((chapter) => {
        const Built = built[chapter.id];
        return Built ? <Built key={chapter.id} /> : <ChapterStub key={chapter.id} chapter={chapter} />;
      })}
    </>
  );
}
