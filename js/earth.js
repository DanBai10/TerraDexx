// A pixel-art Earth you can spin. The land comes from rough hand-made continent outlines
// (longitude, latitude), turned once into a 1-degree map; every frame is drawn on a small grid and scaled up.

const CONTINENTS = {
  namerica: [
    [[-166, 68], [-156, 71], [-141, 70], [-128, 70], [-115, 68], [-100, 68], [-94, 71], [-85, 69], [-82, 66], [-86, 64], [-92, 62],
      [-94, 59], [-92, 57], [-87, 55], [-82, 53], [-79, 52], [-77, 56], [-78, 60], [-74, 62], [-69, 59], [-64, 60], [-61, 56],
      [-56, 52], [-60, 47], [-66, 44], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-80, 26], [-82, 25], [-83, 29], [-89, 30],
      [-94, 29], [-97, 26], [-97, 22], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-84, 15], [-83, 10], [-80, 8], [-78, 9],
      [-81, 7], [-85, 10], [-87, 13], [-92, 14], [-96, 16], [-105, 20], [-106, 23], [-112, 29], [-110, 23], [-115, 29], [-117, 32],
      [-120, 34], [-123, 38], [-124, 42], [-124, 48], [-130, 54], [-135, 58], [-140, 60], [-148, 60], [-152, 58], [-158, 56],
      [-162, 55], [-158, 58], [-162, 60], [-165, 62], [-166, 65]],
    [[-55, 60], [-45, 60], [-40, 65], [-22, 70], [-20, 76], [-18, 81], [-30, 83], [-50, 82], [-62, 80], [-68, 77], [-58, 75], [-55, 70], [-52, 66]],
    [[-80, 73], [-72, 72], [-62, 67], [-65, 62], [-72, 63], [-78, 65], [-85, 70]],
    [[-120, 70], [-100, 70], [-88, 72], [-80, 76], [-90, 80], [-110, 78], [-122, 76]],
    [[-24, 64], [-22, 66], [-15, 66.5], [-13, 65], [-18, 63.5]],
  ],
  samerica: [
    [[-80, 9], [-75, 11], [-72, 12], [-64, 10], [-60, 8], [-52, 4], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -14], [-40, -20],
      [-44, -23], [-48, -26], [-49, -29], [-53, -34], [-58, -35], [-57, -38], [-62, -39], [-65, -42], [-66, -46], [-68, -50],
      [-69, -52], [-72, -54], [-75, -50], [-74, -44], [-73, -38], [-72, -30], [-71, -22], [-70, -18], [-76, -14], [-78, -10],
      [-81, -6], [-81, -2], [-80, 1], [-78, 4], [-77, 7]],
  ],
  africa: [
    [[-17, 21], [-17, 15], [-15, 11], [-13, 8], [-8, 4.5], [-2, 5], [5, 6], [9, 4], [9, 2], [10, -3], [12, -6], [13, -12], [12, -17],
      [15, -27], [18, -33], [20, -35], [25, -34], [30, -31], [33, -27], [35, -24], [35, -20], [40, -16], [41, -10], [39, -5],
      [40, -2], [42, 0], [46, 3], [51, 11], [44, 11], [43, 13], [39, 17], [37, 22], [35, 27], [33, 30], [32, 31], [25, 32],
      [20, 32], [19, 31], [15, 32], [11, 33], [10, 37], [3, 37], [-2, 35], [-6, 36], [-10, 30], [-13, 27]],
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  ],
  europe: [
    [[-9, 37], [-6, 36], [-2, 37], [0, 39], [3, 42], [5, 43], [9, 44], [12, 42], [16, 38], [18, 40], [13, 45], [19, 42], [20, 40],
      [23, 37], [26, 40], [29, 41], [28, 44], [30, 46], [33, 46], [37, 47], [39, 47], [41, 44], [45, 43], [47, 45], [53, 47],
      [60, 50], [60, 69], [55, 68], [45, 68], [40, 66], [35, 67], [30, 70], [25, 71], [18, 70], [14, 68], [10, 64], [5, 62],
      [5, 58], [8, 58], [11, 59], [13, 55.5], [16, 56], [19, 60], [17, 62], [21, 64], [25, 65], [22, 63], [21, 61], [23, 60],
      [28, 60], [24, 59], [22, 57], [21, 55], [14, 54], [10, 54], [10, 57], [8, 57], [8, 54], [5, 53], [3, 51], [1, 51],
      [-2, 49], [-5, 48], [-1, 46], [-2, 43.5], [-9, 43]],
    [[-5, 50], [1, 51], [1, 53], [-2, 56], [-2, 58], [-5, 58.5], [-6, 56], [-5, 54], [-3, 53], [-5, 52], [-4, 51], [-6, 50]],
    [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]],
  ],
  asia: [
    [[36, 37], [35, 33], [35, 30], [35, 28], [39, 22], [43, 13], [45, 13], [52, 16], [56, 18], [59, 22], [57, 24], [52, 24],
      [50, 26], [48, 29], [50, 30], [57, 26], [62, 25], [67, 24], [70, 21], [73, 16], [76, 9], [78, 8], [80, 13], [80, 16],
      [87, 21], [90, 22], [92, 21], [94, 17], [98, 16], [98, 9], [100, 6], [103, 1], [104, 2], [101, 7], [100, 13], [103, 12],
      [105, 9], [109, 12], [108, 16], [106, 20], [110, 21], [117, 23], [121, 28], [122, 31], [119, 35], [122, 37], [118, 38],
      [118, 40], [121, 41], [125, 40], [127, 38], [129, 35], [128, 39], [130, 42], [135, 44], [140, 48], [141, 53], [137, 54],
      [142, 59], [150, 59], [155, 59], [160, 61], [163, 60], [156, 57], [156, 51], [162, 56], [163, 60], [170, 60], [178, 62],
      [180, 65], [180, 69], [170, 70], [160, 70], [150, 72], [140, 72], [130, 71], [120, 73], [113, 74], [105, 77], [100, 77],
      [90, 75], [80, 73], [73, 69], [68, 69], [66, 70], [60, 69], [60, 55], [60, 50], [53, 47], [47, 45], [45, 43], [41, 44],
      [41.5, 41.5], [36, 41.5], [29, 41], [26, 40], [27, 37], [30, 36.5], [36, 36.5]],
    [[130, 31], [131, 34], [135, 34], [140, 35], [141, 38], [141, 41], [140, 41], [139, 38], [136, 36], [132, 35], [130, 33]],
    [[140, 42], [142, 42], [145, 43], [144, 45], [141, 45]],
    [[95, 5], [98, 4], [104, -2], [106, -6], [102, -4], [97, 1]],
    [[109, 1], [110, -3], [116, -4], [118, 1], [117, 7], [113, 4]],
    [[105, -6], [114, -7], [114, -8.5], [106, -7]],
    [[120, 18], [122, 18], [126, 7], [123, 7], [120, 13]],
  ],
  australia: [
    [[114, -22], [116, -20], [122, -17], [126, -14], [130, -12], [136, -12], [136, -15], [140, -17], [142, -11], [145, -15],
      [146, -19], [150, -23], [153, -27], [153, -32], [150, -37], [146, -39], [141, -38], [138, -35], [136, -35], [132, -32],
      [124, -33], [118, -35], [115, -34], [115, -30], [113, -26]],
    [[145, -41], [148, -41], [147, -43.5]],
    [[131, -1], [138, -2], [145, -5], [150, -10], [142, -9], [138, -8], [133, -4]],
    [[172, -35], [176, -38], [178, -38], [175, -42], [172, -41]],
    [[172, -41], [174, -42], [170, -46], [167, -46], [168, -44]],
  ],
};
const WATER = [ // seas cut out of the land
  [[-95, 59], [-94, 61], [-90, 64], [-86, 65], [-82, 63], [-79, 61], [-78, 58], [-80, 55], [-82, 53], [-87, 55], [-92, 57]],
  [[47, 45], [49, 47], [53, 47], [54, 44], [53, 40], [54, 37], [50, 37], [49, 40], [48, 42]],
];

