# Experimental visual-system migration plan

## Status

Design direction locked on 2026-07-13. This document replaces the earlier
content-first cleanup plan. Most of that structural simplification has already
landed: public pages are single-column, persistent rails are gone, filters are
disclosed, and the React design system renders every public page.

The Phase 0 display-family gate passed on 2026-07-13: Archivo is approved for
production migration, Science Gothic is rejected, and Roboto Flex remains an
unselected comparison.

The remaining work is a complete visual reset, not another incremental polish.

## Objective

Turn mattdoes.online into an interactive post-digital publication: a visually
expressive system built from a disciplined Swiss grid, digital decay, archival
markup, elastic typography, and ambient creative coding.

The redesign must be visually distinct from the current black minimalist site
while preserving its fundamentals:

- the Vault -> Note record -> Intake -> Content model -> Emit publishing path;
- static, readable HTML rendered by the React design system;
- writing, Thoughts, Topics, search, feeds, and stable permalinks;
- the live and build-time Listening data path;
- no trackers, no client-side React, and no audio;
- the pink accent as the recognizable through-line.

## Locked design direction

### Visual character

- Use a visible Swiss grid as the compositional skeleton.
- Hold the grid in balanced tension with post-digital disruption: offsets,
  overlaps, misregistration, crop marks, dither, raster noise, compression
  artifacts, scan behavior, timestamps, coordinates, and catalog identifiers.
- Keep typography and generated graphics dominant. Authored images remain
  content; selected album art or Vault media may occasionally be transformed
  into collage material rather than used as routine thumbnails.
- Use archival markup made from real data plus clearly derived signals. Do not
  invent pseudo-technical values and present them as facts.
- Keep stable, predictable navigation while making its scale, placement,
  typographic behavior, and transitions expressive.

### Color and themes

- Keep pink as the permanent site signal in both themes.
- Provide separately art-directed light and dark palettes rather than a simple
  inversion.
- Default to the visitor's `prefers-color-scheme` setting on desktop and mobile.
- Retain a persisted manual light/dark/system override without a first-paint
  flash.
- Allow one restrained reactive secondary color. Listening supplies it when
  possible; otherwise derive a muted fallback from local time and the active
  section.
- Never use the reactive color where it can weaken text, focus, control, or
  state contrast.

### Typography

Use only freely licensed, self-hosted font files:

- **Archivo** for elastic display typography. Its width and weight axes are
  available to covers, transitions, hover/touch reactions, and the Listening
  poster.
- **Newsreader** for sustained long-form reading.
- **Instrument Sans** for navigation, Thoughts, interface text, and quiet
  supporting copy.
- **Azeret Mono** sparingly for OCR-like annotations, indexes, coordinates,
  timestamps, and derived-signal labels.

Subset the families to the language coverage and axes the site actually uses.
Load only the faces used by a page, preload only a genuinely critical face, and
define metric-compatible fallbacks to minimize layout shift.

ADR 0012 supersedes ADR 0004's designation of JetBrains Mono as the brand font.
It does not discard ADR 0004's reliable delivery principles: committed WOFF2 files,
relative font URLs, a single source of `@font-face` declarations, real font
files in the design bundle, and protection against Vite library-mode base64
inflation.

### Motion and creative coding

- Be mostly still at rest.
- Trigger motion because something happened: a track changed, the visitor
  navigated, new content appeared, or the visitor directly interacted.
- Let Listening lead the ambient signal. Pointer, touch, scroll, and device
  orientation produce local reactions only.
- Use a controlled transition hybrid: elastic grid/type morphs supported by
  short digital-decay or print-registration effects.
- Make the homepage cover manipulable. Drag/touch may bend or retune its type
  and signal field; release returns it to the authored composition.
- Keep every enhancement optional. Static markup must remain complete and
  navigable before scripts run.
- Stop animation work in hidden tabs and prerendered documents. Do not run an
  idle animation loop merely to keep the page looking alive.
- Under `prefers-reduced-motion`, use direct editorial cuts and static signals.

### Responsive behavior

- Give mobile adaptive expression, not a stripped-down desktop layout.
- Replace pointer reactions with intentional touch, scroll, and optional device
  orientation behavior.
- Preserve the visual identity while reducing simultaneous layers, animation
  cost, and fine-grained controls on small screens.
- Never require hover, precise dragging, or device orientation to reach content
  or complete navigation.

## Page rooms

The major sections are distinct rooms connected by the shared grid, type
system, pink signals, archival notation, and transition language.

### Home: cover to index

