// The 3D place you land in after tapping an area on the Earth: a savanna, jungle, reef, the sky... with its animals walking,
// swimming or flying around. Shows up to SPOTS animals at a time, so it works the same with 3 species or 3,000.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeAnimal, addLights, hash } from './lowpoly.js';
import { keepSmooth, quiet } from './smooth.js';

export const SPOTS = 6;
const PI = Math.PI;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mats = {};
const flat = c => (mats[c] ||= new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.92 }));

// ---------- looks ----------
// sky: [top, horizon] · ground: two colours · trees: [kind, how many] · hills: colour (snow = white tops)
const LOOKS = {
  savanna: { sky: ['#5db4ea', '#fbe6b4'], ground: ['#cfbb58', '#b7ac49'], trees: [['acacia', 15]], tuft: '#a69b38', rocks: 8, hills: '#a8a062' },
  desert: { sky: ['#5fb3e6', '#fbe3b5'], ground: ['#eccd88', '#e2bd74'], trees: [['palm', 7]], tuft: '#c0a65c', tufts: 50, rocks: 14, hills: '#dcb36c', waves: 0.5 },
  outback: { sky: ['#4fa8e4', '#fbd9ae'], ground: ['#d2743f', '#bf6433'], trees: [['round', 7, '#7f9c5c'], ['acacia', 5]], tuft: '#c9b262', rocks: 12, rock: '#b4532c', hills: '#b9552e' },
  jungle: { sky: ['#69c3d6', '#d8f3d4'], ground: ['#4d9b43', '#3f8a3b'], trees: [['tall', 30], ['palm', 16], ['round', 10, '#2f8f45']], tuft: '#2f7d36', flowers: true, rocks: 5, hills: '#3c8a4b' },
  forest: { sky: ['#6fbdee', '#e3f3e0'], ground: ['#7fc257', '#6db34b'], trees: [['round', 24, '#4fa24a'], ['pine', 14]], tuft: '#5aa040', flowers: true, rocks: 7, hills: '#6fa868' },
  bamboo: { sky: ['#8cc9dc', '#e6f3e4'], ground: ['#77b356', '#679f4b'], trees: [['bamboo', 60], ['round', 7, '#4b9a58']], tuft: '#4f9143', rocks: 8, hills: '#6d9f7c' },
  boreal: { sky: ['#77b7e2', '#e9f1f3'], ground: ['#86ac6c', '#dfe9ea'], trees: [['pine', 48]], tuft: '#5c8a55', rocks: 8, hills: '#7f98a0', snow: true },
  steppe: { sky: ['#5fb0ea', '#f3f0cf'], ground: ['#b9c266', '#a8b257'], trees: [['round', 4, '#7ea653']], tuft: '#92a044', tufts: 420, rocks: 9, hills: '#97a26d' },
  mountain: { sky: ['#58abe9', '#e4f1f6'], ground: ['#86bb5f', '#94a077'], trees: [['pine', 22]], tuft: '#649a48', flowers: true, rocks: 16, hills: '#8b8f98', snow: true, high: 1.9 },
  ice: { sky: ['#7cc0ec', '#eef7fb'], ground: ['#f4f9fc', '#dcebf4'], trees: [['ice', 13]], tufts: 0, rocks: 4, hills: '#d3e4ef', snow: true },
  beach: { sky: ['#4fb4ee', '#dff4f3'], ground: ['#f4e2b2', '#ebd49c'], trees: [['palm', 20]], tuft: '#9db45a', tufts: 60, rocks: 7, hills: '#55a35f', shore: '#3cb7d8' },
  reef: { sky: ['#4fcbe8', '#1e79b4'], ground: ['#ecd9a4', '#e0c98c'], sea: true, coral: 46, weed: 26 },
  ocean: { sky: ['#3fa3dc', '#134f8c'], ground: ['#cfc39c', '#b8ae8c'], sea: true, coral: 10, weed: 34 },
  icesea: { sky: ['#8fd6ee', '#256a9e'], ground: ['#9fb3bd', '#8da2ad'], sea: true, coral: 4, weed: 10, floes: true },
  sky: { sky: ['#4a9fe6', '#dff0fb'], air: true },
};

