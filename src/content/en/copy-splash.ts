/** The splash screen in front of Chapter 0. */
export const splashCopy = {
  title: "Anatomy of a Component",
  /**
   * The title re-sets itself through these line breaks: same words, different layout, the way one
   * component survives every screen it lands on.
   */
  layouts: [
    [
      ["Anatomy", "of"],
      ["a", "Component"],
    ],
    [["Anatomy", "of", "a", "Component"]],
  ],
  byline: "An interactive Design System story by Lukas Bayer.",
  /**
   * The entry, about four and a half seconds, once per visit: the title's two words spin in alternating rings, the rings
   * settle into the page grid as ten tiles spelling "anatomy ◆ of", those lift away onto "component ◆", and those lift
   * away to uncover the home page.
   */
  intro: {
    /** The rings alternate: "component" on the solid ones, "anatomy" on the outlined ones between. */
    rings: ["component", "anatomy"],
    /** The two tile grids, in order, ten tiles each (five by two); null is the chapter shape, a square diamond. */
    grids: [
      ["a", "n", "a", "t", "o", "m", "y", null, "o", "f"],
      ["c", "o", "m", "p", "o", "n", "e", "n", "t", null],
    ] as (string | null)[][],
    skip: "Skip intro",
  },
  start: "Start the story",
  /** The contents, treated as a section of its own, built like a chapter opener. */
  contents: "Ten chapters, one component",
  contentsLabel: "Contents",
  contentsPromise:
    "Big products are built from small, reusable parts that fit together. Each chapter is one step in the growth of a button, from a single atom to a full product page.",
  /** The scope, in plain words: what this is, who it's for, how to read it. */
  scopeLabel: "About this story",
  scope: [
    {
      title: "What this is",
      text: "A short, playable story about design systems: the shared set of parts, rules and decisions a product team builds its screens from. We follow one button from a single part to a whole page.",
    },
    {
      title: "Who it's for",
      text: "Designers, developers and product people who work with a design system, or are about to, and anyone who wants to see how I think about one. No prior knowledge needed.",
    },
    {
      title: "How to read it",
      text: "Ten chapters, each with its own colour. Play the small challenges, or just scroll and read: both paths reach the end.",
    },
  ],
} as const;
