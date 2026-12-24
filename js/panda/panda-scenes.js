// The backgrounds of the red panda's little world. There is one for each kind of home, not one for each animal: many animals
// share a home, so a new animal usually needs only its id in a list below. An animal that is in no list gets a scene by habitat.
import { PixelGrid } from '../parts/pixel.js';
import { byId } from '../data/species.js';

// head: the colour of the box's frame and title bar. air: what moves (clouds, leaves, snow or camp).
export const SCENES = {
  savanna: { name: 'Savanna', animals: 'lion elephant giraffe zebra', head: '#f2a541', sky: ['#8ccdee', '#b5dfee', '#dcebd9', '#f8e8b8'], ground: ['#d6b856', '#bd9d43', '#e8cf78'], air: 'clouds' },
  jungle: { name: 'Rainforest', animals: 'jaguar sloth gorilla orangutan philippineeagle tiger macaw', head: '#5fb873', sky: ['#7fcfc0', '#9bdcc6', '#bce8cf', '#d9f2d9'], ground: ['#4d9b43', '#3a8037', '#66b456'], air: 'leaves' },
  bamboo: { name: 'Bamboo forest', animals: 'panda', head: '#86c065', sky: ['#bfe6b4', '#cdecbd', '#dcf2c9', '#eaf7d8'], ground: ['#6fae58', '#588f47', '#85c06c'], air: 'leaves', flowers: true },
  forest: { name: 'Forest', animals: 'fox barnowl hummingbird', head: '#e8925a', sky: ['#8fd3ee', '#a9dff1', '#c6ebf2', '#e2f5ee'], ground: ['#7cc26a', '#64ab55', '#8ed07b'], air: 'clouds', flowers: true },
  snow: { name: 'Snowy forest', animals: 'wolf', head: '#9fb6d9', sky: ['#8db4dc', '#a9c8e6', '#c7dcef', '#e3eef7'], ground: ['#eef5fa', '#cfdfeb', '#ffffff'], air: 'snow' },
  outback: { name: 'Outback', animals: 'kangaroo', head: '#ee8a5c', sky: ['#7cc3ec', '#a6d6ec', '#d5e3dc', '#fbdcb0'], ground: ['#cf7440', '#b05c30', '#e08d57'], air: 'clouds' },
  mountain: { name: 'High mountains', animals: 'llama', head: '#8fb8e0', sky: ['#6fb7ec', '#92caf0', '#b8def4', '#def0f8'], ground: ['#a9b35c', '#8e9a4b', '#c0c975'], air: 'clouds' },
  spiny: { name: 'Spiny forest', animals: 'lemur', head: '#d9b45a', sky: ['#84cbea', '#a9dbea', '#d0e7dc', '#f3ebc4'], ground: ['#dba869', '#c08c50', '#ebc188'], air: 'clouds' },
  ice: { name: 'Polar ice', animals: 'penguin polarbear', head: '#7fcbe6', sky: ['#84c6ec', '#a5d6f1', '#c9e7f6', '#e6f4fa'], ground: ['#f4f9fc', '#cfe3ef', '#ffffff'], air: 'snow' },
  beach: { name: 'Seaside', animals: 'dolphin', head: '#4fc0dd', sky: ['#7fd0f2', '#9fdcf4', '#c0e8f6', '#e2f5f8'], ground: ['#f0dba0', '#d9bf80', '#fae9bb'], air: 'clouds' },
  lake: { name: 'Lakeside', animals: 'eagle', head: '#7db6dd', sky: ['#7cc0ec', '#9bd0f0', '#bfe1f3', '#e0f0f4'], ground: ['#79b765', '#5f9d50', '#90cb7a'], air: 'clouds', flowers: true },
  camp: { name: 'Good night', animals: '', head: '#ffb347', sky: ['#0d1b3a', '#142a52', '#1d3a69', '#2b4d7d'], ground: ['#2c5a4a', '#22483c', '#3a6e59'], air: 'camp' }, // nap time
};
export const START = 'bamboo'; // the red panda's own home
export const homeOf = id => Object.keys(SCENES).find(k => SCENES[k].animals.split(' ').includes(id)) || { water: 'beach', sky: 'lake' }[byId(id)?.hab] || 'forest';

