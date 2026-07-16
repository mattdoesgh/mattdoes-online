// Public font delivery contract for the approved redesign type system.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { REPO_ROOT, buildFixtureVault, readDist } from './helpers/run-build.js';

let distDir;

test.before(() => {
  ({ distDir } = buildFixtureVault());
});

test('the public build ships the approved Archivo face without preloading it before use', () => {
  const html = readDist(distDir, 'index.html');
  assert.doesNotMatch(
    html,
    /<link rel="preload" href="\/fonts\/Archivo-latin\.woff2"/,
    'Archivo must not become a route-wide preload before a public surface uses it',
  );

  const fontPath = path.join(distDir, 'fonts', 'Archivo-latin.woff2');
  assert.ok(fs.existsSync(fontPath), 'the approved Archivo subset must exist in dist/fonts');
  assert.ok(fs.statSync(fontPath).size > 0, 'the shipped Archivo subset must be non-empty');
});

test('the public stylesheet exposes Archivo as the approved display family', () => {
  const cssName = fs.readdirSync(distDir).find((name) => /^_shared\.[0-9a-f]{8}\.css$/.test(name));
  assert.ok(cssName, 'the build must emit a hashed shared stylesheet');
  const css = readDist(distDir, cssName);

  assert.match(
    css,
    /@font-face\{[^}]*font-family:Archivo[^}]*src:url\("?\.\/fonts\/Archivo-latin\.woff2"?\)[^}]*font-weight:100 900[^}]*\}/,
    'the emitted CSS must declare the approved variable Archivo subset by relative URL',
  );
  assert.match(
    css,
    /--font-display:"?Archivo"?,/,
    'the public display token must select Archivo',
  );
});

test('the public font system ships the four approved roles and excludes comparison faces', () => {
  const cssName = fs.readdirSync(distDir).find((name) => /^_shared\.[0-9a-f]{8}\.css$/.test(name));
  const css = readDist(distDir, cssName);
  const roles = [
    ['Archivo', 'Archivo-latin.woff2', 'display'],
    ['Newsreader', 'Newsreader-latin.woff2', 'reading'],
    ['Instrument Sans', 'InstrumentSans-latin.woff2', 'interface'],
    ['Azeret Mono', 'AzeretMono-latin.woff2', 'annotation'],
  ];

  for (const [family, filename, token] of roles) {
    const filePath = path.join(distDir, 'fonts', filename);
    assert.ok(fs.existsSync(filePath), `${family} must ship as a public font file`);
    assert.ok(fs.statSync(filePath).size > 0, `${family} must not be empty`);
    assert.match(css, new RegExp(`url\\(\\"?\\.\\/fonts\\/${filename.replace('.', '\\.')}\\"?\\)`));
    assert.match(css, new RegExp(`--font-${token}:\\"?${family.replace(' ', '\\s')}\\"?[,]`));
  }

  assert.doesNotMatch(css, /Science Gothic|ScienceGothic|Roboto Flex|RobotoFlex/);
  assert.ok(!fs.existsSync(path.join(distDir, 'fonts', 'ScienceGothic-latin.woff2')));
  assert.ok(!fs.existsSync(path.join(distDir, 'fonts', 'RobotoFlex-latin.woff2')));
});

function fallbackDescriptors(primary, fallback) {
  const size = (primary.width / primary.upm) / (fallback.width / fallback.upm);
  const percent = (value) => `${(value * 100).toFixed(2)}%`;
  return {
    size: percent(size),
    ascent: percent((primary.ascent / primary.upm) / size),
    descent: percent((primary.descent / primary.upm) / size),
    gap: '0%',
  };
}

