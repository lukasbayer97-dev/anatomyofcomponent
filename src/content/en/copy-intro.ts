/** Chapter 0 interactive copy. */
export const introCopy = {
  /** A plain-language primer for anyone new to design systems: the first row of chapter 00. */
  primer: {
    label: "New to design systems?",
    lead: "A design system is the shared kit a product team builds its screens from: the parts, the rules for using them, and the reasons behind both.",
    parts: [
      {
        title: "Foundations",
        text: "The basic choices: colour, spacing, type. Each is saved once under a name, such as 'brand colour', so every screen uses the same value.",
      },
      {
        title: "Components",
        text: "Reusable parts, from a single button to a whole filter dialog. Built and tested once, used everywhere.",
      },
      {
        title: "Guidelines",
        text: "When to use which part, and why. So a hundred people make the same call without a meeting.",
      },
    ],
    why: "The payoff: the product looks and works like one thing, teams ship faster, and a fix (say, better contrast) reaches every screen at once.",
    path: "This story builds one up from the smallest piece. Named values make a button, the button joins a text field, fields make a dialog, dialogs make a page.",
  },
  specimenLabel: "Continue",
  takeApart: "Take it apart",
  putTogether: "Put it back together",
  anatomyHeading: "The anatomy",
  tallyLabel: "The count",
  healthLabel: "Your progress",
  srAssembled: "The specimen: a primary button labelled Continue, with an arrow icon.",
  srExploded:
    "The button taken apart into four layers: focus ring, container, icon and label. Each layer has an annotation listing its specs.",
  anatomyIntro: "Four parts, each with its own rules. Hover or focus a label to see the tokens behind it.",
  layers: {
    ring: { name: "Focus ring", spec: "2px, 2px offset, only on keyboard focus" },
    container: { name: "Container", spec: "radius pill, padding 12 / 20, min height 48" },
    icon: { name: "Icon", spec: "20px, 8px gap, inherits label color" },
    label: { name: "Label", spec: "Host Grotesk, 16px, semibold" },
  },
  tallyHeading: "Count the decisions",
  tallyIntro: "Every row is a choice someone has to make, document and keep consistent.",
  tally: [
    {
      part: "Container",
      items: ["background × 5 states", "radius", "padding x", "padding y", "min height", "elevation"],
      count: 10,
    },
    {
      part: "Label",
      items: ["font family", "size", "weight", "line height", "color × 2", "casing", "wrapping"],
      count: 8,
    },
    { part: "Icon", items: ["size", "gap", "position", "color", "when to use one"], count: 5 },
    { part: "Focus ring", items: ["color", "width", "offset", "shape"], count: 4 },
    {
      part: "States",
      items: ["default", "hover", "focus-visible", "active", "disabled", "loading", "touch target"],
      count: 7,
    },
  ],
  tallyTotal: (n: number) => `${n} decisions`,
  tallyModes: "× 2 themes × 2 brands",
  tallyResult: (n: number) => `${n} values to get right, for one button.`,
  tallyAfter:
    "And that's before German copy, 200% zoom or the next component. Without a system, every team makes these calls again, slightly differently.",
  healthHeading: "Your System Health",
  healthBody:
    "As you go, you'll make the decisions I make at work. Good system decisions raise System Health. It starts where every product starts: at 0%.",
  cardsBody:
    "Each chapter you finish adds a spec card to your collection. At the end, the cards come together into a summary of the system you built.",
  start: "Start with chapter 1",
} as const;
