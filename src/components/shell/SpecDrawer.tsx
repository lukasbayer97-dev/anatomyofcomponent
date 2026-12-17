"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { content } from "@/content";
import { useGame } from "@/game/store";
import { earnsCard } from "@/game/policy";
import { useHydrated } from "@/game/GameProvider";
import { cardVisuals } from "@/chapters/cards";
import { Icon } from "../Icon";
import { SpecCard } from "./SpecCard";

export interface SpecDrawerHandle {
  open: () => void;
}

/**
 * The collection drawer. A native <dialog> opened modally: focus is trapped, Escape closes it, and focus
 * returns to the button that opened it.
 */
export const SpecDrawer = forwardRef<SpecDrawerHandle>(function SpecDrawer(_, ref) {
  const dialog = useRef<HTMLDialogElement>(null);
  const records = useGame((s) => s.records);
  const hydrated = useHydrated();
  const reset = useGame((s) => s.reset);
  const announce = useGame((s) => s.announce);
  const { ui, chapters } = content;
  useImperativeHandle(ref, () => ({ open: () => dialog.current?.showModal() }));

  const withCards = chapters.filter((c) => c.challenge);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="spec-drawer-title"
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md overflow-y-auto border-l-2 border-text-default bg-surface-canvas p-0 text-text-default backdrop:bg-surface-inverse/40"
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className="grid gap-6 p-6">
        <header className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <h2 id="spec-drawer-title" className="text-heading font-semibold">
              {ui.cards.title}
            </h2>
            <p className="text-label text-text-muted">{ui.cards.intro}</p>
          </div>
          <button
            type="button"
            className="ui-control ui-control--icon ui-control--quiet"
            onClick={() => dialog.current?.close()}
            aria-label={ui.cards.close}
          >
            <Icon name="cross" />
          </button>
        </header>
        <ul className="grid gap-3">
          {withCards.map((c) => {
            const record = hydrated ? records[c.challenge!.id] : undefined;
            const earned = earnsCard(record);
            const Visual = cardVisuals[c.challenge!.id];
            return (
              <li key={c.id}>
                <SpecCard
                  chapter={c}
                  earned={earned}
                  visual={Visual ? <Visual record={record} /> : undefined}
                  note={earned ? undefined : ui.cards.empty}
                />
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="ui-control justify-self-start"
          onClick={() => {
            if (window.confirm(ui.reset.confirm)) {
              reset();
              announce(ui.reset.done);
            }
          }}
        >
          <Icon name="reset" />
          {ui.reset.label}
        </button>
      </div>
    </dialog>
  );
});
