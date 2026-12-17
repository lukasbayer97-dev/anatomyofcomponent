/** Chapter 2 interactive copy. */
export const foundationsCopy = {
  spacingHeading: "1 · Snap to the scale",
  spacingIntro:
    "This card was built by eye. Move each gap onto the spacing scale. The sliders only stop on scale steps. Related things should sit closer together than separate groups.",
  colorHeading: "2 · Pick the secondary text color",
  colorIntro:
    "The supplier details need a quieter color than the title. Pick one that's still readable: body text needs at least 4.5:1 against its background.",
  gaps: {
    padding: { label: "Card padding", hint: "the space around everything" },
    titleMeta: { label: "Title → details", hint: "one group: they belong together" },
    metaBody: { label: "Details → description", hint: "a new paragraph" },
    bodyActions: { label: "Description → actions", hint: "a separate group" },
    buttonGap: { label: "Between buttons", hint: "two siblings" },
  },
  offScale: "off scale",
  onScale: (token: string) => `on scale · ${token}`,
  rhythmOk: "rhythm works",
  rhythmHint: {
    padding: "Padding should give the content room: 16 to 32px.",
    titleMeta: "A title and its details are one group: keep them tight, 4 or 8px.",
    metaBody: "A new paragraph needs a clear but small break: 12 or 16px.",
    bodyActions: "Actions are a separate group: give them more room than the text above, 20 to 32px.",
    buttonGap: "Sibling buttons sit close: 8 or 12px.",
  },
  snapped: (from: number, to: number, token: string) => `${from}px snapped to ${to}px (${token}).`,
  sliderValue: (px: number, token: string | null) =>
    token ? `${px} pixels, ${token}` : `${px} pixels, off scale`,
  swatchLabel: (name: string, ratio: string, verdict: string) => `${name}, ${ratio}, ${verdict}`,
  verdict: { aaa: "passes AAA", aa: "passes AA", large: "large text only", fail: "fails" },
  colorPass: (name: string, ratio: string) =>
    `${name} on white is ${ratio}: readable body text that still steps back behind the title.`,
  colorFail: (name: string, ratio: string) =>
    `${name} on white is only ${ratio}. It looks quiet and elegant on a good monitor, and unreadable for many people everywhere else.`,
  colorLarge: (name: string, ratio: string) =>
    `${name} is ${ratio}: enough for large headings (3:1), not for body text (4.5:1).`,
  colorAAA: (name: string, ratio: string) =>
    `${name} is ${ratio}: very readable, though so dark it barely steps back from the title. A fine choice, just a strong one.`,
  card: {
    title: "Northwind Components",
    meta: "Supplier · Hamburg · 42 open orders",
    body: "Delivers fasteners and small parts. Average delivery time 3.2 days, rated 4.6 by the purchasing team.",
    primary: "Open supplier",
    secondary: "Message",
  },
  specimenLabel: (gaps: string) => `Supplier card preview. Gaps: ${gaps}.`,
  done: (failed: number) =>
    `Every gap is on the scale and the details are readable.${
      failed === 0
        ? ""
        : ` ${failed} ${failed === 1 ? "color" : "colors"} didn't pass on the way, which is exactly why the ratio is shown and not guessed.`
    }`,
  solutionResult:
    "Padding 24, title → details 4, details → description 12, description → actions 24, buttons 8, and neutral-600 at 5.25:1 for the details.",
} as const;
