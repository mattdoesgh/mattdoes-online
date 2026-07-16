import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { buildFixtureVault } from './helpers/run-build.js';
import { readSharedCss } from './helpers/read-shared-css.js';

let distDir;
test.before(() => { ({ distDir } = buildFixtureVault()); });

function doc(rel) {
  const html = fs.readFileSync(path.join(distDir, rel), 'utf8');
  return new JSDOM(html).window.document;
}

test('shared chrome keeps reading navigation compact and moves secondary links to the footer', () => {
  const d = doc('index.html');
  const primary = d.querySelector('nav[aria-label="primary"]');
  assert.ok(primary, 'desktop primary navigation must remain a named landmark');
  assert.deepEqual(
    [...primary.querySelectorAll('a')].map(link => [link.textContent.trim(), link.getAttribute('href')]),
    [
      ['writing', '/blog/'],
      ['thoughts', '/thoughts/'],
      ['listening', '/listening/'],
      ['about', '/about/'],
    ],
  );

  const search = d.querySelector('.topbar a.search-control[href="/search/"]');
  assert.ok(search, 'search must remain available as a compact topbar control');
  assert.equal(search.getAttribute('aria-label'), 'search');

  const menu = d.querySelector('.topbar details.mobile-menu');
  assert.ok(menu, 'narrow screens must have a compact disclosure menu');
  assert.ok(menu.querySelector('summary'), 'the compact menu must use a keyboard-operable summary');
  assert.ok(menu.querySelector('nav[aria-label="site menu"] a[href="/about/"]'));
  assert.deepEqual(
    [...menu.querySelectorAll('nav a')].map(link => [link.textContent.trim(), link.getAttribute('href')]),
    [...primary.querySelectorAll('a')].map(link => [link.textContent.trim(), link.getAttribute('href')]),
    'the no-script disclosure must preserve every stable primary destination',
  );
  assert.ok(d.querySelector('.topbar-meta > .search-control[href="/search/"]'),
    'search remains directly available outside the disclosure');
  assert.equal(menu.querySelector('.search-control'), null);

  assert.equal(d.querySelector('.topbar a[href="/feed.xml"]'), null,
    'RSS belongs in the footer, not the persistent topbar');
  assert.equal(d.querySelector('.topbar a[href="/colophon/"]'), null,
    'colophon belongs in the footer, not the persistent topbar');

  const footer = d.querySelector('footer.site nav[aria-label="footer"]');
  assert.ok(footer, 'footer must retain a named navigation landmark');
  assert.deepEqual(
    [...footer.querySelectorAll('a')].map(link => [link.textContent.trim(), link.getAttribute('href')]),
    [
      ['rss', '/feed.xml'],
      ['colophon', '/colophon/'],
      ['say hi', 'mailto:matt@mattdoes.online'],
    ],
  );
  assert.ok(footer.querySelector('button[data-tweaks-toggle]'), 'footer keeps the tweaks control');
});

test('the static header enters the approved publication grid without losing navigation', () => {
  const d = doc('index.html');
  const header = d.querySelector('header.topbar[aria-label="site"]');
  assert.ok(header, 'the public page must retain its named site header');

  const grid = header.querySelector('.inner.publication-grid');
  assert.ok(grid, 'the shared header must use the reusable publication grid');
  assert.ok(grid.querySelector('a.home.publication-mark[href="/"]'));
  assert.ok(grid.querySelector('nav.primary-nav[aria-label="primary"]'));
  assert.ok(grid.querySelector('details.mobile-menu nav[aria-label="site menu"]'));

  const meta = grid.querySelector('.topbar-meta');
  assert.ok(meta, 'search and live status must occupy the grid metadata region');
  assert.ok(meta.querySelector('a.search-control[aria-label="search"]'));
  assert.ok(meta.querySelector('.status'), 'the static render keeps the live-status target');

  const css = readSharedCss();
  const topbarRule = css.match(/\.topbar\s*\{([^}]*)\}/s)?.[1] ?? '';
  assert.match(topbarRule, /background:\s*var\(--color-canvas\)/);
  assert.match(topbarRule, /border-bottom:\s*1px solid var\(--color-rule\)/);
  assert.match(topbarRule, /color:\s*var\(--color-ink\)/);
  const publicationGridRule = css.match(/\.publication-grid\s*\{([^}]*)\}/s)?.[1] ?? '';
  assert.match(publicationGridRule, /display:\s*grid/, 'the primitive must establish a grid');
  assert.match(
    publicationGridRule,
    /grid-template-columns:\s*repeat\(var\(--grid-column-count\),\s*minmax\(0,\s*1fr\)\)/,
    'the primitive must expose twelve safe, reusable tracks',
  );
  const publicationMarkRule = css.match(/\.topbar \.publication-mark\s*\{([^}]*)\}/s)?.[1] ?? '';
  assert.match(publicationMarkRule, /font-family:\s*var\(--font-display\)/,
    'the publication mark must use the approved display role');
  assert.match(publicationMarkRule, /color:\s*var\(--color-fixed-pink\)/,
    'the publication mark must use the permanent signal');
  assert.match(
    css,
    /\.topbar \.primary-nav\s*\{[^}]*font-family:\s*var\(--font-interface\)/s,
    'navigation must use the approved interface role',
  );
  assert.match(
    css,
    /\.topbar-meta\s*\{[^}]*font-family:\s*var\(--font-annotation\)/s,
    'quiet live metadata must use the approved annotation role',
  );
});

