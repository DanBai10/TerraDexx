// The guide's character: a pixel red panda that stands up and waves. Drawn from shapes, like the animals in animals.js.
import { PixelGrid } from '../parts/pixel.js';

const W = 50, H = 60;
const RED = '#c9562b', DEEP = '#96391c', RING = '#eba765', DARK = '#3d231c', CREAM = '#fdf1e0', BLACK = '#1d1210';

// wave: null = arm down, -1 to 1 = where the raised paw is. sway: -1 to 1 for the tail. mood: '', 'happy', 'think' or 'eat' (bite: 0 to 3).
function draw(g, { wave = null, sway = 0, blink = false, talk = false, mood = '', bite = 0 }) {
  // tail with rings, behind the body
  const tail = [[18, 52], [11, 53], [6.5, 49], [5 + sway * 0.4, 43], [5.5 + sway, 37], [7 + sway * 1.6, 31.5]];
  for (let i = 0; i < tail.length - 1; i++) for (let k = 0; k < 4; k++) {
    const at = t => tail[i].map((v, d) => v + (tail[i + 1][d] - v) * t), [x0, y0] = at(k / 4), [x1, y1] = at((k + 1) / 4);
    g.capsule(x0, y0, x1, y1, 3.9, (i * 4 + k) % 6 < 3 ? RED : RING);
  }
  g.circle(tail[5][0], tail[5][1], 3.4, DEEP);
  // body, dark tummy, legs
  g.ellipse(25, 42, 10, 13, RED);
  g.ellipse(25, 43, 6.6, 11, DARK);
  g.ellipse(19, 55.5, 5, 3, DARK); g.ellipse(31, 55.5, 5, 3, DARK);
  if (mood !== 'eat') g.capsule(16.5, 36, 14, 44.5, 3, DARK);
  if (mood === 'eat' || mood === 'think') { /* these paws are drawn last, in front of the face */ }
  else if (wave === null) g.capsule(33.5, 36, 36, 44.5, 3, DARK);
  else { g.capsule(33.5, 37, 40, 33, 3, DARK); g.capsule(40, 33, 42 + wave * 2.4, 25.5, 2.9, DARK, 3.3); }
  // ears and head
  for (const s of [-1, 1]) { g.circle(25 + s * 11, 9, 5, CREAM); g.circle(25 + s * 10.6, 9.8, 2.8, DEEP); }
  g.ellipse(25, 19, 14, 10.8, RED);
  for (const s of [-1, 1]) {
    g.ellipse(25 + s * 10, 22.5, 3.6, 4.2, CREAM, { on: RED });   // cheek
    g.ellipse(25 + s * 6, 13.4, 2.6, 1.7, CREAM);                 // eyebrow spot
    g.capsule(25 + s * 6.6, 20, 25 + s * 7, 28, 1.5, DEEP, 1.9, { on: [RED, CREAM] }); // stripe from the eye down
  }
  g.ellipse(25, 24.4, 5, 4.2, CREAM);
  // eyes, nose, mouth
  for (const x of [17, 30]) {
    if (mood === 'happy' || mood === 'eat') { g.rect(x, 18, 1, 2, BLACK); g.rect(x + 1, 17, 1, 2, BLACK); g.rect(x + 2, 18, 1, 2, BLACK); }
    else if (blink) g.rect(x, 19, 3, 1, BLACK);
    else if (mood === 'think') { g.rect(x, 16, 3, 4, BLACK); g.set(x + 2, 16, '#ffffff'); } // looks up
    else { g.rect(x, 17, 3, 4, BLACK); g.set(x + 1, 17, '#ffffff'); }
  }
  g.rect(23, 21, 4, 2, BLACK); g.rect(24, 23, 2, 1, BLACK);
  if (talk) g.rect(24, 25, 2, 2, '#b5483f'); else { g.rect(22, 25, 2, 1, BLACK); g.rect(24, 24, 2, 1, BLACK); g.rect(26, 25, 2, 1, BLACK); }
  if (mood === 'happy') for (const s of [-1, 1]) g.ellipse(25 + s * 11, 24, 2, 1.3, '#f08a8a');
  if (mood === 'think') { g.capsule(33.5, 38, 38, 35, 3, DARK); g.capsule(38, 35, 31, 30.5, 2.8, DARK, 3); }
  if (mood === 'eat') { // a bamboo stick that gets shorter with every bite
    const end = 41 - bite * 4;
    g.capsule(24, 27, end, 33 - bite * 1.4, 1.5, '#7fbf4d'); for (let x = 28; x < end; x += 5) g.rect(x, Math.round(27 + (x - 24) * 0.35) - 1, 1, 3, '#4f8f35');
    if (bite < 3) { g.ellipse(end + 1, 29 - bite, 3.2, 1.5, '#5aa845'); g.ellipse(end + 2, 35 - bite * 1.5, 3, 1.4, '#7fbf4d'); }
    g.capsule(16.5, 37, 23, 32, 2.8, DARK, 3); g.capsule(33.5, 38, 29.5, 33, 2.8, DARK, 3);
  }
}

// A cream edge, like a sticker, so the dark arms and legs show on the night sky.
function sticker(g) {
  const out = new PixelGrid(W + 4, H + 4);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    const at = (dx, dy) => g.get(x - 2 + dx, y - 2 + dy);
    out.set(x, y, at(0, 0) ?? (at(1, 0) || at(-1, 0) || at(0, 1) || at(0, -1) ? CREAM : null));
  }
  return out.toCanvas();
}

const cache = new Map();
function pose(p) {
  const key = JSON.stringify(p);
  if (!cache.has(key)) { const g = new PixelGrid(W, H); draw(g, p); g.outline(0.5); cache.set(key, sticker(g)); }
  return cache.get(key);
}

// Puts the red panda on a canvas. With move it talks and waves at first, then rests, sways its tail and blinks.
// Returns hello(), which starts the wave again. hello.mood(name, ms) shows 'happy', 'think', 'eat', 'talk' or 'sleep' for a while ('' = normal).
export function redPanda(cv, move = true) {
  const c = cv.getContext('2d');
  cv.width = W + 4; cv.height = H + 4;
  let k = 0, mood = '', until = 0, from = 0;
  const show = () => {
    if (mood && performance.now() > until) mood = '';
    const hi = k < 14, n = k - from, sway = [0, 1, 1, 0, -1, -1][Math.floor(k / 2) % 6];
    if (mood) {
      c.clearRect(0, 0, cv.width, cv.height);
      c.drawImage(pose(mood === 'sleep' ? { blink: true, sway: [0, 1][Math.floor(k / 8) % 2] } : mood === 'talk' ? { sway, talk: n % 2 === 0, blink: n % 17 === 16 }
        : mood === 'eat' ? { mood, sway, talk: n % 2 === 1, bite: Math.min(3, Math.floor(n / 4)) } : { mood, sway, talk: mood === 'happy' && n % 2 === 1, wave: mood === 'happy' ? [0, 1, 0, -1][n % 4] : null }), 0, 0);
      k++;
      return;
    }
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(pose({ wave: hi || !move ? [0, 1, 0, -1][k % 4] : null, sway, blink: k % 17 === 16, talk: move && hi && k % 2 === 1 }), 0, 0);
    k++;
  };
  show();
  if (move) { const t = setInterval(() => (cv.isConnected ? show() : clearInterval(t)), 200); }
  const hello = () => { if (move) { k = 0; mood = ''; } };
  hello.mood = (name, ms = 1e9) => { mood = name; until = performance.now() + ms; from = k; if (!name) k = 14; if (!move) show(); };
  return hello;
}
