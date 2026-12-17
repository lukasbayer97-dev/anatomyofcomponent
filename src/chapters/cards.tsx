"use client";

import type { ComponentType } from "react";
import type { ChallengeRecord } from "@/game/contract";
import { TokenChain } from "@/components/specimen/TokenChain";

/** Custom visuals for spec cards, by challenge id. Cards without one show their summary line. */
export const cardVisuals: Partial<Record<string, ComponentType<{ record?: ChallengeRecord }>>> = {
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
