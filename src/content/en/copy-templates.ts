/** Chapter 7 interactive copy: "Build with what you have". */
export const templatesCopy = {
  intro:
    "A list page for purchase orders, laid out like Astryx’s “Table - Filtering” page template. Fill every region. Each one can come from the system, or from something quicker that's already lying around.",
  regionsHeading: "Regions",
  pageLabel: "Page preview",
  coverageLabel: "System coverage",
  coverageValue: (pct: number) => `${pct}% of the page comes from the system`,
  empty: "Empty",
  systemTag: "System",
  oneOffTag: "One-off",
  regions: [
    {
      id: "header",
      name: "Page header",
      options: [
        {
          id: "system",
          label: "LayoutHeader",
          system: true,
          why: "The system’s page header knows the navigation, the user menu and both themes. Free.",
        },
        {
          id: "oneoff",
          label: "Header copied from the marketing site",
          system: false,
          why: "Looks almost the same. Its own height and spacing drift with every release, and nobody owns it.",
        },
      ],
    },
    {
      id: "filters",
      name: "Filters",
      options: [
        {
          id: "system",
          label: "Dialog: the filter dialog",
          system: true,
          why: "The dialog you stress-tested in German, keyboard and all.",
        },
        {
          id: "oneoff",
          label: "Hand-built dropdown row",
          system: false,
          why: "Quick to build, and it can't be reached with the keyboard. Nobody has tested it with German labels.",
        },
      ],
    },
    {
      id: "list",
      name: "Order list",
      options: [
        {
          id: "system",
          label: "Table",
          system: true,
          why: "Sorting, empty states, dark mode and density come with it.",
        },
        {
          id: "oneoff",
          label: "Table from the old reporting app",
          system: false,
          why: "Already exists, so it feels free. It brings its own sorting bugs and no dark mode, and every fix happens twice.",
        },
      ],
    },
    {
      id: "action",
      name: "Primary action",
      options: [
        {
          id: "system",
          label: "Button, variant primary",
          system: true,
          why: "The button from chapter 4: every state defined, every theme tested.",
        },
        {
          id: "oneoff",
          label: "A special button just for this page",
          system: false,
          why: "Stands out today. Next quarter it's the fifteenth button in the next audit.",
        },
      ],
    },
    {
      id: "pagination",
      name: "Pagination",
      options: [
        {
          id: "system",
          label: "Pagination",
          system: true,
          why: "Shows where you are and how much is left, and keeps its place on reload.",
        },
        {
          id: "oneoff",
          label: "Infinite scroll written for this page",
          system: false,
          why: "Smooth in the demo. The footer can never be reached, and the scroll position is lost on every back click.",
        },
      ],
    },
  ],
  chooseLabel: (region: string) => `Choose a component for ${region}`,
  done: (pct: number) =>
    pct === 100
      ? "Every region comes from the system: 100% coverage. When the system changes, this page changes with it."
      : `${pct}% coverage. Each one-off is a decision someone will have to maintain by hand, and a signal: what did the system not offer?`,
  solutionResult:
    "LayoutHeader, the filter Dialog, Table, a primary Button and Pagination: the whole page from the system, 100% coverage.",
} as const;
