import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { AI_ON } from './js/panda/ai-switch.js';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// The licences ask that their text travels with the website: dist/licences.txt
const LICENCES = {
  'three.js': 'vendor/three/LICENSE', 'React': 'node_modules/react/LICENSE',
  'Nunito (font)': 'assets/fonts/Nunito-OFL.txt', 'Press Start 2P (font)': 'assets/fonts/PressStart2P-OFL.txt',
};
const licences: Plugin = {
  name: 'licences',
  apply: 'build',
  generateBundle() {
    const text = Object.entries(LICENCES).map(([name, file]) => `${name}\n\n${readFileSync(here(`./${file}`), 'utf8').trim()}`);
    this.emitFile({ type: 'asset', fileName: 'licences.txt', source: text.join(`\n\n${'='.repeat(70)}\n\n`) });
  },
};

// The privacy page has two texts about the chat, <section data-ai="on"> and "off". Visitors only get the true one.
// While developing, privacy.html?ai=on or ?ai=off shows either.
const privacy: Plugin = {
  name: 'privacy',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path, originalUrl }) {
      if (!path.endsWith('/privacy.html')) return html;
      const show = originalUrl?.match(/[?&]ai=(on|off)\b/)?.[1] ?? (AI_ON ? 'on' : 'off');
      let kept = 0;
      const page = html.replace(/ *<section data-ai="(on|off)"[^>]*>[^]*?<\/section>\n?/g, (text, which) => (which === show ? (kept++, text) : ''));
      if (kept !== 1) throw new Error('privacy.html must have one text for the AI on and one for off');
      return page;
    },
  },
};

// Vite puts the shared styles (css/earth.css) after a page's own styles, so they would win. Put them first again, as in the pages.
const sharedStylesFirst: Plugin = {
  name: 'shared-styles-first',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, { path }) {
      const links = html.match(/<link rel="stylesheet"[^>]*>/g) ?? [];
      const shared = links.filter(link => /\/earth-[^"/]+\.css"/.test(link));
      if (shared.length !== 1) throw new Error(`${path} must load the shared styles once`);
      const sorted = [...shared, ...links.filter(link => link !== shared[0])];
      let i = 0;
      return html.replace(/<link rel="stylesheet"[^>]*>/g, () => sorted[i++]);
    },
  },
};

export default defineConfig({
  plugins: [react(), licences, privacy, sharedStylesFirst],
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