const IDS = ['ocean', ...Object.keys(CONTINENTS)];
export const PLACE_INDEX = Object.fromEntries(IDS.map((id, i) => [id, i]));
const OCEAN_IDS = [null, 'pacific', 'atlantic', 'indian', 'arctic', 'southern'];
export const OCEAN_INDEX = Object.fromEntries(OCEAN_IDS.map((id, i) => [id, i]));
function oceanOf(lon, lat) {
  if (lat > 66) return 4;
  if (lat < -55) return 5;
  if (lat > 30 && lat < 47 && lon > -6 && lon < 42) return 2; // Mediterranean
  if ((lon >= 20 && lon <= 120 && lat < 30) || (lon > 120 && lon <= 147 && lat < -10)) return 3;
  if ((lat >= 10 && lon >= -100 && lon <= 20) || (lat < 10 && lon >= -70 && lon <= 20)) return 2;
  return 1;
}

function inside(poly, x, y) {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
const box = p => [Math.min(...p.map(q => q[0])), Math.max(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[1]))];

// Biomes: 0 ocean, 1 grass, 2 forest, 3 desert, 4 ice, 5 tundra
const DESERTS = [[-17, 35, 15, 32], [35, 60, 14, 32], [55, 75, 37, 47], [90, 115, 40, 47], [120, 142, -31, -20], [15, 25, -28, -20],
  [-117, -103, 28, 37], [-71, -69, -27, -18], [60, 72, 25, 32]];
