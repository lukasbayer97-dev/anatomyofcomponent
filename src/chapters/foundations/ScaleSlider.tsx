"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import { content } from "@/content";
import { springs } from "@/motion/springs";
import { SCALE, SCALE_MAX, nearest, nextDown, nextUp, tokenFor } from "./scale";

/**
 * A slider that only stops on the spacing scale. Pointer: drag anywhere on the track, the thumb snaps to
 * the nearest step. Keyboard: arrows (and Page Up/Down) move one scale step, Home/End jump to the ends.
 */
export function ScaleSlider({
  value,
  onChange,
  labelledBy,
  disabled,
  onFocus,
  onBlur,
}: {
  value: number;
  onChange: (px: number) => void;
  labelledBy: string;
  disabled?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const token = tokenFor(value);
  const pct = (px: number) => `${(px / SCALE_MAX) * 100}%`;

  const fromPointer = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    const px = Math.min(SCALE_MAX, Math.max(0, ((clientX - r.left) / r.width) * SCALE_MAX));
    const snapped = nearest(px);
    if (snapped !== value) onChange(snapped);
  };

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-labelledby={labelledBy}
      aria-valuemin={0}
      aria-valuemax={SCALE_MAX}
      aria-valuenow={value}
      aria-valuetext={content.copy.foundations.sliderValue(value, token)}
      aria-disabled={disabled || undefined}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={(e) => {
        if (disabled) return;
        const map: Record<string, number> = {
          ArrowRight: nextUp(value),
          ArrowUp: nextUp(value),
          PageUp: nextUp(value),
          ArrowLeft: nextDown(value),
          ArrowDown: nextDown(value),
          PageDown: nextDown(value),
          Home: SCALE[0].px,
          End: SCALE.at(-1)!.px,
        };
        if (e.key in map) {
          e.preventDefault();
          if (map[e.key] !== value) onChange(map[e.key]);
        }
      }}
      onPointerDown={(e) => {
        if (disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        fromPointer(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!disabled && e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e.clientX);
      }}
      className="relative h-10 w-full cursor-pointer touch-none rounded-control aria-disabled:cursor-default"
    >
      <div
        ref={track}
        className="absolute inset-x-2 top-1/2 h-1 -translate-y-1/2 rounded-pill bg-surface-sunken"
      >
        {SCALE.map((s) => (
          <span
            key={s.px}
            aria-hidden
            className={`absolute top-1/2 h-3 w-px -translate-y-1/2 ${s.px === value ? "bg-(--accent)" : "bg-border-strong"}`}
            style={{ left: pct(s.px) }}
          />
        ))}
        <motion.span
          aria-hidden
          className={`absolute top-1/2 block size-4 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 ${
            token ? "border-(--accent) bg-(--accent)" : "border-wayfinding-annotation-line bg-surface-default"
          }`}
          initial={false}
          animate={{ left: pct(value) }}
          transition={springs.snappy}
        />
      </div>
    </div>
  );
}
