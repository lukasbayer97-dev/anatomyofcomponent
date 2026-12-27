# Anatomy of a Component

An interactive, playable story about building a design system. One button grows from a single atom into a full product page. Each chapter is a moment from the work, teaches one concept, and, where it fits, lets the visitor make the decision themselves.

**Status:** every chapter is built and every challenge is playable (eight challenges, chapters 1 to 8), from the intro to the outro landing. What's left needs Lukas: the `TODO(Lukas)` stories (hidden for now) and the open decisions below. The outro ends on a link to lukasbayer97.com.

## Run it

```bash
npm install      # also builds the tokens
npm run dev      # http://localhost:3000
npm run check    # tokens + contrast check, typecheck, lint, prettier
```

Node 20.9 or newer is required. It deploys to Vercel without extra configuration: `prebuild` regenerates the tokens.

## Structure

```
tokens/                     W3C DTCG source of truth (the token pipeline is part of the showcase)
  primitive/                raw values: color ramps (OKLCH-generated), space, radius, type, motion, shadow
  brand/                    brand alias: color.brand.* → a primitive ramp (cobalt | ember)
  semantic/                 intent: base.json + color.light.json / color.dark.json
  component/                per component: button.json
  contrast-pairs.json       every fg/bg pairing the system promises
scripts/
  build-tokens.mjs          Style Dictionary 5 → CSS variables, Tailwind theme, typed TS registry
  check-contrast.mjs        verifies every pairing in every theme × brand (WCAG 2.2 AA), fails the build otherwise
  generate-ramps.mjs        one-off: how the primitive color ramps were generated
src/
  app/                      Next.js App Router: layout (fonts, pre-paint theme), page, globals.css
  content/                  ALL visitor-facing copy (en/), typed. German = add de/ and switch in content/index.ts
  tokens/                   typed helpers over the generated registry: chainOf, dependentsOf, cssVar
  styles/components.css     component styles reading component tokens (.ds-button) + shell controls
  game/                     progress store (Zustand + safe localStorage), challenge contract, ChallengeFrame,
                            System Health policy, challenge registry, aria-live announcer
  motion/                   springs (read from motion tokens), MotionRoot (reduced motion), Pulse
  components/shell/         StoryShell (scroll tracking, J/K keys), ProgressNav, HealthMeter, SpecDrawer, ChapterHeader
  components/splash/        Splash (the home page)
  components/ui/            vendored components (glass-cube.tsx)
  components/specimen/      SystemButton, DsScope (isolated token scope), Inspectable (token inspector), TokenChain
  chapters/                 one folder per chapter; shared/PlayableChapter renders a chapter with its challenge, ChapterStub is the fallback
```

The boundaries that matter:

- **Copy lives in `src/content/`, never in components.** Components get strings from `content`.
- **Challenges are self-contained.** Each one implements `ChallengeProps` (`game/contract.ts`) and is registered in `game/registry.ts`. `ChallengeFrame` owns skipping, solutions, feedback, persistence, System Health and the spec card. A chapter whose challenge isn't registered renders its written spec instead.
- **No hard-coded values in components.** Tailwind's default palette, radii, shadows, fonts and type scale are switched off (`--color-*: initial` etc.), so only token utilities exist. ESLint rejects hex literals in `src/`. The deliberate exceptions are the two "before" exhibits: `chapters/tokens/rebrand-data.ts` and `chapters/audit/mess-data.ts`.

## Token pipeline

```
tokens/*.json (DTCG) ──Style Dictionary──▶ src/styles/generated/tokens.css         CSS custom properties, var() chains kept
                                        ├▶ src/styles/generated/tailwind-theme.css  @theme mapped onto semantic tokens
                                        └▶ src/tokens/generated/tokens.ts|json      typed registry: tier, refs and value per mode
```

