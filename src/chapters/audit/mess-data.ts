/* eslint-disable no-restricted-syntax -- The deliberate exception: this is the audit board, a picture of
   a product before the system existed. Its literal values are the point of the Chapter 1 challenge. */
import type { CSSProperties } from "react";

/** What a button is for. This, not how it looks, decides its group. */
export type Intent = "primary" | "secondary" | "ghost" | "destructive";
export type GroupId = "primary" | "secondary" | "tertiary" | "destructive";

export interface MessyButton {
  id: string;
  label: string;
  /** Where it was found (anonymised screen names). */
  foundOn: string;
  intent: Intent;
  /** Red-line spec, as it would be written on an audit board. */
  spec: string;
  style: CSSProperties;
  /** Shown when it lands in a group: separates intentional differences from accidental ones. */
  reason: string;
}

const base: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  fontFamily: "inherit",
  lineHeight: 1.2,
  whiteSpace: "nowrap",
};

export const messyButtons: MessyButton[] = [
  {
    id: "b1",
    label: "Save",
    foundOn: "Settings",
    intent: "primary",
    spec: "#2C64D2 · r8 · 600",
    style: {
      ...base,
      background: "#2C64D2",
      color: "#FFFFFF",
      borderRadius: 8,
      padding: "10px 18px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason: "Primary: the main action on its screen. This is the closest to what the brand guide intended.",
  },
  {
    id: "b2",
    label: "Submit",
    foundOn: "Order form",
    intent: "primary",
    spec: "#2D65D3 · r4 · 500",
    style: {
      ...base,
      background: "#2D65D3",
      color: "#FFFFFF",
      borderRadius: 4,
      padding: "9px 16px",
      fontWeight: 500,
      fontSize: 14,
    },
    reason:
      "Primary. The differences are accidental: one digit off the brand blue, and a 4px radius from an older UI library.",
  },
  {
    id: "b3",
    label: "Save changes",
    foundOn: "Supplier profile",
    intent: "primary",
    spec: "#2C64D2 · pill · 600",
    style: {
      ...base,
      background: "#2C64D2",
      color: "#FFFFFF",
      borderRadius: 999,
      padding: "10px 22px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason: "Primary. The pill shape came from a marketing page and crept into the product. Accidental.",
  },
  {
    id: "b4",
    label: "CONTINUE",
    foundOn: "Onboarding",
    intent: "primary",
    spec: "#3070D8 · r6 · 700 · caps",
    style: {
      ...base,
      background: "#3070D8",
      color: "#FFFFFF",
      borderRadius: 6,
      padding: "11px 20px",
      fontWeight: 700,
      fontSize: 13,
      letterSpacing: "0.06em",
    },
    reason:
      "Primary. Uppercase and a lighter blue were one designer's choice for onboarding. Not a deliberate variant.",
  },
  {
    id: "b5",
    label: "OK",
    foundOn: "Confirm dialog",
    intent: "primary",
    spec: "#2C64D2 · r8 · 6/12",
    style: {
      ...base,
      background: "#2C64D2",
      color: "#FFFFFF",
      borderRadius: 8,
      padding: "6px 12px",
      fontWeight: 600,
      fontSize: 13,
    },
    reason:
      "Primary, squeezed smaller to fit a dialog. Size is a real need, but it belongs in a size option, not a new button.",
  },
  {
    id: "b6",
    label: "Speichern",
    foundOn: "German admin area",
    intent: "primary",
    spec: "#1F4FB8 · r8 · shadow",
    style: {
      ...base,
      background: "#1F4FB8",
      color: "#FFFFFF",
      borderRadius: 8,
      padding: "10px 18px",
      fontWeight: 600,
      fontSize: 15,
      boxShadow: "0 3px 8px rgba(31,79,184,0.35)",
    },
    reason:
      "Primary ('Save'). Another team, another darker blue and a heavy shadow. Same job, so the same button.",
  },
  {
    id: "b7",
    label: "Create order",
    foundOn: "Dashboard",
    intent: "primary",
    spec: "#2C64D2 · r6 · + icon",
    style: {
      ...base,
      background: "#2C64D2",
      color: "#FFFFFF",
      borderRadius: 6,
      padding: "10px 16px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason: "Primary with an icon. Icons are an option of the button, not a separate variant.",
  },
  {
    id: "b8",
    label: "Cancel",
    foundOn: "Order form",
    intent: "secondary",
    spec: "white · 1px #C4C4C4",
    style: {
      ...base,
      background: "#FFFFFF",
      color: "#333333",
      border: "1px solid #C4C4C4",
      borderRadius: 8,
      padding: "9px 17px",
      fontWeight: 500,
      fontSize: 15,
    },
    reason:
      "Secondary: the alternative next to a primary action. The outline style is intentional; the border gray is not a token.",
  },
  {
    id: "b9",
    label: "Back",
    foundOn: "Onboarding",
    intent: "secondary",
    spec: "white · 2px #2C64D2",
    style: {
      ...base,
      background: "#FFFFFF",
      color: "#2C64D2",
      border: "2px solid #2C64D2",
      borderRadius: 6,
      padding: "8px 16px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason: "Secondary. A blue outline makes it compete with the primary button. Accidental emphasis.",
  },
  {
    id: "b10",
    label: "Export",
    foundOn: "Reports",
    intent: "secondary",
    spec: "#E4E4E1 · no border",
    style: {
      ...base,
      background: "#E4E4E1",
      color: "#2A2A2A",
      borderRadius: 8,
      padding: "10px 18px",
      fontWeight: 500,
      fontSize: 15,
    },
    reason: "Secondary. A gray fill instead of an outline: same role, different look. Accidental.",
  },
  {
    id: "b11",
    label: "Show details",
    foundOn: "Order list",
    intent: "ghost",
    spec: "text only · #2C64D2",
    style: {
      ...base,
      background: "transparent",
      color: "#2C64D2",
      borderRadius: 8,
      padding: "10px 12px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason:
      "Low emphasis. It can be a secondary button, or a tertiary (text) variant if the product needs a third level. Both are defensible.",
  },
  {
    id: "b12",
    label: "Skip",
    foundOn: "Onboarding",
    intent: "ghost",
    spec: "text only · #777777",
    style: {
      ...base,
      background: "transparent",
      color: "#777777",
      borderRadius: 4,
      padding: "10px 12px",
      fontWeight: 500,
      fontSize: 14,
      textDecoration: "underline",
    },
    reason:
      "Low emphasis, and an underline that makes it look like a link. Secondary or tertiary, but it should look like a button.",
  },
  {
    id: "b13",
    label: "Delete",
    foundOn: "Supplier profile",
    intent: "destructive",
    spec: "#D93025 · r8",
    style: {
      ...base,
      background: "#D93025",
      color: "#FFFFFF",
      borderRadius: 8,
      padding: "10px 18px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason:
      "Destructive. Here the difference is intentional: deleting can't be undone, so it must not look like Save.",
  },
  {
    id: "b14",
    label: "Remove supplier",
    foundOn: "Admin",
    intent: "destructive",
    spec: "white · red text + border",
    style: {
      ...base,
      background: "#FFFFFF",
      color: "#C5221F",
      border: "1px solid #C5221F",
      borderRadius: 4,
      padding: "9px 16px",
      fontWeight: 600,
      fontSize: 15,
    },
    reason:
      "Destructive. The intent is right, the two different reds and the outline style are not. One destructive variant is enough.",
  },
];

/** Which groups count as a good decision for each intent. Low-emphasis buttons can go either way. */
export const acceptedGroups: Record<Intent, GroupId[]> = {
  primary: ["primary"],
  secondary: ["secondary"],
  ghost: ["secondary", "tertiary"],
  destructive: ["destructive"],
};

/** The group a solution places each intent in (the simpler three-variant answer). */
export const solutionGroup: Record<Intent, GroupId> = {
  primary: "primary",
  secondary: "secondary",
  ghost: "secondary",
  destructive: "destructive",
};
