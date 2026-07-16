import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

import { buildFixtureVault, readDist } from './helpers/run-build.js';
import { readSharedCss } from './helpers/read-shared-css.js';

let distDir;
test.before(() => { ({ distDir } = buildFixtureVault()); });

function doc(rel) {
  return new JSDOM(readDist(distDir, rel)).window.document;
}

test('writing archives retain Row filters while punctuating chronology with posters', () => {
  for (const rel of ['blog/index.html', 'journal/index.html']) {
    const document = doc(rel);
    const catalog = document.querySelector('.writing-catalog');
    const rows = [...catalog?.querySelectorAll('.catalog-entry.row[data-kind][data-tags]') || []];

    assert.ok(catalog, `${rel} should expose the shared catalog room`);
    assert.ok(document.querySelector('[data-timeline-controls]'), `${rel} keeps its filter island`);
    assert.ok(rows.length >= 2, `${rel} keeps chronological entries in the document`);
    assert.equal(rows[0].getAttribute('data-catalog-emphasis'), 'poster');
    assert.match(rows[0].getAttribute('data-catalog-variant') || '', /^(split|stamp|field)$/);
    assert.equal(rows[0].getAttribute('data-catalog-index'), '1');
  }
});

test('Topics and search use the same catalog hooks without adding another island', () => {
  const topic = doc('topics/meta/index.html');
  assert.ok(topic.querySelector('.topic-catalog .catalog-entry.row[data-kind="journal"]'));
  assert.ok(topic.querySelector('.topic-catalog .catalog-entry.row[data-kind="thought"]'));
  assert.equal(topic.querySelector('[data-timeline-controls]'), null);

  const search = doc('search/index.html');
  assert.ok(search.querySelector('.search-results.catalog-results'));
  assert.equal(search.querySelector('[data-timeline-controls]'), null);

  const script = fs.readFileSync(new URL('../static/search.js', import.meta.url), 'utf8');
  assert.match(script, /catalog-entry/);
  assert.doesNotMatch(script, /\.innerHTML\s*=/, 'search results must be assembled as text-safe DOM');
});

test('article reading has an expressive frame around a calm authored core', () => {
  const article = doc('journal/reader-features-fixture/index.html');
  const frame = article.querySelector('.article-frame');
  const body = frame?.querySelector('.article-reading-core.post-body');

  assert.ok(frame?.querySelector('.article-masthead'));
  assert.ok(frame?.querySelector('.article-margin-notes'));
  assert.ok(body);
  assert.ok(body.querySelector('table'));
  assert.ok(body.querySelector('.callout'));
  assert.ok(body.querySelector('pre.shiki'));
  assert.ok(body.querySelector('blockquote'));
  assert.ok(body.querySelector('.footnotes'));
  assert.ok(frame?.querySelector('.article-endmatter'));
  assert.equal(frame?.querySelectorAll('aside.margin-note[aria-label]').length, 2);
});

test('Phase 4 styles define poster rhythm, Newsreader body, rich structures, and mobile recomposition', () => {
  const css = readSharedCss();
  const source = fs.readFileSync(
    new URL('../design-system/src/styles/room-styles/24-writing-article.css', import.meta.url),
    'utf8',
  );

  assert.match(css, /\.writing-catalog \.catalog-entry\[data-catalog-emphasis=(?:"poster"|poster)\]/);
  assert.match(css, /\.article-reading-core[^}]*font-family:\s*var\(--font-reading\)/s);
  for (const selector of ['table', '.callout', 'pre', 'figure', 'blockquote', '.footnotes']) {
    assert.ok(css.includes(`.article-frame .post-body ${selector}`), `article frame should own ${selector}`);
  }
  assert.match(css, /\.article-frame \.post-body \.callout-title[^}]*color:\s*var\(--color-ink\)/s);
  assert.match(source, /@media\s*\(max-width:\s*760px\)[\s\S]*\.article-margin-notes[\s\S]*grid-template-columns:\s*1fr/);
  assert.match(css, /\.writing-catalog > \.timeline-head h1[^}]*font-family:\s*var\(--font-display\)/s);
  assert.match(css, /\.writing-catalog \.archive-filters > summary[^}]*font-family:\s*var\(--font-annotation\)/s);
  assert.match(source, /@media\s*\(max-width:\s*640px\)[\s\S]*\.writing-catalog/);
});

test('Topic catalog results retain article boundaries and heading outline', () => {
  const topic = doc('topics/meta/index.html');
  const entries = [...topic.querySelectorAll('.topic-catalog article.catalog-entry')];
  assert.ok(entries.length >= 2);
  assert.ok(entries.every(entry => entry.querySelector('h2 .article-row__title')));
});
