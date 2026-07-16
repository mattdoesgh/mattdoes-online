# design-sync notes — @mattdoes/ds

Repo-specific gotchas for future syncs of the mattdoes.online design system.

## Layout
- The DS package lives in `design-system/` (not repo root). Run all design-sync
  commands from `design-system/`: `.design-sync/`, `.ds-sync/`, and `ds-bundle/`
  are rooted there. `--node-modules ./node_modules`, `--entry ./dist/index.es.js`.
- This DS is also the site's build-time renderer (React SSG via `ssg/`), so the
  component source is the single source of truth — keep that in mind when a sync
  surfaces a markup question; the answer is whatever the live site needs.

## Build
- `npm run build` (Vite library mode) emits `dist/index.es.js` (the entry),
  per-file `dist/**/*.d.ts`, and `dist/style.css`. The JS entry (`src/index.ts`)
  is intentionally CSS-free so it runs under Node for SSG; the stylesheet builds
  from the separate `src/styles-entry.ts` entry. `cfg.cssEntry` points at the
  emitted `dist/style.css`, which bundles the canonical ordered graph under
  `src/styles/` minus its URL-backed `@font-face` blocks (see Fonts — a Vite
  plugin strips those payload-bearing rules). Local metric-fallback faces remain
  in the emitted CSS. Emit bundles the complete graph into the public
  `_shared.css` asset.
- **The converter resolves component exports via `package.json` `types`
  (`./dist/index.d.ts`). The dts MUST land FLAT at `dist/index.d.ts` (with
  `dist/components/*.d.ts` etc.), NOT under `dist/src/`.** `vite.config.ts`
  pins this with `dts({ ..., compilerOptions: { rootDir: 'src' } })`. Without
  that, vite-plugin-dts 5 (unplugin-dts) derives the output root from the
  tsconfig `include` (`["src","ssg"]`) → project root, prefixing every
  declaration with `src/` (`dist/src/index.d.ts`) and leaving the `types` entry
  dangling. The converter then parses the .d.ts files, finds **0** PascalCase
  exports, logs `[ZERO_MATCH] … tokens-only DS`, and produces a 0-component
  bundle whose diff marks ALL components `removed` — i.e. it would WIPE the
  project. This regressed when #73 bumped vite-plugin-dts 4→5 (2026-06-22) and
  was fixed the same day by adding `rootDir`. If a future sync ever reports
  `[ZERO_MATCH]` / "tokens-only", check `dist/index.d.ts` exists FIRST — do not
  upload a 0-component build.

## Fonts
- The canonical faces and files live together under `src/styles/fonts.css` and
  `src/styles/fonts/`. ADR 0012 adds Archivo, Newsreader, Instrument Sans, and
  Azeret Mono; the five JetBrains Mono files remain transitional until Phase 8.
  Emit copies the WOFF2 files to public `/fonts/`, while design-sync harvests the
  same declarations via `cfg.extraFonts: ["src/styles/fonts.css"]`.
- Vite library mode ALWAYS base64-inlines url() assets (`build.assetsInlineLimit`
  is ignored), which would bloat `dist/style.css` — and the design bundle's
  `_ds_bundle.css` with base64. `vite.config.ts` therefore strips only
  URL-backed `@font-face` blocks from emitted CSS; design-sync re-adds those nine
  faces as real WOFF2 files. The four local-only, metric-adjusted fallback faces
  stay in `_ds_bundle.css` and add no payload. `cfg.runtimeFontPrefixes` stays
  absent so missing-font checks remain meaningful. Keep `fonts.css`, the
  canonical files, and `fonts/SOURCES.md` in sync.

