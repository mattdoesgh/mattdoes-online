import test from 'node:test';
import assert from 'node:assert/strict';
import { projectEditorialSignals } from '../lib/editorial-signals.js';

test('editorial signals are stable derived seeds with public-data provenance', () => {
  const input = {
    section: 'home',
    editorial: {
      featured: { url: '/journal/slower-software/' },
      recentWriting: [{ url: '/making/workbench/' }],
    },
    topics: [{ path: '/topics/tools/' }, { path: '/topics/design/' }],
    listening: [{
      artist: 'Tim Hecker',
      track: 'In mother earth phase',
      album: 'Konoyo',
      date: '2026-07-15T12:00:00.000Z',
      nowPlaying: true,
    }],
  };
  const before = structuredClone(input);

  const first = projectEditorialSignals(input);
  const second = projectEditorialSignals(input);

  assert.deepEqual(input, before, 'projection must not mutate upstream data');
  assert.deepEqual(first, second);
  assert.deepEqual([
    first.section.seed,
    first.color.seed,
    first.composition.seed,
  ], [3116871577, 2217206854, 2327149595], 'known public inputs must keep their visual tuning');
  assert.deepEqual(Object.keys(first), ['section', 'color', 'composition']);
  assert.equal(first.color.variant, 'violet-raster');
  assert.equal(first.composition.variant, 'field');
  for (const signal of Object.values(first)) {
    assert.equal(signal.kind, 'derived-seed');
    assert.equal(Number.isInteger(signal.seed), true);
    assert.ok(signal.seed >= 0);
    assert.ok(signal.seed <= 0xffff_ffff);
    assert.ok(signal.basis.length > 0);
  }
  assert.deepEqual(first.section.basis, ['section:home']);
  assert.deepEqual(first.color.basis, [
    'listening-artist:Tim Hecker',
    'listening-track:In mother earth phase',
    'listening-album:Konoyo',
  ]);
  assert.deepEqual(first.composition.basis, [
    'featured:/journal/slower-software/',
    'writing:/making/workbench/',
    'topic:/topics/design/',
    'topic:/topics/tools/',
  ]);
});

test('unordered supporting inputs do not change the derived signals', () => {
  const base = {
    section: 'home',
    editorial: {
      featured: { url: '/journal/current/' },
      recentWriting: [{ url: '/making/b/' }, { url: '/journal/a/' }],
    },
    topics: [{ path: '/topics/tools/' }, { path: '/topics/code/' }],
    listening: [
      { artist: 'Older', track: 'Second', album: 'B', date: '2026-07-14T12:00:00Z' },
      { artist: 'Newest', track: 'First', album: 'A', date: '2026-07-15T12:00:00Z' },
    ],
  };
  const reordered = {
    ...base,
    editorial: { ...base.editorial, recentWriting: [...base.editorial.recentWriting].reverse() },
    topics: [...base.topics].reverse(),
    listening: [...base.listening].reverse(),
  };

  assert.deepEqual(projectEditorialSignals(reordered), projectEditorialSignals(base));
});

test('empty source projections fall back truthfully to the section key', () => {
  const signals = projectEditorialSignals({
    section: 'listening',
    editorial: null,
    topics: null,
    listening: null,
  });

  assert.deepEqual(signals.section.basis, ['section:listening']);
  assert.deepEqual(signals.color.basis, ['section:listening']);
  assert.deepEqual(signals.composition.basis, ['section:listening']);
});