- **Three tiers.** `button-bg-default` → `color-action-primary` → `color-brand-600` → `color-blue-600` → `#2c64d2`. Each tier only references the tier below it.
- **Modes = theme × brand.** Only the files that differ are re-emitted under `[data-theme="dark"]` / `[data-brand="ember"]`. Because aliases stay `var()` references, changing one primitive at runtime flows through every tier. The Chapter 3 demo does exactly that.
- **`.ds-scope`** re-declares the whole chain on an element, so a specimen can have its own brand, theme or primitive override without touching the page.
- **Contrast is a build step.** 220 pairings × 4 modes are checked against WCAG 2.2 AA; the build fails on any miss.
- **Wayfinding colors** (`color-wayfinding-*`): one strong color per token tier and atomic level. Primitive = ochre, semantic = teal, component = magenta, atom = violet, molecule = green, organism = sky, template = slate, annotation = red.

## What's built

**Chapter 0, Intro.** The specimen button, "Take it apart" into four layers (focus ring, container, icon, label) with red-line annotations and token inspection, a decision tally (34 decisions × 2 themes × 2 brands = 136), System Health introduced at 0%, and a play/skim choice.

**Chapter 1, The mess.** "Merge the mess": 14 buttons found in one product (each with a red-line spec and the screen it was found on) are sorted by what they're for into Primary, Secondary, Ghost or Destructive. A live counter runs from 14 variants down to 3 or 4. Every placement explains which differences were intentional and which were accidental; a wrong group explains why and leaves the button where it was. When everything is sorted, each group merges into the real system variant. You can drag (dnd-kit, pointer), click a button and then "Move here", or do the same with Tab and Enter. Score: 1 minus 0.08 per wrong placement, minimum 0.5.

**Chapter 2, Foundations.** "On the grid": a supplier card built by eye (padding 22, gaps 7 / 13 / 18 / 10) with live red-line measurements. Part 1: five sliders that only stop on the spacing scale (4–48px, read from the `space-*` tokens), each showing its token and whether the gap fits the rhythm (related things closer than separate groups). Each gap accepts a small range, e.g. padding 16–32. Part 2: pick the secondary text color from five swatches, each with its real contrast ratio and what it's good for (one is large-text only). The card springs to each new gap. Keyboard: arrows, Page Up/Down, Home/End on each slider. Score: 1 minus 0.1 per failing color, minimum 0.5.

**Chapter 3, Design tokens.**

- _Live token flow:_ edit the primitive at the bottom of the button's chain (presets or a custom color) and watch it travel through every tier into the live button. The blast radius ("changes 2 semantic and 2 component tokens") and the label contrast ratio update live, and one preset fails AA on purpose. Brand and theme switches re-route the chain.
- _Survive the rebrand:_ a hard-coded screen and a tokenized screen. Find & replace catches 10 of 18 values; the rest were typed differently (lowercase, `rgb()`, hover shades, near-miss blues, an email template). After a few manual fixes you can fast-forward. The tokenized side takes one alias change. The payoff compares 18 values in 9 files with 1 alias in 1 file. It has a spec card, System Health, a solution path and skip.

**Chapter 4, Atoms.** "Spot the broken state": a live button with Disabled and Loading switches sits next to a state matrix (light and dark × default, hover, active, focus, disabled, loading). One state is broken; find it by trying the button and checking cells in the matrix (arrow keys, Home/End, Enter). The round rotates with "Play again": a missing focus ring in light mode (WCAG 2.4.7), a disabled state that vanishes in dark mode, a loading state that changes the button's width. Found shows broken and fixed side by side with the rule. Score: 1 minus 0.15 per wrong cell, minimum 0.5.

**Chapter 5, Molecules.** "Assemble it": four atoms (label, input, hint, error) go into four slots in reading order, by drag, or select and "Place here". Then the real, wired field appears (`for`/`id`, `aria-describedby`, `aria-invalid`) with the wiring spelled out, and you choose the most helpful of three error messages. Score: 1 minus 0.1 per wrong move, minimum 0.5.

**Chapter 6, Organisms.** "German stress test": a filter dialog that fits in English. Switch it to German and click every spot that breaks (a truncated label, a clipped chip, a fixed-width primary button); a flagged spot is fixed in place with its rule. Parts that were fine say so. Then step 2, du or Sie: the dialog's three messages mix both forms, and you choose the system's rule (Sie everywhere, du everywhere, or each team decides); the messages follow it. Score: 1 minus 0.1 per wrong flag, minus 0.15 for du or 0.3 for "each team decides", minimum 0.5.

