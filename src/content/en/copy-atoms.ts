/** Chapter 4 interactive copy: "Spot the broken state". */
export const atomsCopy = {
  liveHeading: "1. Try the real button",
  liveIntro:
    "This is the button from the matrix, live. Hover it, Tab to it, press it, switch it to disabled or loading (Astryx’s Button calls these isDisabled and isLoading; loading stays focusable). One of its states is broken in the system.",
  liveLabel: "Save changes",
  loadingLabel: "Saving",
  disabledToggle: "Disabled",
  loadingToggle: "Loading",
  matrixHeading: "2. Flag the broken cell",
  matrixIntro:
    "Every state in both themes. Move through the grid with the arrow keys and press Enter, or click, on the cell that looks wrong.",
  matrixLabel: "Button state matrix: six states in two themes",
  themes: { light: "Light", dark: "Dark" },
  states: {
    default: "Default",
    hover: "Hover",
    focus: "Focus visible",
    active: "Pressed",
    disabled: "Disabled",
    loading: "Loading",
  },
  cellLabel: (state: string, theme: string, flagged: boolean) =>
    `${state}, ${theme} theme${flagged ? ", flagged as fine" : ""}`,
  /** The three rounds. Each round breaks one cell; "Play again" moves to the next. */
  rounds: [
    {
      state: "focus",
      theme: "light",
      name: "invisible focus ring",
      hint: "Try pressing Tab to reach the live button. Where does the keyboard focus go?",
      found:
        "Found it: the focus ring is missing. A mouse user never notices; a keyboard user loses their place on the page.",
      rule: "WCAG 2.4.7 Focus visible",
      fix: "Give focus-visible its own token (ring colour, width, offset) and never set outline: none without a replacement.",
    },
    {
      state: "disabled",
      theme: "dark",
      name: "unreadable disabled label",
      hint: "Switch the live button to disabled, then compare the disabled cells in both themes.",
      found:
        "Found it: in dark mode the disabled label almost disappears. Disabled buttons are exempt from contrast rules, but people still need to read what they can't do yet.",
      rule: "WCAG 1.4.3 Contrast, and the system's own rule: disabled is quieter, never invisible",
      fix: "Define disabled foreground and background per theme as tokens, and check them like every other pairing.",
    },
    {
      state: "loading",
      theme: "light",
      name: "loading state that changes width",
      hint: "Switch the live button to loading and watch its edges.",
      found:
        "Found it: the loading state shrinks the button. Everything next to it jumps, and the pointer is suddenly over something else.",
      rule: "WCAG 2.5.8 Target size, and stable layout during state changes",
      fix: "Keep the label in place (visually hidden) while the spinner shows, so the button keeps its width.",
    },
  ],
  wrongCell: (state: string, theme: string) =>
    `${state} in the ${theme.toLowerCase()} theme does what it should. Look for a state that hides, fades or moves something.`,
  beforeLabel: "Broken",
  afterLabel: "Fixed",
  ruleLabel: "Rule",
  fixLabel: "Fix in the system",
  done: (mistakes: number) =>
    `States are part of the component.${
      mistakes === 0
        ? " Straight to the broken cell."
        : ` ${mistakes} ${mistakes === 1 ? "cell" : "cells"} checked on the way, each one a state someone has to design.`
    }`,
  solutionResult: (name: string) => `The broken cell was the ${name}, shown here next to its fix.`,
  nextRound: "Play again to find a different broken state.",
} as const;