test('each approved role swaps through a measured local fallback without another font download', () => {
  const cssName = fs.readdirSync(distDir).find((name) => /^_shared\.[0-9a-f]{8}\.css$/.test(name));
  const css = readDist(distDir, cssName);
  const faces = [...css.matchAll(/@font-face\{([^}]*)\}/g)].map((match) => match[1]);
  const arial = { width: 913, upm: 2048 };
  const courierNew = { width: 1229, upm: 2048 };
  const fallbacks = [
    // Archivo wght 600 / wdth 100 → Arial.
    ['Archivo Fallback', ['Arial', 'ArialMT'], { width: 456, upm: 1000, ascent: 878, descent: 210 }, arial],
    // Newsreader wght 400 / opsz 18 → Georgia (same audited width baseline as Arial).
    ['Newsreader Fallback', ['Georgia'], { width: 818, upm: 2000, ascent: 1470, descent: 530 }, arial],
    // Instrument Sans wght 400 / wdth 100 → Arial.
    ['Instrument Sans Fallback', ['Arial', 'ArialMT'], { width: 458, upm: 1000, ascent: 970, descent: 250 }, arial],
    // Azeret Mono's width is invariant across weight → Courier New.
    ['Azeret Mono Fallback', ['Courier New', 'CourierNewPSMT'], { width: 650, upm: 1000, ascent: 937, descent: 230 }, courierNew],
  ];

  for (const [family, locals, primary, fallback] of fallbacks) {
    const { size, ascent, descent, gap } = fallbackDescriptors(primary, fallback);
    const face = faces.find((body) => new RegExp(`font-family:\"?${family}\"?(?:;|$)`).test(body));
    assert.ok(face, `${family} must be declared as a local fallback face`);
    for (const local of locals) {
      assert.match(face, new RegExp(`local\\(\"?${local}\"?\\)`));
    }
    assert.match(face, new RegExp(`size-adjust:${size.replace('.', '\\.').replace('%', '%')}`));
    assert.match(face, new RegExp(`ascent-override:${ascent.replace('.', '\\.')}`));
    assert.match(face, new RegExp(`descent-override:${descent.replace('.', '\\.')}`));
    assert.match(face, new RegExp(`line-gap-override:${gap}`));
    assert.doesNotMatch(face, /url\(/, `${family} must not add a public font payload`);
  }

  for (const [role, family] of [
    ['display', 'Archivo'],
    ['reading', 'Newsreader'],
    ['interface', 'Instrument Sans'],
    ['annotation', 'Azeret Mono'],
  ]) {
    assert.match(
      css,
      new RegExp(`--font-${role}:\"?${family}\"?,\\s*\"${family} Fallback\",`),
      `--font-${role} must use its measured alias before generic fallbacks`,
    );
  }
});

test('the design-system build keeps local fallback faces without embedding font payloads', () => {
  execFileSync('npm', ['--prefix', 'design-system', 'run', 'build'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const css = fs.readFileSync(path.join(REPO_ROOT, 'design-system', 'dist', 'style.css'), 'utf8');

  for (const family of [
    'Archivo Fallback',
    'Newsreader Fallback',
    'Instrument Sans Fallback',
    'Azeret Mono Fallback',
  ]) {
    assert.match(css, new RegExp(`@font-face\\{[^}]*font-family:\"?${family}\"?[^}]*src:local\\(`));
  }
  assert.match(css, /--color-canvas:#141111/);
  assert.match(css, /--font-size-display:clamp\(2\.35rem,\s*5\.5vw,\s*6rem\)/);
  assert.match(css, /--motion-duration-standard:(?:220ms|\.22s)/);
  assert.doesNotMatch(css, /url\([^)]*\.(?:woff2?|ttf|otf)/i);
  assert.doesNotMatch(css, /data:font|base64,/i);
});

test('the public font directory contains payloads, not source records or license copies', () => {
  const entries = fs.readdirSync(path.join(distDir, 'fonts'), { withFileTypes: true });
  assert.ok(entries.length > 0, 'the public font directory must not be empty');
  assert.ok(
    entries.every((entry) => entry.isFile() && entry.name.endsWith('.woff2')),
    'font provenance and licenses stay in source control instead of the public asset tree',
  );
});
