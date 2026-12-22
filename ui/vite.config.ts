import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { defineConfig, type Plugin } from 'vite';

// Forge runs the page bundle as one classic script (docs/design/03, "Building the page").
const classicScript = (): Plugin => ({
  name: 'classic-script',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml(html) {
    const src = /<script type="module" crossorigin src="([^"]+)"><\/script>/.exec(html)?.[1];
    if (!src) throw new Error('No module script found to turn into a classic one');
    return html
      .replace(/<script type="module" crossorigin src="[^"]+"><\/script>/, '')
      .replace(/<link rel="stylesheet" crossorigin /, '<link rel="stylesheet" ')
      .replace('</body>', `<script src="${src}"></script>\n</body>`);
  },
});

/** The page must stay small: script and style together, compressed, at most this. */
const LIMIT = 120 * 1024;
const sizeLimit = (): Plugin => ({
  name: 'size-limit',
  apply: 'build',
  generateBundle(_options, bundle) {
    let total = 0;
    for (const file of Object.values(bundle)) {
      if (!/\.(js|css)$/.test(file.fileName)) continue;
      total += gzipSync(file.type === 'chunk' ? file.code : file.source).length;
    }
    this.info(`script and style, compressed: ${(total / 1024).toFixed(1)} KB of ${LIMIT / 1024} KB`);
    if (total > LIMIT) this.error(`The page is ${(total / 1024).toFixed(1)} KB compressed, over ${LIMIT / 1024} KB.`);
  },
});

export default defineConfig(({ command }) => ({
  root: 'ui',
  base: './',
  plugins: [classicScript(), sizeLimit()],
  resolve: {
    // While developing, the page talks to a fake server that serves the sample team.
    alias: command === 'serve' ? [{ find: /^\.\.?\/bridge$/, replacement: fileURLToPath(new URL('./src/fake/bridge.ts', import.meta.url)) }] : [],
  },
  build: {
    outDir: '../static/app',
    emptyOutDir: true,
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: { format: 'iife', entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' },
    },
  },
}));
