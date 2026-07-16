// Phase 1 redesign-token contract. These tokens are intentionally independent
// from the legacy palette until public rooms migrate to the approved system.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse, wcagContrast } from 'culori';
import { REPO_ROOT } from './helpers/run-build.js';

const STYLES_DIR = path.join(REPO_ROOT, 'design-system', 'src', 'styles');
const TOKENS_PATH = path.join(REPO_ROOT, 'design-system', 'src', 'styles', 'tokens.css');
const css = fs.readFileSync(TOKENS_PATH, 'utf8');

const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function ruleBody(selector) {
  const match = css.match(new RegExp(escapeRe(selector) + '\\s*\\{([^{}]*)\\}'));
  assert.ok(match, `could not find token scope "${selector}"`);
  return match[1];
}

function tokenMap(selector, names) {
  const body = ruleBody(selector);
  return Object.fromEntries(names.map((name) => {
    const match = body.match(new RegExp(`--${escapeRe(name)}\\s*:\\s*([^;]+);`));
    assert.ok(match, `could not find --${name} in "${selector}"`);
    return [name, match[1].trim()];
  }));
}

const PALETTE_NAMES = [
  'color-canvas',
  'color-paper',
  'color-ink',
  'color-soft',
  'color-annotation',
  'color-rule',
  'color-grid',
  'color-fixed-pink',
  'color-pink-soft',
  'color-on-pink',
  'color-focus',
  'color-reactive',
];

const DARK_PALETTE = {
  'color-canvas': '#141111',
  'color-paper': '#1d1919',
  'color-ink': '#f5eee5',
  'color-soft': '#c7beb7',
  'color-annotation': '#9f948c',
  'color-rule': '#514943',
  'color-grid': 'rgb(245 238 229 / .14)',
  'color-fixed-pink': '#ff5795',
  'color-pink-soft': '#4b1b2f',
  'color-on-pink': '#241017',
  'color-focus': '#ff78aa',
  'color-reactive': '#7bded5',
};

const LIGHT_PALETTE = {
  'color-canvas': '#f2eee6',
  'color-paper': '#fffdf8',
  'color-ink': '#151413',
  'color-soft': '#56524d',
  'color-annotation': '#6d665f',
  'color-rule': '#c9c0b6',
  'color-grid': 'rgb(21 20 19 / .13)',
  'color-fixed-pink': '#c5195b',
  'color-pink-soft': '#ffd0df',
  'color-on-pink': '#fffdf8',
  'color-focus': '#d71861',
  'color-reactive': '#49a6a0',
};

test('the approved dark, explicit-light, and system-light palettes stay complete', () => {
  assert.deepEqual(tokenMap('html,\n.ds-root', PALETTE_NAMES), DARK_PALETTE);

  const explicitLight = tokenMap(
    'html[data-theme="light"],\n.ds-root[data-theme="light"]',
    PALETTE_NAMES,
  );
  const systemLight = tokenMap(
    'html:not([data-theme]),\n  .ds-root[data-theme="system"]',
    PALETTE_NAMES,
  );

  assert.deepEqual(explicitLight, LIGHT_PALETTE);
  assert.deepEqual(systemLight, LIGHT_PALETTE);
});

test('semantic aliases, type scale, spacing, grid, and motion have stable names', () => {
  assert.deepEqual(
    tokenMap('html,\n.ds-root', [
      'color-surface',
      'color-decay',
      'color-reactive-surface',
      'font-size-annotation',
      'font-size-interface',
      'font-size-reading',
      'font-size-display',
      'line-height-annotation',
      'line-height-interface',
      'line-height-reading',
      'line-height-display',
      'space-2xs',
      'space-xs',
      'space-sm',
      'space-md',
      'space-lg',
      'space-page-inline',
      'space-grid-gutter',
      'grid-column-count',
      'motion-duration-standard',
      'motion-easing-standard',
    ]),
    {
      'color-surface': 'var(--color-paper)',
      'color-decay': 'var(--color-grid)',
      'color-reactive-surface': 'color-mix(in srgb, var(--color-reactive) 13%, transparent)',
      'font-size-annotation': 'clamp(.61rem, .8vw, .7rem)',
      'font-size-interface': 'clamp(.84rem, 1.25vw, 1.05rem)',
      'font-size-reading': 'clamp(1.19rem, 1.65vw, 1.48rem)',
      'font-size-display': 'clamp(2.35rem, 5.5vw, 6rem)',
      'line-height-annotation': '1.45',
      'line-height-interface': '1.3',
      'line-height-reading': '1.58',
      'line-height-display': '.9',
      'space-2xs': '.25rem',
      'space-xs': '.5rem',
      'space-sm': '.75rem',
      'space-md': '1rem',
      'space-lg': '1.5rem',
      'space-page-inline': 'clamp(1rem, 3vw, 3.4rem)',
      'space-grid-gutter': 'clamp(.75rem, 1.5vw, 1.5rem)',
      'grid-column-count': '12',
      'motion-duration-standard': '220ms',
      'motion-easing-standard': 'ease',
    },
  );
});

