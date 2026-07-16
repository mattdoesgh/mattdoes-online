import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createElement } from '../design-system/node_modules/react/index.js';
import { renderToStaticMarkup } from '../design-system/node_modules/react-dom/server.node.js';
import * as designSystem from '../design-system/dist/index.es.js';

const repoRoot = path.join(import.meta.dirname, '..');

function render(Component, props, ...children) {
  return JSDOM.fragment(renderToStaticMarkup(createElement(Component, props, ...children)));
}

test('the persistent poster composition is complete static HTML and SVG', () => {
  const fragment = render(
    designSystem.PosterField,
    { label: 'Selected-track visual poster', glyph: 'S' },
    createElement(
      designSystem.ArchivalLabel,
      { index: '06', code: 'MDO.LISTEN.0715' },
      'listening / selected track',
    ),
    createElement('h2', null, 'Movement 6'),
    createElement(
      designSystem.MarginNote,
      { label: 'signal 02', side: 'end' },
      'Geometry remains visible before enhancements run.',
    ),
    createElement(designSystem.DerivedSignalDisclosure, {
      value: 'cyan scan / 0.42',
      source: 'recent track identity and playback state',
    }),
  );
  const poster = fragment.querySelector('section.poster-field');

  assert.ok(poster);
  assert.equal(poster.querySelectorAll(':scope > svg.poster-field__graphic[aria-hidden="true"]').length, 1);
  assert.ok(poster.querySelector(':scope > .registration-marks[aria-hidden="true"]'));
  assert.match(poster.textContent, /Movement 6/);
  assert.match(poster.textContent, /recent track identity and playback state/);
  assert.equal(poster.querySelector('canvas'), null);
  assert.equal(poster.querySelector('script'), null);
});

test('shipping manifests have no permanent canvas or WebGL runtime', () => {
  const manifests = [
    path.join(repoRoot, 'package.json'),
    path.join(repoRoot, 'design-system', 'package.json'),
  ];
  const forbiddenRuntimes = new Set([
    'canvas',
    'three',
    'pixi.js',
    'regl',
    'playcanvas',
    '@babylonjs/core',
  ]);

  for (const manifestPath of manifests) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const shippingDependencies = {
      ...manifest.dependencies,
      ...manifest.peerDependencies,
      ...manifest.optionalDependencies,
    };

    for (const dependency of Object.keys(shippingDependencies)) {
      assert.equal(
        forbiddenRuntimes.has(dependency),
        false,
        `${path.relative(repoRoot, manifestPath)} ships ${dependency}`,
      );
    }
  }
});
