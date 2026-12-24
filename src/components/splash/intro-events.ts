/** Fired on window when the entry intro is gone (played, skipped or left out), so heavy work can start. */
export const INTRO_DONE = "aoc:intro-done";
/** sessionStorage key: the intro has played in this tab. Read by the head script in layout.tsx too. */
export const INTRO_SEEN_KEY = "aoc-intro-seen";
