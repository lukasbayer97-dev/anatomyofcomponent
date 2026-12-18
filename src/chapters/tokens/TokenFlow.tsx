"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { content } from "@/content";
import { DsScope } from "@/components/specimen/DsScope";
import { Inspectable } from "@/components/specimen/Inspectable";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/shell/useTheme";
import { contrastLevel, contrastRatio, formatRatio } from "@/lib/contrast";
import { fade, springs } from "@/motion/springs";
import {
  chainOf,
  dependentsOf,
  modeKey,
  valueOf,
  type Brand,
  type Theme,
  type Token,
  type TokenName,
} from "@/tokens";

const PRESET_HUES = ["blue", "ember", "teal", "magenta", "green", "violet"] as const;
/** One deliberately risky option per mode, so the visitor can see a primitive change break contrast. */
const RISKY: Record<Theme, TokenName> = { light: "color-ochre-400", dark: "color-blue-600" };

/**
 * The live token chain. Values flow left to right: primitive → semantic → component → the button.
 * Editing the primitive sets one CSS custom property on the scope; the browser re-resolves every
 * var() reference above it, exactly as it would in production.
 */
export function TokenFlow() {
  const t = content.copy.tokens.flow;
  const tiers = content.copy.tokens.tiers;
  const [siteTheme] = useTheme();
  const [theme, setTheme] = useState<Theme | null>(null);
  const [brand, setBrand] = useState<Brand>("cobalt");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const activeTheme = theme ?? siteTheme;
  const mode = modeKey(activeTheme, brand);

  const chain = chainOf("button-bg-default", mode);
  const component = chain.filter((c) => c.tier === "component");
  const semantic = chain.filter((c) => c.tier === "semantic");
  const primitive = chain.filter((c) => c.tier === "primitive");
  const leaf = chain.at(-1)!;
  const leafValue = overrides[leaf.name] ?? valueOf(leaf.name, mode);
  const fg = valueOf("button-fg-default", mode);
  const ratio = contrastRatio(fg, leafValue);
  const passes = contrastLevel(ratio) === "AA" || contrastLevel(ratio) === "AAA";

  const deps = dependentsOf(leaf.name, mode);
  const blast = {
    semantic: deps.filter((d) => d.tier === "semantic").length,
    component: deps.filter((d) => d.tier === "component").length,
  };

  const step = activeTheme === "light" ? 600 : 300;
  const presets = [...PRESET_HUES.map((h) => `color-${h}-${step}` as TokenName), RISKY[activeTheme]];
  const setLeaf = (value: string) => setOverrides((o) => ({ ...o, [leaf.name]: value }));
  const scopeOverrides = overrides[leaf.name]
    ? { [leaf.cssVar as `--ds-${string}`]: overrides[leaf.name] }
    : undefined;

  return (
    <div className="tile tile--line grid gap-6">
      <div className="grid gap-2">
        <h3 className="type-h3">{t.heading}</h3>
        <p className="step-intro">{t.intro}</p>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <Segmented
          legend={t.theme}
          value={activeTheme}
          onChange={(v) => setTheme(v as Theme)}
          options={[
            ["light", t.light],
            ["dark", t.dark],
          ]}
        />
        <Segmented
          legend={t.brand}
          value={brand}
          onChange={(v) => setBrand(v as Brand)}
          options={[
            ["cobalt", t.cobalt],
            ["ember", t.ember],
          ]}
        />
      </div>

      <ol className="grid gap-3 lg:grid-cols-[1.25fr_auto_1fr_auto_1fr_auto_1.1fr] lg:items-stretch">
        <TierColumn tier="primitive" label={tiers.primitive.label} question={tiers.primitive.question}>
          {primitive.map((p) => (
            <TokenRow key={p.name} token={p} mode={mode} override={overrides[leaf.name]} />
          ))}
          <div className="mt-2 grid gap-2 border-t-(length:--ds-border-width-thick) border-current pt-3">
            <p className="text-label font-semibold">{t.editing(leaf.name)}</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t.presets}>
              {presets.map((p) => {
                const value = valueOf(p, mode);
                const ok = contrastRatio(fg, value) >= 4.5;
                const checked = leafValue.toLowerCase() === value.toLowerCase();
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    aria-label={`${p}, ${formatRatio(contrastRatio(fg, value))}${ok ? "" : ", fails AA"}`}
                    title={p}
                    onClick={() => setLeaf(value)}
                    className={`relative grid size-8 place-items-center border-2 ${
                      checked ? "border-current" : "border-transparent"
                    }`}
                  >
                    <span className="block size-6" style={{ background: value }} />
                    {!ok && (
                      <span className="absolute -top-1 -right-1 grid size-3.5 place-items-center rounded-pill bg-surface-inverse text-text-inverse">
                        <Icon name="cross" size={10} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-label whitespace-nowrap">
                <input
                  type="color"
                  value={leafValue}
                  onChange={(e) => setLeaf(e.target.value)}
                  className="h-8 w-10 cursor-pointer border-2 border-current bg-surface-default p-0.5"
                />
                {t.pickColor}
              </label>
              {overrides[leaf.name] && (
                <button
                  type="button"
                  className="ui-control ui-control--quiet ml-auto !min-h-0 !py-1 text-label"
                  onClick={() =>
                    setOverrides((o) => {
                      const next = { ...o };
                      delete next[leaf.name];
                      return next;
                    })
                  }
                >
                  <Icon name="reset" size={14} />
                  {t.reset}
                </button>
              )}
            </div>
          </div>
        </TierColumn>
        <Arrow />
        <TierColumn tier="semantic" label={tiers.semantic.label} question={tiers.semantic.question}>
          {semantic.map((s) => (
            <TokenRow key={s.name} token={s} mode={mode} override={overrides[leaf.name]} />
          ))}
        </TierColumn>
        <Arrow />
        <TierColumn tier="component" label={tiers.component.label} question={tiers.component.question}>
          {component.map((c) => (
            <TokenRow key={c.name} token={c} mode={mode} override={overrides[leaf.name]} />
          ))}
        </TierColumn>
        <Arrow />
        <li className="panel grid content-start gap-3">
          <p className="font-semibold">{t.result}</p>
          <DsScope
            data-own-brand
            theme={activeTheme}
            brand={brand}
            overrides={scopeOverrides}
            className="grid place-items-center gap-4 p-6"
            aria-label={t.previewLabel}
            role="group"
          >
            <Inspectable
              label="Button"
              tokens={["button-bg-default", "button-fg-default"]}
              mode={mode}
              placement="top"
            >
              <span className="ds-button">{t.button}</span>
            </Inspectable>
            <span className="text-label font-medium text-action-primary underline underline-offset-2">
              {t.link}
            </span>
          </DsScope>
          <p className="text-label">{t.inspectHint}</p>
        </li>
      </ol>

      <div className="grid gap-3 lg:grid-cols-2 lg:gap-(--ds-space-gutter)">
        <p className="feedback-line font-normal">
          <Icon name="info" size={18} className="mt-0.5 shrink-0" />
          {t.blastRadius(blast.semantic, blast.component)}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={passes ? "pass" : "fail"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="feedback-line font-normal"
          >
            <Icon name={passes ? "check" : "cross"} size={18} className="mt-0.5 shrink-0" />
            <span>
              <span className="font-semibold">{t.contrast}: </span>
              {passes ? t.contrastPass(formatRatio(ratio)) : t.contrastFail(formatRatio(ratio))}
            </span>
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

function TierColumn({
  tier,
  label,
  question,
  children,
}: {
  tier: Token["tier"];
  label: string;
  question: string;
  children: ReactNode;
}) {
  return (
    <li data-tier={tier} className="panel grid content-start gap-3">
      <div className="grid gap-0.5">
        <p className="font-semibold">{label}</p>
        <p className="text-label">{question}</p>
      </div>
      {children}
    </li>
  );
}

function TokenRow({
  token,
  mode,
  override,
}: {
  token: Token;
  mode: ReturnType<typeof modeKey>;
  override?: string;
}) {
  const value = override ?? String(token.values[mode]);
  const ref = token.refs[mode];
  return (
    <div className="grid gap-1">
      <code className="token-name font-medium">{token.name}</code>
      <span className="flex items-center gap-2 font-mono text-label">
        <motion.span
          key={value}
          initial={{ scale: 0.6, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={springs.snappy}
          aria-hidden
          className="size-4 shrink-0 border border-current"
          style={{ background: value }}
        />
        {ref ? <span className="truncate">→ {ref}</span> : <span>{value}</span>}
      </span>
    </div>
  );
}

function Arrow() {
  return (
    <li aria-hidden className="grid place-items-center">
      <Icon name="arrowRight" className="hidden lg:block" />
      <Icon name="arrowDown" className="lg:hidden" />
    </li>
  );
}

function Segmented({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <fieldset className="flex items-center gap-3">
      <legend className="float-left mr-3 font-semibold">{legend}</legend>
      <div className="inline-flex rounded-pill border-2 border-current p-0.5">
        {options.map(([v, label]) => (
          <label
            key={v}
            className="cursor-pointer rounded-pill px-3 py-1.5 text-label font-semibold has-checked:bg-surface-inverse has-checked:text-text-inverse has-focus-visible:outline-2 has-focus-visible:outline-focus-ring"
          >
            <input
              type="radio"
              className="sr-only"
              name={legend}
              value={v}
              checked={value === v}
              onChange={() => onChange(v)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
