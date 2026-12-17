/* eslint-disable no-restricted-syntax -- This file is the deliberate exception: the "before" exhibit of
   a hard-coded codebase. Its literal colors are the point of the Chapter 3 challenge. */
import type { TokenName } from "@/tokens";

/** Visual roles on the mini order screen that carry the brand color. */
export type PaintRole =
  | "appBarAccent"
  | "logoBg"
  | "tabFg"
  | "tabUnderline"
  | "primaryBg"
  | "primaryHover"
  | "focusRing"
  | "totalFg"
  | "chipBg"
  | "chipFg"
  | "chipBorder"
  | "checkboxBg"
  | "inputFocusBorder"
  | "progressFill"
  | "linkFg"
  | "linkHover"
  | "chartSeries"
  | "emailLink";

export interface HardCodedLine {
  id: string;
  file: string;
  line: number;
  code: string;
  /** The literal as it appears in the code. */
  before: string;
  /** The ember value it should become (the right shade is a judgement call nobody wrote down). */
  after: TokenName;
  role: PaintRole;
  /** Why find & replace misses it, if it does. */
  miss?: string;
}

/** The brand blue as someone first typed it. Find & replace searches for exactly this. */
export const FIND = "#2C64D2";
export const REPLACE_TOKEN: TokenName = "color-ember-600";

export const hardCodedLines: HardCodedLine[] = [
  {
    id: "l1",
    file: "app-bar.css",
    line: 4,
    code: ".app-bar { border-bottom: 3px solid #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "appBarAccent",
  },
  {
    id: "l2",
    file: "app-bar.css",
    line: 11,
    code: ".app-bar__logo { background: #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "logoBg",
  },
  {
    id: "l3",
    file: "nav.css",
    line: 23,
    code: ".tab--active { border-color: #2c64d2; }",
    before: "#2c64d2",
    after: "color-ember-600",
    role: "tabUnderline",
  },
  {
    id: "l4",
    file: "nav.css",
    line: 24,
    code: ".tab--active { color: #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "tabFg",
  },
  {
    id: "l5",
    file: "button.css",
    line: 8,
    code: ".btn-primary { background: #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "primaryBg",
  },
  {
    id: "l6",
    file: "button.css",
    line: 14,
    code: ".btn-primary:hover { background: #2051B0; }",
    before: "#2051B0",
    after: "color-ember-700",
    role: "primaryHover",
    miss: "a darker hover shade, picked by eye",
  },
  {
    id: "l7",
    file: "button.css",
    line: 19,
    code: ".btn-primary:focus { outline-color: #2D65D3; }",
    before: "#2D65D3",
    after: "color-ember-600",
    role: "focusRing",
    miss: "one digit off: copied from a screenshot",
  },
  {
    id: "l8",
    file: "order-page.css",
    line: 31,
    code: ".order-total { color: rgb(44, 100, 210); }",
    before: "rgb(44, 100, 210)",
    after: "color-ember-600",
    role: "totalFg",
    miss: "the same blue, written as rgb()",
  },
  {
    id: "l9",
    file: "order-page.css",
    line: 47,
    code: ".status-chip { background: #E1ECFF; }",
    before: "#E1ECFF",
    after: "color-ember-100",
    role: "chipBg",
    miss: "a light tint nobody connected to the brand",
  },
  {
    id: "l10",
    file: "order-page.css",
    line: 48,
    code: ".status-chip { color: #2051b0; }",
    before: "#2051b0",
    after: "color-ember-700",
    role: "chipFg",
    miss: "the hover shade again, reused for text",
  },
  {
    id: "l11",
    file: "order-page.css",
    line: 49,
    code: ".status-chip { border: 1px solid rgba(44, 100, 210, 0.24); }",
    before: "rgba(44, 100, 210, 0.24)",
    after: "color-ember-200",
    role: "chipBorder",
    miss: "the brand blue at 24% opacity",
  },
  {
    id: "l12",
    file: "forms.css",
    line: 12,
    code: ".checkbox:checked { background: #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "checkboxBg",
  },
  {
    id: "l13",
    file: "forms.css",
    line: 30,
    code: ".input:focus { border-color: #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "inputFocusBorder",
  },
  {
    id: "l14",
    file: "progress.css",
    line: 6,
    code: ".progress__fill { background: #3070D8; }",
    before: "#3070D8",
    after: "color-ember-600",
    role: "progressFill",
    miss: "a near-miss blue from an old mockup",
  },
  {
    id: "l15",
    file: "links.css",
    line: 3,
    code: "a { color: #2C64D2; }",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "linkFg",
  },
  {
    id: "l16",
    file: "links.css",
    line: 9,
    code: "a:hover { color: #2051B0; }",
    before: "#2051B0",
    after: "color-ember-700",
    role: "linkHover",
    miss: "the hover shade",
  },
  {
    id: "l17",
    file: "chart-config.ts",
    line: 14,
    code: "series: ['#2C64D2', '#94A3B8']",
    before: "#2C64D2",
    after: "color-ember-600",
    role: "chartSeries",
  },
  {
    id: "l18",
    file: "emails/order-approved.html",
    line: 88,
    code: '<a style="color:#2C64D2">View order</a>',
    before: "#2C64D2",
    after: "color-ember-600",
    role: "emailLink",
  },
];

/** Same roles on the tokenized screen: each points at a semantic or component token, never a value. */
export const tokenizedPaint: Record<PaintRole, TokenName> = {
  appBarAccent: "color-action-primary",
  logoBg: "color-action-primary",
  tabFg: "color-action-primary",
  tabUnderline: "color-action-primary",
  primaryBg: "button-bg-default",
  primaryHover: "button-bg-hover",
  focusRing: "color-focus-ring",
  totalFg: "color-action-primary",
  chipBg: "color-action-primary-subtle",
  chipFg: "color-action-on-primary-subtle",
  chipBorder: "color-action-primary-border",
  checkboxBg: "color-action-primary",
  inputFocusBorder: "color-focus-ring",
  progressFill: "color-action-primary",
  linkFg: "color-action-primary",
  linkHover: "color-action-primary-hover",
  chartSeries: "color-action-primary",
  emailLink: "color-action-primary",
};

export const isFindMatch = (l: HardCodedLine) => l.before.toLowerCase() === FIND.toLowerCase();
