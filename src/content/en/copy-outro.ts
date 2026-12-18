type Stats = Record<string, number>;

/** The outro's landing: the final product page every chapter contributed a part to. */
export const outroCopy = {
  label: "The final page",
  heading: "Your system, assembled",
  intro:
    "Every chapter left one part of this page behind. One slot is still open: the primary action. Keep scrolling and the button takes its place.",
  pageLabel: "The final product page, built from the parts of every chapter",
  slot: "Primary action",
  /** The label on the finished button in the open slot (decorative). */
  shipped: "Shipped",
  waiting: "One slot left open.",
  landed: "Shipped. One button, a whole system.",
  status: {
    completed: "Your call",
    solution: "Seen in the solution",
    none: "System default",
  },
  /**
   * The decision each part carries, in words, from the stats its challenge saved (played or solution).
   * Parts without a record, or whose chapter is not playable yet, show their spec card's default instead.
   */
  choice: {
    "merge-the-mess": (s: Stats) =>
      s.variantsAfter === undefined
        ? undefined
        : `${s.variantsBefore ?? 14} found, ${s.variantsAfter} kept: ${
            s.variantsAfter === 4
              ? "primary, secondary, ghost, destructive"
              : "primary, secondary, destructive"
          }.`,
    "on-the-grid": (s: Stats) =>
      s.ratio === undefined
        ? undefined
        : `4 pt spacing scale, secondary text at ${s.ratio.toFixed(2)}:1${
            s.failedPicks ? `, after ${s.failedPicks} failing ${s.failedPicks === 1 ? "pick" : "picks"}` : ""
          }.`,
    "survive-the-rebrand": (s: Stats) =>
      s.hardValues === undefined
        ? undefined
        : `${s.hardValues} hard-coded values in ${s.hardFiles} files, replaced by ${s.tokenEdits} alias edit.`,
    "spot-the-broken-state": (s: Stats) =>
      s.round === undefined
        ? undefined
        : `Found the ${["invisible focus ring", "unreadable disabled label", "loading state that changes width"][s.round] ?? "broken state"}${
            s.mistakes ? ` after checking ${s.mistakes} working ${s.mistakes === 1 ? "cell" : "cells"}` : ""
          }.`,
    "assemble-it": (s: Stats) =>
      s.mistakes === undefined
        ? undefined
        : `Label, description, input and error status wired, and an error that says how to fix it${
            s.mistakes ? `, ${s.mistakes} ${s.mistakes === 1 ? "move" : "moves"} corrected` : ""
          }.`,
    "german-stress-test": (s: Stats) =>
      s.found === undefined
        ? undefined
        : `${s.found} German breakages fixed: label, chip and button.${
            // address is the index of the rule in copy-organisms (0 Sie, 1 du, 2 each team).
            s.address === 0
              ? " Sie, everywhere."
              : s.address === 1
                ? " Du, everywhere."
                : s.address === 2
                  ? " Du or Sie left to each team."
                  : ""
          }`,
    "build-with-what-you-have": (s: Stats) =>
      s.coverage === undefined ? undefined : `${s.coverage}% system coverage.`,
    "governance-call": (s: Stats) =>
      s.accepted === undefined
        ? undefined
        : `3 requests: ${s.accepted} accepted, ${s.adapted} adapted, ${s.local} kept local.`,
  } as Partial<Record<string, (stats: Stats) => string | undefined>>,
  summary: (own: number, total: number) => `${own} of ${total} parts are your own calls.`,
  announce: (own: number, total: number, health: number) =>
    `The button landed. Your system is assembled: ${own} of ${total} parts are your own calls, and System Health is ${health}%.`,
  healthLabel: "System Health",
  backToTop: "Back to the start",
  /** The way out: the rest of Lukas's portfolio. */
  portfolio: {
    text: "This was one component. The rest of my work, and how to reach me, is on my portfolio.",
    label: "See my portfolio",
    href: "https://lukasbayer97.com/",
  },
};
