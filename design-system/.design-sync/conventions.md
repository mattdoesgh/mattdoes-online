# mattdoes.online design system (@mattdoes/ds)

The component library for mattdoes.online — a minimalist, mono-type, feed-style
personal site. The same components render the real site (as static HTML at build
time) and back these cards, so anything you compose here maps 1:1 to shippable
code.

## Setup & wrapping

- **No provider is required to render.** Components style themselves from the
  global stylesheet (`styles.css`, which loads the site's tokens onto the
  document `html` element and `.ds-root` wrappers). The public default follows
  the visitor's system preference.
- **Theme and accent:** wrap in
  `<ThemeProvider theme="system | light | dark" accent="pink | warm | blue | green">`.
  The wrapper receives its own palette tokens and inherited accent, so it can
  theme independently of the host page.
- **Timeline rows** (`ArticleRow`, `ThoughtRow`, `EmptyState`) are meant to sit
  inside `<section className="timeline">`. The whole-page shell is `<Layout>`
  (top bar + footer + tweaks dialog around your `<main>`). (There is no
  `ListeningRow` component: the `/listening/` rows are owned by the browser Row
  module `templates/rows.js`, which the live updater re-renders byte-for-byte —
  a React mirror can't match that serialization, so it isn't part of the system.)

## Styling idiom — semantic classes + design tokens

This is **not** a utility-class or style-prop system. Components emit fixed,
semantic class names that the stylesheet owns; you do **not** pass `className`
or `style` to restyle them — you compose them and let the CSS do the work. The
class vocabulary you'll see (all defined in the stylesheet):

| Class | Role |
|---|---|
| `.row` / `.gutter` / `.kind` / `.when` / `.body` | one timeline entry: the row, its left gutter, the kind label, the date/meta slot, the content |
| `.timeline` | the column the rows live in |
| `.publication-grid` | reusable 12-track layout primitive using `--grid-column-count`, `--space-grid-gutter`, and overflow-safe `minmax(0, 1fr)` tracks |
| `.topbar` / `.publication-mark` / `.primary-nav` / `.mobile-menu` / `.topbar-meta` / `.search-control` / `.status` / `.status-text` / `.dot` | the first migrated shared chrome: Archivo publication mark, Instrument Sans navigation, native-details mobile menu, search, and quiet Azeret Mono status metadata |
| `.archival-label` / `__index` / `__subject` / `__code` | visible, truthful archival metadata; index and code are optional but must describe a real room, route, record, or catalog value |
| `.derived-signal-disclosure` | native-details disclosure pairing a deterministic visual value with a required description of its real inputs |
| `.registration-marks` / `__crop` / `__target` | aria-hidden, pointer-inert crop and registration decoration; reactive color never carries meaning here |
| `.margin-note` / `__label` / `__body` | wide-screen start/end annotation that remains in document order and moves inline at narrow widths |
| `.poster-field` / `__graphic` / `__content` | static CSS/SVG poster composition: hidden graphic layer plus semantic content on the shared 12-column grid |
| `.home-cover` / `__serial` / `__bio` / `__routes` / `__instruction` | Phase 3 publication cover: a complete static heading and route surface whose optional browser layer may retune only its decorative field |
| `.filter` / `.tg` | the filter bar and its tag chips (`.tg` is also a standalone tag chip) |
| `.ident` / `.group` / `.side-left` / `.side-right` / `.meta` | the page rails: identity block, link groups, left/right asides, secondary text |
| `.body.q` / `.permalink` / `.actions` | quote-thought body, a thought's permalink, its action row |
| `.hero` / `.hero-kicker` / `.hero-title` / `.hero-dot` / `.hero-tagline` / `.hero-stats` / `.hero-actions` | the homepage intro band: handle line, split wordmark (bold lead + `.dim` tail + accent dot), bio, stat strip, action-link nav |
| `.home-actions` / `.action-link` (`--primary` / `--secondary`) | an action-link nav and its pill-style links (used in the hero and section headers) |

`Topbar` is the first public component using the redesign tokens. Preserve its
ordinary links and native `<details>` menu so every primary destination remains
usable without client JavaScript; do not reintroduce the retired `.spacer`.

For new primitives and layout glue, use the approved redesign tokens as
`var(--…)` rather than hardcoded values. They resolve independently for dark,
light, and system-scoped previews:

