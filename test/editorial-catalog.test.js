import test from 'node:test';
import assert from 'node:assert/strict';

import { projectEditorialCatalog } from '../lib/editorial-catalog.js';

const entries = Array.from({ length: 8 }, (_, index) => ({
  kind: index === 2 ? 'thought' : index === 5 ? 'making' : 'journal',
  title: `Entry ${index + 1}`,
  url: `/entry-${index + 1}/`,
  date: new Date(Date.UTC(2026, 0, 8 - index)),
}));

test('catalog emphasis follows long-form chronology without frontmatter', () => {
  const projected = projectEditorialCatalog(entries);

  assert.deepEqual(
    projected.map(({ catalogIndex, catalogEmphasis }) => [catalogIndex, catalogEmphasis]),
    [
      [1, 'poster'],
      [2, 'index'],
      [undefined, undefined],
      [3, 'index'],
      [4, 'index'],
      [5, 'index'],
      [6, 'poster'],
      [7, 'index'],
    ],
  );
  assert.equal(entries[0].catalogEmphasis, undefined, 'the projection must not mutate Content records');
});

test('catalog composition variants are finite, stable, and content-derived', () => {
  const first = projectEditorialCatalog(entries);
  const second = projectEditorialCatalog(entries.map(entry => ({ ...entry })));

  assert.deepEqual(
    first.map(entry => entry.catalogVariant),
    second.map(entry => entry.catalogVariant),
  );
  for (const entry of first.filter(entry => entry.catalogVariant)) {
    assert.match(entry.catalogVariant, /^(split|stamp|field)$/);
  }
});

test('catalog variants do not depend on the build process timezone', () => {
  const original = process.env.TZ;
  try {
    const variants = ['UTC', 'America/Chicago', 'Asia/Tokyo'].map(timezone => {
      process.env.TZ = timezone;
      return projectEditorialCatalog(entries).map(entry => entry.catalogVariant);
    });
    assert.deepEqual(variants[1], variants[0]);
    assert.deepEqual(variants[2], variants[0]);
  } finally {
    if (original == null) delete process.env.TZ;
    else process.env.TZ = original;
  }
});

test('an empty catalog remains a stable empty projection', () => {
  assert.deepEqual(projectEditorialCatalog(), []);
});