- Open with a generative typographic cover rather than a conventional hero.
- Let the live Listening state lead its ambient signal without turning the
  homepage into a now-playing dashboard.
- Make the cover the secondary hands-on interaction after the Listening
  instrument.
- Resolve into a structured editorial index as the visitor scrolls.
- Keep the index useful without interaction: featured writing, recent work,
  recent Thoughts, and clear routes into the section rooms.
- Use abstract Vault influence through Topics, dates, recency, and relationships;
  do not expose file paths or Obsidian structure.

### Writing: catalog to poster

- Keep chronology and filtering as the dependable catalog foundation.
- Punctuate the archive with larger poster-like entries that break the grid and
  establish rhythm.
- Use type scale and spatial composition instead of conventional cards.
- Keep tag and kind controls compact and predictable even when their presentation
  is expressive.
- Ensure the plain document order remains logical when CSS or enhancements are
  unavailable.

### Thoughts: day sheets and field

- Preserve Notebook day grouping from the existing reader-first projection.
- Render each day as a readable sheet that loosens into a spatial field of
  fragments, timestamps, and annotations.
- Keep permalink targets stable and obvious to keyboard and touch users.
- Avoid turning Thoughts back into the equal-weight archive feed rejected by
  ADR 0011.

### Listening: timeline and generative poster

- Lead with a silent hybrid instrument: a clear scrubbable recent-history
  timeline paired with an elastic generated poster for the selected track.
- Use real recent-track data. Derived color and geometry must be deterministic
  and labeled as visual signals when surfaced as values.
- Never play audio, previews, interface sounds, or ambient sound.
- Keep the server-rendered recent-track list as the semantic and no-JS base.
- Enhance that list rather than replacing it with a canvas-only experience.
- Preserve user selection while live polling refreshes the underlying data;
  do not yank the instrument back to the newest track mid-interaction.
- Keep the Durable Object/KV producer-reader architecture and current polling
  cadence unchanged.

### Articles: expressive frame, calm core

- Use an expressive opening composition, margins, section transitions, and end
  matter around a stable reading column.
- Set long-form body text in Newsreader with controlled line length and rhythm.
- Keep annotations in margins on large screens and move them inline at sensible
  points on narrow screens.
- Do not continuously distort body text, move paragraphs, or animate reading
  position.
- Keep footnotes, tables, code, callouts, figures, and related reading legible
  in both themes.

### Topics and search

- Treat Topic paths as the public, abstract influence of the Vault.
- Use relationship lines and derived signals only where the underlying Topic
  data supports them.
- Keep search input and results immediately understandable; experimental
  presentation must not hide the primary task.
- Reuse the writing catalog grammar for results rather than inventing another
  result-card system.

### About and colophon

- Treat these as archival documents inside the same publication.
- About remains authored content with selected contact routes.
- Colophon may expose the real design tokens, font sources, build facts, and
  signal derivations because technical detail is the page's purpose.
- Neither page needs a separate interactive toy.

## ADR review and migration consequences

### ADR 0001 — Importmap for shared browser modules

**Preserve.** Any new enhancement modules must enter the existing hashed-asset
and importmap graph. If the cover, signal field, or Listening instrument shares
browser code, use normal source imports and extend the document/asset contract.
Every new inline head script would require CSP hashing; prefer external hashed
modules and avoid adding inline script.

### ADR 0002 — Shared Worker code via relative imports

**Unaffected by default.** The redesign should consume the existing Listening
payload and should not need new Worker transport behavior. If a shared module
bundled by Workers is changed, retain the redeploy-all rule.

### ADR 0003 — React components as renderer and design system

**Preserve and use as the migration vehicle.** Final visual work belongs in
typed React components and the shared stylesheet so the shipping static site and
the visual design surface remain one source. Do not leave a standalone prototype
as a second implementation.

### ADR 0004 — Brand fonts in the design-system bundle

**Superseded in part by ADR 0012.** Archivo replaces JetBrains Mono as the
approved display family within the four-family redesign system. Preserve ADR
0004's delivery principles: committed files, self-hosting, relative URLs, one
source of `@font-face` declarations, real files in the design bundle, and
protection against Vite library-mode base64 inflation.

### ADR 0005 — React renderer is the public site

**Preserve.** The document shell, SSG bundle, and static rendering stay in
place. The Listening exception remains the safest progressive-enhancement seam:
`templates/rows.js` owns server/live track-row bytes while React owns the room
around them.

### ADR 0006 — Build-time Listening snapshot from the Worker