- Surfaces and text: `--color-canvas`, `--color-paper` / `--color-surface`,
  `--color-ink`, `--color-soft`, `--color-annotation`, `--color-rule`, and
  `--color-grid` / `--color-decay`.
- Permanent signal: `--color-fixed-pink`, `--color-pink-soft`,
  `--color-on-pink`, and `--color-focus`. Fixed pink is deliberately independent
  from the visitor-adjustable legacy accent.
- Reactive decoration: `--color-reactive` and `--color-reactive-surface`. The
  topbar's live dot is the first bounded consumer; adjacent text carries the
  meaning. Never use reactive color for text, focus, controls, or state meaning.
- Type roles: `--font-display` (Archivo), `--font-reading` (Newsreader),
  `--font-interface` (Instrument Sans), and `--font-annotation` (Azeret Mono),
  with matching `--font-size-*` and `--line-height-*` tokens.
- Layout and rhythm: `--space-2xs` through `--space-lg`,
  `--space-page-inline`, `--space-grid-gutter`, and `--grid-column-count`.
- Motion: `--motion-duration-standard` and `--motion-easing-standard`; reduced
  motion collapses the shared duration to `1ms`.

Unmigrated components still consume `--bg`, `--surface`, `--ink`, `--mute`,
`--faint`, `--rule`, `--hover`, `--accent*`, `--font-mono`, `--font-body`,
`--fs`, `--lh`, `--col`, and `--rail`. Treat those as compatibility tokens until
their public rooms migrate; do not silently remap them to the redesign palette.

The Phase 2 primitives are intentionally complete without JavaScript. Use
`ArchivalLabel` for real metadata, require a truthful `source` on every
`DerivedSignalDisclosure`, place `MarginNote` in ordinary reading order, and
keep `RegistrationMarks` decorative. `PosterField` supplies the persistent SVG
field and registration layer; its children remain the authored poster content.

`HomeCover` is the Phase 3 public composition built from those primitives. Pass
only the finite color/composition names produced by the upstream editorial
signal projection, and pair every visible derived value with its real public
inputs. The server render must stay at `data-cover-tune="rest"`; browser code
may change the local tuning during direct input and the decorative color signal
after a live Listening update, but must not replace its heading, copy, or links.

Writing catalogs derive `catalogIndex`, `catalogEmphasis`, and `catalogVariant`
from public entry order and identity. Keep the finite `poster | index` and
`split | stamp | field` values; never turn them into authored frontmatter.
`ArticleRow` still owns the Row filter seam (`data-kind`, `data-tags`, and
`data-featured`) while Writing, section archives, Topics, and search share the
`catalog-entry` hook. Use its fixed `surface="topic"` variant when a result
needs an `<article>` boundary and `<h2>` in the page outline; do not add styling
escape hatches. Article frames may be expressive around the masthead and
margins, but `.article-reading-core` remains the calm Newsreader column.

`NotebookDay` is the complete Phase 5 day sheet. Preserve the supplied Thought
order and stable fragment IDs, keep canonical Topic links as real annotations,
and layer the field with CSS only. On narrow screens, reset every fragment to
one column explicitly; do not add a client island to arrange Notebook content.

## Where the truth lives

- **Stylesheet:** read `styles.css` and `_ds_bundle.css`; both derive from the
  canonical ordered graph under `design-system/src/styles/`.
- **Per-component API:** `components/<group>/<Name>/<Name>.d.ts` (props) and
  `<Name>.prompt.md` (usage).

## One idiomatic example

```tsx
import { Layout, ArticleRow, ThoughtRow, StatusPill } from '@mattdoes/ds';

export function BlogTimeline() {
  return (
    <Layout
      topbar={{ active: 'blog', status: <StatusPill text="now: Boards of Canada — Roygbiv" dot live /> }}
      footer={{ footerText: '© 2026 · mattdoes.online' }}
    >
      <main className="page" id="main">
        <section className="timeline">
          <ArticleRow
            url="/making/react-design-system/"
            title="Turning the site into a component library"
            date="2026-06-15T14:20:00.000Z"
            summary="Why the static templates are becoming real React components."
            tags={['react', 'meta']}
            kind="making"
            showKind
          />
          <ThoughtRow date="2026-06-14T16:05:00.000Z" id="t-20260614-1105" tags={['craft']}>
            <p>The best abstraction is the one you can delete in an afternoon.</p>
          </ThoughtRow>
        </section>
      </main>
    </Layout>
  );
}
```
