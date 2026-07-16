import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createElement } from '../design-system/node_modules/react/index.js';
import { renderToStaticMarkup } from '../design-system/node_modules/react-dom/server.node.js';
import * as designSystem from '../design-system/dist/index.es.js';

function render(Component, props, ...children) {
  return JSDOM.fragment(renderToStaticMarkup(createElement(Component, props, ...children)));
}

const primitiveStylesPath = path.join(
  import.meta.dirname,
  '..',
  'design-system',
  'src',
  'styles',
  'content-primitives',
  '22-shared-visual-primitives.css',
);

test('archival labels keep their index, subject, and real catalog code readable without scripts', () => {
  assert.equal(typeof designSystem.ArchivalLabel, 'function');

  const fragment = render(
    designSystem.ArchivalLabel,
    { index: '02', code: 'MDO.WRITE.0713' },
    'writing / catalog to poster',
  );
  const label = fragment.querySelector('.archival-label');

  assert.ok(label);
  assert.equal(label.querySelector('.archival-label__index')?.textContent, '02');
  assert.equal(label.querySelector('.archival-label__subject')?.textContent, 'writing / catalog to poster');
  assert.equal(label.querySelector('.archival-label__code')?.textContent, 'MDO.WRITE.0713');
});

test('archival labels preserve zero-valued indexes instead of treating them as absent', () => {
  const fragment = render(designSystem.ArchivalLabel, { index: 0 }, 'cover');
  assert.equal(fragment.querySelector('.archival-label__index')?.textContent, '0');
});

test('archival labels use the approved annotation, pink, and grid tokens', () => {
  assert.ok(fs.existsSync(primitiveStylesPath));
  const css = fs.readFileSync(primitiveStylesPath, 'utf8');

  assert.match(css, /\.archival-label\s*\{[^}]*font-family:\s*var\(--font-annotation\)/s);
  assert.match(css, /\.archival-label\s*\{[^}]*border-(?:top|bottom):\s*1px solid var\(--color-rule\)/s);
  assert.match(css, /\.archival-label__index\s*\{[^}]*color:\s*var\(--color-fixed-pink\)/s);
  assert.match(css, /\.archival-label__code\s*\{[^}]*color:\s*var\(--color-annotation\)/s);
});

test('derived signals disclose their value and provenance through native static HTML', () => {
  assert.equal(typeof designSystem.DerivedSignalDisclosure, 'function');

  const fragment = render(designSystem.DerivedSignalDisclosure, {
    value: 'cyan scan / 0.42',
    source: 'recent track identity and playback state',
  });
  const disclosure = fragment.querySelector('details.derived-signal-disclosure');

  assert.ok(disclosure);
  assert.equal(disclosure.querySelector('summary .derived-signal-disclosure__label')?.textContent, 'derived visual signal');
  assert.equal(disclosure.querySelector('summary .derived-signal-disclosure__value')?.textContent, 'cyan scan / 0.42');
  assert.equal(disclosure.querySelector('dt')?.textContent, 'derived from');
  assert.equal(disclosure.querySelector('dd')?.textContent, 'recent track identity and playback state');
});

test('derived-signal controls keep meaning on semantic colors and a coarse-pointer target', () => {
  const css = fs.readFileSync(primitiveStylesPath, 'utf8');

  assert.match(css, /\.derived-signal-disclosure\s*\{[^}]*font-family:\s*var\(--font-annotation\)/s);
  assert.match(css, /\.derived-signal-disclosure summary\s*\{[^}]*min-height:\s*3rem/s);
  assert.match(css, /\.derived-signal-disclosure__value\s*\{[^}]*color:\s*var\(--color-ink\)/s);
  assert.match(css, /\.derived-signal-disclosure dt\s*\{[^}]*color:\s*var\(--color-annotation\)/s);
});

