# Archivo leads the redesigned open font system

The Phase 0 visual lab compared Science Gothic, Archivo, and Roboto Flex in the
display role alongside the locked Newsreader, Instrument Sans, and Azeret Mono
roles. Science Gothic was rejected for its feel. On 2026-07-13, Archivo was
explicitly approved after testing the lab across desktop and mobile,
light/dark/system themes, direct interaction, reduced motion, and loaded,
fallback, and failed-font states.

The decision: use a four-family, freely licensed, self-hosted type system:

- **Archivo** for display typography, using its width and weight axes.
- **Newsreader** for sustained long-form reading.
- **Instrument Sans** for navigation, Thoughts, interface text, and supporting
  copy.
- **Azeret Mono** sparingly for archival annotations, indexes, coordinates,
  timestamps, and derived-signal labels.

The verified Phase 0 Archivo subset exposes `wdth` 62-125 and `wght` 100-900.
The approved subsets and licenses are promoted into
`design-system/src/styles/fonts/`; their production provenance is recorded in
`design-system/src/styles/fonts/SOURCES.md`. The isolated lab retains its own
copies and comparison provenance.

This partially supersedes ADR 0004: Archivo replaces JetBrains Mono as the
redesign's approved display-family target. ADR 0004's delivery principles remain
in force through the new canonical source paths:

- commit the promoted WOFF2 files;
- self-host them through stylesheet-relative URLs;
- keep one source of `@font-face` declarations;
- ship real font files in the design bundle;
- retain the Vite font-face stripping step that prevents library-mode base64
  inflation.

Phase 1 promotes the four approved subsets into the shared public and
design-system font pipeline. Four local-only fallback faces use measured
`size-adjust`, ascent, descent, and line-gap descriptors at representative
display/reading coordinates; the exact inputs and calculations live in
`design-system/src/styles/fonts/SOURCES.md`. Comparison faces remain lab-only.
No approved redesign face is preloaded before a public surface consumes it.
Any later preload change must update the document shell and `_headers` Early
Hints together. Remove JetBrains Mono only after every public and design-bundle
consumer has migrated.

The completed Phase 1 package verification found the same nine URL-backed font
faces in the public and design-bundle pipelines, retained all four local metric
fallback faces without embedding payloads, and rendered all 24 design-system
previews cleanly.

## Considered options

- **Science Gothic** - rejected after the Phase 0 comparison because its feel
  did not fit the approved direction. It may remain temporarily as a lab
  comparison baseline but is not a production candidate.
- **Roboto Flex** - a valid neutral, broader-axis alternative, but not selected.
- **Retain JetBrains Mono as the primary brand face** - rejected aesthetically
  for the redesign; its proven delivery principles remain adopted.
