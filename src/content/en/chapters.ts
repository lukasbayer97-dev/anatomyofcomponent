import type { Chapter } from "../types";

/**
 * Chapter copy, in story order. Built chapters render their own interactive pieces; stub chapters render
 * this content plus a written spec of the challenge that will replace it.
 *
 * Rule: never invent Lukas's experiences. Anything that needs a real story is a `{ todo }` block, which
 * renders as a visible placeholder.
 */
export const chapters: Chapter[] = [
  {
    id: "intro",
    number: 0,
    title: "One button, a hundred decisions",
    promise: "Take a single button apart and see how much of a product is hiding inside it.",
    accent: "annotation",
    status: "built",
    beat: [
      "Every design system I've worked on started with a question that sounded too small to matter: what should a button look like?",
      {
        todo: "The moment you realised a 'simple' button was actually a system problem. One or two sentences, ideally a real (anonymised) product.",
      },
    ],
    lesson: {
      title: "A component is a bundle of decisions",
      body: [
        "Color, size, spacing, type, radius, every state, every theme, every language. A button looks like one thing, but it's dozens of small choices that every other screen inherits.",
        "This story follows one button as it grows from a single atom into a full product page. At each step you make the same calls I make at work.",
      ],
    },
    why: "If those decisions aren't made once, on purpose, they get made a hundred times, by accident.",
  },
  {
    id: "audit",
    number: 1,
    title: "The mess",
    promise: "Before you design a system, count what you already have.",
    accent: "atom",
    status: "built",
    beat: [
      "I once found 14 different buttons in a single product.",
      {
        todo: "Context for the 14 buttons: what kind of product (anonymised), how you discovered them, and how the team reacted when they saw them side by side.",
      },
    ],
    lesson: {
      title: "The UI audit",
      body: [
        "An audit (or inventory) collects every instance of a pattern in a product and puts them next to each other. Differences that are invisible across ten screens become obvious on one board.",
        "The goal isn't to delete everything. It's to tell the intentional differences (a destructive action really should look different) from the accidental ones (three slightly different blues).",
      ],
    },
    why: "An audit turns 'we should have a design system' into evidence a team can act on, and it tells you what the system actually needs to cover.",
    challenge: {
      id: "merge-the-mess",
      title: "Merge the mess",
      goal: "Sort the 14 buttons from one product by what they're for. Each group then merges into a single variant.",
      interaction:
        "Drag each button into Primary, Secondary, Tertiary or Destructive. A live counter shows '14 variants → n'. When every button is sorted, each group collapses into one system variant.",
      keyboard:
        "Select a button with Tab and Enter (or a click), then press 'Move here' on a group. Dragging is never required.",
      success:
        "Each placement explains which differences were intentional and which were accidental. A wrong group says why and leaves the button where it was. Low-emphasis buttons may go to Secondary or Tertiary: 3 or 4 variants are both valid.",
      solution:
        "Sorts every remaining button into the leanest set (Primary, Secondary, Destructive) and merges them.",
      explanation:
        "Not every difference is a bug. The audit's job is to separate meaning (keep it, name it) from drift (merge it).",
      inPractice: {
        todo: "How you ran the audit (screenshots on a board? a spreadsheet? a Figma page?) and which of the 14 you kept as real variants.",
      },
      card: { title: "Button inventory", summary: "14 found, 3 kept: primary, secondary, destructive." },
    },
    flags: [
      "The challenge accepts 3 or 4 variants (low-emphasis buttons can be Secondary or Tertiary), as recommended in the README. If you want 3 to be the only right answer, change acceptedGroups in chapters/audit/mess-data.ts.",
    ],
  },
  {
    id: "foundations",
    number: 2,
    title: "Foundations",
    promise: "Color, type, space, shape and motion: the raw ingredients, chosen on purpose.",
    accent: "primitive",
    status: "built",
    beat: [
      {
        todo: "A moment where the foundations were missing or wrong: e.g. a spacing scale nobody followed, or a brand color that failed contrast on white.",
      },
    ],
    lesson: {
      title: "Foundations are the raw ingredients",
      body: [
        "Before there are components, there are foundations: a color palette, a type scale, a spacing scale, radii, elevation and motion. They're the limited set of values everything else is allowed to use.",
        "A good scale is small and has a rule. Ours uses a 4 pt base: every gap is 4, 8, 12, 16, 24, 32… Text colors are chosen by contrast ratio, not by eye.",
      ],
    },
    why: "Constraints make consistency the default. When the only spacing values are on the scale, layouts line up without anyone trying.",
    challenge: {
      id: "on-the-grid",
      title: "On the grid",
      goal: "Move a card's five gaps onto the 4 pt spacing scale, then pick a secondary text color that passes contrast.",
      interaction:
        "A supplier card built by eye, with each gap drawn as a red-line measurement (7px, 13px, 22px…). Each gap has a slider that only stops on scale steps, so it snaps. A gap counts once it's on the scale and keeps related items closer than separate groups. Then pick the details' color from five swatches, each labelled with its actual contrast ratio.",
      keyboard:
        "Each gap is a slider: arrow keys and Page Up/Down move one scale step, Home and End jump to the ends. The swatches are a radio group whose names include the ratio and verdict.",
      success:
        "A gap snaps with a short spring and shows its token (space-4 = 16px). A gap that's on the scale but breaks the rhythm gets a hint. Each color shows its ratio and what it's good for: '5.25:1, readable body text'.",
      solution:
        "Snaps every gap to its intended step (24 / 4 / 12 / 24 / 8) and picks neutral-600 at 5.25:1.",
      explanation:
        "A scale is only useful if it's the only option. And contrast is a number, not a feeling: 4.5:1 for body text, 3:1 for large text and UI.",
      inPractice: {
        todo: "How you introduced a spacing scale or contrast rules to a team, and what changed afterwards.",
      },
      card: { title: "Foundations", summary: "4 pt spacing scale and AA contrast for every text pairing." },
    },
  },
  {
    id: "tokens",
    number: 3,
    title: "Design tokens",
    promise: "Name a decision once, and every screen follows it.",
    accent: "semantic",
    status: "built",
    beat: [
      "Sooner or later, every product hears the same sentence: 'We're updating the brand color.'",
      {
        todo: "A real (anonymised) rebrand or theming request you handled: what was asked, and how long it would have taken without tokens.",
      },
    ],
    lesson: {
      title: "Three tiers: primitive, semantic, component",
      body: [
        "A design token is a named decision. Primitives say which values exist (blue-600 is #2C64D2). Semantic tokens say what a value is for (color-action-primary). Component tokens say where it's used (button-bg-default).",
        "Each tier only points at the tier below it. The button never knows it's blue: it asks for its background, which asks for the primary action color, which asks the brand palette.",
      ],
    },
    why: "Because the tiers point at each other, a brand change, a dark theme or a contrast fix is one edit in one place instead of a search through every file.",
    challenge: {
      id: "survive-the-rebrand",
      title: "Survive the rebrand",
      goal: "Marketing has a new brand color. Rebrand two identical screens: one hard-coded, one built on tokens.",
      interaction:
        "The hard-coded screen comes with a search panel of every blue value in its code. Use find & replace, then fix what it missed, line by line. The tokenized screen has one alias to change.",
      keyboard:
        "Every line, the find & replace action and the alias switch are regular buttons, reachable with Tab and activated with Enter or Space.",
      success:
        "Counters show values changed and files touched on each side. Finishing both reveals the comparison: 18 values in 9 files, or 1 alias in 1 file.",
      solution:
        "Plays both rebrands for you: the hard-coded counter runs up line by line while the tokenized side changes in one step.",
      explanation:
        "Hard-coded values have no relationship to each other, so a change has to find every copy, including the ones typed slightly differently. Tokens encode the relationship, so the change travels on its own.",
      inPractice: {
        todo: "How you set up (or migrated to) tokens in practice: tooling, naming decisions, and one thing you'd do differently.",
      },
      card: {
        title: "The token chain",
        summary: "button-bg → action-primary → brand-600 → blue-600 → #2C64D2",
      },
    },
  },
  {
    id: "atoms",
    number: 4,
    title: "Atoms: the button",
    promise: "A component is every state it can be in, not just the one in the mockup.",
    accent: "atom",
    status: "built",
    beat: [
      {
        todo: "A bug or support ticket caused by a missing state (e.g. no visible focus, a disabled button nobody could read). Anonymised.",
      },
    ],
    lesson: {
      title: "Anatomy and states",
      body: [
        "Anatomy names the parts: container, label, icon, focus ring. States describe how they change: default, hover, focus-visible, active, disabled, loading.",
        "A state matrix (every state × every variant × every theme) is the contract between design and code. If a cell is empty, someone will improvise it.",
      ],
    },
    why: "Keyboard and assistive-technology users live in the states mockups skip. A missing focus ring isn't cosmetic: it makes the product unusable for them.",
    challenge: {
      id: "spot-the-broken-state",
      title: "Spot the broken state",
      goal: "One state in the button's state matrix is broken. Find it, ideally using only the keyboard.",
      interaction:
        "A live button and its state matrix. Interact with the button (hover, Tab to it, press, disable it) and flag the cell that looks wrong. Rounds rotate: an invisible focus ring, a disabled state that fails contrast, a loading state that changes width.",
      keyboard:
        "The whole challenge is keyboard-first: Tab reaches the specimen, the matrix is a grid navigable with arrow keys, Enter flags a cell. A hint suggests 'Try pressing Tab' after 20 seconds of no progress (no timer is shown).",
      success:
        "Flagging the right cell shows the fix side by side (before/after) and the rule it broke, e.g. 'WCAG 2.4.7 Focus visible'.",
      solution: "Highlights the broken cell, shows the fix and names the guideline.",
      explanation:
        "States are part of the component, not an afterthought. Testing with the keyboard finds the ones mouse users never see.",
      inPractice: {
        todo: "How you document and review states in your system (state matrix in Figma? Storybook?).",
      },
      card: { title: "State matrix", summary: "6 states × 2 themes, every cell defined and tested." },
    },
  },
  {
    id: "molecules",
    number: 5,
    title: "Molecules: the text field",
    promise: "Small parts with clear contracts compose into something people can trust.",
    accent: "molecule",
    status: "built",
    beat: [
      { todo: "A form that confused users because its parts didn't work together (label, hint and error)." },
    ],
    lesson: {
      title: "Composition and contracts",
      body: [
        "A text field is a molecule: a label, an input and helper or error text working as one. Each part has a job, and the connections between them (label to input, error to input) are part of the design.",
        "Atoms need clear contracts (what they accept, what they promise) so molecules can be assembled without surprises.",
      ],
    },
    why: "Most of a B2B product is forms. Getting this molecule right once fixes hundreds of screens.",
    challenge: {
      id: "assemble-it",
      title: "Assemble it",
      goal: "Put the parts of a text field together in the right structure, then choose the most helpful error message.",
      interaction:
        "Drag label, input, helper text and error text into slots. The assembled field shows its accessibility wiring (label for, aria-describedby) as annotation lines. Then pick one of three error messages.",
      keyboard:
        "Each part has 'Place in slot…' buttons; slots are listed in order. The error messages are a radio group.",
      success:
        "Correct wiring draws the annotation lines in the molecule color. The error choice explains why, e.g. 'Says what happened and how to fix it, in the user's words'.",
      solution: "Assembles the field, draws the connections and selects the best message with its reasoning.",
      explanation:
        "A molecule is more than its atoms placed together: the relationships between them are the design.",
      inPractice: {
        todo: "Your team's rules for error messages, or a before/after from a real form (anonymised).",
      },
      card: {
        title: "Text field contract",
        summary: "Label, input, hint, error: each wired, each with one job.",
      },
    },
  },
  {
    id: "organisms",
    number: 6,
    title: "Organisms: the filter dialog",
    promise: "Real content, real languages: where a system bends, and where it breaks.",
    accent: "organism",
    status: "built",
    beat: [
      "German UI copy is a stress test for any system: du or Sie, and compound words long enough to break a layout.",
      {
        todo: "A real moment where German copy broke a layout or a component in a product you worked on (anonymised).",
      },
    ],
    lesson: {
      title: "Where systems bend and break",
      body: [
        "Organisms combine molecules into real features, like a filter dialog with fields, chips and actions. They meet real content, and real content is longer, stranger and more varied than the mockup.",
        "German averages roughly 30% longer than English, and single words like 'Lieferantenbewertungen' don't wrap. Tone matters too: du or Sie is a product decision, not a translation detail.",
      ],
    },
    why: "A system is only as good as its worst real-world case. Testing with long, real content finds breakage before users do.",
    challenge: {
      id: "german-stress-test",
      title: "German stress test",
      goal: "Switch the filter dialog to German and find the places where the layout breaks.",
      interaction:
        "Toggle the dialog between English and German. Click each spot where something breaks (a truncated label, a button that overflows, a chip that wraps badly) to flag it.",
      keyboard:
        "The language toggle is a switch. Each candidate area is a focusable region; Enter flags it. A list of flagged issues is shown as text.",
      success:
        "Each correct flag shows the fix the system needs (e.g. 'Buttons must allow wrapping or grow; never fix their width'), in the organism color.",
      solution: "Flags every breaking spot and shows the fixed dialog next to the broken one.",
      explanation:
        "Components have to be designed for the longest real content, not the shortest mockup copy.",
      inPractice: { todo: "How you handled du vs. Sie and long compound words in a real product." },
      card: {
        title: "Stress-tested dialog",
        summary: "Works in English and German, with the longest real copy.",
      },
    },
    flags: [
      "The brief was cut off mid-sentence in this chapter ('find the places where the layout breaks, and…'). The challenge spec above guesses the rest; please supply the missing part.",
      "The du vs. Sie decision is mentioned in the story beat but has no interaction yet. Should it be part of this challenge (e.g. a second step choosing the tone for a B2B product)?",
    ],
  },
  {
    id: "templates",
    number: 7,
    title: "Templates & pages",
    promise: "A whole page built from the system, and a way to measure how much of it really is.",
    accent: "template",
    status: "built",
    beat: [
      { todo: "A page you built (or reviewed) where a team bypassed the system, and what that cost later." },
    ],
    lesson: {
      title: "Templates and pages",
      body: [
        "A template is a page's structure without its content: where the filters go, where the list goes. A page is a template filled with real data.",
        "System coverage, the share of a page built from system components, is one of the clearest signals of whether a system is actually used.",
      ],
    },
    why: "Coverage shows where the system is missing something, and where teams are rebuilding what already exists.",
    challenge: {
      id: "build-with-what-you-have",
      title: "Build with what you have",
      goal: "Compose a list page with filters using only system components.",
      interaction:
        "A page outline with empty regions and a palette of system components plus a few tempting one-off pieces. Fill each region. A 'system coverage' indicator shows the percentage of the page that comes from the system.",
      keyboard:
        "Regions are a list; each has a 'Choose component…' menu. The coverage indicator is a meter with a live text value.",
      success:
        "Reaching full coverage animates the page together in the template color; choosing a one-off explains its hidden cost.",
      solution: "Fills every region with the right system component and shows 100% coverage.",
      explanation:
        "If a page can be built from the system, it should be. If it can't, that's a signal for the system team, not a reason to build a one-off.",
      inPractice: { todo: "How you measured adoption or coverage in a real system, if you did." },
      card: { title: "List page", summary: "Built entirely from the system: 100% coverage." },
    },
  },
  {
    id: "living",
    number: 8,
    title: "A living system",
    promise: "A design system is a product with users, not a library with files.",
    accent: "component",
    status: "built",
    beat: [
      {
        todo: "A contribution or governance moment: a team asked for something the system didn't have. What happened?",
      },
    ],
    lesson: {
      title: "Governance, documentation and adoption",
      body: [
        "A design system has users (designers and developers), a roadmap and support requests. Documentation, a contribution process and adoption metrics are what keep it alive.",
        "Governance isn't about saying no. It's deciding, in the open, what belongs in the system, what stays local, and what needs adapting.",
      ],
    },
    why: "Systems that can't say no fragment. Systems that only say no get bypassed.",
    challenge: {
      id: "governance-call",
      title: "Governance call",
      goal: "Three contribution requests come in. Accept, reject or adapt each one.",
      interaction:
        "Three request cards (e.g. 'a new purple button just for our team'). Choose Accept, Reject or Adapt for each. Two gauges show the effect on consistency and adoption.",
      keyboard: "Each card has a radio group with three options; the gauges are meters with text values.",
      success:
        "Each decision explains its trade-off. Good governance keeps both gauges healthy: rejecting everything hurts adoption.",
      solution: "Shows the recommended decision for each request with its reasoning.",
      explanation:
        "Every request is a signal. The answer is often 'adapt': solve the underlying need inside the system.",
      inPractice: {
        todo: "Your actual contribution process (intake, review, decision), even if it was informal.",
      },
      card: { title: "Governance", summary: "3 requests: 1 accepted, 1 adapted, 1 kept local." },
    },
    flags: [
      "Decided provisionally: each request has its own ideal (purple button: keep local, date range picker: accept, editable cells: adapt), a defensible second choice earns half credit. Please confirm the three requests and their answers.",
    ],
  },
  {
    id: "outro",
    number: 9,
    title: "What I learned",
    promise: "Your decisions, assembled into a system of your own.",
    accent: "annotation",
    status: "built",
    beat: [{ todo: "A short reflection: what building design systems taught you that you didn't expect." }],
    lesson: {
      title: "Your system",
      body: [
        "Your spec cards come together into one summary: the decisions you made, the System Health they produced, and what each one protects.",
      ],
    },
    why: "Systems are built from decisions, not components. You just made a few of the ones I make every week.",
    flags: [
      "Outro needs: final link to your portfolio and a contact method (email? LinkedIn?). Please supply the URLs.",
      "This is the one place for the single bigger celebration moment. Proposal: the collected cards assemble into the final product page using the same shared-layout motion as the specimen.",
    ],
  },
];

export const chapterById = Object.fromEntries(chapters.map((c) => [c.id, c])) as Record<
  Chapter["id"],
  Chapter
>;
