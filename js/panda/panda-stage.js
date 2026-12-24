// The little pixel world at the top of the red panda chat. The panda lives here, animals walk in when you talk about them and the
// background changes to their home (panda-scenes.js), and there is a basket of bamboo.
import { PixelGrid } from '../parts/pixel.js';
import { redPanda } from './redpanda.js';
import { frame } from '../data/animals.js';
import { byId } from '../data/species.js';
import { SCENES, START, homeOf, backdrop } from './panda-scenes.js';

// The bamboo you can feed the panda with.
export function drawBasket(cv) {
  const g = new PixelGrid(26, 34);
  for (const [x, top, lean] of [[8, 6, -2], [13, 2, 0], [18, 5, 2]]) { g.capsule(x, 24, x + lean, top, 1.6, '#7fbf4d'); for (let y = top + 4; y < 22; y += 5) g.rect(x + lean * 0.5 - 1, y, 3, 1, '#4f8f35'); g.ellipse(x + lean - 3, top + 3, 3, 1.4, '#5aa845'); g.ellipse(x + lean + 3, top + 2, 3, 1.4, '#6cba55'); }
  g.rect(4, 21, 18, 11, '#c98a4b'); g.rect(3, 20, 20, 3, '#e0a868');
  for (let y = 24; y < 32; y += 3) for (let x = 5 + (y % 2) * 2; x < 22; x += 4) g.rect(x, y, 2, 1, '#9c6431');
  g.outline(0.5);
  const s = g.toCanvas();
  cv.width = s.width; cv.height = s.height; cv.getContext('2d').drawImage(s, 0, 0);
}

