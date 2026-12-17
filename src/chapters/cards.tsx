"use client";

import type { ComponentType } from "react";
import type { ChallengeRecord } from "@/game/contract";
import { TokenChain } from "@/components/specimen/TokenChain";
import { variantClass, type ButtonVariant } from "@/components/specimen/SystemButton";
import { SCALE } from "./foundations/scale";

/** Custom visuals for spec cards, by challenge id. Cards without one show their summary line. */
export const cardVisuals: Partial<Record<string, ComponentType<{ record?: ChallengeRecord }>>> = {
  "merge-the-mess": function InventoryCard({ record }) {
    const after = record?.stats?.variantsAfter ?? 3;
    const variants: ButtonVariant[] =
      after === 4
        ? ["primary", "secondary", "tertiary", "destructive"]
        : ["primary", "secondary", "destructive"];
    return (
      <div className="grid gap-3">
        <p className="font-mono text-label">
          {record?.stats?.variantsBefore ?? 14} found → {after} kept
        </p>
        <div aria-hidden className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <span
              key={v}
              className={`ds-button ${variantClass(v)} !min-h-0 !px-3 !py-1.5 text-caption capitalize`}
            >
              {v}
            </span>
          ))}
        </div>
        <p className="sr-only">Kept variants: {variants.join(", ")}</p>
      </div>
    );
  },
  "on-the-grid": function FoundationsCard({ record }) {
    return (
      <div className="grid gap-3">
        <div aria-hidden className="flex items-end gap-1">
          {SCALE.map((s) => (
            <span key={s.px} className="grid justify-items-center gap-1">
              <span className="rounded-sm block w-3 bg-(--accent)" style={{ height: s.px }} />
              <span className="font-mono text-caption text-text-muted">{s.px}</span>
            </span>
          ))}
        </div>
        <p className="font-mono text-caption text-text-muted">
          4 pt scale · secondary text{" "}
          {record?.stats?.ratio ? `${record.stats.ratio.toFixed(2)}:1` : "≥ 4.5:1"}
        </p>
        <p className="sr-only">Spacing scale: {SCALE.map((s) => s.px).join(", ")} pixels.</p>
      </div>
    );
  },
  "survive-the-rebrand": function TokenChainCard({ record }) {
    return (
      <div className="grid gap-3">
        <TokenChain name="button-bg-default" mode="light-cobalt" />
        {record?.stats && (
          <p className="font-mono text-caption text-text-muted">
            Rebrand: {record.stats.hardValues} values in {record.stats.hardFiles} files →{" "}
            {record.stats.tokenEdits} alias
          </p>
        )}
      </div>
    );
  },
};
