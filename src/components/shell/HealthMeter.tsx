"use client";

import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useState } from "react";
import { content } from "@/content";
import { useHealth } from "@/game/store";
import { useHydrated } from "@/game/GameProvider";
import { springs } from "@/motion/springs";
import { Pulse } from "@/motion/Pulse";

/**
 * System Health: the one meta-progress system. A measured bar with tick marks (spec-sheet, not game HUD)
 * and the exact number as text, so the value never depends on the bar alone.
 */
export function HealthMeter({ size = "compact" }: { size?: "compact" | "large" }) {
  const hydrated = useHydrated();
  const health = useHealth();
  const value = hydrated ? health : 0;
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const width = useTransform(mv, (v) => `${v}%`);
  const [shown, setShown] = useState(value);
  const [pulse, setPulse] = useState(0);
  const [previous, setPrevious] = useState(value);
  useMotionValueEvent(mv, "change", (v) => setShown(Math.round(v)));

  // Adjust during render (not in an effect) when the value goes up: that's the earned pulse.
  if (value !== previous) {
    if (value > previous) setPulse((p) => p + 1);
    setPrevious(value);
  }

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, springs.settle);
    return () => controls.stop();
  }, [value, reduce, mv]);

  const large = size === "large";
  if (!large) {
    // In the nav: a plain pill, label and number, like every other chip up there.
    return (
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value}%`}
        aria-label={content.ui.health.label}
        title={content.ui.health.description}
        className="relative hidden h-10 shrink-0 items-center gap-2 rounded-pill border-2 border-current px-4 text-label font-semibold sm:inline-flex"
      >
        <span className="hidden lg:inline">{content.ui.health.label}</span>
        <span className="font-mono tabular-nums">{shown}%</span>
        <Pulse trigger={pulse} />
      </div>
    );
  }
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value}%`}
      aria-label={content.ui.health.label}
      className="flex w-full max-w-md items-center gap-3"
    >
      <span className="sr-only">{content.ui.health.label}</span>
      <span className="relative block h-3 flex-1 overflow-hidden rounded-pill bg-surface-sunken">
        <motion.span className="absolute inset-y-0 left-0 rounded-pill bg-text-default" style={{ width }} />
        {/* quarter ticks, like a ruler */}
        {[25, 50, 75].map((t) => (
          <span
            key={t}
            aria-hidden
            className="absolute inset-y-0 w-px bg-surface-default"
            style={{ left: `${t}%` }}
          />
        ))}
      </span>
      <span className="relative min-w-[4ch] rounded-control px-1 text-right font-mono text-label tabular-nums">
        {shown}%
        <Pulse trigger={pulse} />
      </span>
    </div>
  );
}