test('writing destinations share one stable current navigation room', () => {
  for (const rel of ['blog/index.html', 'journal/index.html', 'making/index.html']) {
    const d = doc(rel);
    const writing = d.querySelector('.primary-nav a[href="/blog/"]');
    assert.ok(writing, `${rel} must retain the writing destination`);
    assert.equal(writing.getAttribute('aria-current'), 'page',
      `${rel} must identify writing as the current room`);
  }

  const listening = doc('listening/index.html');
  assert.equal(
    listening.querySelector('.primary-nav a[href="/listening/"]')?.getAttribute('aria-current'),
    'page',
    'listening remains its own current room',
  );
});

test('the publication mark identifies the homepage as current', () => {
  const home = doc('index.html').querySelector('.publication-mark[href="/"]');
  assert.equal(home?.getAttribute('aria-current'), 'page');

  const articleIndex = doc('blog/index.html').querySelector('.publication-mark[href="/"]');
  assert.equal(articleIndex?.hasAttribute('aria-current'), false,
    'the publication mark must not claim the homepage from another room');
});

test('reduced motion cuts the named header transition', () => {
  const css = readSharedCss();
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?::view-transition-old\(topbar\)[\s\S]*?::view-transition-new\(topbar\)[\s\S]*?animation-duration:\s*(?:\.001s|1ms)/,
    'the stable topbar must not retain its named cross-document animation under reduced motion',
  );
});

test('the tablet header yields quiet status space before navigation', () => {
  const css = readSharedCss();
  assert.match(
    css,
    /@media\s*\((?:max-width:\s*860px|width\s*<=\s*860px)\)[\s\S]*?\.topbar \.status\s*\{\s*display:\s*none/,
    'tablet widths must protect stable navigation from optional live metadata',
  );
});

test('the mobile publication mark scales before it can collide with navigation', () => {
  const css = readSharedCss();
  assert.match(
    css,
    /@media\s*\((?:max-width:\s*640px|width\s*<=\s*640px)\)[\s\S]*?\.topbar \.publication-mark\s*\{[^}]*font-size:\s*clamp\(1\.3rem,\s*5vw,\s*1\.6rem\)/,
    'the full wordmark must retain a bounded fluid size at the smallest supported width',
  );
});

test('mobile navigation keeps coarse-pointer targets usable', () => {
  const css = readSharedCss();
  assert.match(
    css,
    /@media\s*\((?:max-width:\s*640px|width\s*<=\s*640px)\)[\s\S]*?\.topbar \.publication-mark\s*\{[^}]*min-height:\s*3rem/,
  );
  assert.match(
    css,
    /@media\s*\((?:max-width:\s*640px|width\s*<=\s*640px)\)[\s\S]*?\.topbar \.mobile-menu summary\s*\{[^}]*min-height:\s*3rem/,
  );
  assert.match(
    css,
    /@media\s*\((?:max-width:\s*640px|width\s*<=\s*640px)\)[\s\S]*?\.topbar \.search-control\s*\{[^}]*width:\s*3rem;[^}]*height:\s*3rem/,
  );
});

test('the shared frame has a quiet one-column layout and mobile menu breakpoint', () => {
  const css = readSharedCss();
  assert.match(css, /\.page\s*\{[^}]*width:\s*min\(100%, var\(--col\)\)/s,
    'standard pages must use the centered content column');
  assert.match(css, /\.side-left, \.side-right\s*\{\s*display:\s*none/s,
    'legacy rails must not reserve a default layout column');
  assert.match(css, /@media\s*\((?:max-width:\s*640px|width\s*<=\s*640px)\)[\s\S]*?\.topbar \.primary-nav\s*\{\s*display:\s*none/s,
    'the desktop link row must not turn into a horizontally scrolling mobile nav');
  assert.match(css,
    /@media\s*\((?:max-width:\s*640px|width\s*<=\s*640px)\)[\s\S]*?\.topbar \.mobile-menu\s*\{[^}]*display:\s*block/s,
    'the native disclosure must become visible at the mobile breakpoint');
  assert.match(css, /--geo-bg-opacity:\s*(?:0)?\.14/, 'geo treatment must stay visually quiet by default');
});
