// Phase 1 style-foundation contract: design-system source is canonical while
// Emit still produces one compiled, content-hashed public stylesheet.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, buildFixtureVault, readDist } from './helpers/run-build.js';
import { readSharedCss } from './helpers/read-shared-css.js';

const STYLES_DIR = path.join(REPO_ROOT, 'design-system', 'src', 'styles');

test('the design system owns the ordered canonical style source', () => {
  const entry = path.join(STYLES_DIR, 'index.css');
  assert.ok(fs.existsSync(entry), 'design-system/src/styles/index.css must be canonical');
  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'static', '_shared.css')),
    false,
    'static/_shared.css must not remain as a second hand-maintained source',
  );
  assert.equal(
    fs.existsSync(path.join(STYLES_DIR, 'legacy.css')),
    false,
    'the Phase 1 layer split must retire the monolithic compatibility file',
  );

  const imports = fs.readFileSync(entry, 'utf8').match(/@import\s+["'][^"']+["'];/g) || [];
  assert.deepEqual(imports, [
    '@import "./fonts.css";',
    '@import "./tokens.css";',
    '@import "./reset-base/00-document.css";',
    '@import "./utilities/01-accessibility.css";',
    '@import "./chrome/02-site-frame.css";',
    '@import "./grid/03-responsive-shell.css";',
    '@import "./content-primitives/04-timeline-rows.css";',
    '@import "./room-styles/05-index-catalogs.css";',
    '@import "./utilities/06-hidden.css";',
    '@import "./content-primitives/07-feed-controls.css";',
    '@import "./chrome/08-footer.css";',
    '@import "./typography/09-reading.css";',
    '@import "./room-styles/10-about-legacy.css";',
    '@import "./content-primitives/11-document-primitives.css";',
    '@import "./grid/12-responsive-content.css";',
    '@import "./chrome/13-tweaks-dialog.css";',
    '@import "./utilities/14-state-inline.css";',
    '@import "./room-styles/15-reading-document-rooms.css";',
    '@import "./effects/16-geo.css";',
    '@import "./chrome/17-tweaks-segmented.css";',
    '@import "./content-primitives/18-media.css";',
    '@import "./effects/19-view-transitions.css";',
    '@import "./room-styles/20-hero.css";',
    '@import "./effects/21-motion.css";',
    '@import "./content-primitives/22-shared-visual-primitives.css";',
    '@import "./room-styles/23-home-cover.css";',
    '@import "./room-styles/24-writing-article.css";',
    '@import "./room-styles/25-thoughts-field.css";',
  ]);
});

test('Emit compiles the canonical source into one hashed public stylesheet', () => {
  const { distDir } = buildFixtureVault();
  const cssFiles = fs.readdirSync(distDir).filter((name) => /^_shared\.[0-9a-f]{8}\.css$/.test(name));
  assert.equal(cssFiles.length, 1, 'Emit must ship exactly one compiled shared stylesheet');
  const css = readDist(distDir, cssFiles[0]);
  assert.match(css, /--font-display:"?Archivo"?,/);
  assert.match(css, /\.topbar\{/);
});

test('design-system wrappers receive independent dark, light, and system token scopes', () => {
  const css = readSharedCss();
  assert.match(css, /html,\s*\.ds-root\s*\{[^}]*--bg:/s);
  assert.match(css, /html\[data-theme="light"\],\s*\.ds-root\[data-theme="light"\]\s*\{[^}]*--bg:/s);
  assert.match(
    css,
    /@media\s*\(prefers-color-scheme:\s*light\)\s*\{[\s\S]*?html:not\(\[data-theme\]\),\s*\.ds-root\[data-theme="system"\]\s*\{[^}]*--bg:/,
    'the no-script document and system-scoped previews must follow the light system palette',
  );

  const provider = fs.readFileSync(
    path.join(REPO_ROOT, 'design-system', 'src', 'theme', 'ThemeProvider.tsx'),
    'utf8',
  );
  assert.match(provider, /export type Theme = ['"]system['"] \| ['"]dark['"] \| ['"]light['"]/);
  assert.match(provider, /theme = ['"]system['"]/);
});
