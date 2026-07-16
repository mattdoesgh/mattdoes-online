# CONTEXT

## Vault
The Obsidian source tree of `.md` notes (plus `attachments/`) that the site is built from. Nested vaults (subdirs with their own `.obsidian/`) are skipped.

## Note record
What the vault reader hands Intake: `{ rel, content, mtime }`. `rel` is the vault-relative path used in every error message; `mtime` exists only as the `date:` frontmatter fallback.
Names the fs/pure seam: everything after the Note record is deterministic.

## Intake
The pure module that turns Note records into the Content model. Owns all loud-failure validation (publish kinds, slug rules, date/tags/aliases shapes, duplicate routes, duplicate about), thought splitting, stable thought IDs, sorting, and the slug index.
Invariant: same records in, same model out — no clock, no fs, no env. Error mode: throws with messages that name the offending `rel`.
CT wall-clock math (frontmatter re-anchoring, thought timestamps/ids) comes from `lib/time.js`, the Node-side owner of the CT primitives. `templates/_helpers.js` ships to the browser via the importmap so it can't import `lib/`; it keeps a private duplicate of `tzParts` for display formatting, pinned by `test/time.test.js`.

## Content model
Intake's output: articles + thoughts + about note + slug index, all carrying raw markdown (never HTML). Articles and thoughts are newest-first; thought IDs are assigned oldest-first from CT wall-clock timestamps.

## Section descriptor
The static table in `lib/sections.js`: one entry per timeline section (journal, making, thoughts, listening) carrying its route, whether it's a valid `publish:` kind, whether notes get per-note article pages, and its empty-state copy. Consumed by Intake (`routeFor`, `PUBLISH_KINDS`), the sitemap's static routes (`lib/emit/feeds.js`), and Emit's per-section listing loop. Two consumers keep inline copies for their own runtime reasons — `templates/rows.js` (browser-shipped, imports only `_helpers.js`) and the design-system SSG (separate package build) — pinned against the descriptor by `test/sections.test.js`, which also asserts sitemap `<loc>`s exactly match the written index.html pages.

## Emit
The `lib/emit/` directory writes the Content model to a `distDir`: markdown rendering, page rendering, assets, CSP, feeds, search, and Listening entry mapping sit behind the single `emit()` entry (ADR 0009). The pure `lib/notebook.js`, `lib/topic-index.js`, and `lib/editorial-home.js` projections deepen the reader-facing model before the React design system renders it. Emit is deterministic given its inputs; Listening is passed in by the entrypoint. `/listening/` rows remain the byte-equal `templates/rows.js` exception (ADR 0001).

## Listening
The Last.fm-derived track data (recent scrobbles + playcount). The build-time snapshot (`lib/listening.js`) sources it from the deployed listening Worker's own `/api/listening/recent` route — the production Cloudflare Pages build has no Last.fm credentials, so the Worker (already serving live scrobbles from KV) is the only build-time source that reflects reality. Resolution order: fresh disk cache → Worker → Last.fm direct (only with creds) → stale cache → empty; `LISTENING_OFFLINE=1` skips the network steps for CI/test builds (ADR 0006). It is an input to Emit, not part of the Content model.
The total scrobble count is the recent-tracks `@attr.total` everywhere — the single source the live Worker also uses, so the static stat and the live-updated stat can't disagree. Both consumers decode through `lib/lastfm.js` — the pure wire-format codec (URL builders + decoders, no fetch/fs/config). It is bundled into the listening Worker, so the ADR 0002 redeploy rule applies to it. The Worker itself is a producer/reader split: the Listening poller keeps KV fresh, and the request path is a pure KV reader (ADR 0008), so the build-time `/api/listening/recent` source and its payload shape are unchanged.

## Listening poller
The single Last.fm writer inside the listening Worker — a Durable Object (`ListeningPoller`, singleton via `idFromName('singleton')`) that owns *when* the upstream is called. A self-rescheduling alarm (~25s) makes one `user.getrecenttracks` call, derives both the `/now` and `/recent` payloads from one decode, and writes both KV keys; on failure it writes nothing so the last good snapshot survives. Because it is the only caller, Last.fm volume is constant and independent of visitor traffic, and the request path (the pure KV reader) never blocks on or even knows about Last.fm. A cron watchdog (`[triggers]` in `wrangler.toml`) only arms the alarm if none is pending — liveness, never an upstream call. See ADR 0008.

## Thought
A short public note split out of a daily note on `## HH:MM` headings (CT wall-clock). Carries a stable id `t-YYYYMMDD-HHMM` plus `sourceRel` and `sourceDate`, which preserve daily-note provenance after Intake splits it. A Thought remains independently linkable, but its primary reading context is its Notebook day.

## Notebook day
The reader-facing projection of all Thoughts from one source daily note, keyed by the CT `sourceDate`. `lib/notebook.js` owns the pure grouping rule and preserves Intake's newest-first day and Thought ordering. `/thoughts/` and the homepage render Notebook days; the Vault authoring format stays unchanged.

