// Scratch-to-reveal: a pixel-art cover sits on top of the real photo.
// Rubbing knocks pixel blocks off (they fall away); past a threshold the rest dissolves.
import { blit } from './pixel.js';
import { frame } from '../data/animals.js';

const THRESHOLD = 0.5;

export function createReveal(stage, { onReveal, onProgress } = {}) {
  const cover = stage.querySelector('.cover');
  const fx = stage.querySelector('.fx');
  const cctx = cover.getContext('2d');
  const fctx = fx.getContext('2d');
  let animal = null, snapshot = null, low = null;
  let cols = 0, rows = 0, alive = null, left = 0, revealed = false;
  let particles = [], building = null, running = false, drawing = false, lastPt = null;

  function compose() {
    const spr = frame(animal, {});
    const b = spr.bounds;
    const aspect = stage.clientWidth / Math.max(1, stage.clientHeight) || 4 / 3;
    const LH = Math.max(66, b.h + 22);
    const LW = Math.round(LH * aspect);
    low = document.createElement('canvas');
    low.width = LW; low.height = LH;
    const c = low.getContext('2d');
    const swim = animal.gait === 'swim', fly = animal.gait === 'fly'; // in the sea, in the sky, or on land
    const horizon = fly ? LH : Math.round(LH * (swim ? 0.8 : 0.62));
    const sky = swim ? ['#4fc3e8', '#38a9dc', '#2a8fca', '#2178b3'] : fly ? ['#6fc0ec', '#8dd0f1', '#aedff5', '#d3eef9'] : ['#7fcbea', '#9fd8ee', '#c1e5ee', '#e2efe6'];
    const band = Math.ceil(horizon / sky.length);
    sky.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * band, LW, band); });
    if (fly) for (const [x, y, w] of [[0.06, 0.24, 20], [0.68, 0.5, 24], [0.1, 0.8, 26], [0.74, 0.88, 18]]) { // clouds
      const X = Math.round(LW * x), Y = Math.round(LH * y);
      c.fillStyle = '#ffffff'; c.fillRect(X, Y, w, 4); c.fillRect(X + 4, Y - 3, w - 10, 3);
      c.fillStyle = '#dcecf6'; c.fillRect(X, Y + 3, w, 1);
    }
    const [far, near, dots] = swim ? ['#c9b98a', '#e3d3a0', '#cfbd88'] : { ice: ['#c9dcea', '#eef4f8', '#d3e0ea'], sand: ['#c98a5a', '#d9814a', '#c46f3b'] }[animal.ground] || ['#a9c07a', '#d9c068', '#cbb058'];
    if (!fly) { c.fillStyle = far; c.fillRect(0, horizon - 3, LW, 3); }
    c.fillStyle = near; c.fillRect(0, horizon, LW, LH - horizon);
    c.fillStyle = dots;
    for (let i = 0; i < LW * 2; i++) c.fillRect((i * 37) % LW, horizon + ((i * 13) % (LH - horizon)), 2, 1);
    if (swim) { // seaweed and bubbles
      c.fillStyle = '#3f9a63'; for (const [x, t] of [[0.05, 22], [0.1, 14], [0.9, 18], [0.95, 26]]) for (let k = 0; k < t; k++) c.fillRect(Math.round(LW * x + Math.sin(k / 3) * 1.5), horizon + 2 - k, 2, 1);
      c.fillStyle = '#bfeaf8'; for (const [x, y, s] of [[0.14, 0.3, 2], [0.18, 0.18, 3], [0.84, 0.38, 2], [0.8, 0.14, 2], [0.88, 0.22, 3]]) c.fillRect(Math.round(LW * x), Math.round(LH * y), s, s);
    } else { c.fillStyle = '#ffe27a'; c.fillRect(LW - 16, 5, 8, 8); c.fillRect(LW - 17, 7, 10, 4); c.fillRect(LW - 14, 4, 4, 10); }
    const feet = Math.round(LH * 0.88);
    const x = Math.round(LW / 2 - (b.x0 + b.w / 2));
    c.fillStyle = 'rgba(40,30,10,0.25)';
    if (!swim && !fly) c.fillRect(Math.round(LW / 2 - b.w * 0.32), feet - 1, Math.round(b.w * 0.64), 3);
    blit(c, spr, x, swim || fly ? Math.round(LH * (swim ? 0.46 : 0.52) - b.y0 - b.h / 2) : feet - spr.height + 1);
    cols = Math.ceil(LW / 2); rows = Math.ceil(LH / 2);
  }

  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr);
    for (const cv of [cover, fx]) { cv.width = w; cv.height = h; }
    snapshot = document.createElement('canvas');
    snapshot.width = w; snapshot.height = h;
    const s = snapshot.getContext('2d');
    s.imageSmoothingEnabled = false;
    s.drawImage(low, 0, 0, w, h);
  }

  const cell = (i, j) => {
    const cw = cover.width / cols, ch = cover.height / rows;
    const x = Math.floor(i * cw), y = Math.floor(j * ch);
    return [x, y, Math.floor((i + 1) * cw) - x, Math.floor((j + 1) * ch) - y];
  };

  function paintCover() {
    cctx.clearRect(0, 0, cover.width, cover.height);
    cctx.drawImage(snapshot, 0, 0);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      if (!alive[j * cols + i]) cctx.clearRect(...cell(i, j));
    }
  }

  function load(a) {
    animal = a;
    revealed = false;
    stage.classList.remove('revealed');
    particles = []; building = null;
    compose(); size();
    alive = new Uint8Array(cols * rows).fill(1);
    left = alive.length;
    paintCover();
    fctx.clearRect(0, 0, fx.width, fx.height);
    onProgress?.(0);
  }

  function knock(i, j, burst = 1, delay = 0) {
    const k = j * cols + i;
    if (!alive[k]) return;
    alive[k] = 0; left--;
    const [x, y, w, h] = cell(i, j);
    cctx.clearRect(x, y, w, h);
    const s = cover.width / 400;
    particles.push({
      sx: x, sy: y, w, h, x, y,
      vx: (Math.random() - 0.5) * 140 * s * burst,
      vy: (-40 - Math.random() * 120 * burst) * s,
      life: 1, delay, rot: 0,
    });
  }

  function brush(px, py) {
    const r = 2.4;
    const ci = px / cover.width * cols, cj = py / cover.height * rows;
    for (let j = Math.floor(cj - r); j <= Math.ceil(cj + r); j++) {
      for (let i = Math.floor(ci - r); i <= Math.ceil(ci + r); i++) {
        if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
        if ((i + 0.5 - ci) ** 2 + (j + 0.5 - cj) ** 2 <= r * r) knock(i, j);
      }
    }
    const p = 1 - left / alive.length;
    onProgress?.(p);
    if (p >= THRESHOLD) revealAll();
    run();
  }

  function revealAll() {
    if (revealed) return;
    revealed = true;
    stage.classList.add('revealed');
    const cx = cols / 2, cy = rows / 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const d = Math.hypot(i - cx, j - cy) / Math.hypot(cx, cy);
      knock(i, j, 1.4, d * 0.45 + Math.random() * 0.15);
    }
    // keep un-launched blocks visible until their delay passes
    onProgress?.(1);
    onReveal?.(animal);
    run();
  }

  function repixelate() {
    revealed = false;
    stage.classList.remove('revealed');
    particles = [];
    fctx.clearRect(0, 0, fx.width, fx.height);
    const order = [];
    for (let k = 0; k < alive.length; k++) order.push(k);
    for (let k = order.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [order[k], order[r]] = [order[r], order[k]]; }
    building = order;
    run();
  }

  function step(dt) {
    fctx.clearRect(0, 0, fx.width, fx.height);
    const g = 1400 * (cover.width / 400);
    for (const p of particles) {
      if (p.delay > 0) {
        p.delay -= dt;
        fctx.drawImage(snapshot, p.sx, p.sy, p.w, p.h, p.sx, p.sy, p.w, p.h);
        continue;
      }
      p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.1;
      fctx.globalAlpha = Math.max(0, p.life);
      const sh = Math.max(1, p.w * (0.5 + p.life * 0.5));
      fctx.drawImage(snapshot, p.sx, p.sy, p.w, p.h, p.x, p.y, sh, sh * p.h / p.w);
    }
    fctx.globalAlpha = 1;
    particles = particles.filter(p => p.life > 0 && p.y < fx.height + 40);
    if (building) {
      const n = Math.ceil(alive.length / 22);
      for (const k of building.splice(0, n)) {
        if (!alive[k]) { alive[k] = 1; left++; }
        const [x, y, w, h] = cell(k % cols, Math.floor(k / cols));
        cctx.drawImage(snapshot, x, y, w, h, x, y, w, h);
      }
      onProgress?.(1 - left / alive.length);
      if (!building.length) building = null;
    }
    return particles.length || building;
  }

  function run() {
    if (running) return;
    running = true;
    let last = performance.now();
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (step(dt)) requestAnimationFrame(tick);
      else { running = false; fctx.clearRect(0, 0, fx.width, fx.height); }
    };
    requestAnimationFrame(tick);
  }

  const pos = e => {
    const r = cover.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * cover.width, (e.clientY - r.top) / r.height * cover.height];
  };
  cover.addEventListener('pointerdown', e => {
    if (revealed) return;
    drawing = true; cover.setPointerCapture(e.pointerId);
    lastPt = pos(e); brush(...lastPt);
    stage.classList.add('scratching');
  });
  cover.addEventListener('pointermove', e => {
    if (!drawing || revealed) return;
    const p = pos(e);
    // fill the gap between pointer events so fast strokes stay continuous
    const steps = Math.max(1, Math.ceil(Math.hypot(p[0] - lastPt[0], p[1] - lastPt[1]) / (cover.width / cols)));
    for (let s = 1; s <= steps; s++) brush(lastPt[0] + (p[0] - lastPt[0]) * s / steps, lastPt[1] + (p[1] - lastPt[1]) * s / steps);
    lastPt = p;
  });
  const end = () => { drawing = false; stage.classList.remove('scratching'); };
  cover.addEventListener('pointerup', end);
  cover.addEventListener('pointercancel', end);

  new ResizeObserver(() => {
    if (!animal || !stage.clientWidth) return;
    const keep = alive;
    const oldCols = cols, oldRows = rows;
    compose(); size();
    if (keep && oldCols === cols && oldRows === rows) { alive = keep; } else { alive = new Uint8Array(cols * rows).fill(revealed ? 0 : 1); }
    left = alive.reduce((s, v) => s + v, 0);
    paintCover();
  }).observe(stage);

  return { load, revealAll, repixelate, get revealed() { return revealed; } };
}
