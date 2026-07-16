// home-cover.js — optional direct manipulation for the server-rendered cover.
// The authored cover and index are complete without this module. This layer
// only retunes the cover while input is active and changes one decorative
// signal attribute when the existing now-playing poller publishes fresh data.

import { createEnhancementLifecycle } from './enhancement-lifecycle.js';

const COLOR_VARIANTS = ['cyan-scan', 'amber-index', 'violet-raster', 'lime-field'];
const LISTENING_SIGNAL_EVENT = 'mdo:listening-signal';

function text(value) {
  return String(value ?? '').normalize('NFKC').trim();
}

function seedFrom(name, basis) {
  let hash = 0x811c9dc5;
  const input = [name, ...basis].join('\u001f');
  for (const char of input) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Keep the live browser mapping byte-for-behavior aligned with the pure server projection. */
export function deriveListeningColorVariant(listening = {}) {
  const basis = [
    ['listening-artist', listening.artist],
    ['listening-track', listening.track],
    ['listening-album', listening.album],
  ].map(([label, value]) => `${label}:${text(value)}`).filter(value => !value.endsWith(':'));
  const seed = seedFrom('color', basis);
  return COLOR_VARIANTS[seed % COLOR_VARIANTS.length];
}

/**
 * Attach one visible-session interaction layer. Returns the complete teardown
 * used by createEnhancementLifecycle for hidden/prerender/bfcache suspension.
 */
export function startHomeCoverSession(cover, { reducedMotion = false } = {}) {
  const doc = cover?.ownerDocument;
  const view = doc?.defaultView;
  if (!cover || !view) return () => {};

  const control = cover.querySelector('[data-home-cover-control]');
  const instruction = cover.querySelector('[data-home-cover-instruction]');
  let pointerId = null;
  let resetTimer = 0;
  let tuningIndex = -1;
  const tunings = ['north', 'east', 'south', 'west'];

  const reset = () => {
    if (resetTimer) view.clearTimeout(resetTimer);
    resetTimer = 0;
    pointerId = null;
    cover.dataset.coverTune = 'rest';
  };
  const tuneAt = (event) => {
    if (reducedMotion) return;
    const bounds = cover.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    if (y < .34) cover.dataset.coverTune = 'north';
    else if (y > .66) cover.dataset.coverTune = 'south';
    else cover.dataset.coverTune = x < .5 ? 'west' : 'east';
  };
  const pointerDown = (event) => {
    if (reducedMotion || event.target?.closest?.('a, button, summary')) return;
    pointerId = event.pointerId;
    cover.setPointerCapture?.(event.pointerId);
    tuneAt(event);
  };
  const pointerMove = (event) => {
    if (event.pointerId === pointerId) tuneAt(event);
  };
  const retune = () => {
    if (reducedMotion) return;
    tuningIndex = (tuningIndex + 1) % tunings.length;
    cover.dataset.coverTune = tunings[tuningIndex];
    if (resetTimer) view.clearTimeout(resetTimer);
    resetTimer = view.setTimeout(reset, 650);
  };
  const updateListeningSignal = (event) => {
    const listening = event.detail;
    if (!listening || listening.reason || !listening.nowPlaying || (!listening.artist && !listening.track)) return;
    cover.dataset.signalColor = deriveListeningColorVariant(listening);
  };

  control?.toggleAttribute('hidden', reducedMotion);
  instruction?.toggleAttribute('hidden', reducedMotion);
  cover.addEventListener('pointerdown', pointerDown);
  cover.addEventListener('pointermove', pointerMove);
  cover.addEventListener('pointerup', reset);
  cover.addEventListener('pointercancel', reset);
  cover.addEventListener('lostpointercapture', reset);
  control?.addEventListener('click', retune);
  view.addEventListener(LISTENING_SIGNAL_EVENT, updateListeningSignal);

  return () => {
    cover.removeEventListener('pointerdown', pointerDown);
    cover.removeEventListener('pointermove', pointerMove);
    cover.removeEventListener('pointerup', reset);
    cover.removeEventListener('pointercancel', reset);
    cover.removeEventListener('lostpointercapture', reset);
    control?.removeEventListener('click', retune);
    view.removeEventListener(LISTENING_SIGNAL_EVENT, updateListeningSignal);
    control?.setAttribute('hidden', '');
    instruction?.setAttribute('hidden', '');
    reset();
  };
}

if (typeof document !== 'undefined') {
  const cover = document.querySelector('[data-home-cover]');
  if (cover) {
    createEnhancementLifecycle(({ reducedMotion }) => (
      startHomeCoverSession(cover, { reducedMotion })
    ));
  }
}
