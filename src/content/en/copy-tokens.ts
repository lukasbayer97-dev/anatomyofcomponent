/** Chapter 3 interactive copy. */
export const tokensCopy = {
  tiers: {
    heading: "One decision, three names",
    intro:
      "Follow the button's background down through the tiers. Each tier only points at the one below it, and each answers a different question.",
    primitive: { label: "Primitive", question: "What values exist?" },
    semantic: { label: "Semantic", question: "What is this value for?" },
    component: { label: "Component", question: "Where is it used?" },
  },
  flow: {
    heading: "Change a primitive, watch it flow",
    intro:
      "This is the live system. Pick a new value for the primitive at the bottom of the button's chain and watch it travel up through every tier. Then switch brand and theme: the chain re-routes, the button never changes its code.",
    theme: "Theme",
    brand: "Brand",
    light: "Light",
    dark: "Dark",
    cobalt: "Cobalt",
    ember: "Ember",
    editing: (name: string) => `Editing ${name}`,
    pickColor: "Custom color",
    presets: "Try another primitive value",
    reset: "Reset value",
    blastRadius: (semantic: number, component: number) =>
      `Changing this one primitive changes ${semantic} semantic and ${component} component tokens.`,
    contrast: "Label on background",
    contrastPass: (ratio: string) => `${ratio}: passes WCAG AA for text`,
    contrastFail: (ratio: string) =>
      `${ratio}: fails WCAG AA for text. A primitive change can break contrast everywhere it flows, which is why contrast is checked per token pairing.`,
    result: "Result",
    alsoUses: "Also uses this chain",
    link: "View invoice",
    button: "Approve order",
    inspectHint: "Hover or focus the button to inspect its tokens.",
    previewLabel: "Live preview",
  },
  rebrand: {
    briefLabel: "Message from marketing",
    brief: "We're launching the new brand next week. Primary blue becomes Ember everywhere:",
    hardTitle: "Hard-coded",
    tokenTitle: "On tokens",
    valuesLabel: "brand values changed",
    aliasLabel: "alias changed",
    previewLabel: (side: string, n: number, total: number) =>
      `${side} order screen preview: ${n} of ${total} brand values updated.`,
    replaceAll: "Replace all",
    searchResults: "Search results: brand-colored lines in the codebase",
    fix: "Fix",
    fixLabel: (file: string, line: number) => `Fix line ${line} in ${file}`,
    updated: "Updated",
    changedTo: "Changed: ",
    fastForward: (n: number) => `You get the idea. Fast-forward the remaining ${n}`,
    aliasLegend: "Brand alias",
    pointAt: "Point the brand alias at:",
    blueRamp: "blue ramp",
    emberRamp: "ember ramp",
    afterFind: (replaced: number, left: number) =>
      `Find & replace changed ${replaced} values. ${left} brand values are still blue: they were typed differently (lowercase, rgb(), a hover shade, a near-miss). Can you spot them on the screen?`,
    missed: (why: string, left: number) => `Find & replace missed this one: ${why}. ${left} to go.`,
    hardDone: (tokensDone: boolean) =>
      tokensDone
        ? "Hard-coded screen rebranded."
        : "Hard-coded screen rebranded, line by line. Now try the version on tokens.",
    fastForwarded: (n: number, tokensDone: boolean) =>
      `Fast-forwarded ${n} more edits.${tokensDone ? "" : " Now try the version on tokens."}`,
    tokensDone: (hardDone: boolean) =>
      hardDone
        ? "One edit, and the whole screen followed."
        : "One edit, and the whole screen followed, including the hover states and the email you can't see. Now try the hard-coded one.",
    result: (values: number, files: number) =>
      `Rebranded both. Hard-coded: ${values} values in ${files} files, after a search that missed almost half of them. Tokens: 1 alias in 1 file.`,
    compareTitle: "What the rebrand cost",
    compareHard: (values: number, files: number) => `${values} values in ${files} files`,
    compareTokens: "1 alias in 1 file",
  },
} as const;
