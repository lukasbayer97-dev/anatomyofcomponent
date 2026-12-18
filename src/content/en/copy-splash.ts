/** The splash screen in front of Chapter 0. */
export const splashCopy = {
  title: "Anatomy of a Component",
  /**
   * The title re-sets itself through these line breaks: same words, different layout, the way one
   * component survives every screen it lands on.
   */
  layouts: [
    [["Anatomy"], ["of"], ["a"], ["Component"]],
    [
      ["Anatomy", "of"],
      ["a", "Component"],
    ],
    [["Anatomy", "of", "a", "Component"]],
  ],
  byline:
    "An interactive story by Lukas Bayer. One button grows from a single atom into a full product page.",
  start: "Start the story",
  /** The entry animation's skip button. */
  skipIntro: "Skip intro",
  /** The contents, treated as a section of its own, built like a chapter opener. */
  contents: "Ten chapters, one button",
  contentsLabel: "Contents",
  contentsPromise:
    "Each chapter is one step in the button's growth, from a single atom to a full product page.",
  contentsHowLabel: "How to read it",
  contentsHow:
    "Every chapter has its own colour and shape, all the way through, so you always know where you are. Play the challenges or skim the story: both paths reach the end.",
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
