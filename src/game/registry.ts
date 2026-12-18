import type { ChallengeDefinition } from "./contract";
import { challengeWeight } from "./policy";
import { MergeChallenge } from "@/chapters/audit/MergeChallenge";
import { GridChallenge } from "@/chapters/foundations/GridChallenge";
import { RebrandChallenge } from "@/chapters/tokens/RebrandChallenge";
import { StateChallenge } from "@/chapters/atoms/StateChallenge";
import { AssembleChallenge } from "@/chapters/molecules/AssembleChallenge";
import { StressChallenge } from "@/chapters/organisms/StressChallenge";
import { CoverageChallenge } from "@/chapters/templates/CoverageChallenge";
import { GovernanceChallenge } from "@/chapters/living/GovernanceChallenge";

/**
 * Playable challenges, by id. A chapter whose challenge isn't registered here renders its written spec
 * instead. Adding a challenge = build a component against ChallengeProps and add one line.
 */
export const challengeRegistry: Partial<Record<string, ChallengeDefinition>> = {
  "merge-the-mess": { id: "merge-the-mess", weight: challengeWeight, Component: MergeChallenge },
  "on-the-grid": { id: "on-the-grid", weight: challengeWeight, Component: GridChallenge },
  "survive-the-rebrand": { id: "survive-the-rebrand", weight: challengeWeight, Component: RebrandChallenge },
  "spot-the-broken-state": {
    id: "spot-the-broken-state",
    weight: challengeWeight,
    Component: StateChallenge,
  },
  "assemble-it": { id: "assemble-it", weight: challengeWeight, Component: AssembleChallenge },
  "german-stress-test": { id: "german-stress-test", weight: challengeWeight, Component: StressChallenge },
  "build-with-what-you-have": {
    id: "build-with-what-you-have",
    weight: challengeWeight,
    Component: CoverageChallenge,
  },
  "governance-call": { id: "governance-call", weight: challengeWeight, Component: GovernanceChallenge },
};
