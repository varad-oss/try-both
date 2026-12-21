import { defineConfig, type Plugin } from 'vite';

// Forge runs the page bundle as one classic script (docs/03, "Building the page").
const classicScript = (): Plugin => ({
  name: 'classic-script',
  enforce: 'post',
  transformIndexHtml(html) {
    const src = /<script type="module" crossorigin src="([^"]+)"><\/script>/.exec(html)?.[1];
    if (!src) throw new Error('No module script found to turn into a classic one');
    return html
      .replace(/<script type="module" crossorigin src="[^"]+"><\/script>/, '')
      .replace('</body>', `<script src="${src}"></script>\n</body>`);
  },
});

export default defineConfig({
  root: 'ui',
  base: './',
  plugins: [classicScript()],
  build: {
    outDir: '../static/app',
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: {
      output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'assets/app.js', assetFileNames: 'assets/[name][extname]' },
    },
  },
});
