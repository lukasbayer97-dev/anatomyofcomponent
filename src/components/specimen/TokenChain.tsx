import { chainOf, type ModeKey, type TokenName } from "@/tokens";
import { TierTag } from "./TierTag";

/** A token's chain as a compact vertical list: component → semantic → primitive → value. */
export function TokenChain({
  name,
  mode,
  valueOverride,
}: {
  name: TokenName;
  mode: ModeKey;
  /** Show this as the final value (e.g. a primitive edited live). */
  valueOverride?: string;
}) {
  const chain = chainOf(name, mode);
  const leaf = chain.at(-1);
  const value = valueOverride ?? (leaf ? String(leaf.values[mode]) : "");
  const isColor = leaf?.type === "color";
  return (
    <ol className="flex flex-col gap-1">
      {chain.map((t, i) => (
        <li key={t.name} className="flex items-center gap-2">
          <span aria-hidden className="w-3 text-center font-mono text-caption text-text-muted">
            {i === 0 ? "" : "↳"}
          </span>
          <TierTag tier={t.tier} />
          <code className="token-name">{t.name}</code>
        </li>
      ))}
      <li className="flex items-center gap-2">
        <span aria-hidden className="w-3 text-center font-mono text-caption text-text-muted">
          =
        </span>
        {isColor && (
          <span
            aria-hidden
            className="rounded-sm size-4 border border-border-default"
            style={{ background: value }}
          />
        )}
        <code className="token-name">{value}</code>
      </li>
    </ol>
  );
}
