import path from 'node:path';
import { bundle } from 'lightningcss';
import { REPO_ROOT } from './run-build.js';

export const SHARED_STYLE_ENTRY = path.join(
  REPO_ROOT,
  'design-system',
  'src',
  'styles',
  'index.css',
);

/** Read the canonical style graph through the same bundler Emit uses. */
export function readSharedCss() {
  const { code } = bundle({
    filename: SHARED_STYLE_ENTRY,
    minify: false,
    sourceMap: false,
  });
  return Buffer.from(code).toString('utf8');
}
