import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';

// Strip only URL-backed @font-face blocks out of the emitted stylesheet. In
// library mode Vite ALWAYS base64-inlines assets referenced by url()
// (build.assetsInlineLimit is ignored), so the self-hosted faces in
// src/styles/fonts.css would otherwise bloat dist/style.css — and the design
// bundle's _ds_bundle.css — with base64. Local-only metric fallback faces stay:
// they carry no payload and must reach both the public and design surfaces.
// Design-sync re-adds the URL-backed faces as real WOFF2 files from the same
// source (cfg.extraFonts → src/styles/fonts.css). Emit bundles the complete
// canonical graph into public _shared.css and copies its WOFF2 files to /fonts/.
function stripUrlFontFaces() {
  return {
    name: 'strip-url-font-faces',
    enforce: 'post' as const,
    generateBundle(_options: unknown, bundle: Record<string, any>) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'asset' || !file.fileName.endsWith('.css')) continue;
        const css = typeof file.source === 'string'
          ? file.source
          : Buffer.from(file.source).toString('utf8');
        file.source = css.replace(/@font-face\s*\{[^}]*\}/g, (face) =>
          /url\(/i.test(face) ? '' : face,
        );
      }
    },
  };
}

// Library build. Produces:
//   dist/index.es.js  — ESM entry esbuild/Claude Design consumes (window.MattdoesDS via the design-sync converter)
//   dist/index.d.ts   — per-file declarations the converter reads for prop contracts
//   dist/style.css    — the canonical bundled stylesheet, minus URL-backed @font-face
// react/react-dom stay external so the host (the SSG harness, or Claude Design's
// runtime) provides a single React instance.
export default defineConfig({
  plugins: [
    react(),
    // rootDir 'src' pins the declaration layout to dist/index.d.ts (matching
    // package.json "types"). vite-plugin-dts 5 (unplugin-dts) otherwise derives
    // the output root from tsconfig include (["src","ssg"]) → project root, which
    // prefixes every .d.ts with src/ (dist/src/index.d.ts) and leaves the types
    // entry dangling. include:['src'] keeps ssg/ out of the declaration program.
    dts({ include: ['src'], compilerOptions: { rootDir: 'src' }, rollupTypes: false, insertTypesEntry: true }),
    stripUrlFontFaces(),
  ],
  build: {
    lib: {
      entry: { index: 'src/index.ts', styles: 'src/styles-entry.ts' },
      formats: ['es'],
      fileName: (_format, name) => `${name}.es.js`,
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-dom/server',
      ],
      output: { assetFileNames: 'style.css' },
    },
  },
});