**Preserve and exploit.** The build-time snapshot supplies meaningful initial
content and the first deterministic visual signal. No-JS and Worker-unavailable
visitors must still receive recent listening content rather than an empty
instrument.

### ADR 0007 — Prerender via static speculation rules

**Preserve with stricter animation lifecycle tests.** New enhancements must
defer network and animation work during prerender, re-read theme and current
state on activation, and remain safe through bfcache restoration. Do not hold
the whole page at opacity zero for an entrance animation.

### ADR 0008 — Durable Object poller for Listening

**Preserve unchanged.** The instrument is a richer reader of the existing
snapshot, not a reason to add visitor-triggered Last.fm calls, change polling
cadence, or route traffic through the Durable Object.

### ADR 0009 — Emit split into focused modules

**Preserve.** Put deterministic visual derivations in a small pure projection
module rather than page renderers or `lib/emit/index.js`. Candidate ownership:
an `editorial-signals` module that maps existing editorial/listening/topic inputs
to stable section, color, and composition seeds.

### ADR 0010 — Dual Row authority with parity glue

**Preserve until evidence justifies reopening.** Restyle the shared Row contract
carefully and update both authorities when its markup or attributes change. The
Listening instrument should wrap/enhance the byte-equal track list instead of
forcing a third renderer. Keep the row-parity and timeline-control tests as hard
gates.

### ADR 0011 — Reader-first editorial projections

**Preserve and deepen.** Notebook days, Topic paths, and the Editorial home
projection are the correct upstream seams for the distinct rooms. Extend the
home projection only if the approved cover-to-index composition needs additional
deterministic inputs; do not calculate editorial relationships inside JSX.

## Delivery plan

### Phase 0 — Prove the visual system before migration

1. Build one throwaway prototype route containing four representative surfaces:
   homepage cover/index, writing catalog/poster, article reading core, and the
   Listening timeline/poster.
2. Use real production-shaped content, long titles, empty states, code, tables,
   and long track names rather than idealized placeholder cards.
3. Prototype desktop and mobile in both themes with the four locked fonts.
4. Test Archivo's width and weight axes under real interaction and confirm that the
   effect remains readable when fonts are loading or unavailable.
5. Validate the 60/40 grid-to-disruption balance and reactive-color ceiling.
6. Approve screenshots and interaction recordings before changing public page
   components.

**Gate:** the prototype must look recognizably unlike the current site while
still making navigation and reading obvious.

**Display-family result (2026-07-13):** Archivo passed the lab's desktop/mobile,
light/dark/system, reduced-motion, loaded, fallback, and failed-font states.
Science Gothic is rejected; Roboto Flex remains comparison-only.

### Phase 1 — Clean the style foundation

1. Move canonical styling under `design-system/src/styles/` now that ADR 0005's
   React cutover is complete.
2. Split the current monolithic stylesheet into explicit layers: fonts, tokens,
   reset/base, grid, typography, chrome, content primitives, room styles,
   effects, and utilities.
3. Keep one compiled `_shared.css` asset for the public site and one derivation
   for the design bundle; do not introduce duplicated hand-maintained CSS.
4. Define semantic tokens for canvas, ink, paper/surface, pink signal, reactive
   color, grid, annotation, decay, focus, type scale, spacing, and motion.
5. Implement system/light/dark resolution in `theme-boot.js` and `tweaks.js`,
   including persisted override and prerender/bfcache reapplication.
6. Commit the subsetted OFL font files and update the design-sync font pipeline.
7. Add fallback metric overrides, font-display behavior, and critical preload
   rules; update both document preloads and `_headers` Early Hints together.
8. Verify the implemented public and design-bundle font assets against ADR
   0012's delivery consequences.

**Gate:** the build and design bundle consume the same tokens and font faces,
with no visual component migration yet required.

**Implementation result (2026-07-13):** Phase 1 passed. The canonical stylesheet
graph is split into source-ordered semantic fragments while Emit still produces
one hashed public stylesheet. The public build and design bundle now share the
approved dark/light/system tokens, four font roles, nine self-hosted WOFF2
payloads, and four measured local fallback faces. The 24-component design bundle
renders cleanly, and no public component has moved onto the new visual system.

### Phase 2 — Build shared visual primitives

1. Replace the current header treatment with stable navigation in the new grid.
2. Create reusable components for archival labels, derived-signal disclosures,
   crop/registration marks, responsive margin notes, and poster fields.
3. Create a small browser enhancement lifecycle shared by the cover and
   Listening instrument: visible-tab only, prerender-aware, bfcache-safe, and
   reduced-motion aware.