const FORESTS = [[-75, -45, -12, 4], [10, 30, -5, 5], [95, 150, -8, 8], [-130, -60, 48, 60], [30, 140, 52, 64]];
function biome(lon, lat, cont) {
  if (cont === 0) return lat < -66 ? 4 : 0;
  if (lat > 72 || (lon > -60 && lon < -15 && lat > 59)) return 4;
  const inBox = ([a, b, c, d]) => lon >= a && lon <= b && lat >= c && lat <= d;
  if (DESERTS.some(inBox)) return 3;
  if (lat > 64) return 5;
  if (FORESTS.some(inBox)) return 2;
  return 1;
}

// 360 x 180 map, one cell per degree: [continent index, biome]
const MAP_W = 360, MAP_H = 180;
const cont = new Uint8Array(MAP_W * MAP_H), bio = new Uint8Array(MAP_W * MAP_H), sea = new Uint8Array(MAP_W * MAP_H);
const cloud = new Float32Array(MAP_W * MAP_H);
(function build() {
  const polys = [];
  for (const [id, list] of Object.entries(CONTINENTS)) for (const p of list) polys.push({ p, b: box(p), id: PLACE_INDEX[id] });
  const water = WATER.map(p => ({ p, b: box(p) }));
  for (let r = 0; r < MAP_H; r++) {
    const lat = 89.5 - r;
    for (let c = 0; c < MAP_W; c++) {
      const lon = -179.5 + c;
      let id = 0;
      for (const q of polys) {
        if (lon < q.b[0] || lon > q.b[1] || lat < q.b[2] || lat > q.b[3]) continue;
        if (inside(q.p, lon, lat)) { id = q.id; break; }
      }
      if (id && water.some(q => lon >= q.b[0] && lon <= q.b[1] && lat >= q.b[2] && lat <= q.b[3] && inside(q.p, lon, lat))) id = 0;
      if (lat < -66) id = id || 0;
      cont[r * MAP_W + c] = id;
      bio[r * MAP_W + c] = biome(lon, lat, id);
      sea[r * MAP_W + c] = id ? 0 : oceanOf(lon, lat);
    }
  }
  // clouds: two layers of smooth random noise that wrap around the globe
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const layer = (gw, gh) => ({ v: Array.from({ length: gh + 1 }, () => Array.from({ length: gw }, rnd)), gw, gh });
  const sample = ({ v, gw, gh }, c, r) => {
    const x = c / MAP_W * gw, y = r / MAP_H * gh, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const a = v[y0][x0 % gw], b = v[y0][(x0 + 1) % gw], cc = v[Math.min(gh, y0 + 1)][x0 % gw], d = v[Math.min(gh, y0 + 1)][(x0 + 1) % gw];
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (a * (1 - sx) + b * sx) * (1 - sy) + (cc * (1 - sx) + d * sx) * sy;
  };
  const L1 = layer(18, 9), L2 = layer(48, 24);
  for (let r = 0; r < MAP_H; r++) for (let c = 0; c < MAP_W; c++) cloud[r * MAP_W + c] = sample(L1, c, r) * 0.65 + sample(L2, c, r) * 0.35;
})();

const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const TONES = [ // dark, mid, light
  ['#1d5684', '#2a7fb3', '#3fa9d6'],
  ['#3f7a3d', '#5a9e55', '#7cc07a'],
  ['#2b5e30', '#3d7a3f', '#55964f'],
  ['#a87d3f', '#cc9f55', '#e6c47a'],
  ['#9fbcd0', '#cfe3ee', '#f4fbff'],
  ['#56704f', '#738f69', '#94ac87'],
].map(t => t.map(hexRGB));
const INK = hexRGB('#13263a'), GLOW = hexRGB('#7fd0f0'), SPEC = hexRGB('#bfe9fb'), HILITE = hexRGB('#ffd36b');
const DULL = hexRGB('#3b4a52'), SEA_HI = hexRGB('#7fe0ff');
const CLOUD = ['#9fb0c0', '#dfe8ef', '#ffffff'].map(hexRGB);
const mixc = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
const BAYER = [[0, 0.5], [0.75, 0.25]];

const rad = d => d * Math.PI / 180;