// Always the same "random" numbers, so a picture does not change between visits.
const seeded = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

// ---------- plants and hills: x = middle, y = the ground ----------
const pine = (g, x, y, t, c, c2, tip) => { g.rect(x - 1, y - 5, 2, 6, '#5b4030'); for (let k = 0; k < 3; k++) { const top = y - t + k * t * 0.24; g.poly([[x, top], [x - 3 - k * 2, top + t * 0.36], [x + 3 + k * 2, top + t * 0.36]], k % 2 ? c2 : c); if (tip) g.poly([[x, top], [x - 2 - k, top + t * 0.14], [x + 2 + k, top + t * 0.14]], tip); } };
const round = (g, x, y, t, c, light) => { g.rect(x - 1, y - t * 0.5, 3, t * 0.5 + 1, '#7a5236'); g.circle(x, y - t * 0.66, t * 0.33, c); g.circle(x - t * 0.24, y - t * 0.5, t * 0.22, c); g.circle(x + t * 0.26, y - t * 0.5, t * 0.22, c); g.circle(x - t * 0.1, y - t * 0.76, t * 0.14, light); };
const acacia = (g, x, y, t) => { g.capsule(x, y, x + 1, y - t * 0.6, 1, '#7d5a35'); g.capsule(x + 1, y - t * 0.55, x - t * 0.3, y - t * 0.85, 0.7, '#7d5a35'); g.capsule(x + 1, y - t * 0.55, x + t * 0.35, y - t * 0.85, 0.7, '#7d5a35'); g.ellipse(x, y - t * 0.92, t * 0.72, t * 0.13, '#7f9b45'); g.ellipse(x - 2, y - t, t * 0.42, t * 0.09, '#98b355'); };
const palm = (g, x, y, t, c = '#3f9a50') => { g.capsule(x, y, x + 3, y - t, 1.1, '#96703f'); for (const [dx, dy] of [[-10, 2], [-7, -4], [7, -4], [10, 2], [0, -6]]) g.capsule(x + 3, y - t, x + 3 + dx, y - t + dy, 1.5, c, 0.6); };
const spiky = (g, x, y, t) => { for (const s of [-0.34, -0.1, 0.12, 0.36]) { g.capsule(x, y, x + s * t, y - t * (1 - Math.abs(s) * 0.5), 1.3, '#7d9a63', 0.8); for (let k = 0.3; k < 1; k += 0.22) g.set(x + s * t * k + 2, y - t * k * (1 - Math.abs(s) * 0.5), '#a9c084'); } };
const peak = (g, x, y, wide, t, c, dark) => { t = Math.min(t, y - 3); g.poly([[x, y - t], [x - wide, y], [x + wide, y]], c); g.poly([[x, y - t], [x + wide * 0.15, y], [x + wide, y]], dark); g.poly([[x, y - t], [x - wide * 0.3, y - t * 0.7], [x - wide * 0.08, y - t * 0.76], [x + wide * 0.08, y - t * 0.64], [x + wide * 0.3, y - t * 0.7]], '#ffffff'); };

