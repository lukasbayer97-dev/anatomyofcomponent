/**
 * Content model. All visitor-facing copy lives in content/<locale>/ so a German locale can be added
 * without touching layout or challenge code.
 */

/** A paragraph of copy, or a visible placeholder for a real story only Lukas can tell. */
export type Block = string | { todo: string };

export type ChapterId =
  | "intro"
  | "audit"
  | "foundations"
  | "tokens"
  | "atoms"
  | "molecules"
  | "organisms"
  | "templates"
  | "living"
  | "outro";

/** Wayfinding colors: one per token tier and atomic level (see tokens/semantic/color.*.json). */
export type Wayfinding =
  "primitive" | "semantic" | "component" | "atom" | "molecule" | "organism" | "template" | "annotation";

export interface ChallengeSpec {
  id: string;
  title: string;
  /** What the visitor is asked to do, in one sentence. */
  goal: string;
  /** How it is played with a pointer. */
  interaction: string;
  /** The equivalent without a pointer. Every challenge needs one. */
  keyboard: string;
  /** What success feedback teaches. */
  success: string;
  /** What "Show me the solution" reveals. */
  solution: string;
  /** The principle, shown after any answer (1–2 sentences). */
  explanation: string;
  /** How Lukas handled this at work. */
  inPractice: Block;
  card: { title: string; summary: string };
}

export interface Chapter {
  id: ChapterId;
  number: number;
  /** Short title, e.g. "Design tokens". */
  title: string;
  /** One-line promise: what the visitor gets from this chapter. */
  promise: string;
  accent: Wayfinding;
  status: "built" | "stub";
  /** Where am I in the story: Lukas's moment at work. */
  beat: Block[];
  /** What am I learning: the one concept. */
  lesson: { title: string; body: Block[] };
  /** Why does it matter. */
  why: Block;
  challenge?: ChallengeSpec;
  /** Open questions or gaps found in the brief for this chapter. */
  flags?: string[];
}
