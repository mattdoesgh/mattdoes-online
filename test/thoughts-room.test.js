import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

import { buildFixtureVault, readDist } from './helpers/run-build.js';
import { readSharedCss } from './helpers/read-shared-css.js';

let distDir;
test.before(() => { ({ distDir } = buildFixtureVault()); });

test('Thoughts renders complete day sheets with projected chronology and stable targets', () => {
  const document = new JSDOM(readDist(distDir, 'thoughts/index.html')).window.document;
  const sheet = document.querySelector('.notebook-day.day-sheet');
  const rows = [...sheet?.querySelectorAll('.notebook-day__entries > .row--thought') || []];

  assert.ok(sheet);
  assert.equal(sheet.getAttribute('data-fragment-count'), '2');
  assert.equal(sheet.getAttribute('data-topic-count'), '2');
  assert.ok(sheet.querySelector('.notebook-day__topics a[href="/topics/meta/"]'));
  assert.deepEqual(
    rows.map(row => row.querySelector('.permalink')?.id),
    ['t-20260102-1402', 't-20260102-0915'],
  );
  assert.ok(rows.every(row => row.querySelector('.gutter time')),
    'real timestamps remain visible archival annotations');
  assert.equal(document.querySelector('[data-timeline-controls]'), null,
    'the spatial field is static HTML and CSS, not another client island');
});

test('Thoughts field uses a twelve-column day sheet and an explicit mobile reset', () => {
  const css = readSharedCss();
  const source = fs.readFileSync(
    new URL('../design-system/src/styles/room-styles/25-thoughts-field.css', import.meta.url),
    'utf8',
  );

  assert.match(css, /\.page--thoughts \.notebook-day[^}]*grid-template-columns:\s*repeat\(12,/s);
  assert.match(css, /\.page--thoughts \.notebook-day__entries[^}]*grid-template-columns:\s*repeat\(12,/s);
  assert.match(css, /\.notebook-day__entries > \.row--thought:nth-child/);
  assert.match(source, /@media\s*\(max-width:\s*640px\)[\s\S]*grid-template-columns:\s*1fr/);
  assert.match(source, /@media\s*\(max-width:\s*640px\)[\s\S]*grid-column:\s*1\s*\/\s*-1/);
  assert.match(css, /\.page--thoughts \.permalink[^}]*min-height:\s*3rem/s);
  assert.match(css, /\.home-notebook \.registration-marks[^}]*display:\s*none/s);
  assert.match(css, /\.home-notebook \.permalink[^}]*min-height:\s*3rem/s);
});