## Topic path
A durable cross-kind route through the Content model derived from a normalized tag. `lib/topic-index.js` owns normalization, collision-resistant `/topics/<slug>/` paths, cross-kind counts, excerpts, recency, and related-writing ranking. Topic paths connect journal articles, making notes, and Thoughts; query-string filters remain controls for the exhaustive `/blog/` archive.

## Editorial home projection
The pure selection made by `lib/editorial-home.js`: one featured long-form article, two more pieces, recent Notebook days, and developed Topic paths. Emit passes the finished projection to IndexPage. The homepage presents a reading hierarchy; `/blog/` remains the exhaustive reverse-chronological Row timeline.

## Row
The rendered form of one timeline entry — one renderer per content kind (article, thought, listening) plus a per-kind empty state. `/blog/` and the article-kind listings remain timeline surfaces; Notebook days reuse ThoughtRow internally, and the homepage reuses ArticleRow for its subordinate writing section. The in-browser listening live updates retain their byte-equal Row adapter.

The `.row` DOM contract (`.row`/`.gutter`/`.body` markup, `data-kind`/`data-tags`/`data-featured` attributes) has **three consumers**: `templates/rows.js` (the browser Row module, sole owner of the listening-row bytes), the design-system mirrors `TimelineRow`/`ArticleRow`/`ThoughtRow`, and the timeline-controls filter island (`design-system/client/timeline-controls-impl.tsx`). The filter island is emitted only on archive timelines, not the editorial homepage, Notebook, or Topic paths. The dual authority — React mirrors alongside `rows.js` — remains deliberate; see ADR 0010.

## Edge transport
The shared Worker response machinery in `workers/lib/transport.js`: the JSON+CORS envelope, preflight, error cache policy (`errorJson`), fail-open KV access, and request helpers. Caching *policy* (TTLs, cache-control strings) stays per-Worker; only the envelope is shared. `workers/lib/simplify.js` sits alongside it: the pure RDP polygon simplifier shared by the geo Worker and `scripts/bake-home-geojson.js`. Editing either means redeploying all Workers (`npm run deploy:workers`) — see ADR 0002.

## Design system
Current shape (this paragraph supersedes older homepage details below): the page modules include `ThoughtsPage` and `TopicPage`; `NotebookDay` is a shared reading module; and `IndexPage` consumes the Editorial home projection instead of a generic feed. `HomeCover` owns the wordmark, deterministic visual field, truthful signal disclosure, and direct routes before a structured editorial index. Writing, section archives, Topics, and search share the catalog grammar; article pages place an expressive frame around a Newsreader core; Thoughts renders upstream-projected day sheets. `/listening/` remains the sole `#scrobble-count` emitter and retains the byte-equal Row seam for Phase 6.