**Chapter 7, Templates.** "Build with what you have": fill five regions of a list page, each from the system or from a quicker one-off. A coverage meter and a page preview show the result; each one-off explains what it costs. Score: 0.5 plus 0.5 × coverage.

**Chapter 8, Living system.** "Governance call": three contribution requests (a purple campaign button, a date range picker three teams built, editable cells for one team's price list), each accepted, adapted or kept local. Consistency and adoption gauges move with each call, and each answer explains its trade-off. Score: the average credit per request, minimum 0.4.

**Entry intro.** Before the home page, once per visit, a short kinetic-type intro (`EntryIntro.tsx`, about five and a half seconds, Lukas Dec 2026; the move studied from a launch video's kinetic-type scene, the result our own and in the house style): "component" and "anatomy" spin in alternating concentric rings on the black stage, "component" in solid Pliant, "anatomy" outlined; the rings swell past the frame and give way to the page grid, ten flat chapter-colour tiles opening from the centre that spell "anatomy ◆ of" (the chapter shape as the diamond); those lift away left to right onto a second grid, "component ◆", in the chapter colours the other way round; then that lifts away too while the foil sinks slowly into black (the dusk, 1.3s, eased in and out), which then opens onto the home page on the same black, so light never cuts to dark. The whole timeline is CSS ("Entry intro" in components.css), so it ends even without JavaScript. It is left out for a deep link (#chapter), on a second load in the same tab (sessionStorage, read by the head script before first paint) and under reduced motion, and any key, click, scroll or the "Skip intro" pill ends it. It is decorative (aria-hidden, no pointer events); the glass cube waits for it to finish (`INTRO_DONE`) so its shader does not cost the intro frames.

**Type and colour, Dec 2026.** The display face is Erica One (Google Fonts, OFL): fat, with cut-out counters, one weight, so the display classes set weight 400 and never synthesise bold. The entry intro plays on a holographic foil gradient (`--gradient-foil` in components.css, built from the pastel `color-foil-*` primitives) with ink type, after the iridescent cover of "Expressive type today"; it is the system's one gradient. The home page under it stays on the black stage and the contents is white with ink type (Lukas, Dec 2026). The outro takes a two-colour poster pairing after Kiln's "Too much to watch" identity (`color-pair-*`): forest green under pink, the same in both themes. All pairings pass the contrast check.

**Home page.** After the intro the page is on the home page (`Splash.tsx`). It is one full screen on the black stage with only the title, the subtitle ("An interactive Design System story by Lukas Bayer.", in the lead style) and "Start the story", which lands on the contents: from 1280 px wide the contents fills exactly one screen, so you stop there and scroll on into chapter 00 (narrower screens let it grow). The title fills the screen; it starts on two lines ("Anatomy of / a Component") and, once, a moment after load, re-sets itself on one line while the glass cube moves from beside it to the middle (narrow screens and reduced motion keep the two-line version), because the same words in a different layout are what a component has to survive. The home page is a palette section like the chapters, so scrolling on grows the contents' colour over it.

**Scroll stops.** Every section is a stop (`scroll-snap-type: y mandatory` on the page; `.chapter-section` snaps to its start): the home page, the contents and each chapter. A chapter taller than the screen scrolls freely inside; at its end the page holds, and the next scroll lands on the next chapter, its top right under the nav. Home and contents stop with their top at the top of the screen (Lukas, Dec 2026).

**Reading order.** A bento brief, then rows (Lukas, Dec 2026: more breathing room, alternate the grid on purpose). After the opener (title and promise; the outlined number and the cube are decoration) comes the brief (`.brief` in ChapterHeader): three tiles on the ten-column grid, Why it matters (the black tile, the claim set like a poster), The story (outlined) and The lesson (outlined, full height beside them). Every other chapter mirrors the brief, so moving between chapters feels like turning a spread; on small screens it stacks in that order. Everything after the brief stays calm: rows (`ReadRow`, in `.read-rows`), each opened by a rule, label in the left tile and content in the next three (chapter 00: the primer before the brief, then The anatomy, The count, Your progress; the outro: The final page, System Health, then the page itself), then the challenge (label left; title, goal and buttons right; its steps full width below). Rows, blocks and sections are spaced by one fluid token, `space-section` (4 to 7.5rem). The contents is a page of its own, not squeezed into one screen: the title beside a bento of three "what, who, how" tiles (one black, two outlined), then a bento of the ten chapter tiles whose sizes follow the story: the opening chapter is the big first tile, and from atoms to templates the tiles grow with the component. Large tiles also show the chapter's promise.

**Page grid.** From 64rem everything sits on ten columns with gutter gaps (`.page-grid`, `.read-row`); one contents tile is two columns, so every measure is a whole number of tiles. Row labels take one tile, row content three, and the fifth tile stays open (a `wide` row, the anatomy specimen, runs to the edge). Opener promises and the home byline run the full width on one line (titles keep their own measure); the opener cube spans two. Bento grids (`.bento`: two columns on phones, six on tablets, ten from 64rem) size tiles by meaning, never at random. The open last tile and the cube breaking out of the top right keep the grid from reading as boxes.

**Challenge vocabulary.** Every challenge (and the token flow) uses four pieces only: `.panel` (square ink outline) holds things, `.slot` (dashed) receives them, `.option` is a panel you pick (filled with the chapter colour when chosen), `.step-intro` is plain body copy under a `type-h4` step heading. Feedback is a `.feedback-line` (icon, words, a rule above), never a coloured box; tone is carried by the icon and the words. A finished challenge adds one row, "Your result": the chapter-colour box with the verdict and the principle, then "How I handled it" and the spec card, the same shape as the black "why" row. Chapter 00 opens with a plain-language primer ("New to design systems?": foundations, components, guidelines; one tile each).

**Type scale.** One class per role (`components.css`, "Type scale"), so a reader can tell the level of any text by its look alone:

| Role                                                                                         | Class                       | Element | Look                                                    |
| -------------------------------------------------------------------------------------------- | --------------------------- | ------- | ------------------------------------------------------- |
| Home title                                                                                   | `.type-h1`                  | h1      | Erica One , sized to fill the screen                    |
| Chapter and contents title                                                                   | `.type-h2`                  | h2      | Erica One , title → display → poster (2.25, 4, 5.5 rem) |
| Section title (lesson, challenge, outro, tally)                                              | `.type-h3`                  | h3      | Erica One , title (2.25 rem); big figures borrow it     |
| Subtitle (byline, promise, why, intro)                                                       | `.type-lead`                | p       | Host Grotesk, heading → lead (1.375, 1.75 rem)          |
| Section label ("Why it matters", "The lesson", "Who it's for") and a step inside a challenge | `.type-eyebrow`, `.type-h4` | p, h4   | heading size (1.375 rem), semibold                      |
| Reading text                                                                                 | (default)                   | p, li   | body (1 rem)                                            |
| Meta, hints, spec values, labels inside a specimen                                           | `text-label`                | any     | label (0.875 rem)                                       |

The caption size (0.75 rem) is gone; everything small is the label size. Astryx's theme gives every `<p>` its own 14 px body size; outside the specimens paragraphs take the page's body size, so body text is one size everywhere. Specimens (anything inside an `AstryxScope`, and the mock screens of the challenges) keep the type of the product they show.

**The glass cube.** One WebGL 2 glass cube travels with the reader (`components/cube/CubeStage.tsx`, drawn by `components/ui/glass-cube.tsx`). It stands next to the title on the home page as one 2×2×2 glass cube, then sits in every chapter opener where the cut-out shape used to be. While the next opener rises into view it flies there and changes formation, each cube tumbling once on the way: one cube in the intro, five mismatched ones in the audit, one sitting flat on the grid in foundations, one in tokens and atoms, three joined (molecules), six (organisms), a 3×3 grid (templates), a ring of ten circling one (living), and in the outro one cube again, like the first (Lukas, Dec 2026). The glass is clear, not milky or frosted (Lukas, Dec 2026): the page shows through each cube, the faces carry only a faint sheen, and the rounded edges catch the light as thin, clean white lines. Its inner light is the chapter colour; on the home page it is white glass with white light (Lukas, Dec 2026), and in the outro it carries four chapter colours. The halves of every cube keep turning. One fixed, transparent canvas draws all of them, only where a cube is, and stops when none is on screen. It is aria-hidden; under reduced motion each opener shows its formation standing still; without WebGL nothing is drawn. The cut-out shapes now appear only in the contents overview.

**Astryx.** The design system the story builds on is [Astryx](https://github.com/meta/astryx) (`@astryxdesign/core`, neutral theme). One root `<Theme>` (`components/astryx/AstryxRoot.tsx`) follows the site's light/dark switch; specimens pin a mode with `AstryxScope`. The exercises use its names and API: the audit sorts buttons into Astryx's four Button variants (primary, secondary, ghost, destructive); atoms names `isDisabled`/`isLoading`; the molecule is Astryx's Field order (label, description, input, status) and the assembled field is a real Astryx `TextInput`; the filter dialog is made of Dialog, TextInput, Token and Button; the templates page follows the "Table - Filtering" page template (LayoutHeader, Table, Pagination); governance requests arrive the way Astryx takes them (`astryx gap-report`). The portfolio chrome (tiles, pills, chapter palettes) keeps its own visual language and token pipeline; the specimen button (`.ds-button`) is still ours, because the token chapter has to rebrand it live.

**Chapter colors.** Every chapter has one main color, as tokens: `color-chapter-<id>-field` / `-on-field` (the chapter opener band), `-ink` (accents on the canvas) and `-tint` (the challenge surface). They're checked for contrast like every other pair. Where it fits, a chapter reuses its wayfinding color: Foundations is ochre (primitive tier), Tokens is teal (semantic tier), and Atoms to Templates use their atomic-level colors. The sticky nav carries the current chapter's color in its bottom rule and number.

**Shell and game foundation.** Sticky progress bar (chapter rail, current chapter, J/K and buttons for chapter navigation, System Health meter, spec-card drawer as a native modal dialog, theme, reset), progress persisted in `localStorage` with an in-memory fallback, one `aria-live` region, and reduced motion handled globally.

## Decisions for Lukas

These change the story, scope, game balance or visual direction, so I haven't decided them. Recommendations are in **bold**.

1. **Credit for "Show me the solution".** Watching a solution currently earns half credit; skipping earns nothing; both still let you continue.
   - a) **Half credit and the spec card (current).** Skimmers end with a real summary.
   - b) No System Health, but the card. Health then means "decisions you made yourself".
   - c) Full credit. Simplest, but the meter stops meaning anything.
