// A flat map that shows where one animal lives: its countries light up (or its seas, for sea animals). It zooms in on that part
// of the world. Point at a place to read its name, tap it to go there. The map file is big, so it only loads when the map is near.
import { loadWorld, AREAS } from '../data/areas.js';

const W = 1080, H = 540, TOP = 84, BOTTOM = -58; // 3 spots per degree; the far north and south have no room, unless it lives there
const MIN = 330; // never zoom in closer than this many spots wide
let world = null;

export function createHomeMap(box, a, { land = '#35577f', edge = '#0b1626', home = '#f2a541', onPick } = {}) {
  const cv = document.createElement('canvas'), tip = document.createElement('span'), ctx = cv.getContext('2d');
  cv.className = 'hm-map'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `Map of the world. ${a.name}: ${a.home.where}.`);
  tip.className = 'hm-tip'; tip.hidden = true;
  box.append(cv, tip);
  let at = null, grid = null;

  async function draw() {
    world ||= loadWorld();
    const w = await world, mine = new Set(a.home.areas.map(k => AREAS.find(x => x.key === k || x.id === k)?.index)), sea = a.hab === 'water', k = w.W / W;
    grid = new Uint16Array(W * H);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const id = w.pixels[Math.floor((r + 0.5) * k) * w.W + Math.floor((c + 0.5) * k)];
      grid[r * W + c] = id || (sea ? w.seaIndex((r + 0.5) / 3 - 90, (c + 0.5) / 3 - 180) : 0);
    }
    // the part of the world to show: where the home is, without far-away specks.
    const cols = new Uint32Array(W), rows = new Uint32Array(H); let n = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (mine.has(grid[r * W + c])) { cols[c]++; rows[r]++; n++; }
    // a home on both sides of the date line (the Pacific, Russia): cut the world in the widest empty part instead
    let cut = 0;
    if (cols[0] && cols[W - 1]) {
      let long = 0, len = 0;
      for (let c = 0; c < W; c++) { len = cols[c] ? 0 : len + 1; if (len > long) { long = len; cut = c - (len >> 1); } }
      if (long < 90) cut = 0; // it lives all around the world
    }
    if (cut) { cols.set([...cols.subarray(cut), ...cols.subarray(0, cut)]); for (let r = 0; r < H; r++) { const row = grid.subarray(r * W, r * W + W); row.set([...row.subarray(cut), ...row.subarray(0, cut)]); } }
    const ends = list => { let sum = 0, lo = 0, hi = list.length - 1; for (let i = 0; i < list.length; i++) { sum += list[i]; if (sum > n * 0.01) { lo = i; break; } } sum = 0; for (let i = list.length - 1; i >= 0; i--) { sum += list[i]; if (sum > n * 0.01) { hi = i; break; } } return [lo, hi]; };
    const [c0, c1] = ends(cols), [r0, r1] = ends(rows), top = (TOP + 90) * 3, low = Math.min(r0, (BOTTOM + 90) * 3), shape = box.clientWidth / Math.max(1, box.clientHeight) || 2;
    const tall = Math.min(top - low, Math.max((c1 - c0) * 1.25 / shape, (r1 - r0) * 1.35, MIN / shape)), wide = Math.min(W, tall * shape), high = wide / shape;
    const x0 = Math.max(0, Math.min(W - wide, (c0 + c1) / 2 - wide / 2)), y0 = Math.max(low, Math.min(top - high, (r0 + r1) / 2 - high / 2));
    const px = Math.max(1, Math.min(4, Math.floor(1100 / wide))); // big square spots, like the pixel animals
    cv.width = Math.round(wide * px); cv.height = Math.round(high * px);
    at = { x0, y0, wide, high };
    const spot = (r, c) => (r < 0 || r >= H || c < 0 || c >= W ? 0 : grid[r * W + c]);
    for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
      const r = Math.floor(y0 + high - 1 - y), c = Math.floor(x0 + x), id = spot(r, c), isLand = id && id < 1000;
      if (!id || (!isLand && !mine.has(id))) continue;
      const line = isLand && (spot(r, c + 1) !== id && spot(r, c + 1) < 1000 && spot(r, c + 1) || spot(r - 1, c) !== id && spot(r - 1, c) < 1000 && spot(r - 1, c));
      ctx.globalAlpha = isLand ? 1 : (r + c) % 2 ? 0.75 : 0.55;
      ctx.fillStyle = line ? edge : mine.has(id) ? home : land;
      ctx.fillRect(Math.round(x * px), Math.round(y * px), px, px);
    }
    ctx.globalAlpha = 1;
    box.classList.add('ready');
  }
  const find = e => {
    const r = cv.getBoundingClientRect();
    if (!at) return null;
    const c = Math.floor(at.x0 + (e.clientX - r.left) / r.width * at.wide), row = Math.floor(at.y0 + at.high - 1 - (e.clientY - r.top) / r.height * at.high);
    return AREAS.find(x => x.index === grid[row * W + c]) || null;
  };
  cv.addEventListener('pointermove', e => {
    const p = find(e), r = box.getBoundingClientRect(), here = p && a.home.areas.includes(p.key);
    tip.hidden = !p;
    cv.style.cursor = here ? 'pointer' : '';
    if (!p) return;
    tip.textContent = here ? `${p.name}: it lives here` : p.name;
    const half = tip.offsetWidth / 2 + 4;
    tip.style.left = `${Math.min(r.width - half, Math.max(half, e.clientX - r.left))}px`; tip.style.top = `${Math.max(34, e.clientY - r.top - 12)}px`;
  });
  cv.addEventListener('pointerleave', () => { tip.hidden = true; });
  cv.addEventListener('click', e => { const p = find(e); if (p && a.home.areas.includes(p.key)) onPick?.(p); });
  const near = new IntersectionObserver(list => { if (list.some(x => x.isIntersecting)) { near.disconnect(); draw().catch(err => { console.warn('No map right now.', err); box.hidden = true; }); } }, { rootMargin: '300px' });
  near.observe(box);
}