The React + TypeScript component library in `design-system/` (`@mattdoes/ds`). One source of truth playing two roles: it renders **every public page** to static HTML at build time (`renderToStaticMarkup`) and it is the component set synced to Claude Design (claude.ai/design) for visual editing. The page components live in `design-system/ssg/pages/` (IndexPage, ArticlePage, BlogPage, ListingPage, AboutPage, ColophonPage), composed from shared chrome components in `src/components/` — `PageShell` (topbar/footer + the status-pill logic, including the manual `siteConfig.status` override), `IdentityRail` (the left "page meta" card), `ElsewhereLinks` (off-site links), and `Hero` (the homepage's full-width intro band — wordmark, tagline, stat strip, action links; it took over the identity/stats duties `IdentityRail` used to carry on the homepage, and its `#scrobble-count` span is the live listening script's target *there* — `/listening/` still renders its own from `IdentityRail`, so the stat markup contract has two emitters — both, along with the live script's re-stamp, format the count through the one shared `formatScrobbleCount` in `templates/_helpers.js`, pinned by `test/scrobble-count-parity.test.js`). Canonical styles now live under `design-system/src/styles/`: `fonts.css` and `tokens.css` lead an explicitly ordered set of reset/base, grid, typography, chrome, content-primitive, room, effect, and utility fragments. The fragments preserve the pre-redesign cascade without a second monolithic source. Emit bundles that graph into the one hashed public `_shared.css`; Vite derives the design-bundle stylesheet from the same source. The hero's entrance rise and the site-wide hover polish remain pure CSS guarded by `prefers-reduced-motion` — no client JS, no CSP change. The entrance is deliberately hero-only: a page-wide rise would hold content at opacity 0 through the cross-document view-transition crossfade and finish offscreen under speculation-rules prerender (ADR 0007's territory), so page-to-page motion stays owned by the view transition. The document shell — `<head>`, importmap, preloads, enhancement scripts (the old `templates/base.js`) — is `design-system/ssg/document.tsx` (`renderDocument`); and `design-system/ssg/index.tsx` exposes the `render*` functions Emit imports from the built bundle (`dist-ssg/ssg.js`, react external, resolved from `design-system/node_modules`). The head also carries two navigation/UX boot pieces: a synchronous `theme-boot.js` (resolves the visitor's persisted system/light/dark choice and accent before the stylesheet paints) and a static `<script type="speculationrules">` that prerenders/prefetches same-origin links on intent — allowed by the `'inline-speculation-rules'` CSP source; `static/nav-prefetch.js` is now just the `rel=prefetch` fallback for browsers without the API. Because a hash source in `script-src` disables that directive's keyword inline allowances (`'inline-speculation-rules'` included), the build hashes *every* inline `<head>` script together: `lib/emit/csp.js` (`injectInlineScriptCsp`) appends the `sha256` of the emitted importmap **and** the speculation rules to `script-src` in the dist `_headers`. Drop either hash and the strict CSP silently blocks that script — a dead importmap kills every module that imports through it, dead speculation rules kill prerender/prefetch (ADR 0001, ADR 0007). Because a prerendered document executes its scripts against a stale prefs snapshot, `static/tweaks.js` re-applies on `prerenderingchange`/`pageshow` and follows system changes while that choice is active — see ADR 0007. The two live-update scripts (`static/now-playing.js`, `static/listening-live.js`) share one polling lifecycle: `static/poller.js` (`createPoller`), imported through the importmap like the Row module, owns the visible-tab-only interval, the bfcache-restore resume, and the same prerender deferral — consumers supply only their tick. The presentation layer is React; everything else (static output, Workers, CSP, enhancement scripts, feeds) is untouched — see ADR 0003 (decision) and ADR 0005 (the completed cutover). Fidelity is held to semantic+visual equivalence (not byte-identical) because React controls HTML serialization. The superseded `templates/*.js` page modules have been removed after the production soak; `templates/{rows,_helpers}.js` stay (the browser Row module — the `_assets.js` registry singleton was retired once the React side threaded the asset map explicitly and nothing read it). The asset *name* contract has one owner: `lib/emit/assets.js` compiles `_shared.css`, derives the static JS + browser-module minify/hash list, and copies canonical font files; the document shell exports `DOCUMENT_ASSET_NAMES` (every name its `url()`/importmap references) which Emit asserts against the hashed map, and the Early Hints allowlist is checked against the same map. There is deliberately **no `ListeningRow` design-system component**: the `/listening/` row is owned by `templates/rows.js` for the byte-equal live-update contract, so a React mirror would only drift from it unnoticed — `ArticleRow`/`ThoughtRow` already carry the shared `.row` look in the design surface (ADR 0005).

`Topbar` began the Phase 2 visual migration: its static header uses the
reusable 12-column `.publication-grid`, an Archivo publication mark, Instrument
Sans primary navigation, and an Azeret Mono metadata region. Search and optional
live status remain in the right grid region, current-room links retain
`aria-current`, and the narrow-screen menu remains a native `<details>`
disclosure that works without client JavaScript.

Phase 2's second migration item adds five exported visual primitives:
`ArchivalLabel`, `DerivedSignalDisclosure`, `RegistrationMarks`, `MarginNote`,
and `PosterField`. Their meaning remains in static HTML, while persistent
composition is CSS/SVG-only. Phases 3–5 compose them in Home, article, and
Thoughts rooms without adding another client React island.

Phase 2's browser boundary is `static/enhancement-lifecycle.js`
(`createEnhancementLifecycle`), a hashed importmap module used by the cover and
reserved for the Phase 6 Listening instrument. It begins enhancement work only in an active visible
document, suspends for hidden/prerendered/bfcached states, restarts with the
current reduced-motion preference, and exposes explicit teardown. Persistent
composition remains static CSS/SVG; tests prevent the poster primitives or
shipping manifests from acquiring a permanent canvas/WebGL runtime.

`lib/editorial-signals.js` (`projectEditorialSignals`) is the pure pre-React
visual-signal projection. It turns public section, editorial, Topic, and
Listening inputs into stable section/color/composition seeds with explicit
provenance, without clock, filesystem, environment, or mutation. `HomeCover`
consumes both color and composition projections and labels both input sets.
Cross-room navigation now names the existing `.page` surface
as `room`; `effects/19-view-transitions.css` applies one short token-driven
enter/exit registration shift, keeps topbar/footer stable, and cuts directly
under reduced motion without changing routes or speculation rules.

`lib/editorial-catalog.js` is the pure Phase 4 catalog projection: it preserves
chronology, marks the first and every fifth long-form entry as a poster, and
derives a finite timezone-stable composition variant from public identity.
`lib/notebook.js` remains the Phase 5 reader-first day projection and now also
derives canonical day-level Topic annotations upstream of JSX. Both projections
are static and deterministic; filtering remains the one client React island.

## design-sync
The pipeline that uploads `@mattdoes/ds` to a Claude Design project so the components are editable visually. Config + notes live in `design-system/.design-sync/`; the converter builds `ds-bundle/` (the `window.MattdoesDS` bundle + preview cards) from the package's compiled `dist/`. Re-syncs run from `design-system/`. Approved and transitional font files live under `design-system/src/styles/fonts/` and ship into the bundle as real WOFF2 files; ADR 0012 owns the redesign roles while ADR 0004's delivery principles and the Vite `stripUrlFontFaces` guard remain in force.
