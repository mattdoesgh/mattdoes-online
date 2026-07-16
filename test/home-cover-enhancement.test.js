import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { projectEditorialSignals } from '../lib/editorial-signals.js';
import {
  deriveListeningColorVariant,
  startHomeCoverSession,
} from '../static/home-cover.js';

function coverDom(t) {
  const dom = new JSDOM(`<!doctype html><html><body>
    <section data-home-cover data-cover-tune="rest" data-signal-color="cyan-scan">
      <h1>mattdoes.</h1>
      <a href="/blog/">writing</a>
      <button type="button" data-home-cover-control hidden>retune</button>
      <p data-home-cover-instruction hidden>drag the field</p>
    </section>
  </body></html>`);
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  const cover = dom.window.document.querySelector('[data-home-cover]');
  cover.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
  cover.setPointerCapture = () => {};
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    dom.window.close();
  });
  return { dom, cover };
}

function pointer(dom, type, { x = 50, y = 50, pointerId = 1 } = {}) {
  const event = new dom.window.Event(type, { bubbles: true });
  Object.defineProperties(event, {
    clientX: { value: x },
    clientY: { value: y },
    pointerId: { value: pointerId },
  });
  return event;
}

test('browser and server map the same Listening identity to the same color variant', () => {
  const listening = {
    artist: 'Tim Hecker',
    track: 'In mother earth phase',
    album: 'Konoyo',
  };
  const server = projectEditorialSignals({ section: 'home', listening: [listening] });
  assert.equal(deriveListeningColorVariant(listening), server.color.variant);
});

test('pointer manipulation is local and every release path returns the cover to rest', (t) => {
  const { dom, cover } = coverDom(t);
  const session = startHomeCoverSession(cover, { reducedMotion: false });
  const control = cover.querySelector('[data-home-cover-control]');
  assert.equal(control.hidden, false);

  cover.dispatchEvent(pointer(dom, 'pointerdown', { x: 90, y: 50 }));
  assert.equal(cover.dataset.coverTune, 'east');
  cover.dispatchEvent(pointer(dom, 'pointerup', { x: 90, y: 50 }));
  assert.equal(cover.dataset.coverTune, 'rest');

  cover.dispatchEvent(pointer(dom, 'pointerdown', { x: 10, y: 10, pointerId: 2 }));
  assert.equal(cover.dataset.coverTune, 'north');
  cover.dispatchEvent(pointer(dom, 'pointercancel', { pointerId: 2 }));
  assert.equal(cover.dataset.coverTune, 'rest');

  session();
  assert.equal(control.hidden, true);
  assert.equal(cover.dataset.coverTune, 'rest');
});

test('live Listening changes only the decorative signal attribute', (t) => {
  const { dom, cover } = coverDom(t);
  const before = cover.innerHTML;
  const cleanup = startHomeCoverSession(cover, { reducedMotion: false });
  const listening = {
    artist: 'Tim Hecker',
    track: 'In mother earth phase',
    album: 'Konoyo',
    nowPlaying: true,
  };
  dom.window.dispatchEvent(new dom.window.CustomEvent('mdo:listening-signal', {
    detail: listening,
  }));

  assert.equal(cover.dataset.signalColor, deriveListeningColorVariant(listening));
  assert.equal(cover.innerHTML, before.replaceAll(' hidden=""', ''),
    'live data must not replace or reflow semantic cover content');
  cleanup();
});

test('reduced motion keeps the authored rest state and hides manipulation controls', (t) => {
  const { dom, cover } = coverDom(t);
  const cleanup = startHomeCoverSession(cover, { reducedMotion: true });
  cover.dispatchEvent(pointer(dom, 'pointerdown', { x: 90, y: 50 }));
  assert.equal(cover.dataset.coverTune, 'rest');
  assert.equal(cover.querySelector('[data-home-cover-control]').hidden, true);
  cleanup();
});
