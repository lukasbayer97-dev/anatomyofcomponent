/** Chapter 6 interactive copy: "German stress test". */
export const organismsCopy = {
  languageLabel: "Dialog language",
  english: "English",
  german: "Deutsch",
  intro:
    "The filter dialog was designed in English. Switch it to German, then click every spot that breaks. With the keyboard: Tab to a part of the dialog and press Enter.",
  dialogLabel: "Filter dialog specimen",
  foundList: "Flagged",
  noneYet: "Nothing flagged yet.",
  regions: {
    title: {
      name: "Dialog title",
      en: "Filter orders",
      de: "Bestellungen filtern",
      broken: false,
    },
    label: {
      name: "Field label",
      en: "Supplier rating",
      de: "Lieferantenbewertungen",
      broken: true,
      fix: "Labels wrap; they never truncate. Long compound words need room, or hyphenation with the right language set.",
    },
    chip: {
      name: "Filter chip",
      en: "Overdue only",
      de: "Nur überfällige Bestellungen",
      broken: true,
      fix: "Chips grow with their text and may wrap to two lines. A fixed height cuts the second line off.",
    },
    primary: {
      name: "Primary button",
      en: "Apply",
      de: "Filtereinstellungen übernehmen",
      broken: true,
      fix: "Buttons must allow wrapping or grow; never fix their width to the English label.",
    },
    cancel: {
      name: "Cancel button",
      en: "Cancel",
      de: "Abbrechen",
      broken: false,
    },
  },
  otherChip: { en: "Open", de: "Offen" },
  fieldValue: "Northwind",
  regionLabel: (name: string, text: string) => `${name}: ${text}`,
  inEnglish: "In English everything fits, because that's the language it was designed in. Switch to German.",
  fine: (name: string) =>
    `The ${name.toLowerCase()} holds up in German. Look for text that's cut off or squeezed.`,
  already: (name: string) => `The ${name.toLowerCase()} is already flagged and fixed.`,
  done: (wrong: number) =>
    `All three breakages found and fixed. The dialog now survives the longest real copy.${
      wrong === 0
        ? ""
        : ` ${wrong} ${wrong === 1 ? "part" : "parts"} checked that were fine: worth checking too.`
    }`,
  solutionResult:
    "The label truncated, the chip cut its second line and the button clipped its text. Each fixed by letting the component grow with its content.",
  remaining: (n: number) => `${n} still to find.`,
} as const;
