"use client";

import { LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { content } from "@/content";
import { Icon } from "@/components/Icon";
import { Inspectable } from "@/components/specimen/Inspectable";
import { useTheme } from "@/components/shell/useTheme";
import { springs } from "@/motion/springs";
import { modeKey, type TokenName } from "@/tokens";

type LayerId = "ring" | "container" | "icon" | "label";

const LAYERS: { id: LayerId; tokens: TokenName[] }[] = [
  { id: "ring", tokens: ["button-focus-ring-color", "button-focus-ring-width"] },
  { id: "container", tokens: ["button-bg-default", "button-radius", "button-padding-x"] },
  { id: "icon", tokens: ["button-gap", "button-fg-default"] },
  { id: "label", tokens: ["button-font-size", "button-font-weight"] },
];

/**
 * The hook: the specimen button, taken apart into its four layers. Assembled, the layers sit on top of
 * each other in one grid cell, each one a full-size copy of the button that only shows its own part, so
 * they line up perfectly. Exploded, each moves to its own row, with a red-line annotation beside it.
 * Layout animation explains where each part came from; with reduced motion it simply rearranges.
 */
export function Anatomy() {
  const t = content.copy.intro;
  const [exploded, setExploded] = useState(false);
  const [theme] = useTheme();
  const mode = modeKey(theme, "cobalt");

  return (
    <div className="tile grid content-start gap-6 bg-surface-default">
      <LayoutGroup>
        <div className="grid min-h-72 place-items-center rounded-card bg-surface-canvas px-4 py-10">
          <p className="sr-only" aria-live="polite">
            {exploded ? t.srExploded : t.srAssembled}
          </p>
          <div className={exploded ? "grid w-full max-w-xl gap-6" : "grid"}>
            {LAYERS.map((layer) => (
              <motion.div
                key={layer.id}
                layout
                transition={springs.gentle}
                className={
                  exploded
                    ? "grid items-center gap-3 sm:grid-cols-[auto_1fr] sm:gap-6"
                    : "col-start-1 row-start-1 grid place-items-center"
                }
              >
                <motion.div
                  layout="position"
                  transition={springs.gentle}
                  className="justify-self-center sm:justify-self-start"
                >
                  <Layer id={layer.id} exploded={exploded} />
                </motion.div>
                {exploded && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15, duration: 0.2 }}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <span
                      aria-hidden
                      className="hidden h-px w-10 shrink-0 bg-wayfinding-annotation-line sm:block"
                    />
                    <Inspectable label={t.layers[layer.id].name} tokens={layer.tokens} mode={mode}>
                      <span className="grid gap-1 text-left">
                        <span className="annotation-label w-fit">{t.layers[layer.id].name}</span>
                        <span className="font-mono text-caption text-text-muted">
                          {t.layers[layer.id].spec}
                        </span>
                      </span>
                    </Inspectable>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </LayoutGroup>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="ui-control"
          aria-pressed={exploded}
          onClick={() => setExploded((e) => !e)}
        >
          <Icon name={exploded ? "arrowUp" : "arrowDown"} size={16} />
          {exploded ? t.putTogether : t.takeApart}
        </button>
        {exploded && <p className="text-label text-text-muted">{t.anatomyIntro}</p>}
      </div>
    </div>
  );
}

/**
 * One full-size copy of the button that only shows its own layer. Hidden parts keep their space
 * (visibility: hidden) so every layer has exactly the button's dimensions.
 */
function Layer({ id, exploded }: { id: LayerId; exploded: boolean }) {
  const label = content.copy.intro.specimenLabel;
  const show = (part: LayerId) => (part === id ? "visible" : "hidden");
  // Label and icon are drawn in the button's foreground color. Taken out of the container, they switch to
  // the default text color so they stay visible on the canvas.
  const fg = exploded ? "var(--ds-color-text-default)" : "var(--ds-button-fg-default)";
  const isContentLayer = id === "icon" || id === "label";
  return (
    <span
      aria-hidden
      className="inline-flex items-center"
      style={{
        gap: "var(--ds-button-gap)",
        minHeight: "var(--ds-space-12)",
        padding: "var(--ds-button-padding-y) var(--ds-button-padding-x)",
        borderRadius: "var(--ds-button-radius)",
        fontSize: "var(--ds-button-font-size)",
        fontWeight: "var(--ds-button-font-weight)",
        lineHeight: "var(--ds-line-height-snug)",
        background: id === "container" ? "var(--ds-button-bg-default)" : "transparent",
        boxShadow: id === "container" ? "var(--ds-button-elevation)" : undefined,
        outline:
          id === "ring"
            ? "var(--ds-button-focus-ring-width) solid var(--ds-button-focus-ring-color)"
            : exploded && isContentLayer
              ? "1px dashed var(--ds-color-border-default)"
              : undefined,
        outlineOffset: id === "ring" ? "var(--ds-button-focus-ring-offset)" : undefined,
        color: fg,
        // The ring only appears once the parts are separated; assembled, the button shows its resting state.
        opacity: id === "ring" && !exploded ? 0 : 1,
        transition: "color 200ms, opacity 200ms",
      }}
    >
      <span style={{ visibility: show("icon") }} className="inline-flex">
        <Icon name="arrowRight" />
      </span>
      <span style={{ visibility: show("label") }}>{label}</span>
    </span>
  );
}
