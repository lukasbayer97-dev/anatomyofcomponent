import { chapters, chapterById } from "./en/chapters";
import { auditCopy } from "./en/copy-audit";
import { foundationsCopy } from "./en/copy-foundations";
import { introCopy } from "./en/copy-intro";
import { splashCopy } from "./en/copy-splash";
import { tokensCopy } from "./en/copy-tokens";
import { travellerCopy } from "./en/copy-traveller";
import { outroCopy } from "./en/copy-outro";
import { ui } from "./en/ui";
import { atomsCopy } from "./en/copy-atoms";
import { moleculesCopy } from "./en/copy-molecules";
import { organismsCopy } from "./en/copy-organisms";
import { templatesCopy } from "./en/copy-templates";
import { livingCopy } from "./en/copy-living";

/**
 * Single entry point for copy. English only for now; a German locale would add content/de/ and pick by
 * locale here, without touching any component.
 */
export const content = {
  chapters,
  chapterById,
  ui,
  copy: {
    splash: splashCopy,
    intro: introCopy,
    audit: auditCopy,
    foundations: foundationsCopy,
    tokens: tokensCopy,
    atoms: atomsCopy,
    molecules: moleculesCopy,
    organisms: organismsCopy,
    templates: templatesCopy,
    living: livingCopy,
    traveller: travellerCopy,
    outro: outroCopy,
  },
};
export type { Block, Chapter, ChapterId, ChallengeSpec, Wayfinding } from "./types";
