import test from 'node:test';
import assert from 'node:assert/strict';
import { readSharedCss } from './helpers/read-shared-css.js';

test('cross-room navigation keeps one named content surface between stable chrome', () => {
  const css = readSharedCss();

  assert.match(
    css,
    /\.page\s*\{[^}]*view-transition-name:\s*room/s,
    'every existing page room must expose the same transition surface',
  );
  assert.match(css, /\.topbar\s*\{[^}]*view-transition-name:\s*topbar/s);
  assert.match(css, /footer\.site\s*\{[^}]*view-transition-name:\s*site-footer/s);
});

test('room snapshots use one short token-driven enter and exit vocabulary', () => {
  const css = readSharedCss();

  assert.match(css, /@keyframes\s+room-exit\s*\{/);
  assert.match(css, /@keyframes\s+room-enter\s*\{/);
  assert.match(
    css,
    /::view-transition-old\(room\)\s*\{[^}]*animation:\s*var\(--motion-duration-standard\)\s+var\(--motion-easing-standard\)\s+both\s+room-exit/s,
  );
  assert.match(
    css,
    /::view-transition-new\(room\)\s*\{[^}]*animation:\s*var\(--motion-duration-standard\)\s+var\(--motion-easing-standard\)\s+both\s+room-enter/s,
  );
});

test('reduced motion turns room movement into a direct editorial cut', () => {
  const css = readSharedCss();

  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?::view-transition-old\(room\),\s*::view-transition-new\(room\)\s*\{[^}]*animation:\s*none/s,
  );
  assert.match(
    css,
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?::view-transition-old\(site-footer\)[\s\S]*?::view-transition-new\(site-footer\)[\s\S]*?animation-duration:\s*(?:\.001s|1ms)/,
    'stable footer snapshots must not retain the user-agent transition',
  );
});
