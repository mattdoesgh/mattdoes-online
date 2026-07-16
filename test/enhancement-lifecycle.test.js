import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createEnhancementLifecycle } from '../static/enhancement-lifecycle.js';

function lifecycleDom(t, {
  visibility = 'visible',
  reducedMotion = false,
  prerendering = false,
} = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const doc = dom.window.document;
  Object.defineProperty(doc, 'visibilityState', {
    get: () => visibility,
    configurable: true,
  });
  Object.defineProperty(doc, 'prerendering', {
    get: () => prerendering,
    configurable: true,
  });
  const motionQuery = new dom.window.EventTarget();
  Object.defineProperty(motionQuery, 'matches', {
    get: () => reducedMotion,
    configurable: true,
  });
  dom.window.matchMedia = () => motionQuery;
  globalThis.document = doc;
  globalThis.window = dom.window;
  t.after(() => {
    delete globalThis.document;
    delete globalThis.window;
    dom.window.close();
  });
  return {
    setVisibility(state) {
      visibility = state;
      doc.dispatchEvent(new dom.window.Event('visibilitychange'));
    },
    activatePrerender() {
      prerendering = false;
      doc.dispatchEvent(new dom.window.Event('prerenderingchange'));
    },
    pagehide(persisted) {
      const event = new dom.window.Event('pagehide');
      Object.defineProperty(event, 'persisted', { value: persisted });
      dom.window.dispatchEvent(event);
    },
    pageshow(persisted) {
      const event = new dom.window.Event('pageshow');
      Object.defineProperty(event, 'persisted', { value: persisted });
      dom.window.dispatchEvent(event);
    },
    setReducedMotion(reduced) {
      reducedMotion = reduced;
      motionQuery.dispatchEvent(new dom.window.Event('change'));
    },
  };
}

test('a visible document starts the enhancement with its motion preference', (t) => {
  lifecycleDom(t, { reducedMotion: true });
  const enhance = t.mock.fn();

  createEnhancementLifecycle(enhance);

  assert.equal(enhance.mock.callCount(), 1);
  assert.deepEqual(enhance.mock.calls[0].arguments[0], { reducedMotion: true });
});

test('the enhancement is suspended while hidden and resumes when visible', (t) => {
  const page = lifecycleDom(t);
  const suspend = t.mock.fn();
  const enhance = t.mock.fn(() => suspend);

  createEnhancementLifecycle(enhance);
  page.setVisibility('hidden');
  assert.equal(suspend.mock.callCount(), 1, 'hiding must suspend active work');

  page.setVisibility('visible');
  assert.equal(enhance.mock.callCount(), 2, 'returning must start a fresh visible session');
});

test('a prerendered document defers enhancement work until activation', (t) => {
  const page = lifecycleDom(t, { prerendering: true });
  const enhance = t.mock.fn();

  createEnhancementLifecycle(enhance);
  assert.equal(enhance.mock.callCount(), 0, 'prerender must stay inert');

  page.activatePrerender();
  assert.equal(enhance.mock.callCount(), 1, 'activation must begin the visible session');
});

test('bfcache suspension and restoration starts one fresh session', (t) => {
  const page = lifecycleDom(t);
  const suspend = t.mock.fn();
  const enhance = t.mock.fn(() => suspend);

  createEnhancementLifecycle(enhance);
  page.pagehide(true);
  assert.equal(suspend.mock.callCount(), 1, 'pagehide must suspend before caching');

  page.setReducedMotion(true);
  page.setVisibility('visible');
  assert.equal(enhance.mock.callCount(), 1, 'cached pages must stay suspended');

  page.pageshow(true);
  assert.equal(enhance.mock.callCount(), 2, 'restore must re-read state in a fresh session');
  assert.deepEqual(enhance.mock.calls[1].arguments[0], { reducedMotion: true });

  page.pageshow(false);
  assert.equal(enhance.mock.callCount(), 2, 'ordinary pageshow must not duplicate work');
});

test('a motion-preference change restarts the visible session in the new mode', (t) => {
  const page = lifecycleDom(t);
  const suspend = t.mock.fn();
  const enhance = t.mock.fn(() => suspend);

  createEnhancementLifecycle(enhance);
  page.setReducedMotion(true);

  assert.equal(suspend.mock.callCount(), 1, 'the old motion mode must be suspended');
  assert.equal(enhance.mock.callCount(), 2);
  assert.deepEqual(enhance.mock.calls[1].arguments[0], { reducedMotion: true });
});

test('destroy suspends work and detaches every lifecycle trigger', (t) => {
  const page = lifecycleDom(t);
  const suspend = t.mock.fn();
  const enhance = t.mock.fn(() => suspend);

  const lifecycle = createEnhancementLifecycle(enhance);
  lifecycle.destroy();
  assert.equal(suspend.mock.callCount(), 1);

  page.setVisibility('hidden');
  page.setVisibility('visible');
  page.setReducedMotion(true);
  page.pageshow(true);
  assert.equal(enhance.mock.callCount(), 1, 'destroyed lifecycle must stay inert');
});
