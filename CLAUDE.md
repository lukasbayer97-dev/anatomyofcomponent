# Anatomy of a Component: notes for Claude

@AGENTS.md

Portfolio piece for Lukas (UX/product designer, design systems). Read README.md first: it has the structure,
the token pipeline and the open "Decisions for Lukas".

Check every change against the intent:

- Story first, tutorial second, game as the way in. One concept per chapter.
- Every screen answers: where am I in the story, what am I learning, why does it matter.
- Both paths work: someone who plays every challenge, and someone who skims in two minutes.

Rules:

- Never invent Lukas's experiences. Use `{ todo: "…" }` blocks in src/content. They are hidden for now (`SHOW_TODOS` in src/components/RichText.tsx, Lukas Dec 2026); a row or heading whose only content is a TODO is left out.
- Text fills its column: no `max-w-[…ch]` on copy. Step intros end where row content ends (column 8 of the page grid).
- All copy in src/content/. No hard-coded colors, spacing or radii in components: tokens only (ESLint enforces hex).
- Token changes: edit tokens/*.json, then `npm run tokens` (build + WCAG contrast check for every pairing).
- New challenge: implement ChallengeProps (src/game/contract.ts), register in src/game/registry.ts.
- Every drag has a keyboard and click alternative; results are announced via the store's `announce`;
  never color alone; respect reduced motion (MotionRoot + `springs`/`fade`).
- Visual language: flat colour tiles on a pale grey ground, after the 8B "merge." template (MIT, see README Credits).
  Ink text on colour, white on ink; Erica One (`.display-type`, one weight, never faux-bold; Lukas Dec 2026) for display, Host Grotesk for body, DM Mono only
  for spec values. Tiles use `.tile` (radius-tile, space-tile) with gutter gaps; chrome buttons are pills
  (`.ui-control`, `.pill-primary`) with a wipe-in hover (contents tiles wipe to ink in every chapter); every pill label is the label size, primary or not (Lukas, Dec 2026). No shadows or blur, and one gradient only: the holographic foil (`--gradient-foil`, pastel `color-foil-*` stops, ink text) behind the entry intro only; sentence case, nothing uppercase.
- Second reference, layered on top: ILLO's Storytel visual system (Behance). Square-cornered colour blocks, a black
  stage for the home page (`color-stage-*`), and one abstract cut-out shape per chapter, shown only in the contents overview (`ChapterShape`: square diamonds; one is a component, groups are patterns, framed groups are pages; tones by opacity), drawn by us,
  never traced from theirs. Shapes are decorative (aria-hidden) and only "boil" on hover, never under reduced motion.
- The specimen button (`.ds-button`) follows each chapter (Lukas, Dec 2026): an ink pill with the chapter colour as
  its label, set unlayered in components.css. Challenges sit on a full-width white band (`.challenge-band`, in
  ChallengeFrame); on it the button is filled with the chapter colour with an ink label. Only specimens whose brand is the lesson (`DsScope data-own-brand`,
  the token chapter) keep their own tokens.
- Grid: ten columns from 64rem, one contents tile = two (`.page-grid`); widths are whole tiles (labels 1, content 3, last tile open; opener promises and the home byline full width, one line; cube 2). Bento grids (`.bento`, `.brief`) size tiles by meaning: contents tiles grow with the component (atoms small, organisms and templates large); Lukas Dec 2026.
- Challenges use four pieces only: `.panel`, `.slot` (dashed), `.option` (chapter colour when chosen), `.step-intro`; feedback is a `.feedback-line`, never a tinted box; no wayfinding colours or rounded cards in challenge chrome.
- Reading order: after the opener, the brief: a bento of why (black tile), story and lesson (outlined, full height),
  mirrored every other chapter (`.brief--mirror`). Then rows (`ReadRow`): rule, label one tile, content three tiles; extras,
  challenge header. Steps of a challenge run full width. Alternate the grid only on purpose; no other side-by-side panels.
  Breathing room between rows, blocks and sections is `space-section`; don't squeeze a section into one screen.
- Type: four styles only (Lukas, Dec 2026; components.css "Type scale", table in README): type-h1 (Erica One, chapter,
  contents and home titles), type-h2 (Erica One, title size: headings inside a section, figures), type-body (reading text,
  subtitles, promises) and type-label / text-label (section labels, challenge steps, meta, spec values). No other sizes;
  no lead, eyebrow, h3 or h4 styles.
- Read .claude/skills/frontend-design before restyling: no all-caps mono labels, middle-dot meta strings or identical rounded cards.
- With a mouse or trackpad every section is a scroll stop (mandatory snap on html; `.snap-end` makes the page's end a stop too, so it never jumps back to 09). Touch screens have no snap at all (Lukas, Dec 2026). On phones the cube draws at 1x and idles at 30 fps so scrolling keeps the GPU. Snap details: `.chapter-section` snaps to start; chapters under the
  72px nav, home and both contents screens at the top; positive scroll margins only, snapping ignores negative ones). Tall sections scroll freely inside; don't add snap points within them.
- The cube is clear glass (no frost, faint inner light, clean white edges); never milky, no coloured fringes.
- One entry intro (`EntryIntro`, Lukas Dec 2026, after a kinetic-type study, made our own): about five and a half seconds on the
  holographic foil stage, rings of "component" alternating with "anatomy" → ten chapter tiles spelling "anatomy ◆ of" → they lift onto "component ◆" (colours reversed) → that lifts away while the foil sinks slowly into the home page's black (the dusk), so light never cuts to dark.
  Pure CSS timeline ("Entry intro" in components.css), once per tab visit, never for deep links or reduced motion,
  skipped by any key, click, scroll or the "Skip intro" pill; aria-hidden, pointer-events none. The glass cube starts
  after it (`INTRO_DONE`). The home page under it is a plain full-screen title on the black stage,
  a palette section ("stage") like the chapters. The page never scrolls sideways (overflow-x: clip on html/body).
- Every chapter fills at least the viewport. The contents is two screens (Lukas, Dec 2026): the explanation (`.contents-hero`: title and two outlined tiles left, the black statement full height right with an outlined "10", the ten chapter colours in "How to read it"), then all ten chapter tiles in reading order (00 to 09) on exactly one screen (numbers big and outlined, filled on hover; a title's part after the colon regular); each is a scroll stop, the chapters' screen with `scroll-snap-stop: always`. The home title: two lines as big as the screen allows, "of" and "a" light in Host Grotesk (Lukas, Dec 2026). The outro's final page is an even grid of the eight parts, 01 to 08 in order. A chapter's opener is a full-screen poster (outlined number,
  glass-cube anchor, title, promise; the black "why" box is the first row below). The nav is the wordmark, one outlined pill of chapter numbers, and plain pills. On phones the number pill is a bottom bar that, like the header, only shows once the story starts: never over the home page or the contents (Lukas, Dec 2026).
  All eight challenges are built (chapters 1–8); a chapter without one falls back to ChapterStub: one outlined tile with the plan folded in <details>; open questions render in dev only.
- Every chapter (and the overview) is one full-bleed section with one palette (color-chapter-<id>-*): base background,
  fg foreground, field accent, plus tones of them. chapterStyle() sets it and remaps the semantic surface/text/border
  colours inside the section, so components just use semantic utilities. Panels inside a section are outlined
  (`.tile--line`), not differently coloured. Never a raw hue.
- No travelling button (dropped, Lukas Dec 2026): the glass cube is the one travelling object. The outro's final page
  (`OutroLanding`) is a blueprint with one open slot holding the finished button; when the slot is in view the
  blueprint fills with chapter colours. That is the outro's one celebration.
- Playful two-colour pairings (after Kiln's "Too much to watch"; `color-pair-*`): the outro is forest green under pink, dark in both themes. The contents is white with ink type (dark grey in the dark theme).
- Light bases are the saturated chapter colour (`swatch` is that colour in every mode: nav rail, contents tiles).
  One fixed `SectionBackdrop` paints the page behind every `[data-palette]` section and grows the next section's
  colour as a circle when the active section changes; sections are transparent while it runs.
  It also sets `theme-color` to the active section's base, so the browser's own bars (Safari top and bottom) are
  always the section colour (Lukas, Dec 2026). Safari 26 ignores theme-color and reads fixed elements at the screen edges: the two `chrome-edge` hairlines carry
  `--page-base` for it. Never leave another coloured fixed element at a screen edge while it is hidden: make it `invisible`. The nav wordmark wraps, never truncates.
- No AI-slop patterns: no purple-blue gradients (the pastel foil is the one exception), glassmorphism, icon feature cards, sparkle/rocket
  emoji, XP/levels/badges/leaderboards, confetti. One big celebration only, in the outro.
- Flag, don't guess: scope, story, balance or visual-direction questions go to README "Decisions for Lukas".
- The glass cube (src/components/cube, renderer in src/components/ui/glass-cube.tsx, adapted from 21st.dev, cube only:
  no pedestal or studio) is the one illustration in the home page and chapter openers. One fixed transparent canvas;
  `CubeAnchor`s mark where it stands; formations per place live in formations.ts. aria-hidden, still under reduced motion.
- Astryx (@astryxdesign/core, neutral theme) is the design system in the story: exercises use its component names,
  variants (primary, secondary, ghost, destructive) and anatomy; real Astryx components go inside `AstryxScope`. The
  Astryx guide below (no div, templates first) is for Astryx pages and specimens; the portfolio chrome keeps the rules above.
- `npm run check` must pass before committing.

<!-- ASTRYX:START -->

Astryx v0.7.28 · 179 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
reset.css makes the page follow the OS light/dark setting. Existing app whose own colors don't follow it (no light-dark() or prefers-color-scheme): add :where(html:not([data-theme])) { color-scheme: light } after the imports, plus .dark { color-scheme: dark } if it puts .dark on <html>. A <Theme> doesn't change the app's own colors.

WORKFLOW — start every page from a template, never from scratch:

1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
   Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
   Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
   When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:

- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
search "<query>" find any component / hook / doc / template
discover <words> integrations you could add
docs <topic> getting-started, principles, tokens, theme … (`astryx docs` lists all)
docs cli commands and API reference
docs authoring build an integration package, and every field it holds
upgrade --from <old version> --apply run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