2. **Do skimmers get spec cards?** Today, cards come only from playing or watching the solution, so a pure skimmer reaches the outro with an empty collection.
   - a) **Show unearned cards in the outro as "the decisions I made", greyed out, so the summary always works.**
   - b) Award every card on scroll.
   - c) Keep it as is.
3. **Chapter 6: du/Sie added as a second step (Lukas, Dec 2026).** After the three layout fixes, the dialog's three messages (written by three teams, mixing du and Sie) come up, and you choose the rule the system writes down: Sie everywhere (full credit; the expected default for purchasing teams at business customers), du everywhere (consistent, so most of the credit) or each team decides (the least). The messages switch to the chosen form. Still open: the rest of the cut-off brief ("find the places where the layout breaks, and…"), if it said more.
4. **Brand alias as a tier.** The chain has four steps (`component → semantic → brand alias → primitive ramp`); the UI shows the brand alias inside the primitive tier, so "three tiers" stays true.
   - a) **Keep it inside primitive (current).**
   - b) Call it a fourth "brand" tier: more accurate, but the lesson is less simple.
5. **Wayfinding palette** (updated). You asked for a main color per chapter, so the chapter colors are now the main color system, and the tier and level colors match them where they overlap. Two things are still open:
   - Decided: Organisms (chapter and organism level color) moved from sky to a new plum ramp (OKLCH hue 325, between violet and magenta), so it no longer echoes the blue intro. Amber was tried first, but at the dark band shade it's nearly identical to Foundations' ochre. Sky stays for info feedback.
   - Decided with the tile restyle: the outro is the ink tile (white text), so the celebration brings its own colour. Templates moved from cobalt to blue to match its tile.
