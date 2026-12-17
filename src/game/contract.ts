import type { ComponentType } from "react";

/**
 * The shared challenge contract. A challenge is a self-contained component that knows nothing about the
 * story shell; the ChallengeFrame owns skipping, solutions, feedback, persistence and System Health.
 * Challenges can be added, removed or reordered by editing game/registry.ts only.
 */

export type FeedbackTone = "positive" | "negative" | "neutral";

export interface Feedback {
  tone: FeedbackTone;
  /** 1–2 sentences that explain the principle, not just "correct". */
  message: string;
}

export interface ChallengeResult {
  /** 0–1: how good the visitor's system decision was. Feeds System Health. */
  score: number;
  /** Shown in the feedback panel and announced. */
  feedback: Feedback;
  /** Optional numbers a spec card can show later (e.g. edits needed). */
  stats?: Record<string, number>;
}

export interface ChallengeProps {
  id: string;
  /** Call once the visitor has finished. */
  onComplete: (result: ChallengeResult) => void;
  /** Call if the challenge itself offers a way out (the frame also has its own Skip). */
  onSkip: () => void;
  /** Step-by-step feedback while playing; shown in the frame and announced politely. */
  onFeedback: (feedback: Feedback) => void;
  /** True once the visitor asked for the solution: the challenge plays or shows it. */
  solutionRevealed: boolean;
  /** Called by the challenge when its solution has finished playing. */
  onSolutionShown: (result: Omit<ChallengeResult, "score">) => void;
  /** Bumped on "Play again", so the challenge can reset its own state. */
  attempt: number;
}

export interface ChallengeDefinition {
  id: string;
  /** Share of System Health this challenge can contribute (weights sum to 1). */
  weight: number;
  Component: ComponentType<ChallengeProps>;
}

export type ChallengeStatus = "completed" | "solution" | "skipped";

export interface ChallengeRecord {
  status: ChallengeStatus;
  score: number;
  stats?: Record<string, number>;
  at: number;
}
