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
  /** Heading over the numbered chapter tiles below the poster. */
  contents: "Ten chapters, one button",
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
