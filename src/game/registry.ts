import type { ChallengeDefinition } from "./contract";
import { challengeWeight } from "./policy";
import { MergeChallenge } from "@/chapters/audit/MergeChallenge";
import { GridChallenge } from "@/chapters/foundations/GridChallenge";
import { RebrandChallenge } from "@/chapters/tokens/RebrandChallenge";

/**
 * Playable challenges, by id. A chapter whose challenge isn't registered here renders its written spec
 * instead. Adding a challenge = build a component against ChallengeProps and add one line.
 */
export const challengeRegistry: Partial<Record<string, ChallengeDefinition>> = {
  "merge-the-mess": { id: "merge-the-mess", weight: challengeWeight, Component: MergeChallenge },
  "on-the-grid": { id: "on-the-grid", weight: challengeWeight, Component: GridChallenge },
  "survive-the-rebrand": { id: "survive-the-rebrand", weight: challengeWeight, Component: RebrandChallenge },
};