function contrast(foreground, background) {
  const fg = parse(foreground);
  const bg = parse(background);
  assert.ok(fg, `could not parse foreground color "${foreground}"`);
  assert.ok(bg, `could not parse background color "${background}"`);
  return wcagContrast(fg, bg);
}

test('semantic text, pink signal, and focus colors clear their contrast floors', () => {
  for (const [theme, palette] of Object.entries({ dark: DARK_PALETTE, light: LIGHT_PALETTE })) {
    for (const backgroundName of ['color-canvas', 'color-paper']) {
      for (const foregroundName of [
        'color-ink',
        'color-soft',
        'color-annotation',
        'color-fixed-pink',
      ]) {
        const ratio = contrast(palette[foregroundName], palette[backgroundName]);
        assert.ok(
          ratio >= 4.5,
          `${theme} ${foregroundName} on ${backgroundName} is ${ratio.toFixed(2)}:1 (need >=4.5)`,
        );
      }

      const focusRatio = contrast(palette['color-focus'], palette[backgroundName]);
      assert.ok(
        focusRatio >= 3,
        `${theme} focus on ${backgroundName} is ${focusRatio.toFixed(2)}:1 (need >=3)`,
      );
    }

    const onPinkRatio = contrast(palette['color-on-pink'], palette['color-fixed-pink']);
    assert.ok(
      onPinkRatio >= 4.5,
      `${theme} on-pink is ${onPinkRatio.toFixed(2)}:1 (need >=4.5)`,
    );
  }
});

function cssFilesUnder(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return cssFilesUnder(entryPath);
    return entry.isFile() && entry.name.endsWith('.css') ? [entryPath] : [];
  });
}

test('reactive color is consumed only by named decorative signal layers', () => {
  const consumerFiles = cssFilesUnder(STYLES_DIR)
    .filter((filePath) => filePath !== TOKENS_PATH)
    .map((filePath) => ({ filePath, css: fs.readFileSync(filePath, 'utf8') }));
  const uses = consumerFiles.flatMap(({ filePath, css: fileCss }) =>
    [...fileCss.matchAll(/--color-reactive(?:-surface)?\b/g)].map(() =>
      path.relative(STYLES_DIR, filePath)));

  assert.deepEqual([...new Set(uses)], [
    'chrome/02-site-frame.css',
    'content-primitives/22-shared-visual-primitives.css',
    'room-styles/23-home-cover.css',
  ]);

  const frame = consumerFiles.find(({ filePath }) => filePath.endsWith('02-site-frame.css'))?.css ?? '';
  assert.match(frame, /\.topbar \.dot\s*\{[^}]*background:\s*var\(--color-reactive\)/s,
    'reactive color may decorate live data only where adjacent text carries the meaning');

  const primitives = consumerFiles.find(({ filePath }) =>
    filePath.endsWith('22-shared-visual-primitives.css'))?.css ?? '';
  assert.match(
    primitives,
    /\.registration-marks__target\s*\{[^}]*color:\s*var\(--color-reactive\)/s,
    'registration targets are aria-hidden decoration rather than a carrier of meaning',
  );
  assert.match(
    primitives,
    /\.poster-field__graphic\s*\{[^}]*color:\s*var\(--color-reactive\)/s,
    'poster graphics keep reactive color inside their aria-hidden SVG layer',
  );

  const homeCover = consumerFiles.find(({ filePath }) =>
    filePath.endsWith('23-home-cover.css'))?.css ?? '';
  assert.match(homeCover, /\.home-cover \.poster-field\s*\{[^}]*box-shadow:[^;]*var\(--color-reactive-surface\)/s,
    'the cover may use the reactive surface only as a decorative registration shadow');
  assert.doesNotMatch(homeCover, /(?:color|background-color):\s*var\(--color-reactive(?:-surface)?\)/,
    'cover text and semantic surfaces must not use reactive color');
});

test('reduced motion collapses the shared duration token for documents and previews', () => {
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?html,\s*\.ds-root\s*\{[^}]*--motion-duration-standard:\s*1ms;/,
  );
});
