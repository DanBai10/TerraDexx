// The "size vs. you" drawing: a pixel person next to the animal, roughly to scale.
import { PixelGrid } from './pixel.js';
import { frame } from '../data/animals.js';

// Rough real-world figure height (top of head) used only for the size comparison drawing.
const FIGURE_M = { lion: 1.25, elephant: 3.3, giraffe: 5.2, zebra: 1.8, fox: 0.5, panda: 0.8, kangaroo: 1.5, wolf: 1.0,
  jaguar: 0.85, sloth: 0.45, llama: 1.75, gorilla: 1.4, lemur: 0.75, orangutan: 1.2, penguin: 1.1, tiger: 1.1, polarbear: 1.6 };
function human(h) {
  const w = Math.max(8, Math.round(h * 0.42));
  const g = new PixelGrid(w + 4, Math.ceil(h) + 3);
  const cx = (w + 4) / 2, top = 1, hr = Math.max(2, h * 0.075);
  const skin = '#e9b98c', shirt = '#3d8bd9', pants = '#2b3a55', hair = '#3b2a20';
  const shoulderY = top + hr * 2.3, hipY = top + h * 0.52, foot = top + h;
  g.capsule(cx - w * 0.13, hipY, cx - w * 0.14, foot - 1, Math.max(1, h * 0.045), pants);
  g.capsule(cx + w * 0.13, hipY, cx + w * 0.14, foot - 1, Math.max(1, h * 0.045), pants);
  g.capsule(cx - w * 0.3, shoulderY + 1, cx - w * 0.36, hipY + h * 0.04, Math.max(0.8, h * 0.035), skin);
  g.capsule(cx + w * 0.3, shoulderY + 1, cx + w * 0.36, hipY + h * 0.04, Math.max(0.8, h * 0.035), skin);
  g.capsule(cx, shoulderY + h * 0.03, cx, hipY, Math.max(2, w * 0.27), shirt);
  g.circle(cx, top + hr, hr, skin);
  g.ellipse(cx, top + hr * 0.6, hr, hr * 0.65, hair, { maxY: Math.floor(top + hr) });
  g.outline(0.5);
  return g.toCanvas();
}

export const hasSize = a => a.id in FIGURE_M;
export function drawSize(a, cv, cap) {
  const W = 300, H = 130, ground = 122;
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.fillStyle = '#e8f3f1'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#d9c068'; c.fillRect(0, ground, W, H - ground);
  const tall = Math.max(1.75, FIGURE_M[a.id]);
  const pxm = 108 / tall;
  // metre gridlines
  c.fillStyle = 'rgba(43,33,24,0.12)';
  for (let m = 1; m * pxm < ground; m++) {
    const y = Math.round(ground - m * pxm);
    for (let x = 0; x < W; x += 4) c.fillRect(x, y, 2, 1);
    c.fillStyle = 'rgba(43,33,24,0.45)'; c.font = '7px "Press Start 2P", monospace';
    c.fillText(`${m}m`, W - 22, y - 2);
    c.fillStyle = 'rgba(43,33,24,0.12)';
  }
  const hp = human(1.7 * pxm);
  c.drawImage(hp, 40, ground - hp.height + 1);
  const f = frame(a, {});
  const b = f.bounds;
  const s = (FIGURE_M[a.id] * pxm) / b.h;
  const dw = f.width * s, dh = f.height * s;
  const x = 40 + hp.width + 24 - b.x0 * s;
  c.drawImage(f, Math.round(x), Math.round(ground - (b.y1 + 1) * s), Math.round(dw), Math.round(dh));
  cap.textContent = `You (1.7 m) next to a ${a.name.toLowerCase()}: ${a.heightLabel}. Roughly to scale.`;
}
