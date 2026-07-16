import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const source = fs.readFileSync(
  path.join(process.cwd(), 'design-system/src/styles/room-styles/23-home-cover.css'),
  'utf8',
);

test('homepage cover and index use the approved publication grid and type roles', () => {
  assert.match(source, /\.home-cover \.poster-field__content\s*\{[^}]*grid-template-columns:\s*repeat\(var\(--grid-column-count\)/s);
  assert.match(source, /\.home-cover h1\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
  assert.match(source, /\.home-feature > p:not\([^}]*font-family:\s*var\(--font-reading\)/s);
  assert.match(source, /\.home-cover__serial[^}]*font-family:\s*var\(--font-annotation\)/s);
});

test('live color variants stay confined to the decorative cover graphic', () => {
  for (const variant of ['cyan-scan', 'amber-index', 'violet-raster', 'lime-field']) {
    assert.match(source, new RegExp(`\\.home-cover\\[data-signal-color="${variant}"\\] \\.poster-field__graphic`));
  }
  assert.doesNotMatch(source, /data-signal-color[^\n{]*\{[^}]*(?:color|background-color):/s,
    'reactive variants must not carry text, control, or state meaning');
});

test('mobile cover composition intentionally collapses offsets without hiding routes', () => {
  assert.match(source, /@media \(max-width:\s*640px\)[\s\S]*\.home-cover \.poster-field__content[\s\S]*\.home-cover__routes/s);
  assert.doesNotMatch(source, /\.home-cover__routes[^}]*display:\s*none/s);
  assert.match(source, /\.home-cover__routes a,[\s\S]*?min-height:\s*3rem/s,
    'touch and keyboard routes need a coarse-pointer-sized target');
  assert.match(source, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*\[data-cover-tune\]/s);
});
