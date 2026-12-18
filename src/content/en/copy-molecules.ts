/** Chapter 5 interactive copy: "Assemble it". */
export const moleculesCopy = {
  partsHeading: "1. Put the field together",
  partsIntro:
    "Four atoms, four slots, after Astryx’s Field: label, description, input, status. Drag a part onto its slot, or select it and choose “Place here”. The order is how a screen reader and a scanning eye meet the field.",
  partsLabel: "Parts",
  slotsLabel: "Text field slots",
  slots: [
    { id: "label", name: "1. Names the field" },
    { id: "hint", name: "2. Helps before you type" },
    { id: "input", name: "3. Takes the value" },
    { id: "error", name: "4. Explains what went wrong" },
  ],
  parts: {
    label: { name: "Label", sample: "Order number" },
    input: { name: "Input", sample: "4001234" },
    hint: { name: "Description", sample: "8 digits, printed on the invoice" },
    error: { name: "Error status", sample: "(chosen in step 2)" },
  },
  placeHere: "Place here",
  placeHereLabel: (part: string, slot: string) => `Place ${part} in slot ${slot}`,
  selected: (part: string) => `${part} selected. Choose a slot and press “Place here”.`,
  placed: {
    label:
      "The label goes first and stays visible: a placeholder that disappears while you type is not a label.",
    input: "The input follows its description, close enough to the label that the three read as one thing.",
    hint: "The description sits between label and input, where it is read before anyone types, and is read out with the input.",
    error: "The error sits where the eye already is, under the input, and is read out with it too.",
  },
  wrongSlot: (part: string, slot: string) =>
    `${part} doesn't do the job of “${slot}”. Each atom has one job in the molecule.`,
  wiringHeading: "How the parts are wired",
  wiring: [
    {
      from: "label",
      to: "input",
      attr: "for / id",
      why: "clicking the label focuses the input; the input has a name",
    },
    {
      from: "input",
      to: "hint",
      attr: "aria-describedby",
      why: "the description is read when the input gets focus",
    },
    {
      from: "input",
      to: "error",
      attr: "aria-describedby + aria-invalid",
      why: "the error is read, and the input says it's invalid",
    },
  ],
  messageHeading: "2. Choose the error message",
  messageIntro: "Someone typed 4001234. Which message helps them most?",
  messages: [
    {
      id: "vague",
      text: "Invalid input.",
      why: "True, and no help: it doesn't say what's wrong or what to do.",
    },
    {
      id: "code",
      text: "Error 422: ORDER_NO_FORMAT",
      why: "That's the system talking to itself. Error codes belong in the logs, not in front of the person.",
    },
    {
      id: "helpful",
      text: "Order numbers have 8 digits, like 40012345. Check the number on the invoice.",
      why: "Says what happened and how to fix it, in the user's words, with an example.",
    },
  ],
  best: "helpful",
  fieldLabel: "Assembled text field preview",
  done: (mistakes: number) =>
    `The molecule is wired: label, description, input and error status each do one job and announce themselves together.${
      mistakes === 0 ? "" : ` ${mistakes} ${mistakes === 1 ? "move" : "moves"} corrected on the way.`
    }`,
  solutionResult:
    "Label, description, input, error status, in that order (Astryx’s Field), wired with for/id and aria-describedby, and the error says how to fix it.",
} as const;
