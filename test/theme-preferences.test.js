// Public preference behavior for system/light/dark theme resolution.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import { buildFixtureVault, readDist } from './helpers/run-build.js';

let bootSource;
let tweaksSource;
let homeHtml;

test.before(() => {
  const { distDir } = buildFixtureVault();
  const bootName = fs.readdirSync(distDir).find((name) => /^theme-boot\.[0-9a-f]{8}\.js$/.test(name));
  const tweaksName = fs.readdirSync(distDir).find((name) => /^tweaks\.[0-9a-f]{8}\.js$/.test(name));
  assert.ok(bootName, 'fixture build must emit the theme boot script');
  assert.ok(tweaksName, 'fixture build must emit the tweaks script');
  bootSource = readDist(distDir, bootName);
  tweaksSource = readDist(distDir, tweaksName);
  homeHtml = readDist(distDir, 'index.html');
});

function runBoot({ stored, storedRaw, storageThrows = false, prefersDark }) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: 'https://mattdoes.online/',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.matchMedia = () => ({
    matches: prefersDark,
    media: '(prefers-color-scheme: dark)',
    addEventListener() {},
    removeEventListener() {},
  });
  if (storageThrows) {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: { getItem() { throw new Error('storage unavailable'); } },
    });
  } else if (storedRaw !== undefined) {
    window.localStorage.setItem('mdo:tweaks:v1', storedRaw);
  } else if (stored !== undefined) {
    window.localStorage.setItem('mdo:tweaks:v1', JSON.stringify(stored));
  }
  window.eval(bootSource);
  return {
    theme: window.document.documentElement.dataset.theme,
    choice: window.document.documentElement.dataset.themeChoice,
  };
}

function runTweaks({ stored, prefersDark }) {
  const dom = new JSDOM(homeHtml, {
    url: 'https://mattdoes.online/',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  const listeners = new Set();
  const query = {
    matches: prefersDark,
    media: '(prefers-color-scheme: dark)',
    addEventListener(type, listener) { if (type === 'change') listeners.add(listener); },
    removeEventListener(type, listener) { if (type === 'change') listeners.delete(listener); },
  };
  window.matchMedia = () => query;
  if (stored !== undefined) {
    window.localStorage.setItem('mdo:tweaks:v1', JSON.stringify(stored));
  }
  window.eval(tweaksSource);
  return { window, query, listeners };
}

test('without a saved override, the pre-paint theme follows the system preference', () => {
  assert.deepEqual(runBoot({ prefersDark: true }), { theme: 'dark', choice: 'system' });
  assert.deepEqual(runBoot({ prefersDark: false }), { theme: 'light', choice: 'system' });
});

test('saved light and dark choices override the system, while saved system follows it', () => {
  assert.deepEqual(
    runBoot({ stored: { theme: 'light' }, prefersDark: true }),
    { theme: 'light', choice: 'light' },
  );
  assert.deepEqual(
    runBoot({ stored: { theme: 'dark' }, prefersDark: false }),
    { theme: 'dark', choice: 'dark' },
  );
  assert.deepEqual(
    runBoot({ stored: { theme: 'system' }, prefersDark: false }),
    { theme: 'light', choice: 'system' },
  );
});

test('the pre-paint boot migrates the legacy dark boolean without a flash', () => {
  assert.deepEqual(
    runBoot({ stored: { dark: true }, prefersDark: false }),
    { theme: 'dark', choice: 'dark' },
  );
  assert.deepEqual(
    runBoot({ stored: { dark: false }, prefersDark: true }),
    { theme: 'light', choice: 'light' },
  );
});

test('bad or unavailable storage still falls through to the system theme before paint', () => {
  assert.deepEqual(
    runBoot({ storedRaw: '{not-json', prefersDark: false }),
    { theme: 'light', choice: 'system' },
  );
  assert.deepEqual(
    runBoot({ storageThrows: true, prefersDark: true }),
    { theme: 'dark', choice: 'system' },
  );
});

test('the tweaks control persists system, light, and dark choices by name', () => {
  const { window } = runTweaks({ prefersDark: false });
  const root = window.document.documentElement;
  const buttons = [...window.document.querySelectorAll('[data-key="theme"] button')];
  assert.deepEqual(buttons.map((button) => button.dataset.value), ['system', 'light', 'dark']);
  assert.equal(buttons[0].getAttribute('aria-pressed'), 'true');
  assert.equal(root.dataset.themeChoice, 'system');
  assert.equal(root.dataset.theme, 'light');

  buttons[2].click();
  assert.equal(root.dataset.themeChoice, 'dark');
  assert.equal(root.dataset.theme, 'dark');
  assert.deepEqual(JSON.parse(window.localStorage.getItem('mdo:tweaks:v1')).theme, 'dark');

  buttons[0].click();
  assert.equal(root.dataset.themeChoice, 'system');
  assert.equal(root.dataset.theme, 'light');
  assert.deepEqual(JSON.parse(window.localStorage.getItem('mdo:tweaks:v1')).theme, 'system');
});

test('system-following updates live, while an explicit choice stays fixed', () => {
  const { window, query, listeners } = runTweaks({ prefersDark: false });
  const root = window.document.documentElement;
  assert.equal(root.dataset.theme, 'light');

  query.matches = true;
  for (const listener of listeners) listener({ matches: true });
  assert.equal(root.dataset.theme, 'dark');

  window.document.querySelector('[data-key="theme"] button[data-value="light"]').click();
  query.matches = true;
  for (const listener of listeners) listener({ matches: true });
  assert.equal(root.dataset.themeChoice, 'light');
  assert.equal(root.dataset.theme, 'light');
});

test('bfcache restoration reapplies the latest stored theme choice', () => {
  const { window } = runTweaks({ stored: { theme: 'system' }, prefersDark: false });
  const root = window.document.documentElement;
  assert.equal(root.dataset.theme, 'light');

  window.localStorage.setItem('mdo:tweaks:v1', JSON.stringify({ theme: 'dark' }));
  const event = new window.Event('pageshow');
  Object.defineProperty(event, 'persisted', { value: true });
  window.dispatchEvent(event);
  assert.equal(root.dataset.themeChoice, 'dark');
  assert.equal(root.dataset.theme, 'dark');
});

test('the pre-paint boot executes before the stylesheet request', () => {
  const bootIndex = homeHtml.indexOf('<script src="/theme-boot.');
  const styleIndex = homeHtml.indexOf('<link rel="stylesheet"');
  assert.ok(bootIndex >= 0 && styleIndex >= 0 && bootIndex < styleIndex);
});
