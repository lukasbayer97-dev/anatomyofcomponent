import type { Block } from "@/content";
import { content } from "@/content";

/** A visible placeholder for a story only Lukas can tell. Deliberately impossible to miss. */
export function TodoNote({ text }: { text: string }) {
  return (
    <span className="my-1 block rounded-card border border-dashed border-wayfinding-annotation-line bg-wayfinding-annotation-subtle px-3 py-2 text-label text-wayfinding-annotation-strong">
      <span className="font-mono font-medium">TODO(Lukas):</span> {text}
      <span className="sr-only"> ({content.ui.todo})</span>
    </span>
  );
}

export function RichBlock({ block, className = "" }: { block: Block; className?: string }) {
  if (typeof block === "string") return <p className={className}>{block}</p>;
  return <TodoNote text={block.todo} />;
}

export function RichBlocks({ blocks, className = "" }: { blocks: Block[]; className?: string }) {
  return (
    <>
      {blocks.map((b, i) => (
        <RichBlock key={i} block={b} className={className} />
      ))}
    </>
  );
}
