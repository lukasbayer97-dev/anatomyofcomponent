/** Chapter 8 interactive copy: "Governance call". */
export const livingCopy = {
  intro:
    "Three requests arrive in the system team's inbox this week (in Astryx, teams file them with the gap-report command). Decide each one. The gauges show what your calls do to consistency (does the product still look and work like one thing?) and adoption (do teams still want to use the system?).",
  gauges: { consistency: "Consistency", adoption: "Adoption" },
  gaugeValue: (name: string, v: number) => `${name} ${v} of 100`,
  decisions: { accept: "Accept", adapt: "Adapt", reject: "Keep local" },
  requestsLabel: "Contribution requests",
  from: "From",
  requests: [
    {
      id: "purple",
      team: "Campaign team",
      title: "A purple button, just for our spring campaign page",
      ideal: "reject",
      outcomes: {
        accept: {
          credit: 0,
          consistency: -25,
          adoption: 5,
          why: "One team is happy; every other team now has a purple button to pick for no reason. Next year's audit finds it everywhere.",
        },
        adapt: {
          credit: 0.5,
          consistency: 0,
          adoption: 5,
          why: "Reasonable: offer the primary button with a campaign illustration beside it. But the need is one page for six weeks; it barely needs the system's time.",
        },
        reject: {
          credit: 1,
          consistency: 5,
          adoption: 0,
          why: "Kept local, with a reason: a six-week campaign page can style its own hero. Saying no to one team, in the open, protects every other team.",
        },
      },
    },
    {
      id: "daterange",
      team: "Three product teams",
      title: "A date range picker. We've each built our own",
      ideal: "accept",
      outcomes: {
        accept: {
          credit: 1,
          consistency: 15,
          adoption: 15,
          why: "Three teams solving the same problem is exactly what a system is for. One picker replaces three, and all three teams get its fixes.",
        },
        adapt: {
          credit: 0.5,
          consistency: 5,
          adoption: 5,
          why: "A smaller shared picker helps, but if it can't replace all three, two of them live on.",
        },
        reject: {
          credit: 0,
          consistency: -15,
          adoption: -15,
          why: "Now there are three pickers forever, and three teams who learned the system doesn't help with real problems.",
        },
      },
    },
    {
      id: "editable",
      team: "Pricing team",
      title: "Editable cells in the data table, for our price lists",
      ideal: "adapt",
      outcomes: {
        accept: {
          credit: 0.5,
          consistency: -10,
          adoption: 10,
          why: "The pricing team is unblocked, but their version is built around their screen. The next team that needs editing gets a component that almost fits.",
        },
        adapt: {
          credit: 1,
          consistency: 10,
          adoption: 15,
          why: "Solve the underlying need inside the system: an editable cell variant of the data table, designed with the pricing team, usable by everyone.",
        },
        reject: {
          credit: 0,
          consistency: -5,
          adoption: -15,
          why: "The need is real and will come back from other teams. Saying no here just means they build it themselves.",
        },
      },
    },
  ],
  start: 60,
  done: (ideal: number) =>
    `${ideal} of 3 calls match the recommendation.${ideal === 3 ? " One accepted, one adapted, one kept local: every request is a signal, and the answer depends on the need behind it." : " Compare the reasons: the answer depends on the need behind each request."}`,
  solutionResult:
    "Keep the campaign button local, accept the shared date range picker, and adapt the editable cells into the data table.",
} as const;