// el holds: canvas.scene, button.s-panda > canvas. onAnimal(id) runs when you tap the visiting animal, onScene(scene) when the place changes.
export function createStage(el, { move = true, start = START, onAnimal = () => {}, onScene = () => {} } = {}) {
  const cv = el.querySelector('.scene'), c = cv.getContext('2d'), pet = el.querySelector('.s-panda'), panda = redPanda(pet.firstElementChild, move);
  let w = 0, h = 0, now = start, back = null, before = null, melt = 1, k = 0, guest = null; // guest: the animal that is visiting
  const old = [];
  const bits = Array.from({ length: 12 }, (_, i) => ({ x: (i * 37) % 200, y: (i * 23) % 60, s: 0.4 + (i % 4) * 0.2 }));
  const spot = () => Math.min(w - 32, pet.offsetWidth / 2 + (w - pet.offsetWidth / 2 - 28) / 2 + 6); // between the panda and the basket

  function size() {
    const nw = Math.ceil(el.clientWidth / 2), nh = Math.ceil(el.clientHeight / 2);
    if (!nw || !nh || (nw === w && nh === h)) return;
    cv.width = w = nw; cv.height = h = nh; back = backdrop(now, w, h, pet.offsetWidth / 2); before = null; draw();
  }
  function drawAnimal(a) {
    const s = byId(a.id), f = frame(s, { moving: a.walk || s.hab === 'sky', i: k, blink: !a.walk && k % 23 === 22 }), b = f.bounds, bh = b.y1 - b.y0 + 1, z = Math.min(1, (h - 10) / bh);
    const y = h - 5 - (b.y1 + 1) * z - (s.hab === 'sky' ? 9 + Math.sin(k / 3) * 2 : 0);
    if (s.hab === 'water' && now !== 'beach') { c.fillStyle = '#3fa9d6'; c.fillRect(Math.round(a.x - 34), h - 10, 68, 8); c.fillRect(Math.round(a.x - 30), h - 12, 60, 12); c.fillStyle = '#8fd8f0'; c.fillRect(Math.round(a.x - 22 + (k % 6)), h - 9, 12, 1); c.fillRect(Math.round(a.x + 8 - (k % 5)), h - 4, 14, 1); }
    c.save(); c.translate(Math.round(a.x), Math.round(y)); c.scale(a.dir * z, z); c.drawImage(f, -Math.round(f.width / 2), 0); c.restore();
  }
  function draw() {
    if (!back) return;
    const { air } = SCENES[now], dot = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), a, b); };
    c.drawImage(back.sky, 0, 0);
    if (air === 'clouds') for (const [x0, y, v] of [[20, 9, 0.12], [110, 18, 0.08]]) { const x = Math.round((x0 + k * v) % (w + 30)) - 26; dot(x, y, 24, 4, '#ffffff'); dot(x + 5, y - 3, 12, 3, '#ffffff'); dot(x + 2, y + 4, 19, 1, '#dff1f5'); }
    c.drawImage(back.land, 0, 0);
    if (before && melt < 1) for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) if (((x * 7 + y * 13) % 41) / 41 >= melt) for (const p of [before.sky, before.land]) c.drawImage(p, x, y, 6, 6, x, y, 6, 6); // the old place melts away in blocks
    if (air === 'camp') for (const b of bits) if ((k + b.x) % 30 < 24) dot(b.x % w, b.y * 0.5, 1, 1, b.s > 0.7 ? '#ffe9a8' : '#c9dcf5');
    old.forEach(drawAnimal); if (guest) drawAnimal(guest);
    if (air === 'camp') { // a small fire and fireflies
      const x = Math.round(pet.offsetWidth / 2) + 6, y = h - 6, f = k % 4;
      c.fillStyle = '#ffb34722'; c.beginPath(); c.arc(x + 4, y - 4, 15 + f, 0, 7); c.fill();
      dot(x - 1, y, 11, 2, '#6b4226'); dot(x + 1, y - 6 - (f % 2), 7, 6 + (f % 2), '#ef6f3a'); dot(x + 2, y - 8 + f, 4, 7 - f, '#ffb347'); dot(x + 3 + (f % 2), y - 3, 2, 3, '#fff0a8');
      for (const b of bits.slice(0, 5)) if ((k + b.x) % 18 <= 9) dot((b.x + Math.sin(k / 9 + b.y) * 8 + w) % w, h - 22 + Math.sin(k / 7 + b.x) * 8, 1, 1, '#e9ff8a');
    }
    if (air === 'leaves' || air === 'snow') for (const b of air === 'snow' ? bits : bits.slice(0, 7)) {
      const y = (b.y + k * b.s) % (h + 6), x = (b.x + Math.sin(y / 7) * 5 + w) % w;
      if (air === 'snow') dot(x, y, b.s > 0.7 ? 2 : 1, b.s > 0.7 ? 2 : 1, '#ffffff');
      else { dot(x, y, 3, 1, b.s > 0.7 ? '#5c9a46' : '#8ac56f'); dot(x + 1, y + 1, 2, 1, b.s > 0.7 ? '#5c9a46' : '#8ac56f'); }
    }
  }
  function step() {
    if (!cv.isConnected) return clearInterval(timer);
    if (!el.offsetParent) return; // the chat is closed
    size(); k++; if (melt < 1) melt += 0.12;
    if (guest?.walk) { guest.x += Math.sign(spot() - guest.x) * 4; if (Math.abs(spot() - guest.x) < 4) { guest.x = spot(); guest.walk = false; } }
    for (const a of old) a.x += 5;
    if (old[0]?.x > w + 40) old.shift();
    draw();
  }
  const timer = move ? setInterval(step, 100) : 0;
  new ResizeObserver(size).observe(el);
  cv.addEventListener('click', e => { if (guest && Math.abs(e.offsetX / cv.clientWidth * w - guest.x) < 36) onAnimal(guest.id); });

  function scene(name) {
    if (name === now) return;
    now = name;
    if (w) { before = back; back = backdrop(now, w, h, pet.offsetWidth / 2); melt = move ? 0 : 1; if (!move) draw(); }
    onScene(SCENES[now]);
  }

  return {
    scene, get place() { return now; },
    mood: (name, ms) => panda.mood(name, ms),
    hello: () => panda(),
    // An animal walks in, and the place changes to its home; the one before walks out.
    visit(id) {
      scene(homeOf(id));
      if (guest?.id === id) return;
      if (guest) old.push({ ...guest, dir: 1, walk: true });
      guest = { id, x: move ? w + 36 : spot(), dir: -1, walk: move };
      if (!move) draw();
    },
    // Little pixel pictures that float up from the panda: 'heart', 'note' or 'z'.
    float(kind, n = 5) {
      for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = `s-bit ${kind}`; s.textContent = { heart: '♥', note: '♪', z: 'z', star: '★' }[kind]; s.style.cssText = `left:${pet.offsetLeft + pet.offsetWidth * (0.2 + 0.7 * ((i * 0.37 + 0.2) % 1))}px;animation-delay:${i * 0.14}s`; el.append(s); s.addEventListener('animationend', () => s.remove()); }
    },
  };
}
