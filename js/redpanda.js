// The guide's character: a pixel red panda that stands up and waves. Drawn from shapes, like the animals in animals.js.
import { PixelGrid } from './pixel.js';

const W = 50, H = 60;
const RED = '#c9562b', DEEP = '#96391c', RING = '#eba765', DARK = '#3d231c', CREAM = '#fdf1e0', BLACK = '#1d1210';

// wave: null = arm down, -1 to 1 = where the raised paw is. sway: -1 to 1 for the tail.
function draw(g, { wave = null, sway = 0, blink = false, talk = false }) {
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
  g.capsule(16.5, 36, 14, 44.5, 3, DARK);
  if (wave === null) g.capsule(33.5, 36, 36, 44.5, 3, DARK);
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
    if (blink) g.rect(x, 19, 3, 1, BLACK);
    else { g.rect(x, 17, 3, 4, BLACK); g.set(x + 1, 17, '#ffffff'); }
  }
  g.rect(23, 21, 4, 2, BLACK); g.rect(24, 23, 2, 1, BLACK);
  if (talk) g.rect(24, 25, 2, 2, '#b5483f'); else { g.rect(22, 25, 2, 1, BLACK); g.rect(24, 24, 2, 1, BLACK); g.rect(26, 25, 2, 1, BLACK); }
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
// Returns hello(), which starts the wave again.
export function redPanda(cv, move = true) {
  const c = cv.getContext('2d');
  cv.width = W + 4; cv.height = H + 4;
  let k = 0;
  const show = () => {
    const hi = k < 14;
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(pose({ wave: hi || !move ? [0, 1, 0, -1][k % 4] : null, sway: [0, 1, 1, 0, -1, -1][Math.floor(k / 2) % 6], blink: k % 17 === 16, talk: move && hi && k % 2 === 1 }), 0, 0);
    k++;
  };
  show();
  if (move) { const t = setInterval(() => (cv.isConnected ? show() : clearInterval(t)), 200); }
  return () => { if (move) k = 0; };
}