const DRAW = {
  savanna(g, w, y) { g.ellipse(w * 0.3, y + 9, w * 0.4, 18, '#d9c883'); g.ellipse(w * 0.85, y + 9, w * 0.32, 22, '#cdbb72'); acacia(g, w * 0.42, y + 1, 26); acacia(g, w * 0.68, y + 1, 34); acacia(g, w * 0.93, y + 1, 22); },
  jungle(g, w, y, r) {
    for (let x = 0; x < w; x += 13) g.circle(x + r() * 6, y - 6 - r() * 8, 11, '#8ccb8d');
    for (let x = 6; x < w; x += 20 + r() * 8) { g.rect(x, 0, 4, y, '#6d5a3a'); g.rect(x, 0, 1, y, '#8a744c'); g.circle(x + 2, 3 + r() * 4, 13, r() > 0.5 ? '#2f8f45' : '#3fa052'); }
    for (let x = 14; x < w; x += 27) { const l = 14 + r() * 16; for (let k = 0; k < l; k++) g.set(x + Math.sin(k / 3) * 1.5, 8 + k, '#5fb14f'); }
    for (let x = 4; x < w; x += 17) for (const s of [-1, 0, 1]) g.capsule(x, y + 1, x + s * 7, y - 8 + Math.abs(s) * 3, 1.6, s ? '#3b9447' : '#4fae56', 0.6);
  },
  bamboo(g, w, y, r) {
    for (const [c, joint, step, wide] of [['#abd698', '#93c481', 10, 3], ['#79b85f', '#5c9a46', 19, 4]]) for (let x = 3 + r() * 6; x < w; x += step + r() * 8) {
      g.rect(x, 0, wide, y, c);
      for (let j = 4 + Math.floor(r() * 8); j < y; j += 13) { g.rect(x, j, wide, 1, joint); if (r() > 0.45) { const s = r() > 0.5 ? 1 : -1; g.ellipse(x + 1.5 + s * 6, j - 1, 4.5, 1.6, c); g.ellipse(x + 1.5 + s * 5, j + 2, 3.5, 1.3, joint); } }
    }
  },
  forest(g, w, y) { g.ellipse(w * 0.25, y + 8, w * 0.34, 24, '#b5dfa0'); g.ellipse(w * 0.8, y + 8, w * 0.4, 19, '#a3d58f'); for (const [x, t] of [[0.37, 27], [0.49, 34], [0.62, 26], [0.74, 36], [0.88, 28], [0.98, 34]]) (t > 33 ? pine(g, Math.round(w * x), y + 1, t, '#3f8a55', '#357a4a') : round(g, w * x, y + 1, t, '#5daa52', '#7cc26a')); },
  snow(g, w, y, r) { peak(g, w * 0.3, y, 44, 34, '#a9bdd4', '#93a9c4'); peak(g, w * 0.78, y, 52, 42, '#a9bdd4', '#93a9c4'); for (let x = 5; x < w; x += 11 + r() * 8) pine(g, Math.round(x), y + 1, 18 + r() * 16, '#4d7c74', '#426c66', '#ffffff'); },
  outback(g, w, y) { g.ellipse(w * 0.62, y + 5, w * 0.24, 23, '#c4643a'); g.rect(w * 0.44, y - 11, w * 0.37, 12, '#c4643a'); g.ellipse(w * 0.6, y - 8, w * 0.17, 9, '#d67a4c'); for (const k of [0.5, 0.57, 0.66, 0.74]) g.rect(w * k, y - 13, 1, 12, '#a94f2b'); for (const x of [0.4, 0.86, 0.95]) round(g, w * x, y + 1, 18, '#8fa35c', '#a9bb74'); },
  mountain(g, w, y) { peak(g, w * 0.36, y, 46, 38, '#8f9ab0', '#7a869e'); peak(g, w * 0.9, y, 44, 36, '#8f9ab0', '#7a869e'); peak(g, w * 0.63, y, 50, 50, '#a3adc1', '#8c97ad'); g.ellipse(w * 0.5, y + 8, w * 0.6, 12, '#b9c274'); },
  spiny(g, w, y, r) { g.ellipse(w * 0.7, y + 8, w * 0.5, 14, '#e6c794'); for (let x = w * 0.36; x < w; x += 15 + r() * 8) spiky(g, x, y + 1, 20 + r() * 16); const b = w * 0.56; g.poly([[b - 5, y + 1], [b - 4, y - 24], [b + 4, y - 24], [b + 5, y + 1]], '#b08a6a'); for (const s of [-9, -4, 0, 4, 9]) { g.capsule(b, y - 23, b + s, y - 31 + Math.abs(s) * 0.4, 0.8, '#b08a6a'); g.circle(b + s, y - 32 + Math.abs(s) * 0.4, 2, '#8fae5e'); } },
  ice(g, w, y) { g.rect(0, y - 8, w, 9, '#5aa9d2'); g.rect(0, y - 8, w, 1, '#8fcbe6'); for (const [x, t, s] of [[0.42, 24, 14], [0.66, 34, 20], [0.94, 26, 16]]) { const m = w * x; g.poly([[m - s, y - 4], [m - s * 0.6, y - t], [m, y - t * 0.8], [m + s * 0.4, y - t * 1.05], [m + s, y - 4]], '#ffffff'); g.poly([[m + s * 0.1, y - 4], [m + s * 0.4, y - t * 1.05], [m + s, y - 4]], '#c4e2f1'); } },
  beach(g, w, y, r, left) { g.rect(0, y - 13, w, 14, '#3fa9d6'); g.rect(0, y - 13, w, 1, '#8fd8f0'); for (let i = 0; i < 9; i++) g.rect(r() * w, y - 11 + r() * 9, 7, 1, '#7ccbe8'); g.ellipse(w * 0.9, y - 12, 26, 7, '#63b26a'); g.rect(w * 0.9 - 28, y - 12, 56, 6, '#3fa9d6'); palm(g, w * 0.88, y - 11, 17); },
  lake(g, w, y) { peak(g, w * 0.4, y - 8, 40, 32, '#8ea6c4', '#7a93b3'); peak(g, w * 0.8, y - 8, 50, 40, '#8ea6c4', '#7a93b3'); for (let x = 2; x < w; x += 9) pine(g, x, y - 8, 13 + (x * 7) % 8, '#4a8a63', '#3f7a56'); g.rect(0, y - 8, w, 9, '#58b1da'); g.rect(0, y - 8, w, 1, '#a5dcf0'); for (let x = 8; x < w; x += 23) g.rect(x, y - 5 + (x % 3), 9, 1, '#8fd0ea'); },
  camp(g, w, y, r) { g.circle(w - 24, 13, 8, '#fdf3cf'); g.circle(w - 21, 11, 7, '#0d1b3a'); for (let x = 2; x < w; x += 9 + r() * 7) pine(g, Math.round(x), y + 1, 18 + r() * 16, '#1c4038', '#18382f'); },
};

