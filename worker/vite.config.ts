import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

// Packs the AI server into one file, dist/_worker.js. Cloudflare Pages runs that file and does not show it to visitors.
// It runs after the build of the pages: `npm run build` does both.

// Only questions to the AI go through the server. Everything else stays a plain file, which is free without a limit.
const routes: Plugin = {
  name: 'routes',
  generateBundle() { this.emitFile({ type: 'asset', fileName: '_routes.json', source: JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }) }); },
};

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [routes],
  publicDir: false,
  define: { 'import.meta.url': '"https://terradexx.pages.dev/"' }, // the server has no address of its own, and never opens the files that are named with it
  ssr: { target: 'webworker', noExternal: true },
  build: {
    ssr: 'index.js',
    outDir: '../dist',
    emptyOutDir: false, // the pages are already there
    copyPublicDir: false,
    minify: true,
    rollupOptions: { output: { format: 'es', entryFileNames: '_worker.js', codeSplitting: false } },
  },
});
