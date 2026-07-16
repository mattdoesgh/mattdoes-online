# Production font sources

These variable Latin WOFF2 subsets were promoted from the isolated Phase 0 lab
after the display-family decision on 2026-07-13. They were retrieved from the
official Google Fonts CSS service; the matching OFL licenses are kept under
`licenses/`.

| Family | File | Official axis record | Production role |
| --- | --- | --- | --- |
| Archivo | `Archivo-latin.woff2` | https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/METADATA.pb - `wdth` 62-125, `wght` 100-900 | display |
| Newsreader | `Newsreader-latin.woff2` | https://raw.githubusercontent.com/google/fonts/main/ofl/newsreader/METADATA.pb - `opsz` 6-72, `wght` 200-800 | sustained reading |
| Instrument Sans | `InstrumentSans-latin.woff2` | https://raw.githubusercontent.com/google/fonts/main/ofl/instrumentsans/METADATA.pb - `wdth` 75-100, `wght` 400-700 | interface and supporting copy |
| Azeret Mono | `AzeretMono-latin.woff2` | https://raw.githubusercontent.com/google/fonts/main/ofl/azeretmono/METADATA.pb - `wght` 100-900 | archival annotations |

## Metric-adjusted local fallbacks

The local fallback descriptors in `../fonts.css` were calculated from the
committed WOFF2 binaries at representative production coordinates. The method
matches the average-character-width calculation in Next.js's
[`calculateSizeAdjustValues`](https://github.com/vercel/next.js/blob/canary/packages/next/src/server/font-utils.ts).
CSS applies `size-adjust` to both outlines and metric overrides, so ascent and
descent percentages are divided by the size adjustment as required by
[CSS Fonts](https://www.w3.org/TR/css-fonts-5/#font-metrics-override-desc).

| Primary coordinate | Local fallback names | Primary width / UPM | Fallback width / UPM | Size | Ascent | Descent | Gap |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Archivo `wght 600`, `wdth 100` | Arial, ArialMT | 456 / 1000 | 913 / 2048 | 102.29% | 85.84% | 20.53% | 0% |
| Newsreader `wght 400`, `opsz 18` | Georgia | 818 / 2000 | 913 / 2048 | 91.75% | 80.11% | 28.88% | 0% |
| Instrument Sans `wght 400`, `wdth 100` | Arial, ArialMT | 458 / 1000 | 913 / 2048 | 102.74% | 94.42% | 24.33% | 0% |
| Azeret Mono (width invariant across weight) | Courier New, CourierNewPSMT | 650 / 1000 | 1229 / 2048 | 108.32% | 86.51% | 21.23% | 0% |

The calculation, rounded to two decimal places, is:

```text
size-adjust = (primary width / primary UPM) / (fallback width / fallback UPM)
ascent-override = (primary ascent / primary UPM) / size-adjust
descent-override = abs(primary descent / primary UPM) / size-adjust
```

These local aliases add no font payload. A single fallback cannot reproduce
Archivo's full width axis, so later display components still need stable boxes
and failed-font browser QA at their extreme width settings.

The JetBrains Mono files in this directory are transitional legacy faces
covered by ADR 0004. Phase 8 removes them after every public and design-bundle
consumer has migrated to the semantic type roles in ADR 0012.
