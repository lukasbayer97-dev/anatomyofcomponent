/** Chapter 6 interactive copy: "German stress test". */
export const organismsCopy = {
  languageLabel: "Dialog language",
  english: "English",
  german: "Deutsch",
  intro:
    "The filter dialog is built from Astryx parts (Dialog, a TextInput, Tokens, two Buttons) and was designed in English. Switch it to German, then click every spot that breaks. With the keyboard: Tab to a part of the dialog and press Enter.",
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
      name: "Filter token",
      en: "Overdue only",
      de: "Nur überfällige Bestellungen",
      broken: true,
      fix: "Tokens grow with their text and may wrap to two lines. A fixed height cuts the second line off.",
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
  solutionResult:
    "The label truncated, the token cut its second line and the button clipped its text: each fixed by letting the component grow with its content. Then one rule for address, Sie everywhere, written into the system.",
  remaining: (n: number) => `${n} still to find.`,

  /** Step 2: the form of address. Opens once the three layout breakages are fixed. */
  addressHeading: "2. Du or Sie?",
  addressIntro:
    "The dialog fits now, but read what it says. Three teams wrote its messages, and they address the user differently: du is informal, Sie is formal. The users are purchasing teams at business customers.",
  addressLocked: "Fix the three layout breakages first; then the dialog's messages come up here.",
  messagesLabel: "The dialog's messages",
  mixedTag: (form: string) => `Uses ${form}`,
  messages: [
    {
      where: "No results",
      team: "Orders team",
      du: "Keine Bestellungen gefunden. Passe deine Filter an.",
      sie: "Keine Bestellungen gefunden. Passen Sie Ihre Filter an.",
      mixed: "du",
    },
    {
      where: "Reset filters",
      team: "Platform team",
      du: "Willst du alle Filter zurücksetzen?",
      sie: "Möchten Sie alle Filter zurücksetzen?",
      mixed: "sie",
    },
    {
      where: "Loading failed",
      team: "Supplier team",
      du: "Das hat nicht geklappt. Versuch es noch einmal.",
      sie: "Das hat nicht geklappt. Bitte versuchen Sie es noch einmal.",
      mixed: "du",
    },
  ],
  ruleLabel: "Which rule goes into the system?",
  rules: [
    {
      id: "sie",
      label: "Sie, everywhere",
      detail: "One rule in the system's content guidelines, followed by every component string.",
      tone: "positive",
      result:
        "One form, written down once: every message now says Sie. For purchasing teams at business customers, Sie is the expected default; a consumer brand might choose du. Either way, it's one decision for the whole product, not one per screen.",
    },
    {
      id: "du",
      label: "Du, everywhere",
      detail: "One rule in the system's content guidelines, followed by every component string.",
      tone: "neutral",
      result:
        "Consistent, which is the main point: every message now says du. For a formal B2B audience it's a bold choice, and it has to be a brand decision, made once, not a translator's guess.",
    },
    {
      id: "team",
      label: "Each team decides",
      detail: "Whatever fits the screen and the team's taste.",
      tone: "neutral",
      result:
        "That's how the dialog got here: three teams, two forms, one dialog. Users notice the switch mid-task. Address is a product decision; it belongs in the system once, so every component speaks the same way.",
    },
  ],
  done: (wrong: number, rule: string) =>
    `All three breakages fixed${rule === "team" ? ", but the dialog still mixes du and Sie" : ", and the dialog speaks one way"}.${
      wrong === 0
        ? ""
        : ` ${wrong} ${wrong === 1 ? "part" : "parts"} checked that were fine: worth checking too.`
    }`,
} as const;