6. **Specimens stay light inside dark mode** in the rebrand challenge (both mini screens are pinned to light, for a fair comparison). Alternative: let the tokenized one follow the theme, which shows a second advantage of tokens but makes the comparison less direct. **Recommend: add a later "Now try dark mode" beat where only the tokenized one can follow.**
7. **"14 variants → 3" (Chapter 1).** Implemented as recommended: 3 or 4 both count as right, and the feedback explains the trade-off. To make 3 the only right answer, change `acceptedGroups` in `chapters/audit/mess-data.ts`.
8. **The audit board in dark mode.** The 14 found buttons keep their original (light-product) colors on the dark canvas, because they're a picture of the old product. Alternatively, put the board on a light "screenshot" surface in both themes. **Recommend: the light surface, so it reads as evidence.**
9. **Outro links.** The portfolio URL and contact method are needed.
10. **How strict is "on the grid" (Chapter 2)?** Each gap accepts a small range instead of one value (padding 16–32, title → details 4–8, details → description 12–16, description → actions 20–32, between buttons 8–12), because rhythm is a judgment call. The solution shows one answer (24 / 4 / 12 / 24 / 8).
    - a) **Keep the ranges (current); the feedback explains the trade-off.**
    - b) One right value per gap: clearer lesson, more "guess what I was thinking".
    - Ranges live in `GAPS` in `chapters/foundations/scale.ts`.