// Returns two pictures, so the clouds can move between them: sky (with the sun) and land.
// left: how wide the panda's spot is (the seaside keeps dry sand under the panda and the basket).
export function backdrop(name, w, h, left = 56) {
  const s = SCENES[name], sky = new PixelGrid(w, h), g = new PixelGrid(w, h), r = seeded(7), y = h - 13, [mid, dark, light] = s.ground;
  s.sky.forEach((c, i) => sky.rect(0, Math.round(i * y / 4), w, Math.ceil(y / 4) + 1, c));
  if (['savanna', 'forest', 'outback', 'beach', 'spiny'].includes(name)) { sky.circle(w - 20, 13, 9, '#fff3b8'); sky.circle(w - 20, 13, 7, '#ffd95e'); }
  DRAW[name](g, w, y, r, left);
  g.rect(0, y, w, 13, mid); g.rect(0, y, w, 1, light); g.rect(0, h - 4, w, 4, dark);
  for (let i = 0; i < w / 5; i++) { const x = r() * w, v = y + 2 + r() * 9; g.rect(x, v, 1, 2, r() > 0.5 ? light : dark); }
  if (s.flowers) for (let i = 0; i < w / 16; i++) { const x = r() * w, v = y + 4 + r() * 6, c = ['#ffffff', '#ffd95e', '#f59ab0'][i % 3]; g.rect(x - 1, v, 3, 1, c); g.rect(x, v - 1, 1, 3, c); g.set(x, v, '#e8912d'); }
  if (name === 'beach') { const a = left + 4, b = w - 32; g.rect(a, y, b - a, 13, '#3fa9d6'); g.rect(a - 2, y + 3, b - a + 4, 10, '#3fa9d6'); for (let v = y + 2; v < h; v += 4) g.rect(a + 6 + (v * 17) % 30, v, 13, 1, '#8fd8f0'); }
  return { sky: sky.toCanvas(), land: g.toCanvas() };
}
