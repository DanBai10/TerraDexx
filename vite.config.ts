import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  base: './', // works in any folder of a web server
  appType: 'mpa', // every page is its own HTML file
  resolve: {
    alias: [ // the copy of three.js in this project
      { find: /^three$/, replacement: here('./vendor/three/build/three.module.min.js') },
      { find: /^three\/addons\//, replacement: here('./vendor/three/examples/jsm/') },
    ],
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  build: {
    rollupOptions: {
      input: ['index', 'animal', 'dex', 'compare', 'play', 'about', 'privacy'].map(page => here(`./${page}.html`)),
    },
  },
});