11. **The tile restyle (after the 8B "merge." template).** Done: ground `#EEF0F3`, ink `#0E0E10`, nine flat tile colours (`tokens/primitive/tile.json`), Pliant 800 at 115% width for display, Host Grotesk for body, tile rows with fluid gutters, pill buttons with a wipe-in hover, numbered chapter tiles on the splash. Open:
    - a) **DM Mono stays for spec values** (px, hex, token names, ratios), a third typeface the template doesn't have. Recommend keeping it: the spec values are the lesson. b) Set them in Host Grotesk with tabular figures.
    - Atoms (purple `#A15CF6`) and Organisms (lilac `#CDB4FA`) are the same hue family at different lightness. They never sit next to each other except in the chapter rail. a) **Keep them.** b) Give Organisms a colour further from purple; all nine template colours are taken, so it would be a tenth of our own.
    - The specimen button stays a classic 8px-radius blue button inside the pill-and-tile page. That's deliberate (it's the product you're designing, not the portfolio's UI), but it may read as inconsistent. a) **Keep it.** b) Restyle the specimen too, which rewrites Chapter 0 and 3's copy about its values.
    - The challenge result is a tile in the chapter colour, so feedback tone is carried by icon and words, never by colour (already the rule).

12. **The Storytel direction (ILLO Studio).** Layered on the tile restyle without reworking it: warmer, print-like tile colours (orange, yellow, mint, green, blue, pink moved toward that palette), square-cornered tiles, a black splash stage, and a cut-out shape per chapter (slab with a notch for the button, stacked mismatched blocks for the mess, a 4 pt staircase for foundations, and so on). On hover a shape jumps between three poses like stop-motion paper. Open:
    - a) **Keep the reading parts on the light ground** and only the splash on black. b) Put the whole page on black like the reference: stronger, but long lesson text on black is harder to read, and dark mode would lose its point.
    - Redrawn (Dec 2026) as one family of square diamonds, cleaner after your references: a single diamond is a component, grouped diamonds are patterns, bigger groups in a frame are templates and pages. Intro is an empty outline (the undecided button), the mess is blocks at mismatched angles, sizes and tones, foundations three stacked planes, tokens three diamonds stepping from faint to solid (primitive, semantic, component), then one diamond, four grouped, nine grouped, a framed page whose header, side and content are tones, the frame filled solid, every part in use (living, Lukas, Dec 2026), and a solid core with new pieces still arriving (outro; swapped from living, kept, Lukas, Dec 2026). Tones are the shape's own colour at lower opacity. Open: foundations as stacked planes is my reading of your cut-off note ("foundations maybe just on…").

