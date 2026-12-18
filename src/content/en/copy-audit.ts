/** Chapter 1 interactive copy. */
export const auditCopy = {
  boardLabel: "Audit board: every button found in the product",
  boardHint:
    "Drag a button into the group it belongs to. Or select it (click, or Tab and Enter), then choose a group. The four groups are the four variants of Astryx’s Button.",
  foundOn: (screen: string) => `found on: ${screen}`,
  counter: (n: number) => `${n} ${n === 1 ? "variant" : "variants"}`,
  counterFrom: "14 variants",
  pileEmpty: "Every button is sorted.",
  groups: {
    primary: { name: "Primary", rule: "The one main action on a screen." },
    secondary: { name: "Secondary", rule: "The alternative next to a primary action." },
    ghost: { name: "Ghost", rule: "Low emphasis, no fill. Optional: only if a third level is needed." },
    destructive: { name: "Destructive", rule: "Deletes or can't be undone." },
  },
  moveHere: "Move here",
  moveLabel: (label: string, group: string) => `Move “${label}” to ${group}`,
  selectLabel: (label: string, screen: string, spec: string) => `${label}, found on ${screen}, ${spec}`,
  selected: (label: string) => `Selected “${label}”. Choose a group.`,
  empty: "Drop buttons here",
  wrong: (reason: string) => `Not that group. ${reason}`,
  merging: "Merging each group into one variant…",
  resultTitle: "Your button system",
  result: (n: number, mistakes: number) =>
    `14 variants → ${n}. ${
      mistakes === 0
        ? "Every call right first time."
        : `${mistakes} ${mistakes === 1 ? "button needed" : "buttons needed"} a second look.`
    } ${
      n === 4
        ? "You kept a ghost variant: worth it if the product really has three levels of emphasis."
        : "Three variants, with low-emphasis actions as secondary: the leanest set that still covers every case."
    }`,
  solutionResult:
    "14 variants → 3. Seven primaries that differed by accident, three secondaries, two low-emphasis buttons folded into secondary, and two destructive buttons merged into one.",
} as const;
