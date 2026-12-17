"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { springs } from "./springs";

/**
 * reducedMotion="user": when the OS asks for reduced motion, Motion drops transform and layout animation
 * and keeps opacity, so every change becomes a fade or an instant state change.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={springs.settle}>
      {children}
    </MotionConfig>
  );
}