13. **One palette per section, and one backdrop.** Every chapter, and the contents, is its own full-bleed section with one palette. Decided: option b, after the Stride reference. In light mode the base is the saturated chapter colour itself, the opener is a white block with the ink cut-out shape, the "why it matters" tile is ink with the chapter colour as its text, and panels are outlined in ink. Dark mode keeps the deep bases with the coloured opener. The whole story shares one fixed backdrop (SectionBackdrop): when the section crossing the line 40% down the screen changes, the new colour grows out of the middle of the screen as a soft-edged circle (about 0.7 s; instant under reduced motion). Open: a) the challenge specimens keep their own blue and white, which sits loud on the red, orange and purple chapters; b) should dark mode go bold too; c) **The travelling object: removed (Lukas, Dec 2026).** A decorative button (Traveller) used to fly from opener to opener and grow stage by stage; once the glass cube travelled too, two moving objects were one too many, so the button is gone and the cube is the one travelling object. d) **The outro landing, built.** The outro is the one big celebration: "Your system, assembled" is a page made of one part per chapter (header from tokens, sidebar from foundations, dialog, field, list, the button family from the audit, footer from governance), drawn as a dashed blueprint with one slot left open, the primary action. The slot holds the finished button ("Shipped"); when it scrolls well into view, every part fills with its own chapter colour, one after another starting at the slot, and the line "Shipped. One button, a whole system." appears. Each part says whether it was your call, seen in the solution, or the system default, and shows the decision itself, worded from the stats its challenge saved ("14 found, 4 kept: primary, secondary, ghost, destructive."); unplayed or unbuilt chapters show their spec card's default. The formatters live in copy-outro.ts; each new challenge adds one. Without motion it lands as soon as the slot is in view. Open: the contact block still needs the portfolio URL and contact method (decision 9).

14. **Governance answers (Chapter 8), confirmed (Lukas, Dec 2026).** Each request has one recommended call (purple button: keep local; date range picker: accept; editable cells: adapt); a defensible second choice earns half credit. The copy is in `src/content/en/copy-living.ts`.
15. **Atoms rounds.** "Play again" moves to the next broken state (focus, disabled in dark, loading width), so a replay is a new puzzle, not the same answer. Recommend keeping it; the alternative is a random round.

16. **Challenges on white, components in the chapter colour (Lukas, Dec 2026).** Every challenge is a full-width white band inside its chapter (ink band in dark mode); the chapter colour stays for the story around it. On the band the specimen buttons are filled with the chapter colour and have ink labels, and the result panel is the chapter colour. To make the chapter colour match the component it's about, Chapter 1 (the mess, whose found buttons are blue) is now blue and Chapter 7 (templates) took its red (confirmed by Lukas, Dec 2026).

17. **The glass cube replaces the chapter shapes (Dec 2026).** Built from your request: the cube travels and multiplies; the shapes stay only in the contents overview. Decided: a) the home page shows one white 2×2×2 cube (Lukas, Dec 2026); the outro closes the story with one cube again, in four chapter colours (Lukas, Dec 2026). b) The travelling button is dropped: the cube is the one travelling object (Lukas, Dec 2026). c) Formations per chapter are my reading of the story (audit as a mess of five, foundations sitting flat, then 1, 3, 6, 9, a ring of 11, one cube).

18. **Astryx as the system in the story (Dec 2026).** The exercises now use Astryx's real names, variants and anatomy, and chapter 5 renders a real Astryx TextInput. Variant "tertiary" is renamed "ghost" everywhere (tokens included), and the molecule's correct order is now label, description, input, status (Astryx puts the description before the input). Open: the specimen button is still our own `.ds-button`, so the token chapter can rebrand it; replacing it with Astryx's Button would mean theming Astryx per chapter and rebuilding the rebrand exercise on `defineTheme`. Worth it? Also: `npx astryx doctor --built .` passes with no failures, but warns that the portfolio chrome itself is hand-built (about 1,300 places: raw elements and class names instead of Astryx components). That is by design today, since the chrome follows the 8B and Storytel visual language; rebuilding the chrome on Astryx Layout, Button and Link would make the site itself a proof of the system, at the cost of that look.