// ---------- things that stand on the ground ----------
const geo = {
  trunk: new THREE.CylinderGeometry(0.07, 0.11, 1, 5).translate(0, 0.5, 0),
  blob: new THREE.IcosahedronGeometry(1, 0),
  puff: new THREE.IcosahedronGeometry(1, 1),
  cone: new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0),
  leaf: new THREE.ConeGeometry(0.16, 1.1, 3).rotateX(PI / 2).translate(0, 0, 0.55),
  pole: new THREE.CylinderGeometry(0.05, 0.06, 1, 5).translate(0, 0.5, 0),
  tuft: new THREE.ConeGeometry(0.05, 0.24, 4).translate(0, 0.12, 0),
};
const part = (g, c, s, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new THREE.Mesh(g, flat(c)); m.scale.set(...s); m.position.set(...p); m.rotation.set(...r); m.castShadow = true; return m; };
// Joins still shapes of the same colour into one, so the graphics card gets 20 big pieces and not 700 small ones.
const loose = new Map(); // each shape as plain triangles
function join(list, mat) { // list: meshes whose matrixWorld is up to date
  const from = list.map(o => { if (!loose.has(o.geometry)) loose.set(o.geometry, (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry).attributes.position); return loose.get(o.geometry); });
  const out = new Float32Array(from.reduce((n, p) => n + p.count * 3, 0)), v = V();
  let k = 0;
  list.forEach((o, i) => { for (let j = 0; j < from[i].count; j++, k += 3) v.fromBufferAttribute(from[i], j).applyMatrix4(o.matrixWorld).toArray(out, k); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
function joinStill(g) { // everything made with part(), except what moves
  const sets = new Map(), shapes = new Set(Object.values(geo));
  g.updateMatrixWorld(true);
  (function walk(o) {
    if (o.userData.moves) return;
    if (o.isMesh && !o.isInstancedMesh && shapes.has(o.geometry)) { if (!sets.has(o.material)) sets.set(o.material, []); sets.get(o.material).push(o); }
    o.children.forEach(walk);
  })(g);
  for (const [mat, list] of sets) { const m = join(list, mat); m.castShadow = true; list.forEach(o => o.removeFromParent()); g.add(m); }
  g.children.filter(o => o.isGroup && !o.children.length).forEach(o => o.removeFromParent());
}
const PLANTS = {
  acacia: i => [part(geo.trunk, '#7b5636', [1, 1.7, 1], [0, 0, 0], [0, 0, 0.1]), part(geo.blob, '#7f9b3b', [1.35, 0.3, 1.2], [-0.15, 1.85, 0]), part(geo.blob, '#93ab47', [0.85, 0.25, 0.8], [0.4, 2.15, 0.1 + (i % 3) * 0.1])],
  round: (i, c = '#4fa24a') => [part(geo.trunk, '#7a5232', [1.1, 0.9, 1.1]), part(geo.blob, c, [0.75, 0.8, 0.75], [0, 1.4, 0]), part(geo.blob, c, [0.5, 0.5, 0.5], [0.45, 1.05, 0.15])],
  pine: i => [part(geo.trunk, '#6b4a30', [1, 0.6, 1]), ...[0, 1, 2].map(k => part(geo.cone, i % 3 ? '#2f7350' : '#3b8259', [0.75 - k * 0.19, 0.95, 0.75 - k * 0.19], [0, 0.45 + k * 0.5, 0]))],
  tall: i => [part(geo.trunk, '#7b5a3c', [1.5, 2.9, 1.5]), part(geo.blob, i % 2 ? '#2b8442' : '#379a4c', [1.25, 0.65, 1.2], [0, 3.1, 0]), part(geo.blob, '#46ab55', [0.8, 0.5, 0.8], [0.6, 2.6, 0.2])],
  palm: () => [part(geo.trunk, '#97724a', [0.9, 1.9, 0.9], [0, 0, 0], [0, 0, -0.12]), ...[0, 1, 2, 3, 4, 5].map(k => part(geo.leaf, k % 2 ? '#3f9a4a' : '#58ad52', [1, 1, 0.95], [0.22, 1.9, 0], [0.45, k * PI / 3, 0]))],
  bamboo: i => [part(geo.pole, i % 3 ? '#8fbf55' : '#7aac48', [1.1, 3.4, 1.1], [0, 0, 0], [0, 0, (hash(i, 1, 1) - 0.5) * 0.16]), ...[0, 1, 2].map(k => part(geo.blob, '#5fa345', [0.42, 0.13, 0.26], [(k - 1) * 0.26, 2.4 + k * 0.45, 0.05]))],
  ice: i => [part(geo.blob, i % 2 ? '#cfe6f3' : '#e6f3fa', [0.8 + hash(i, 1, 2), 0.7 + hash(i, 3, 2) * 1.3, 0.8], [0, 0.25, 0], [0, i, 0.2])],
};
// A spot in the background: behind the animals, or far out at the sides.
function spot(i, k, near = 4.2, far = 17) {
  const ang = PI * (-0.12 + 1.24 * hash(i, k, 5)), r = near + (far - near) * Math.sqrt(hash(i, k, 9)); // 0..PI is behind
  return [Math.cos(ang) * r * 1.15, -Math.sin(ang) * r - 0.6];
}

function ground(look) {
  const sheet = new THREE.PlaneGeometry(88, 64, 80, 58).rotateX(-PI / 2).translate(0, 0, -14).toNonIndexed();
  const p = sheet.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(look.ground[0]), b = new THREE.Color(look.ground[1]), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { // nudge the corners, so it is a natural patchwork and not a grid
    const x0 = p.getX(i), z0 = p.getZ(i), kx = Math.round(x0 * 20), kz = Math.round(z0 * 20), x = x0 + (hash(kx, 1, kz) - 0.5) * 0.75, z = z0 + (hash(kx, 2, kz) - 0.5) * 0.75;
    p.setXYZ(i, x, height(look, x, z), z);
  }
  for (let i = 0; i < p.count; i += 3) {
    const x = p.getX(i), z = p.getZ(i), n = 0.5 + 0.5 * Math.sin(x * 0.55 + Math.sin(z * 0.4) * 2) * Math.cos(z * 0.5 + 1);
    c.copy(a).lerp(b, n > 0.62 ? 1 : n > 0.45 ? 0.45 : 0).offsetHSL(0, 0, (hash(Math.round(x * 9), 2, Math.round(z * 9)) - 0.5) * 0.035);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  sheet.setAttribute('color', new THREE.BufferAttribute(col, 3));
  sheet.computeVertexNormals();
  const m = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  m.receiveShadow = true;
  return m;
}
// Flat where the animals are, rolling further out.
function height(look, x, z) {
  const r = Math.hypot(x, z), k = Math.min(1, Math.max(0, (r - 5) / 7));
  if (look.shore) return -1.5 * Math.min(1, Math.max(0, (Math.hypot(x * 0.75, z) - 6.5) / 7)) + 0.12 * k * Math.sin(x * 0.9) * Math.cos(z * 0.8);
  return k * ((Math.sin(x * 0.45 + 1) * Math.cos(z * 0.38) * 0.45 + Math.sin(x * 0.17 + z * 0.21) * 0.5) * (1 + (look.waves || 0)) + 0.1);
}

function instanced(g, color, list) { // list: [x, y, z, scale, turn]
  const im = new THREE.InstancedMesh(g, flat(color), list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
  list.forEach(([x, y, z, s, a], i) => im.setMatrixAt(i, m.compose(V(x, y, z), q.setFromAxisAngle(up, a), V(s, s, s))));
  im.frustumCulled = false;
  return im;
}
function cloud(i, s = 1) {
  const puffs = [], mat = (mats.cloud ||= new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25, fog: false }));
  for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(geo.puff, mat); m.scale.set(0.9, 0.5, 0.7).multiplyScalar(s * (0.6 + hash(i, k, 3) * 0.7)); m.position.set((k - 2) * 0.75 * s, hash(i, k, 4) * 0.35 * s, (hash(i, k, 5) - 0.5) * 0.6 * s); m.updateMatrixWorld(); puffs.push(m); }
  return join(puffs, mat);
}

function buildPlace(name) {
  const look = LOOKS[name], g = new THREE.Group(), ticks = [];
  const drift = (list, speed, limit) => ticks.push((t, dt) => list.forEach((c, i) => { c.position.x += dt * speed * (0.6 + (i % 4) * 0.25); if (c.position.x > limit) c.position.x = -limit; }));
  if (look.air) { // a sea of clouds below, single clouds around
    const cs = [];
    for (let i = 0; i < 46; i++) { const c = cloud(i, 0.9 + hash(i, 8, 8) * 1.1); c.position.set((hash(i, 1, 1) - 0.5) * 40, -1.6 - hash(i, 2, 2) * 1.2, 5 - hash(i, 3, 3) * 26); g.add(c); cs.push(c); }
    for (let i = 50; i < 58; i++) { const c = cloud(i, 0.8); c.position.set((hash(i, 1, 1) - 0.5) * 34, 2.5 + hash(i, 2, 2) * 4, -8 - hash(i, 3, 3) * 10); g.add(c); cs.push(c); }
    drift(cs, 0.35, 21);
    return { g, look, ticks };
  }
  g.add(ground(look));
  if (look.sea) {
    const weeds = [], corals = ['#ff8a7a', '#ffb35c', '#ff7fb6', '#b98cff', '#ffd95c'];
    for (let i = 0; i < look.weed; i++) {
      const [x, z] = spot(i, 1, 3.6, 12), w = new THREE.Group(), tall = 3 + (i % 4);
      w.userData.moves = true;
      let at = w;
      for (let k = 0; k < tall; k++) { const s = new THREE.Group(); s.position.y = k ? 0.42 : 0; s.add(part(geo.pole, k % 2 ? '#3f9a5a' : '#58b56c', [1.7, 0.45, 0.7])); at.add(s); at = s; weeds.push([s, i + k * 0.4]); }
      w.position.set(x, height(look, x, z), z); g.add(w);
    }
    ticks.push(t => weeds.forEach(([s, p]) => { s.rotation.z = Math.sin(t * 1.2 + p) * 0.13; }));
    for (let i = 0; i < look.coral; i++) {
      const [x, z] = spot(i, 2, 3.2, 12), c = corals[i % 5], s = 0.3 + hash(i, 6, 6) * 0.4, y = height(look, x, z), kind = i % 3;
      if (kind === 0) g.add(part(geo.blob, c, [s, s * 0.8, s], [x, y + s * 0.3, z], [0, i, 0]));
      else if (kind === 1) for (let k = 0; k < 5; k++) g.add(part(geo.pole, c, [1.6, 0.5 + hash(i, k, 1) * 0.8, 1.6], [x, y, z], [(hash(i, k, 2) - 0.5) * 1.2, 0, (hash(i, k, 3) - 0.5) * 1.2]));
      else g.add(part(geo.pole, c, [1.4, 0.5, 1.4], [x, y, z]), part(geo.blob, c, [s * 1.3, 0.09, s * 1.3], [x, y + 0.52, z]));
    }
    const bub = new THREE.IcosahedronGeometry(0.05, 1), bm = new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.5, roughness: 0.1 }), bs = new THREE.InstancedMesh(bub, bm, 44), bat = bs.instanceMatrix.array;
    for (let i = 0; i < 44; i++) { const s = 0.5 + hash(i, 5, 5) * 1.3; bs.setMatrixAt(i, new THREE.Matrix4().makeScale(s, s, s).setPosition((hash(i, 2, 2) - 0.5) * 13, hash(i, 3, 3) * 6, 3 - hash(i, 4, 4) * 10)); }
    bs.frustumCulled = false; g.add(bs);
    ticks.push((t, dt) => { for (let i = 0; i < 44; i++) { const y = i * 16 + 13; bat[y] += dt * (0.35 + (i % 5) * 0.1); if (bat[y] > 6.5) bat[y] = 0; } bs.instanceMatrix.needsUpdate = true; }); // 13 = the height in each bubble's matrix
    if (look.floes) for (let i = 0; i < 16; i++) g.add(part(geo.blob, i % 2 ? '#e9f6fc' : '#cfe8f4', [1.6 + hash(i, 1, 1) * 1.6, 0.5, 1.4], [(hash(i, 2, 1) - 0.5) * 26, 5.2 + hash(i, 5, 1) * 0.6, -2 - hash(i, 3, 1) * 14], [0, i, 0]));
    for (let i = 0; i < 12; i++) { const [x, z] = spot(i, 3, 5, 15); g.add(part(geo.blob, '#7d8b97', [0.9, 0.6, 0.8], [x, height(look, x, z), z], [0, i, 0])); }
    return { g, look, ticks };
  }
  if (look.shore) { // an island: the sea all around
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 90, 40, 30).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: look.shore, flatShading: true, roughness: 0.25, transparent: true, opacity: 0.85 })), p = sea.geometry.attributes.position;
    sea.position.set(0, -0.5, -14); g.add(sea);
    ticks.push(t => { for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.7 + t) * Math.cos(p.getZ(i) * 0.6 + t * 0.8) * 0.09); p.needsUpdate = true; });
  }
  let n = 0;
  for (const [kind, count, color] of look.trees) for (let i = 0; i < count; i++, n++) {
    const [x, z] = spot(n, 4, kind === 'bamboo' || kind === 'tall' ? 4.8 : 5, look.shore ? 8.5 : 19), t = new THREE.Group();
    t.add(...PLANTS[kind](i, color));
    t.position.set(x, height(look, x, z) - 0.05, z); t.rotation.y = hash(n, 1, 7) * 6; t.scale.setScalar(0.85 + hash(n, 2, 7) * 0.55);
    if (look.snow && kind === 'pine') t.add(part(geo.cone, '#ffffff', [0.24, 0.42, 0.24], [0, 1.99, 0]));
    g.add(t);
  }
  for (let i = 0; i < look.rocks; i++) { const [x, z] = spot(i, 6, 3.8, 14), s = 0.18 + hash(i, 4, 4) * 0.45; g.add(part(geo.blob, look.rock || '#9d968d', [s * 1.3, s, s], [x, height(look, x, z) + s * 0.2, z], [0, i, 0])); }
  const scatter = (count, k, reach) => Array.from({ length: count }, (_, i) => { const a = hash(i, k, 1) * PI * 2, r = 0.6 + Math.sqrt(hash(i, k, 2)) * reach, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, height(look, x, z), z, 0.6 + hash(i, k, 3) * 0.9, a]; });
  if (look.tufts !== 0) g.add(instanced(geo.tuft, look.tuft, scatter(look.tufts || 260, 1, 12)));
  if (look.flowers) ['#ffd34f', '#ff8fb1', '#ffffff'].forEach((c, i) => g.add(instanced(new THREE.IcosahedronGeometry(0.06, 0).translate(0, 0.1, 0), c, scatter(26, 11 + i, 9))));
  for (let i = 0; i < 15; i++) { // hills on the horizon
    const a = PI * (-0.05 + 1.1 * (i + hash(i, 1, 1) * 0.6) / 15), r = 27 + hash(i, 2, 2) * 8, h = (3 + hash(i, 3, 3) * 4.5) * (look.high || 1), w = 5 + hash(i, 4, 4) * 4;
    const x = Math.cos(a) * r, z = -Math.sin(a) * r;
    if (!look.snow) { g.add(part(geo.puff, look.hills, [w * 1.25, h * 0.75, w], [x, -0.8, z], [0, i, 0])); continue; } // round hills
    g.add(part(geo.cone, look.hills, [w, h, w], [x, -0.6, z], [0, i, 0])); // snowy mountains
    g.add(part(geo.cone, '#ffffff', [w * 0.36, h * 0.36, w * 0.36], [x, -0.6 + h * 0.645, z], [0, i, 0]));
  }
  const cs = [];
  for (let i = 0; i < 7; i++) { const c = cloud(i, 1.1); c.position.set((hash(i, 1, 6) - 0.5) * 44, 8 + hash(i, 2, 6) * 4, -20 - hash(i, 3, 6) * 6); g.add(c); cs.push(c); }
  drift(cs, 0.25, 24);
  return { g, look, ticks };
}

