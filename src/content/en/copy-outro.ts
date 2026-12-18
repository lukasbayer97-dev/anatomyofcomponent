import type { Block } from "../types";

/** The outro's landing: the final product page every chapter contributed a part to. */
export const outroCopy = {
  label: "The final page",
  heading: "Your system, assembled",
  intro:
    "Every chapter left one part of this page behind. One slot is still open: the primary action. Keep scrolling and the button lands in it.",
  pageLabel: "The final product page, built from the parts of every chapter",
  slot: "Primary action",
  waiting: "One slot left open.",
  landed: "Shipped. One button, a whole system.",
  status: {
    completed: "Your call",
    solution: "Seen in the solution",
    none: "System default",
  },
  summary: (own: number, total: number) => `${own} of ${total} parts are your own calls.`,
  announce: (own: number, total: number, health: number) =>
    `The button landed. Your system is assembled: ${own} of ${total} parts are your own calls, and System Health is ${health}%.`,
  healthLabel: "System Health",
  backToTop: "Back to the start",
  contact: {
    todo: "The final link to your portfolio and a contact method (email or LinkedIn). Please supply the URLs.",
  } as Block,
};
