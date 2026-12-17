import { content } from "@/content";
import type { ChallengeRecord } from "./contract";

/**
 * System Health policy. Kept in one place because the numbers are a design decision (see README,
 * "Decisions for Lukas").
 */
export const HEALTH_POLICY = {
  /** Watching the solution still teaches the lesson, so it earns part of the credit. */
  solutionCredit: 0.5,
  /** Skipping never costs anything, it just doesn't add. */
  skipCredit: 0,
} as const;

/** Every challenge in the story, in order, with an equal share of System Health. */
export const challengeIds = content.chapters.flatMap((c) => (c.challenge ? [c.challenge.id] : []));
export const challengeWeight = 1 / challengeIds.length;

export function creditFor(record: ChallengeRecord | undefined): number {
  if (!record) return 0;
  if (record.status === "completed") return record.score;
  if (record.status === "solution") return Math.min(record.score, HEALTH_POLICY.solutionCredit);
  return HEALTH_POLICY.skipCredit;
}

export function systemHealth(records: Record<string, ChallengeRecord>): number {
  const total = challengeIds.reduce((sum, id) => sum + challengeWeight * creditFor(records[id]), 0);
  return Math.round(total * 100);
}

/** A spec card is earned once the lesson has been seen: by playing or by watching the solution. */
export const earnsCard = (record: ChallengeRecord | undefined) =>
  record?.status === "completed" || record?.status === "solution";
