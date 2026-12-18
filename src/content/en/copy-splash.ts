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
  start: "Start the story",
  /** The entry animation's skip button. */
  skipIntro: "Skip intro",
  /** The contents, treated as a section of its own, built like a chapter opener. */
  contents: "Ten chapters, one button",
  contentsLabel: "Contents",
  contentsPromise:
    "Each chapter is one step in the button's growth, from a single atom to a full product page.",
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
  /**
   * Phrases for the type field, one per scene. Each scene is set in one chapter's color, in story order, so
   * the splash previews the whole palette.
   */
  phrases: [
    "ANATOMY",
    "COMPONENT",
    "GRID",
    "OF",
    "TOKEN",
    "ANATOMY OF A COMPONENT",
    "MOLECULE",
    "ANATOMY OF",
    "A COMPONENT",
    "ANATOMY OF",
    "ANATOMY OF A COMPONENT",
  ],
} as const;