4. Prefer CSS and SVG for persistent composition; use JavaScript only for state
   and direct interaction. Avoid a permanent canvas/WebGL dependency unless the
   prototype proves it necessary.
5. Add the deterministic signal projection upstream of React.
6. Establish the controlled cross-room transition vocabulary without changing
   route semantics or speculation rules.

**Progress (2026-07-15):** Phase 2 is complete. The public `Topbar` uses the
reusable 12-column publication grid while preserving named navigation,
current-room state, search, live status, and a no-script narrow-screen menu. The
design system exports reusable archival labels, derived-signal disclosures,
crop/registration marks, responsive margin notes, and poster fields with static
HTML and CSS/SVG composition. `createEnhancementLifecycle` provides the future
cover and Listening instrument with a visible-tab-only, prerender-aware,
bfcache-safe, reduced-motion-aware browser boundary through the existing hashed
importmap. `projectEditorialSignals` derives stable, explicitly sourced visual
seeds from public editorial, Topic, and Listening projections before React.
Every `.page` now shares one short, token-driven cross-room transition while the
header and footer remain stable; reduced motion uses a direct cut. Route
semantics, speculation rules, feeds, Intake, Workers, and client-React policy are
unchanged.

**Gate: passed (2026-07-15).** Primitives work in light/dark, mouse/touch,
motion/reduced-motion, and with scripts disabled.

### Phase 3 — Migrate the homepage

1. Replace the current intro/lead layout with the generative cover.
2. Feed it deterministic editorial and Listening signals from the server render.
3. Add local pointer/touch manipulation with a stable reset on release.
4. Transition from cover to structured index in ordinary document flow.
5. Preserve direct links to featured writing, recent work, Thoughts, Listening,
   and the full archive.
6. Verify that live Listening updates adjust only the intended signal instead of
   reflowing or replacing the cover.

**Progress (2026-07-15):** Phase 3 is complete. `HomeCover` opens the static
page with the approved Archivo/SVG field and truthfully labels the separate
Listening-color and editorial-composition inputs. `projectEditorialHome` now
supplies featured writing, recent work, Notebook days, developed Topics, and a
bounded Listening lead to the ordinary-flow index. The hashed `home-cover.js`
entry uses the shared lifecycle for pointer/touch retuning and stable release,
while `now-playing.js` changes only the finite decorative color attribute after
an authoritative live update.

**Gate: passed (2026-07-15).** The complete cover/index works as static HTML;
mouse/touch reset, reduced motion, prerender/bfcache lifecycle, hashed-asset
failure, responsive layouts, both palettes, and live-signal isolation are
covered by automated and browser checks.

### Phase 4 — Migrate writing and article reading

1. Build the catalog-to-poster archive grammar on the existing editorial rows.
2. Keep filter attributes and progressive enhancement intact.
3. Add deterministic poster emphasis without requiring new Vault frontmatter.
4. Rebuild article headers, margins, section transitions, and end matter around
   the calm Newsreader body column.
5. Adapt tables, callouts, code, figures, blockquotes, and footnotes to both
   palettes before declaring the article room complete.
6. Apply the same catalog grammar to Topics and search results.

**Progress (2026-07-15):** Phase 4 is complete. A pure timezone-stable catalog
projection preserves chronology and derives finite poster emphasis without new
frontmatter. Blog and section archives retain the Row/filter seam; Topics keep
semantic article/heading boundaries; search builds the same catalog hooks with
text-safe DOM. Article pages use an expressive archival masthead and responsive
real-data margin notes around the calm Newsreader core, with palette-aware code,
callouts, tables, figures, blockquotes, and footnotes.

**Gate: passed (2026-07-15).** Filter/data attributes and no-script routes are
unchanged, deterministic output holds across process timezones, rich structures
pass contrast and containment checks in both palettes, and 390–1680px browser
checks found no page overflow.

### Phase 5 — Migrate Thoughts

1. Render Notebook days as day sheets in normal flow.
2. Layer the spatial field using CSS grid and progressive enhancement, keeping
   DOM order chronological and permalinks stable.
3. Use timestamps and Topic relationships as real archival annotations.
4. Collapse margins and layers intentionally for mobile rather than merely
   stacking the desktop composition.

**Progress (2026-07-15):** Phase 5 is complete. `projectNotebookDays` remains
the reader-first owner of day/Thought order and now derives canonical day-level
Topic annotations upstream of JSX. `NotebookDay` renders complete static day
sheets with timestamps, Topic connections, stable fragment targets, and
CSS-only 12-column placement. The compact homepage projection hides room-only
registration marks while preserving canonical `/thoughts/#…` links.

