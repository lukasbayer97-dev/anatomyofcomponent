import { content } from "@/content";
import { ChapterSection } from "@/components/shell/ChapterSection";
import { OutroLanding } from "./OutroLanding";

/** Chapter 9: the opener, then the final page the travelling button lands in. */
export function OutroChapter() {
  const chapter = content.chapterById.outro;
  const { ui } = content;
  const showFlags = process.env.NODE_ENV === "development" && chapter.flags && chapter.flags.length > 0;
  return (
    <ChapterSection chapter={chapter} travellerInOpener={false}>
      <OutroLanding />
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