19. **Scope on the contents page, confirmed (Lukas, Dec 2026).** The contents says in plain words what this is, who it's for and how to read it (`scope` in `src/content/en/copy-splash.ts`); the audience wording is confirmed.

## Credits

- Direction for the colour blocks, black stage and per-category shapes after ILLO Studio's Storytel visual system (Behance). Reference only: no shapes, artwork or text are copied.
- Visual language after the "merge." template by 8B (MIT licence): its colour tiles, type pairing, radii and pill buttons. None of its content, photos or names are used.
- [Astryx](https://github.com/meta/astryx) by Meta Open Source (MIT licence): `@astryxdesign/core`, `@astryxdesign/theme-neutral` (with its bundled fonts) and `@astryxdesign/cli`. Component names, variants and the Field anatomy in the exercises follow its documentation.
- The glass cube is adapted from the "Glass Cube" component on 21st.dev (a WebGL 2 ray-traced 2×2×2 glass cube). Kept: the cube, its glass and inner light, the turning halves. Removed: the pedestal, floor, studio room and camera controls. Added: a transparent canvas, several cubes per draw, and scroll-driven formations.
- Erica One and Host Grotesk via Google Fonts (OFL).

## Small things I fixed or chose along the way

- Tile restyle: the full-bleed chapter band became a row of tiles (colour tile with number, title and promise; ink "why it matters" tile; white story tile; tinted lesson tile). Challenges are white tiles; a solved challenge shows its result in the chapter colour. Semantic and molecule wayfinding text moved to step 700, because 600 failed AA on the grey ground (4.39:1).
- De-slop pass (with the `frontend-design` skill, installed in `.agents/skills/`): removed the all-caps mono labels ("THE STORY", "CHALLENGE · IN PRODUCTION"), the "00 —— Chapter 0" eyebrow, middle-dot meta strings and the translucent blurred nav. Replaced the identical rounded bordered cards with a full-bleed chapter band, and gave challenges a chapter-tinted surface with a top rule in the chapter color. Mono type is now only for real spec values (px, token names, ratios).
- There's no shadcn setup (no `components.json`), on purpose: the brief rules out default shadcn styling, and this project's components are built on its own tokens. Vendored components still go in `src/components/ui/`, so a later `npx shadcn init` would find them where it expects.

- `color-text-muted` failed AA on the sunken surface (4.40:1); moved it to `neutral-700`.
- Added `color-action-primary-border` (needed by the status chip) and `space-control-*` semantic tokens, so the button's padding doesn't borrow "inline/stack" names.
- Chapter 7's promise is "…and a way to measure how much of it really is", to introduce the coverage meter.
- Keyboard: chapter navigation uses J/K (ignored inside form fields and dialogs). Moving between chapters moves focus to the chapter heading.
- Drag and drop uses `@dnd-kit/core` with the pointer sensor only. Keyboard and click go through plain buttons (select, then "Move here"), so there's never a hidden keyboard drag mode to learn.
- The button now has secondary, ghost and destructive variants as component tokens (`button-secondary-*` etc.), with semantic `color-action-danger-*`. All 252 pairings pass AA.
- Contrast ratios are rounded down when shown (5.258 shows as 5.25:1), so a value displayed as passing always really passes.
- The Chapter 2 card is pinned to light, like the Chapter 3 mini screens (see decision 6).
- System Health weights are equal (1/8 per challenge). They're set in `game/policy.ts`.

## Placeholders

`TODO(Lukas): …` blocks mark where a real story is needed. They are hidden for now (Lukas, Dec 2026): set `SHOW_TODOS` in src/components/RichText.tsx to true to see them as dashed callouts again; rows and headings whose only content is a TODO (the story row, "How I handled it") are left out meanwhile. To list them all:

```bash
grep -rn "todo:" src/content
```
