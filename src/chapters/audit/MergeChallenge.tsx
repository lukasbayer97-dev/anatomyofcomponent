"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { Icon } from "@/components/Icon";
import { variantClass, type ButtonVariant } from "@/components/specimen/SystemButton";
import { springs } from "@/motion/springs";
import { acceptedGroups, messyButtons, solutionGroup, type GroupId, type MessyButton } from "./mess-data";

const t = content.copy.audit;
const GROUPS: GroupId[] = ["primary", "secondary", "tertiary", "destructive"];
const VARIANT: Record<GroupId, ButtonVariant> = {
  primary: "primary",
  secondary: "secondary",
  tertiary: "tertiary",
  destructive: "destructive",
};
const byId = Object.fromEntries(messyButtons.map((b) => [b.id, b])) as Record<string, MessyButton>;

/**
 * "Merge the mess". Sort 14 buttons found in one product into groups by what they're for. Each group then
 * merges into one system variant. Three ways to play, all equal: drag (pointer), click-to-select then
 * "Move here", or the same with Tab and Enter. dnd-kit only handles the pointer drag; selection is plain
 * buttons, so nothing requires a pointer.
 */
export function MergeChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
}: ChallengeProps) {
  const reduce = useReducedMotion();
  const [placement, setPlacement] = useState<Record<string, GroupId>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [merged, setMerged] = useState(false);
  const finished = useRef(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const pile = messyButtons.filter((b) => !placement[b.id]);
  const used = GROUPS.filter((g) => messyButtons.some((b) => placement[b.id] === g));
  const variants = pile.length + used.length;
  const allPlaced = pile.length === 0;

  function place(id: string, group: GroupId) {
    const button = byId[id];
    setSelected(null);
    if (!acceptedGroups[button.intent].includes(group)) {
      setMistakes((m) => m + 1);
      onFeedback({ tone: "negative", message: t.wrong(button.reason) });
      return;
    }
    setPlacement((p) => ({ ...p, [id]: group }));
    onFeedback({ tone: "positive", message: button.reason });
  }

  // When everything is sorted, merge each group into one variant, then report.
  useEffect(() => {
    if (!allPlaced || merged) return;
    const timer = setTimeout(() => setMerged(true), reduce ? 0 : 700);
    return () => clearTimeout(timer);
  }, [allPlaced, merged, reduce]);

  useEffect(() => {
    if (!merged || finished.current) return;
    finished.current = true;
    const stats = { variantsBefore: messyButtons.length, variantsAfter: used.length, mistakes };
    if (solutionRevealed) {
      onSolutionShown({ stats, feedback: { tone: "neutral", message: t.solutionResult } });
    } else {
      onComplete({
        score: Math.max(0.5, 1 - mistakes * 0.08),
        stats,
        feedback: { tone: "positive", message: t.result(used.length, mistakes) },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merged]);

  // "Show me the solution": sort the remaining buttons one by one into the three-variant answer.
  useEffect(() => {
    if (!solutionRevealed || allPlaced) return;
    const todo = messyButtons.filter((b) => !placement[b.id]);
    const step = reduce ? 0 : 140;
    const timers = todo.map((b, i) =>
      setTimeout(() => setPlacement((p) => ({ ...p, [b.id]: solutionGroup[b.intent] })), step * (i + 1)),
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    if (e.over) place(String(e.active.id), e.over.id as GroupId);
  };

  const select = (id: string) => {
    const next = selected === id ? null : id;
    setSelected(next);
    if (next) onFeedback({ tone: "neutral", message: t.selected(byId[id].label) });
  };

  const locked = solutionRevealed || merged;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => setDragging(String(e.active.id))}
      onDragCancel={() => setDragging(null)}
      onDragEnd={onDragEnd}
      accessibility={{ screenReaderInstructions: { draggable: t.boardHint } }}
    >
      <LayoutGroup>
        <div className="grid gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-xl text-label text-pretty text-text-muted">{t.boardHint}</p>
            <p className="flex items-baseline gap-3 font-mono" aria-label={t.counter(variants)}>
              <span className="text-label text-text-muted line-through decoration-wayfinding-annotation-line">
                {t.counterFrom}
              </span>
              <Icon name="arrowRight" size={16} className="self-center text-text-muted" />
              <motion.span
                key={variants}
                initial={{ opacity: 0.3, y: reduce ? 0 : -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springs.snappy}
                className="text-title leading-none font-semibold text-(--accent) tabular-nums"
              >
                {variants}
              </motion.span>
            </p>
          </div>

          {/* The audit board: unsorted buttons */}
          <section
            aria-label={t.boardLabel}
            className="min-h-24 rounded-card border border-dashed border-border-strong bg-surface-canvas p-4"
          >
            {pile.length === 0 ? (
              <p className="py-6 text-center text-label text-text-muted">{t.pileEmpty}</p>
            ) : (
              <ul className="flex flex-wrap gap-3">
                {pile.map((b) => (
                  <li key={b.id}>
                    <Item
                      button={b}
                      selected={selected === b.id}
                      ghost={dragging === b.id}
                      disabled={locked}
                      onSelect={() => select(b.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Groups */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {GROUPS.map((g) => (
              <Zone
                key={g}
                id={g}
                items={messyButtons.filter((b) => placement[b.id] === g)}
                merged={merged}
                selectedLabel={selected ? byId[selected].label : null}
                onMoveHere={() => selected && place(selected, g)}
                renderItem={(b) => (
                  <Item
                    button={b}
                    compact
                    selected={selected === b.id}
                    ghost={dragging === b.id}
                    disabled={locked}
                    onSelect={() => select(b.id)}
                  />
                )}
              />
            ))}
          </div>

          <AnimatePresence>
            {allPlaced && !merged && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-label text-text-muted"
              >
                {t.merging}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>

      <DragOverlay dropAnimation={reduce ? null : undefined}>
        {dragging ? <Specimen button={byId[dragging]} lifted /> : null}
      </DragOverlay>
    </DndContext>
  );
}

/** The found button as a picture: its own (inconsistent) styles, never interactive itself. */
function Specimen({ button, lifted = false }: { button: MessyButton; lifted?: boolean }) {
  return (
    <span aria-hidden style={button.style} className={lifted ? "rotate-2 shadow-overlay" : ""}>
      {button.id === "b7" && <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>}
      {button.label}
    </span>
  );
}

function Item({
  button,
  selected,
  ghost,
  disabled,
  compact = false,
  onSelect,
}: {
  button: MessyButton;
  selected: boolean;
  ghost: boolean;
  disabled: boolean;
  compact?: boolean;
  onSelect: () => void;
}) {
  const { setNodeRef, listeners } = useDraggable({ id: button.id, disabled });
  return (
    <motion.div layoutId={button.id} layout transition={springs.settle} className={ghost ? "opacity-30" : ""}>
      <button
        ref={setNodeRef}
        type="button"
        {...listeners}
        onClick={onSelect}
        disabled={disabled}
        aria-pressed={selected}
        aria-label={content.copy.audit.selectLabel(button.label, button.foundOn, button.spec)}
        className={`grid cursor-grab touch-none justify-items-start gap-1.5 rounded-card border-2 p-2 text-left transition-colors active:cursor-grabbing disabled:cursor-default ${
          selected
            ? "border-(--accent) bg-(--accent-subtle)"
            : "border-transparent hover:border-border-default"
        }`}
      >
        <Specimen button={button} />
        {!compact && (
          <span className="grid gap-0.5 font-mono text-caption leading-tight">
            <span className="text-wayfinding-annotation-strong">{button.spec}</span>
            <span className="text-text-muted">{content.copy.audit.foundOn(button.foundOn)}</span>
          </span>
        )}
      </button>
    </motion.div>
  );
}

function Zone({
  id,
  items,
  merged,
  selectedLabel,
  onMoveHere,
  renderItem,
}: {
  id: GroupId;
  items: MessyButton[];
  merged: boolean;
  selectedLabel: string | null;
  onMoveHere: () => void;
  renderItem: (b: MessyButton) => React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled: merged });
  const g = t.groups[id];
  const showMerged = merged && items.length > 0;
  return (
    <section
      ref={setNodeRef}
      aria-labelledby={`zone-${id}`}
      className={`grid min-h-40 content-start gap-3 rounded-card border-2 p-3 transition-colors ${
        isOver ? "border-(--accent) bg-(--accent-subtle)" : "border-border-subtle bg-surface-default"
      } ${merged && items.length === 0 ? "opacity-50" : ""}`}
    >
      <header className="flex items-start justify-between gap-2">
        <div className="grid gap-0.5">
          <h4 id={`zone-${id}`} className="font-semibold">
            {g.name}{" "}
            <span className="font-normal font-mono text-caption text-text-muted tabular-nums">
              {items.length}
            </span>
          </h4>
          <p className="text-caption text-text-muted">{g.rule}</p>
        </div>
        {selectedLabel && !merged && (
          <button
            type="button"
            className="ui-control !min-h-0 shrink-0 !px-2 !py-1 text-caption"
            onClick={onMoveHere}
            aria-label={t.moveLabel(selectedLabel, g.name)}
          >
            {t.moveHere}
          </button>
        )}
      </header>
      <AnimatePresence mode="popLayout" initial={false}>
        {showMerged ? (
          <motion.div
            key="merged"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={springs.settle}
            className="grid justify-items-start gap-2"
          >
            <span aria-hidden className={`ds-button ${variantClass(VARIANT[id])}`}>
              {g.name}
            </span>
            <p className="font-mono text-caption text-text-muted">
              {items.length} → 1 ·{" "}
              <span className="text-(--accent)">button-{id === "primary" ? "bg-default" : `${id}-*`}</span>
            </p>
          </motion.div>
        ) : items.length === 0 ? (
          <p
            key="empty"
            className="rounded-control border border-dashed border-border-default p-3 text-center text-caption text-text-muted"
          >
            {t.empty}
          </p>
        ) : (
          <ul key="items" className="flex flex-wrap gap-1">
            {items.map((b) => (
              <li key={b.id}>{renderItem(b)}</li>
            ))}
          </ul>
        )}
      </AnimatePresence>
    </section>
  );
}