// ---------- the viewer ----------
// Where up to six animals stand, so that they do not hide each other: [x, z] for each number of animals.
const STAND = {
  1: [[0, 0.6]], 2: [[-1.7, 0.4], [1.7, 0.6]], 3: [[-2.5, 0.2], [0, 1], [2.5, 0]], 4: [[-3, 0.9], [-1.1, -1.2], [1.2, 1.1], [3.1, -0.8]],
  5: [[-3.4, 0.9], [-1.9, -1.8], [0, 1.1], [1.9, -1.8], [3.4, 0.9]], 6: [[-3.3, 1], [-3, -2.1], [0, 1.2], [0, -2.2], [3.3, 1], [3, -2.1]],
};
const STAND_TALL = { // on phones: two columns, further back instead of wider
  1: [[0, 0.6]], 2: [[-1.4, 1], [1.4, -0.8]], 3: [[-1.5, 1.4], [1.5, 0], [-1.3, -2.2]], 4: [[-1.6, 2], [1.6, 0.6], [-1.6, -2], [1.7, -4.2]],
  5: [[-1.6, 2.6], [1.6, 1.4], [-1.6, -0.6], [1.6, -2], [-1.6, -4]], 6: [[-1.6, 2.6], [1.6, 1.6], [-1.6, -0.6], [1.6, -1.8], [-1.6, -4], [1.6, -5.2]],
};
export function createLand(container, { onHover = () => {}, onPick = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const smooth = keepSmooth(renderer);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'land-canvas';
  container.append(canvas);
  const scene = new THREE.Scene(), sun = addLights(scene, true);
  sun.position.set(6, 10, 7);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 90);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minAzimuthAngle: -0.75, maxAzimuthAngle: 0.75, minPolarAngle: 1.05, maxPolarAngle: 1.5, rotateSpeed: 0.5, zoomSpeed: 0.6 });

  let place = null, placeName = '', kind = 'land', actors = [], token = 0, hot = null, running = false;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd34f', transparent: true, opacity: 0.9, depthWrite: false }));
  ring.visible = false; scene.add(ring);

  function setPlace(name, hab) {
    kind = hab;
    if (name === placeName) return;
    if (place) { scene.remove(place.g); place.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh && !Object.values(geo).includes(o.geometry)) o.geometry.dispose(); }); }
    place = buildPlace(name); placeName = name;
    joinStill(place.g);
    scene.add(place.g);
    const [top, low] = place.look.sky;
    container.style.background = `linear-gradient(${top}, ${low} ${place.look.air ? 75 : place.look.sea ? 19 : 36}%)`;
    scene.fog = new THREE.Fog(low, place.look.sea ? 9 : 15, place.look.sea ? 30 : 50);
    aim();
  }
  const tall = () => camera.aspect < 0.9;
  function seat() { // give everyone a place to stand
    const seats = (tall() ? STAND_TALL : STAND)[Math.max(1, actors.length)];
    actors.forEach((o, i) => { const [x, z] = seats[i]; o.home.set(x, o.home.y, z); o.holder.position.copy(o.home); o.to = null; });
  }
  function aim() { // far enough back to fit everyone, also on tall phone screens
    const n = Math.max(1, actors.length), half = n === 1 ? 1.9 : n === 2 ? 3.1 : n === 3 ? 4 : 4.9, side = tall() ? Math.min(half, 3) : half, wide = camera.aspect;
    const d = Math.min(24, Math.max(kind === 'land' ? 6.4 : 5.6, side / Math.tan(camera.fov * PI / 360) / Math.min(wide, 1.7) + 0.8)), y = kind === 'land' ? 0.6 : 1.35; // a bit low, so the animals stay above the cards
    controls.target.set(0, y, 0);
    controls.minDistance = Math.min(5, d); controls.maxDistance = d * 1.25;
    camera.position.set(0, y + d * (tall() ? 0.33 : 0.24), d * 0.97);
  }
  async function setAnimals(list) {
    const my = ++token;
    hover(null);
    const made = [];
    for (const a of list.slice(0, SPOTS)) { // one at a time, so the picture keeps moving
      const m = await makeAnimal(a.id).catch(() => null);
      if (m) await renderer.compileAsync(m.root, camera, scene).catch(() => {});
      if (my !== token) return;
      made.push(m);
      await quiet(60);
    }
    if (my !== token) return;
    actors.forEach(o => scene.remove(o.holder));
    actors = made.map((m, i) => {
      if (!m) return null;
      const a = list[i], size = Math.min(1.95, Math.max(0.62, 0.62 * (a.bars?.weight || 50) ** 0.12));
      const holder = new THREE.Group(); holder.add(m.root);
      m.root.scale.multiplyScalar(size * (kind === 'land' ? 1.15 : 1.5));
      m.root.traverse(o => { if (o.isMesh) o.castShadow = kind === 'land'; });
      m.update(1, 0.016, false);
      const b = new THREE.Box3().setFromObject(holder, true), s = b.getSize(V()), c = b.getCenter(V());
      const box = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.8, s.x), Math.max(0.8, s.y), Math.max(0.8, s.z)), new THREE.MeshBasicMaterial({ visible: false }));
      box.position.copy(c); holder.add(box);
      const y = kind === 'land' ? 0 : 1.1 + (i % 3) * 0.75;
      scene.add(holder);
      return { a, m, holder, box, r: Math.max(0.6, Math.max(s.x, s.z) * 0.6), home: V(0, y, 0), to: null, wait: 0.5 + i * 0.9, yaw: -0.5 + hash(i, 3, 3) * 0.9 + (i % 2 ? PI : 0), size, ph: i * 1.7, pop: 0 };
    }).filter(Boolean);
    seat(); aim();
  }
  const turn = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * Math.min(1, k);
  function move(o, i, t, dt) {
    const p = o.holder.position;
    o.pop = Math.min(1, o.pop + dt * 2.5);
    let walking = false;
    if (o === hot) { if (kind !== 'land') o.m.update(t + o.ph, dt, true); else o.m.update(t + o.ph, dt, false); } // stands still while you point at it
    else if (kind === 'land') {
      if (!o.to && (o.wait -= dt) < 0) o.to = V(o.home.x + (hash(t, i, 1) - 0.5) * 1.7, 0, o.home.z + (hash(t, i, 2) - 0.5) * 1);
      if (o.to) {
        const dx = o.to.x - p.x, dz = o.to.z - p.z, d = Math.hypot(dx, dz), step = dt * 0.42 * Math.sqrt(o.size);
        if (d < 0.05) { o.to = null; o.wait = 2 + hash(t, i, 3) * 4; } else {
          walking = true; const want = Math.atan2(-dz, dx); o.yaw = turn(o.yaw, want, dt * 3);
          const facing = Math.cos(want - o.yaw); if (facing > 0.5) { p.x += dx / d * step; p.z += dz / d * step; }
        }
      }
      else o.yaw = turn(o.yaw, Math.cos(o.yaw) > 0 ? -0.55 : 0.55 - PI, dt * 2); // stopped: turn a little towards you
      o.m.update(t + o.ph, dt, walking);
    } else { // swim or fly in slow loops
      const w = (kind === 'sky' ? 0.55 : 0.4) * (i % 2 ? -1 : 1), k = t * w + o.ph, rx = kind === 'sky' ? 1.5 : 1.2, rz = 0.8;
      p.set(o.home.x + Math.cos(k) * rx, o.home.y + Math.sin(t * 0.8 + o.ph) * 0.16, o.home.z + Math.sin(k) * rz);
      o.yaw = turn(o.yaw, Math.atan2(-Math.cos(k) * rz * w, -Math.sin(k) * rx * w), dt * 4);
      o.m.update(t + o.ph, dt, true);
    }
    o.holder.rotation.y = o.yaw;
    const e = 1 - (1 - o.pop) ** 3;
    o.holder.scale.setScalar(Math.max(0.001, e) * (o === hot ? 1.08 : 1));
  }

  // ---------- pointing ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function find(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(actors.map(o => o.box))[0];
    return hit ? actors.find(o => o.box === hit.object) : null;
  }
  function hover(o) { hot = o; canvas.style.cursor = o ? 'pointer' : ''; }
  let down = null;
  canvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType !== 'mouse') return; const o = find(e); hover(o); onHover(o?.a || null, e); });
  canvas.addEventListener('pointerleave', e => { hover(null); onHover(null, e); });
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const o = find(e); if (o) onPick(o.a); });

  // ---------- loop ----------
  let last = 0, t = 0, raf = 0, w = 0, h = 0;
  function fit() { // follow the size of the page
    const W = container.clientWidth, H = container.clientHeight;
    if (W !== w || H !== h) { const was = tall(); w = W; h = H; renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); if (tall() !== was) seat(); aim(); }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    smooth(now - last);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    fit();
    controls.update();
    place?.ticks.forEach(f => f(t, dt));
    actors.forEach((o, i) => move(o, i, t, dt));
    ring.visible = !!hot && kind === 'land';
    if (ring.visible) { ring.position.set(hot.holder.position.x, 0.03, hot.holder.position.z); ring.scale.setScalar(hot.r * (1 + Math.sin(t * 5) * 0.04)); }
    renderer.render(scene, camera);
  }
  // Gets the graphics card ready in the background, so the first frame of a place does not freeze the page.
  const prepare = () => Promise.race([renderer.compileAsync(scene, camera).catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  return {
    canvas, setPlace, setAnimals, prepare,
    async warmUp() { // once, while you are still looking at the Earth
      if (placeName) return;
      setPlace('savanna', 'land');
      await prepare();
      const m = await makeAnimal('wolf').catch(() => null); // ready-made animals bend with bones, which needs its own code on the graphics card
      if (m) { m.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); await renderer.compileAsync(m.root, camera, scene).catch(() => {}); }
      await quiet(3000);
      if (running) return;
      if (m) scene.add(m.root);
      fit(); renderer.render(scene, camera);
      if (m) scene.remove(m.root);
    },
    point(id) { hover(actors.find(o => o.a.id === id) || null); }, // highlight from outside, e.g. while pointing at a card
    run(on) { if (on === running) return; running = on; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } },
    get actors() { return actors; }, camera,
  };
}