## README / guidelines
- `readmeHeader` is supported again as of the 2026-06-22 staged scripts (it's in
  `lib/common.mjs`'s validated key allowlist and handled in `package-build.mjs`);
  the earlier "removed, fails with unknown key" note is obsolete. We deliberately
  keep shipping the DS's authored intro via
  `cfg.guidelinesGlob: [".design-sync/conventions.md"]` → the bundle's
  `guidelines/` (which the design agent reads); the bundle README stays the
  converter's template. Keep editing `.design-sync/conventions.md`. Switching to
  `readmeHeader` (prepended to the README, inlined into the design agent's system
  prompt) is now a viable option if guidelines/ ever stops being read — but it's
  a change, not a fix; only do it deliberately.

## Tokens & callout (linter requirements)
- `package-validate` / the design linter flags custom-property DECLARATIONS under
  component selectors. `.callout*` therefore sets `border-left-color` / `background`
  / title `color` directly per variant (no `--co-accent` cascade var). Don't
  reintroduce a per-component custom property.
- Non-color/spacing/radius/shadow/font tokens need an explicit `/* @kind other */`
  after the value or they read as unclassified: currently `--lh`,
  `--geo-point-opacity`, `--geo-shimmer-min`, `--geo-shimmer-max` in
  `src/styles/`. Add the marker to any new metric/opacity token.
- Phase 1 adds independent redesign tokens for `--color-*`, the four
  `--font-*` roles, `--font-size-*`, `--line-height-*`, `--space-*`, the
  12-column grid, and shared motion. Keep them independent from the legacy
  aliases until a public room migrates; in particular, fixed pink is not the
  visitor-adjustable legacy `--accent`, and reactive color remains decorative.

## Theming
- `src/styles/tokens.css` scopes palettes to both the document `html` and nested
  `.ds-root` wrappers. `ThemeProvider` supports `system | light | dark` plus an
  inline accent, so previews theme independently of their host page. On the
  public document, `theme-boot.js` resolves the stored choice before paint and
  `tweaks.js` tracks system changes plus prerender/bfcache restoration.

## Re-sync risks
- `dist/style.css` is a build artifact (gitignored). A re-sync MUST run
  `npm run build` first (it's `cfg.buildCmd`) or `cssEntry` won't resolve.
- After a re-sync, expect `ds-bundle/fonts/` to hold 9 WOFF2 files + `fonts.css`,
  and `styles.css` to `@import` it. If fonts
  go missing or `_ds_bundle.css` balloons past ~600 KB (base64-inlined faces), the
  `stripUrlFontFaces` plugin or `cfg.extraFonts` regressed (see Fonts) — that's
  the thing to check, not `runtimeFontPrefixes`. The completed Phase 1 baseline
  is ~40 KB in the design bundle and ~42 KB in the public build; a
  few-KB drift is normal, a hundreds-of-KB jump is the regression.
- Render check: the 2026-06-19 re-sync FINALLY ran the full browser render check
  (playwright 1.61.0 + chromium installed; mac cache at
  `~/Library/Caches/ms-playwright/`, NOT `~/.cache/`). 16/16 render cleanly and
  JetBrains Mono is visibly applied across every card — the font fix is confirmed.
  Playwright lives in `.ds-sync/node_modules` (gitignored, reinstall on a fresh
  clone: `cd .ds-sync && npm i playwright && npx playwright install chromium`).
  `package-validate`/`resync` import it relative to `.ds-sync/`, so a smoke test
  must run from THERE, not from `design-system/` (where it won't resolve).
- keyRecipe bump (anchor recipe 5 → staged-scripts recipe 7) on the 2026-06-19
  re-copy made ALL existing components read as `changed`/`pendingGrade` and
  cleared every carried grade (0 carried forward on the first capture). This is
  scripts churn, NOT real source change — the previews were untouched and graded
  identically. Expect the same whenever the staged `.ds-sync/` scripts advance a
  recipe: the re-sync re-grades everything from the fresh sheets (which is also
  what finally gave us the browser font confirmation). Not a regression.
- TweaksDialog renders BLANK in-card without help: the shipped CSS anchors
  `dialog#tweaks` `position: fixed` bottom-right (for `showModal()`'s top layer),
  so an inline `open` dialog falls outside the capture's content slice (png <5KB →
  `[RENDER_BLANK]`, even though the DOM text is all present). Fix lives in the
  preview only — `previews/TweaksDialog.tsx` injects a `<style>` pinning
  `dialog#tweaks{position:static;...}`. Don't "fix" the component; don't drop the
  override or the card goes blank again.
- **2026-07-13 Phase 1 validation:** package build found 24 components, all nine
  URL-backed font faces, and all four local metric-fallback faces; the full
  render check passed 24/24 with a ~40 KB bundle stylesheet. `IdentityRail` and
  `RailSection` now also use preview-only
  `display:block` overrides because the public legacy layer intentionally hides
  retired side rails. Keep those overrides in the previews; changing the public
  rail rule just to improve a design card would restore obsolete page layout.
- 4 components from the 2026-06-18 "public-facing renderer" commit (ElsewhereLinks,
  IdentityRail, PageShell, TagCloud) were added but NOT synced until 2026-06-19;
  they now have authored previews. PageShell renders a full page → it has a
  `cfg.overrides` single-card + `980x640` viewport like Layout. The rail previews
  (ElsewhereLinks/IdentityRail/TagCloud) render the muted `.group`/`.ident` rail
  styling — intentionally low-contrast secondary nav, not a defect.
- A user-created root `webfonts/` workaround was removed on 2026-06-19. The
  canonical nine shipped faces now live only under `src/styles/fonts/`; do not
  recreate the root folder or source them from the retired `static/fonts/`
  location. The Claude Design project's separate user-managed `uploads/` folder
  may still contain a manually uploaded full JetBrains family. Atomic
  reconciliation must continue to leave `uploads/`, `_adherence.oxlintrc.json`,
  `_ds_manifest.json`, and `.thumbnail` alone.
- **Remote `_ds_sync.json` reads can be eventually-consistent.** On the
  2026-06-22 re-sync the FIRST `get_file _ds_sync.json` returned a stale 15-key
  anchor (no TagList) while two immediate re-fetches returned the authoritative
  16-key anchor. Seeding the driver with the stale read made TagList show as
  `added` (harmless here — atomic full-writes upload it anyway). The skill's
  "re-fetch right before finalize_plan; if it moved, re-run the driver" rule
  caught it. Always re-fetch the sidecar immediately before `finalize_plan` and
  trust the later, stable read.
- **Toolchain bumps churn the bundle/CSS bytes without touching components.** #73
  (vite 8 / TS 6, 2026-06-22) left all 16 component sourceKeys/renderHashes
  byte-identical (TS6 emits the same per-component .d.ts) but changed
  `bundleSha12` and `styleSha` → the diff was `16 unchanged` yet
  `upload.{bundle,styling}: true`. Expected; the atomic full-write re-uploads
  bundle + CSS and re-anchors. Not a regression.
- **2026-07-02 re-sync (Hero + 6 previously-undiscovered components): project 16 → 23.**
  Adding `Hero` (PR #98) was the intent, but the converter also newly discovered SIX
  real exported components that predate this sync and were never uploaded before:
  `ActionLink`, `RailSection`, `TimelineFilter`, `TimelineGroup`, `TimelineHeader`,
  `TimelineRow` (added across the React-migration / timeline-controls / emit-split
  work but after the 16-component syncs). They shipped in a FIRST upload as **floor
  cards**, then — same session — got **authored previews** and were re-uploaded, so
  **all 23 components now have authored previews graded `good` (0 floor cards, 0
  thin, 0 warns)**. Authored previews:
  `previews/{ActionLink,RailSection,TimelineFilter,TimelineGroup,TimelineHeader,TimelineRow}.tsx`
  (committed) + `previews/Hero.tsx` (#98). Compose faithfully from the real pages —
  the `Timeline*` components wrap in `<section className="timeline">`; `RailSection`
  wraps in `<aside className="side-right">` for the muted rail styling;
  `TimelineGroup`/`TimelineRow` import the real `ArticleRow`/`ThoughtRow` for row
  content. `Hero` is graded `good` on both cells (HomepageHero + WordmarkHero).
- **Muted preview cards are expected (ADR 0003), not a defect.** Hero and the
  rail-flavored cards (RailSection, TimelineHeader, TimelineRow) render low-contrast
  because the dark token set applies on the white preview card (html-scoped tokens);
  the real dark-bg site shows bright `--ink` + dimmed `--mute` as intended. Topbar,
  TweaksDialog, StatusPill (own dark surfaces) and TimelineFilter render
  full-contrast. All 23 graded `good` — a re-sync should not read the muted rail
  cards as broken.
- **Clean carry-forward this run (contrast the 2026-06-19 recipe-bump churn):**
  `keyRecipe` stayed 7 and `scriptsSha db90aa22b3ed1d3a` was unchanged from the
  anchor, so the 16 prior components verified as `unchanged` (0 re-graded), only
  `Hero` was `pendingGrade`, and `deletePaths` was empty. `styleSha`/`bundleSha12`/
  `auxSha` moved (Hero CSS + motion CSS + 7 new components in the bundle) →
  `upload.{bundle,styling,aux}: true`, atomic full-write re-uploaded everything.
  The remote `_ds_sync.json` re-fetch right before `finalize_plan` was byte-identical
  to the first read (no eventual-consistency flake this time).
- **A component's INTERNAL-default change reads as `unchanged` but still ships.**
  2026-06-25 re-sync (after #75 + #76): #75 added `thoughts`/`making`/`search`
  to `Topbar`'s `DEFAULT_NAV`, so the Topbar/Layout/PageShell *cards* visibly
  gained those nav items — yet the verdict was `changed: []`, all 16
  `unchanged`, `pendingGrade: []`. Why: `sourceKeys` hash the emitted `.jsx`
  re-export stub + `.d.ts` + `.prompt.md`, none of which move when only an
  in-component constant changes; the new nav lives in the compiled bundle, so it
  shipped via `upload.{bundle,styling}: true` + the `render_churn` canary (5
  picks: Footer/IdentityRail/PageShell/ThemeProvider/Time — all confirmed on the
  contact sheet), with grades carried forward (0 cleared). #76's comment-only
  `Time.tsx` edit + #75's `_shared.css` search styles also moved
  `styleSha`/`bundleSha12` (expected). Lesson: do NOT be alarmed by `changed: []`
  on a re-sync that obviously changed a card — eyeball the contact sheet / canary
  and ship. 16/16 render clean.
- **2026-07-13 Phase 2 header validation:** the local design-package rebuild
  retained 24 components, all 24 render checks passed, and `_ds_bundle.css`
  remained about 41 KB. `Topbar` was captured across homepage, Writing-current,
  Search-current, and long now-playing stories; `Layout` and `PageShell` were
  explicitly re-captured because shared internal chrome can otherwise hash as
  unchanged. All six captured cells were graded `good`. This was local bundle
  verification only; no remote design-project upload was performed.
- **2026-07-15 Phase 2 item 2 validation:** the local design-package rebuild
  found 29 components and all 29 render checks passed with a 47 KB
  `_ds_bundle.css`. The five new archival-label, derived-signal, registration,
  margin-note, and poster-field previews were inspected in light and dark
  stories across wide and narrow layouts. This was local bundle verification
  only; no remote design-project upload was performed.
- **2026-07-15 Phase 2 completion validation:** the cross-room transition
  vocabulary increased `_ds_bundle.css` to 48 KB without changing the 29
  component surface; all 29 preview renders still passed. The browser lifecycle
  and deterministic signal projection live outside the component bundle. This
  was local bundle verification only; no remote design-project upload was
  performed.
- **2026-07-15 Phases 3–5 validation:** the local package now includes the
  authored `HomeCover` preview plus light/dark/long-content `NotebookDay` and
  catalog-poster coverage. The package retained 30 components, found all nine
  font faces, produced a 69 KB `_ds_bundle.css`, and passed the full 30/30
  browser render check with declarations, hashes, and contact sheets clean.
  This was local bundle verification only; no remote design-project upload was
  performed.
