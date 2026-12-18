"use client";

import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import type { ChallengeProps } from "@/game/contract";
import { DsScope } from "@/components/specimen/DsScope";
import { Icon } from "@/components/Icon";

const t = content.copy.molecules;
type PartId = keyof typeof t.parts;
/** The pile starts out of order on purpose. */
const PILE: PartId[] = ["hint", "error", "label", "input"];
const SLOTS = t.slots.map((s) => s.id as PartId);

/**
 * "Assemble it". Four atoms go into four slots of a text field; each slot is named by its job, so the
 * visitor learns what each part is for. Three equal ways to play: drag (pointer, dnd-kit), click a part
 * then "Place here", or the same with Tab and Enter. Once assembled, the wiring (for/id,
 * aria-describedby) is listed and the field is real markup. Step 2: choose the error message.
 */
export function AssembleChallenge({
  onComplete,
  onFeedback,
  solutionRevealed,
  onSolutionShown,
}: ChallengeProps) {
  const [placed, setPlaced] = useState<PartId[]>([]);
  const [selected, setSelected] = useState<PartId | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const finished = useRef(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const assembled = placed.length === SLOTS.length;
  const locked = solutionRevealed;

  function place(part: PartId, slot: PartId) {
    setSelected(null);
    if (part !== slot) {
      setMistakes((m) => m + 1);
      onFeedback({
        tone: "negative",
        message: t.wrongSlot(t.parts[part].name, t.slots.find((s) => s.id === slot)!.name),
      });
      return;
    }
    setPlaced((p) => [...p, part]);
    onFeedback({ tone: "positive", message: t.placed[part] });
  }

  function choose(id: string) {
    setMessage(id);
    const m = t.messages.find((x) => x.id === id)!;
    if (id !== t.best) setMistakes((n) => n + 1);
    onFeedback({ tone: id === t.best ? "positive" : "negative", message: m.why });
  }

  useEffect(() => {
    if (finished.current || solutionRevealed || !assembled || message !== t.best) return;
    finished.current = true;
    onComplete({
      score: Math.max(0.5, 1 - mistakes * 0.1),
      stats: { mistakes },
      feedback: { tone: "positive", message: t.done(mistakes) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assembled, message]);

  useEffect(() => {
    if (!solutionRevealed || finished.current) return;
    finished.current = true;
    setPlaced(SLOTS);
    setMessage(t.best);
    onSolutionShown({ stats: { mistakes: 0 }, feedback: { tone: "neutral", message: t.solutionResult } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solutionRevealed]);

  const onDragEnd = (e: DragEndEvent) => {
    if (e.over) place(e.active.id as PartId, e.over.id as PartId);
  };

  const pile = PILE.filter((p) => !placed.includes(p));
  const errorText = t.messages.find((m) => m.id === (message ?? t.best))!.text;

  return (
    <div className="grid gap-10">
      <section aria-labelledby="mol-parts" className="grid gap-4">
        <div className="grid max-w-[60ch] gap-1">
          <h4 id="mol-parts" className="font-semibold">
            {t.partsHeading}
          </h4>
          <p className="text-label text-pretty text-text-muted">{t.partsIntro}</p>
        </div>
        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <div
            className={`grid gap-6 lg:items-start ${pile.length ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" : "max-w-[60ch]"}`}
          >
            <ul aria-label={t.partsLabel} className={pile.length ? "flex flex-wrap gap-2 lg:grid" : "hidden"}>
              {pile.map((p) => (
                <Part
                  key={p}
                  id={p}
                  selected={selected === p}
                  disabled={locked}
                  onSelect={() => {
                    const next = selected === p ? null : p;
                    setSelected(next);
                    if (next) onFeedback({ tone: "neutral", message: t.selected(t.parts[p].name) });
                  }}
                />
              ))}
            </ul>
            <ol aria-label={t.slotsLabel} className="grid gap-2">
              {t.slots.map((s) => (
                <Slot
                  key={s.id}
                  id={s.id as PartId}
                  name={s.name}
                  filled={placed.includes(s.id as PartId)}
                  selected={selected}
                  onPlace={() => selected && place(selected, s.id as PartId)}
                  errorText={errorText}
                />
              ))}
            </ol>
          </div>
        </DndContext>
      </section>

      {assembled && (
        <section aria-labelledby="mol-wiring" className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="grid gap-3">
            <h4 id="mol-wiring" className="font-semibold">
              {t.wiringHeading}
            </h4>
            <DsScope
              theme="light"
              brand="cobalt"
              className="grid gap-2 border-2 border-text-default p-6"
              aria-label={t.fieldLabel}
              role="group"
            >
              <label htmlFor="mol-order" className="text-label font-semibold">
                {t.parts.label.sample}
              </label>
              <input
                id="mol-order"
                defaultValue={t.parts.input.sample}
                aria-describedby="mol-hint mol-error"
                aria-invalid
                className="rounded-control border-2 border-feedback-danger-fg bg-surface-default px-3 py-2 font-mono"
              />
              <p id="mol-hint" className="text-label text-text-muted">
                {t.parts.hint.sample}
              </p>
              <p
                id="mol-error"
                className="flex items-start gap-1.5 text-label font-medium text-feedback-danger-fg"
              >
                <Icon name="info" size={16} className="mt-0.5 shrink-0" />
                {errorText}
              </p>
            </DsScope>
            <ul className="grid gap-2">
              {t.wiring.map((w) => (
                <li key={w.attr} className="grid gap-0.5 border-l-4 border-text-default pl-3">
                  <span className="font-mono text-label">
                    {t.parts[w.from as PartId].name} → {t.parts[w.to as PartId].name}: {w.attr}
                  </span>
                  <span className="text-label text-text-muted">{w.why}</span>
                </li>
              ))}
            </ul>
          </div>

          <fieldset className="grid gap-3" disabled={locked}>
            <legend className="mb-1 font-semibold">{t.messageHeading}</legend>
            <p className="text-label text-pretty text-text-muted">{t.messageIntro}</p>
            <div role="radiogroup" aria-label={t.messageHeading} className="grid gap-2">
              {t.messages.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={message === m.id}
                  onClick={() => choose(m.id)}
                  className="flex items-start gap-3 border-2 border-border-subtle p-3 text-left aria-checked:border-text-default"
                >
                  <span
                    aria-hidden
                    className="mt-1 grid size-4 shrink-0 place-items-center rounded-pill border-2 border-current"
                  >
                    {message === m.id && <span className="size-2 rounded-pill bg-current" />}
                  </span>
                  <span className="grid gap-1">
                    <span className="font-medium">{m.text}</span>
                    {message === m.id && <span className="text-label text-text-muted">{m.why}</span>}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        </section>
      )}
    </div>
  );
}

function Part({
  id,
  selected,
  disabled,
  onSelect,
}: {
  id: PartId;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const { listeners, setNodeRef, transform, isDragging } = useDraggable({ id, disabled });
  const style = transform ? { transform: `translate(${transform.x}px, ${transform.y}px)` } : undefined;
  return (
    <li>
      <button
        ref={setNodeRef}
        type="button"
        aria-pressed={selected}
        disabled={disabled}
        onClick={onSelect}
        style={style}
        {...listeners}
        className={`relative z-10 grid w-full touch-none gap-0.5 border-2 border-text-default bg-surface-default p-3 text-left ${selected ? "ring-4 ring-text-default" : ""} ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        <span className="font-semibold">{t.parts[id].name}</span>
        <span className="text-label text-text-muted">{t.parts[id].sample}</span>
      </button>
    </li>
  );
}

function Slot({
  id,
  name,
  filled,
  selected,
  onPlace,
  errorText,
}: {
  id: PartId;
  name: string;
  filled: boolean;
  selected: PartId | null;
  onPlace: () => void;
  errorText: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled: filled });
  return (
    <li
      ref={setNodeRef}
      className={`grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-2 p-3 ${
        filled ? "border-text-default bg-(--field) text-(--on-field)" : "border-dashed border-text-default"
      } ${isOver ? "ring-4 ring-text-default" : ""}`}
    >
      <span className="grid gap-0.5">
        <span className="text-label font-semibold">{name}</span>
        {filled && (
          <span className="flex items-center gap-1.5">
            <Icon name="check" size={14} />
            {t.parts[id].name}: {id === "error" ? errorText : t.parts[id].sample}
          </span>
        )}
      </span>
      {!filled && selected && (
        <button
          type="button"
          className="ui-control"
          onClick={onPlace}
          aria-label={t.placeHereLabel(t.parts[selected].name, name)}
        >
          {t.placeHere}
        </button>
      )}
    </li>
  );
}
