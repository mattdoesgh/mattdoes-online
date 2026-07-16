import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { buildFixtureVault, readDist } from './helpers/run-build.js';

let distDir;
test.before(() => { ({ distDir } = buildFixtureVault()); });

function doc(rel) {
  return new JSDOM(readDist(distDir, rel)).window.document;
}

test('homepage is an editorial projection rather than the exhaustive timeline', () => {
  const d = doc('index.html');
  const cover = d.querySelector('main#main > .home-cover[data-cover-tune="rest"]');
  const index = d.querySelector('main#main > .home-index');
  assert.ok(cover, 'the server render must open with the complete cover at rest');
  assert.ok(cover.querySelector('h1#home-title'));
  assert.match(cover.getAttribute('data-signal-color') || '', /^(cyan-scan|amber-index|violet-raster|lime-field)$/);
  assert.match(cover.getAttribute('data-signal-composition') || '', /^(grid|poster|field)$/);
  assert.ok(index, 'the structured index must follow the cover in ordinary flow');
  assert.equal(cover.nextElementSibling, index);
  assert.ok(index.querySelector('.home-feature h2 a[href="/journal/reader-features-fixture/"]'));
  assert.ok(index.querySelector('.home-writing a[href="/journal/hello-fixture-world/"]'));
  assert.ok(index.querySelector('.home-notebook #t-20260102-0915'));
  assert.ok(index.querySelector('a[href="/thoughts/"]'));
  assert.ok(index.querySelector('a[href="/listening/"]'));
  assert.ok(index.querySelector('a[href="/blog/"]'));
  assert.ok(index.querySelector('a[href="/topics/meta/"]'));
  const coverScript = d.querySelector('script[type="module"][src^="/home-cover."]');
  assert.match(coverScript?.getAttribute('src') || '', /^\/home-cover\.[0-9a-f]{8}\.js$/);
  assert.ok(fs.existsSync(path.join(distDir, coverScript.getAttribute('src').slice(1))),
    'the optional cover interaction must ship as a homepage-only hashed module');
  assert.match(cover.querySelector('.derived-signal-disclosure')?.textContent || '', /color inputs:/);
  assert.match(cover.querySelector('.derived-signal-disclosure')?.textContent || '', /composition inputs:/);
  assert.equal(d.querySelector('.side-left'), null);
  assert.equal(d.querySelector('.side-right'), null);
  assert.equal(d.querySelector('[data-timeline-controls]'), null);
  assert.equal(d.querySelector('#scrobble-count'), null);
  assert.doesNotMatch(d.body.textContent, /daily\/2026-01-02\.md/,
    'the public index must not expose Vault provenance');
});

test('/thoughts/ groups fragments by source day and keeps stable anchors', () => {
  const d = doc('thoughts/index.html');
  const days = d.querySelectorAll('.notebook-day');
  assert.equal(days.length, 1);
  assert.equal(days[0].querySelectorAll('.row--thought').length, 2);
  assert.ok(days[0].querySelector('#t-20260102-0915'));
  assert.ok(days[0].querySelector('#t-20260102-1402'));
  assert.doesNotMatch(d.body.textContent, /daily\/2026-01-02\.md/,
    'vault provenance must remain implementation data');
  assert.equal(d.querySelector('main')?.firstElementChild?.classList.contains('notebook'), true,
    'notebook content should be the complete primary content path');
});

test('Topic paths connect articles and Thoughts across writing kinds', () => {
  const topic = doc('topics/meta/index.html');
  const kinds = [...topic.querySelectorAll('.topic-entry .kind')].map(node => node.textContent.trim());
  assert.ok(kinds.includes('journal'));
  assert.ok(kinds.includes('thought'));
  assert.ok(topic.querySelector('a[href="/thoughts/#t-20260102-1402"]'));

  const article = doc('journal/hello-fixture-world/index.html');
  assert.ok(article.querySelector('.post-tags a[href="/topics/meta/"]'));
  assert.ok(article.querySelector('.post-tags a[href="/topics/ci/"]'));

  const sitemap = readDist(distDir, 'sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/mattdoes\.online\/topics\/meta\/<\/loc>/);
});