**Gate: passed (2026-07-15).** DOM order and stable anchors are unchanged, no
new JavaScript or React island was added, 3rem permalink targets work in both
contexts, and the 640px reset intentionally collapses every field layer to one
column without horizontal overflow.

### Phase 6 — Build the Listening instrument

1. Keep the existing server-rendered track rows as the semantic timeline and
   no-JS fallback.
2. Enhance the timeline with scrub/select behavior rather than duplicating its
   data in an unrelated client renderer.
3. Render the selected track as an Archivo poster whose width and weight axes
   and derived color respond deterministically to the track identity and
   playback state.
4. Reconcile live polling with user selection and bfcache/prerender lifecycle.
5. Reserve instrument dimensions before enhancement to avoid layout shift.
6. Verify keyboard, touch, coarse pointer, screen-reader, hidden-tab, stale-data,
   and empty/warming states.

### Phase 7 — Migrate utility and document rooms

1. Restyle About and Colophon as archival documents.
2. Keep Search task-first while adopting the shared catalog results grammar.
3. Adapt Topics to the new relationship notation without exposing Vault paths.
4. Update the tweaks control to system/light/dark and any narrowly useful visual
   preference; do not turn it into a second design application.
5. Recheck feeds, metadata, sitemap, and structured content to ensure the visual
   migration did not leak into publishing semantics.

### Phase 8 — Retire the old visual system

1. Remove unused rail, hero, row, animation, theme, and card selectors only
   after their final consumer has migrated.
2. Remove obsolete components and config copy rather than leaving compatibility
   shells.
3. Remove JetBrains Mono files and preload/header references after every page and
   the design bundle use the new fonts.
4. Delete temporary prototype code and visual migration flags.
5. Update CONTEXT.md's Design system description and the design-sync notes to
   describe the final system accurately.
6. Run a final selector/markup audit so the new stylesheet contains no legacy
   rules whose only evidence is a historical test.

## Verification strategy

### Automated gates

- Run the full existing suite, especially accessibility, contrast, CSP, asset
  contract, header golden, prerender safety, progressive enhancement, section
  parity, editorial surfaces, timeline controls, Row visual grammar, and
  byte-parity tests.
- Add tests for system-theme resolution, persisted override, and no-flash boot.
- Add tests that every reactive color stays decorative and that semantic colors
  meet contrast requirements in both themes.
- Add tests for deterministic signal derivation from the same inputs.
- Add Listening-instrument tests for selection preservation across live refresh.
- Add reduced-motion and prerender tests for every new enhancement entrypoint.
- Extend asset budgets to cover each font subset and enhancement module.
- Start every performance check with `npm run check:assets`; do not claim Core
  Web Vitals improvements without a live trace.

### Manual visual matrix

- Mobile: 360px and 390px widths, portrait and landscape where relevant.
- Tablet: approximately 768px.
- Desktop: 1280px and 1440px, plus one wide viewport.
- Light, dark, and system-following behavior.
- Mouse, keyboard, touch/coarse pointer, and reduced motion.
- Fonts loaded, slow-loading, and failed.
- Listening playing, idle, stale, warming, empty, and actively selected.
- Short and long titles, dense articles, empty archives, and image-heavy notes.

### Acceptance criteria

- The site is visually distinct from the current design; pink and the authored
  content are the deliberate continuities.
- Stable navigation exposes writing, Thoughts, Listening, search, and About
  without requiring experimentation.
- Home, Writing, Thoughts, Listening, and article reading feel like distinct
  rooms in one publication.
- The homepage cover and Listening instrument are the only primary hands-on
  moments; neither blocks ordinary navigation.
- Pages are mostly still until data changes or the visitor interacts.
- Light and dark are independently art-directed and follow the system by default.
- Mobile feels intentionally expressive rather than reduced or overcrowded.
- Article body text remains calm and readable.
- The Listening instrument is silent and remains useful without JavaScript.
- Vault structure influences relationships and composition without exposing
  private authoring mechanics.
- The redesign does not alter Intake, public routes, feeds, Worker polling, or
  the publishing model.
- No new effect creates an idle animation loop, layout shift, CSP regression,
  prerender network leak, inaccessible state, or dependency on client React.

## Recommended implementation order

Execute the phases as vertical slices and keep the public site shippable after
each one. Do not begin with a wholesale rewrite of `_shared.css`. First prove the
new system, then make a structural CSS move with no intended visual change, then
migrate one room at a time behind the existing static-rendering and progressive-
enhancement boundaries.