// Draws the globe into `ctx` (a size x size canvas). view: { lon, lat } is the point facing you.
export function drawEarth(ctx, size, view, { highlight = 0, pulse = 0, mode = 'land', cloudShift = 0, snowLat = null } = {}) {
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const c = size / 2, R = (size / 2 - 3) * (view.zoom || 1);
  const a = rad(view.lat), ca = Math.cos(a), sa = Math.sin(a);
  const L = [-0.45, 0.55, 0.7]; const ll = Math.hypot(...L); L[0] /= ll; L[1] /= ll; L[2] /= ll;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + 0.5 - c) / R, yv = (c - py - 0.5) / R;
      const rr = x * x + yv * yv;
      const o = (py * size + px) * 4;
      if (rr > 1) {
        const dist = Math.sqrt(rr) * R - R;
        if (dist < 1.2) { d.set([...INK, 255], o); } else if (dist < 2.6) { d.set([...GLOW, 90], o); }
        continue;
      }
      const z = Math.sqrt(1 - rr);
      const y = yv * ca + z * sa, zz = -yv * sa + z * ca;
      const lat = Math.asin(Math.max(-1, Math.min(1, y))) * 180 / Math.PI;
      let lon = Math.atan2(x, zz) * 180 / Math.PI + view.lon;
      lon = ((lon + 180) % 360 + 360) % 360 - 180;
      const mr = Math.min(MAP_H - 1, Math.floor(90 - lat)), mc = Math.min(MAP_W - 1, Math.floor(lon + 180));
      const k = mr * MAP_W + mc;
      const light = x * L[0] + yv * L[1] + z * L[2];
      const t = light + BAYER[py & 1][px & 1] * 0.22 - 0.11;
      let tone = t > 0.62 ? 2 : t > 0.18 ? 1 : 0;
      let b = bio[k];
      if (snowLat != null && cont[k] && lat > snowLat + Math.sin(lon * 0.15) * 2) b = 4;
      let col = TONES[b][tone];
      if (mode === 'water') {
        if (cont[k]) col = mixc(TONES[b][Math.max(0, tone - 1)], DULL, 0.6);
        else if (highlight && sea[k] === highlight) col = mixc(TONES[0][Math.min(2, tone + 1)], SEA_HI, 0.25 + 0.2 * pulse);
      } else if (highlight && cont[k] === highlight) {
        col = TONES[b][Math.min(2, tone + 1)].map((v, i) => Math.round(v + (HILITE[i] - v) * (0.25 + 0.15 * pulse)));
      } else if (highlight && cont[k]) {
        col = TONES[b][Math.max(0, tone - 1)];
      }
      if (b === 0 && light > 0.996 && mode !== 'water') col = SPEC;
      if (mode === 'sky') {
        const cc = Math.min(MAP_W - 1, Math.floor(((lon + 180 + cloudShift) % 360 + 360) % 360));
        if (cloud[mr * MAP_W + cc] > 0.6) col = CLOUD[tone];
      }
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Where a lat/lon point lands on screen: { x, y } in 0..1 of the canvas and z (> 0 means the near side).
export function project(lat, lon, view, size) {
  const c = size / 2, R = (size / 2 - 3) * (view.zoom || 1);
  const p = rad(lat), q = rad(lon - view.lon), a = rad(view.lat);
  const x = Math.cos(p) * Math.sin(q), y = Math.sin(p), z = Math.cos(p) * Math.cos(q);
  const y2 = y * Math.cos(a) - z * Math.sin(a), z2 = y * Math.sin(a) + z * Math.cos(a);
  return { x: (c + x * R) / size, y: (c - y2 * R) / size, z: z2 };
}

// Which place (continent id, or ocean id in water mode) is under a screen point, or null.
export function placeAt(fx, fy, view, size, mode = 'land') {
  const p = unproject(fx, fy, view, size);
  if (!p) return null;
  const m = mapAt(p.lat, p.lon);
  return mode === 'water' ? m.ocean : m.land;
}

// The lat/lon under a screen point (0..1 of the canvas), or null off the globe.
export function unproject(fx, fy, view, size) {
  const c = size / 2, R = (size / 2 - 3) * (view.zoom || 1);
  const x = (fx * size - c) / R, yv = (c - fy * size) / R;
  const rr = x * x + yv * yv;
  if (rr > 1) return null;
  const z = Math.sqrt(1 - rr), a = rad(view.lat);
  const y = yv * Math.cos(a) + z * Math.sin(a), zz = -yv * Math.sin(a) + z * Math.cos(a);
  const lat = Math.asin(y) * 180 / Math.PI;
  let lon = Math.atan2(x, zz) * 180 / Math.PI + view.lon;
  lon = ((lon + 180) % 360 + 360) % 360 - 180;
  return { lat, lon };
}

// What is at a lat/lon: the continent id (or null) and the ocean id (or null).
export function mapAt(lat, lon) {
  lon = ((lon + 180) % 360 + 360) % 360 - 180;
  const k = Math.max(0, Math.min(MAP_H - 1, Math.floor(90 - lat))) * MAP_W + Math.min(MAP_W - 1, Math.floor(lon + 180));
  return { land: cont[k] ? IDS[cont[k]] : null, ocean: sea[k] ? OCEAN_IDS[sea[k]] : null };
}
