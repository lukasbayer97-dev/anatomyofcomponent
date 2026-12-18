import type { Block } from "@/content";
import { content } from "@/content";

/**
 * TODO(Lukas) notes are hidden for now (Lukas, Dec 2026): the page reads as finished, and the gaps stay in
 * src/content as `{ todo }` blocks. Set this to true to see every open story again.
 */
export const SHOW_TODOS = false;

/** True when the blocks hold something to show: written text, or a TODO while those are visible. */
export function hasContent(blocks: Block | Block[]) {
  return (Array.isArray(blocks) ? blocks : [blocks]).some((b) => typeof b === "string" || SHOW_TODOS);
}

/** A visible placeholder for a story only Lukas can tell. Deliberately impossible to miss. */
export function TodoNote({ text }: { text: string }) {
  return (
    <span className="my-1 block border-2 border-dashed border-current px-3 py-2 text-label">
      <span className="font-mono font-medium">TODO(Lukas):</span> {text}
      <span className="sr-only"> ({content.ui.todo})</span>
    </span>
  );
}

export function RichBlock({ block, className = "" }: { block: Block; className?: string }) {
  if (typeof block === "string") return <p className={className}>{block}</p>;
  return SHOW_TODOS ? <TodoNote text={block.todo} /> : null;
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