test('registration marks are a reusable decorative layer and never duplicate meaning', () => {
  assert.equal(typeof designSystem.RegistrationMarks, 'function');

  const fragment = render(designSystem.RegistrationMarks, null);
  const marks = fragment.querySelector('.registration-marks[aria-hidden="true"]');

  assert.ok(marks);
  assert.equal(marks.querySelectorAll('.registration-marks__crop').length, 4);
  assert.ok(marks.querySelector('.registration-marks__target'));
});

test('registration marks cannot capture input and keep reactive color decorative', () => {
  const css = fs.readFileSync(primitiveStylesPath, 'utf8');

  assert.match(css, /\.registration-marks\s*\{[^}]*position:\s*absolute[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.registration-marks__crop\s*\{[^}]*border-color:\s*var\(--color-fixed-pink\)/s);
  assert.match(css, /\.registration-marks__target\s*\{[^}]*color:\s*var\(--color-reactive\)/s);
});

test('margin notes preserve their annotation and reading order in static HTML', () => {
  assert.equal(typeof designSystem.MarginNote, 'function');

  const fragment = render(
    designSystem.MarginNote,
    { label: '02', side: 'end' },
    createElement('p', null, 'Newsreader owns the sustained reading line.'),
  );
  const note = fragment.querySelector('aside.margin-note[data-side="end"]');

  assert.ok(note);
  assert.equal(note.querySelector('.margin-note__label')?.textContent, '02');
  assert.equal(note.querySelector('.margin-note__body p')?.textContent, 'Newsreader owns the sustained reading line.');
});

test('margin notes use wide-screen sides and become full-width inline notes on narrow screens', () => {
  const css = fs.readFileSync(primitiveStylesPath, 'utf8');

  assert.match(css, /\.margin-note\s*\{[^}]*font-family:\s*var\(--font-interface\)/s);
  assert.match(css, /\.margin-note\[data-side="start"\]\s*\{[^}]*grid-column:\s*1/s);
  assert.match(css, /\.margin-note\[data-side="end"\]\s*\{[^}]*grid-column:\s*3/s);
  assert.match(
    css,
    /@media\s*\(max-width:\s*760px\)[\s\S]*?\.margin-note\[data-side\]\s*\{[^}]*grid-column:\s*1\s*\/\s*-1[^}]*border-left:\s*\.25rem solid var\(--color-fixed-pink\)/,
  );
});

test('poster fields keep authored content semantic and render their persistent field as hidden SVG', () => {
  assert.equal(typeof designSystem.PosterField, 'function');

  const fragment = render(
    designSystem.PosterField,
    { label: 'Selected-track visual poster', glyph: 'S' },
    createElement('h2', null, 'Movement 6'),
    createElement('p', null, 'Floating Points, Pharoah Sanders & the London Symphony Orchestra'),
  );
  const poster = fragment.querySelector('section.poster-field[aria-label="Selected-track visual poster"]');

  assert.ok(poster);
  assert.equal(poster.querySelector('.poster-field__content h2')?.textContent, 'Movement 6');
  assert.equal(poster.querySelector('.poster-field__content p')?.textContent, 'Floating Points, Pharoah Sanders & the London Symphony Orchestra');
  assert.equal(poster.querySelector('svg.poster-field__graphic')?.getAttribute('aria-hidden'), 'true');
  assert.equal(poster.querySelector('.poster-field__glyph')?.textContent, 'S');
  assert.equal(poster.querySelector('canvas'), null);
});

test('poster fields use the publication grid, approved display role, and decorative reactive layer', () => {
  const css = fs.readFileSync(primitiveStylesPath, 'utf8');

  assert.match(css, /\.poster-field\s*\{[^}]*position:\s*relative[^}]*background:\s*var\(--color-paper\)/s);
  assert.match(css, /\.poster-field__graphic\s*\{[^}]*color:\s*var\(--color-reactive\)[^}]*pointer-events:\s*none/s);
  assert.match(
    css,
    /\.poster-field__content\s*\{[^}]*grid-template-columns:\s*repeat\(var\(--grid-column-count\),\s*minmax\(0,\s*1fr\)\)/s,
  );
  assert.match(css, /\.poster-field__glyph\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
});
