// Cute low-poly 3D animals for TerraDexx.
// Most animals are built by code from simple shapes (balls, tubes, cones, flat fins), each with a short recipe below,
// so any new species can get a model without 3D software. A few use free ready-made animated models (CC0, by
// Quaternius, see assets/models/CREDITS.md). Every model faces +x, stands on y = 0 and is about 1 unit tall or long.
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { quiet } from './smooth.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, S = Math.sin, C = Math.cos;
export const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, metalness: 0 });
const MAT2 = MAT.clone(); MAT2.side = THREE.DoubleSide; // thin parts: wings, fins, ears
const GLASS = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.25, transparent: true, opacity: 0.72,
  emissive: '#ffffff', emissiveIntensity: 0.18, side: THREE.DoubleSide, depthWrite: false });
const GLOW = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#9ff6ff', emissiveIntensity: 2.2, flatShading: true });

export function hash(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
const r3 = v => Math.round(v * 1000) / 1000;
const col = new THREE.Color();

// ---------- shapes ----------
const G = {
  ball: (d = 1) => new THREE.IcosahedronGeometry(1, d),
  tube: (r1, r2, len, seg = 6, hs = 1) => new THREE.CylinderGeometry(r1, r2, len, seg, hs),
  cone: (r, len, seg = 5) => new THREE.ConeGeometry(r, len, seg, 1),
  dome: (seg = 10) => new THREE.SphereGeometry(1, seg, 5, 0, PI * 2, 0, PI * 0.55),
  flat(pts, depth = 0.03) { // a flat plate from a 2D outline (x, y), centred on its thickness
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2); return g;
  },
};

// One mesh. Built in "animal space" (the coordinates of the whole animal), coloured one flat colour per triangle.
//   at/rot/size: placement; shape(v): bend the unit shape first; jitter: small random dents for a hand-made look;
//   color: '#hex' or fn(x, y, z) -> '#hex' (gets the triangle centre, so patterns like stripes line up across parts).
function part(geo, { at = [0, 0, 0], rot = [0, 0, 0], size = [1, 1, 1], color = '#ffffff', jitter = 0.05, shape = null, mat = MAT, shade = 0.045 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  const p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    if (shape) shape(v);
    if (jitter) {
      const a = r3(v.x), b = r3(v.y), c = r3(v.z);
      v.x += (hash(a, b, c) - 0.5) * jitter; v.y += (hash(b, c, a) - 0.5) * jitter; v.z += (hash(c, a, b) - 0.5) * jitter;
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...size)));
  const cols = new Float32Array(p.count * 3), m = V();
  for (let i = 0; i < p.count; i += 3) {
    m.set(0, 0, 0);
    for (let k = 0; k < 3; k++) m.add(v.fromBufferAttribute(p, i + k));
    m.multiplyScalar(1 / 3);
    col.set(typeof color === 'function' ? color(m.x, m.y, m.z) : color);
    const s = 1 + (hash(m.x * 9.1, m.y * 9.7, m.z * 9.3) - 0.5) * shade * 2;
    for (let k = 0; k < 3; k++) cols.set([col.r * s, col.g * s, col.b * s], (i + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, mat);
  mesh.castShadow = true;
  return mesh;
}

// A joint: a group at `pivot` (animal space) holding parts and other joints, so it can be rotated around that point.
function joint(pivot, ...kids) {
  const g = new THREE.Group();
  g.position.set(...pivot);
  for (const k of kids.flat()) { if (!k) continue; k.position.sub(g.position); g.add(k); }
  return g;
}

// Cute eyes: a dark ball with a white shine. Returns [left, right] joints (they blink by squashing).
function eyes(x, y, z, r, iris = '#15171c') {
  return [1, -1].map(sd => joint([x, y, z * sd],
    part(G.ball(1), { at: [x, y, z * sd], size: [r, r, r], color: iris, jitter: 0 }),
    part(G.ball(0), { at: [x + r * 0.55, y + r * 0.45, z * sd + r * 0.3 * sd], size: [r * 0.38, r * 0.38, r * 0.38], color: '#ffffff', jitter: 0, shade: 0 })));
}
// a tube from point a to point b
function stick(a, b, r1, r2, color, seg = 6, mat = MAT) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return part(G.tube(r2, r1, len, seg), { at: A.clone().add(B).multiplyScalar(0.5).toArray(), rot: [e.x, e.y, e.z], color, jitter: 0.03, mat });
}

// ---------- patterns ----------
const lerpHex = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
const stripes = (k, dark, light) => (x, y, z) => (S(x * k + S(y * 9) * 0.7 + y * k * 0.5) > 0.1 ? dark : light);
function patches(k, line, patch) { // giraffe-like cells (3D Voronoi)
  return (x, y, z) => {
    x *= k; y *= k; z *= k;
    let d1 = 9, d2 = 9; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) {
      const cx = X + i + hash(X + i, Y + j, Z + l), cy = Y + j + hash(Y + j, Z + l, X + i), cz = Z + l + hash(Z + l, X + i, Y + j);
      const d = Math.hypot(x - cx, y - cy, z - cz);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    return d2 - d1 < 0.16 ? line : patch;
  };
}

function spots(k, base, dark, belly) { // big cats: one dark spot in every cell, on a pale belly
  return (x, y, z) => {
    const X = Math.floor(x * k), Y = Math.floor(y * k), Z = Math.floor(z * k);
    let d = 9;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) {
      const a = X + i, b = Y + j, c = Z + l;
      d = Math.min(d, Math.hypot(x * k - a - 0.2 - hash(a, b, c) * 0.6, y * k - b - 0.2 - hash(b, c, a) * 0.6, z * k - c - 0.2 - hash(c, a, b) * 0.6));
    }
    return d < 0.36 ? dark : y < 0.48 ? belly : base;
  };
}

// ---------- body plans ----------
// Four-legged walker. o = sizes + colours; o.extra(add, P) adds species parts (mane, trunk, horns...).
function quad(o) {
  const { L, H, W } = o, lg = o.leg, by = lg.len + H * 0.3;
  const coat = o.coat || o.c;
  const hipY = by - H * 0.12;
  const parts = { head: [], neck: [], tail: [], body: [] };
  const add = (where, ...m) => parts[where].push(...m);
  parts.body.push(part(G.ball(o.detail ?? 2), { at: [0, by, 0], size: [L / 2, H / 2, W / 2], color: coat, shape: o.bodyShape, jitter: o.jitter ?? 0.06 }));
  // legs
  const legs = [[L * (lg.fx ?? 0.3), 1], [L * (lg.fx ?? 0.3), -1], [-L * (lg.bx ?? 0.3), 1], [-L * (lg.bx ?? 0.3), -1]].map(([x, sd]) => {
    const z = W * (lg.zs ?? 0.27) * sd, len = hipY;
    const legCol = o.legColor || coat;
    const c = (px, py, pz) => (py < (lg.hoofH ?? 0.07) ? (lg.hoof || '#3b3330') : typeof legCol === 'function' ? legCol(px, py, pz) : legCol);
    return joint([x, hipY, z],
      part(G.ball(1), { at: [x, hipY - lg.len * 0.12, z], size: [lg.r * 1.7, lg.len * 0.3, lg.r * 1.5], color: c }),
      part(G.tube(lg.r, lg.rb ?? lg.r * 0.8, len, 6, lg.hs ?? 3), { at: [x, len / 2, z], color: c }));
  });
  // neck + head
  const nk = o.neck, ang = (nk.ang * PI) / 180;
  const nb = [L * 0.36, by + H * 0.12, 0], ne = [nb[0] + C(ang) * nk.len, nb[1] + S(ang) * nk.len, 0];
  if (nk.len > 0.05) parts.neck.push(stick(nb, ne, nk.r * 1.25, nk.r, nk.color || coat, 7));
  const hd = o.head, hx = ne[0] + hd.r * 0.5, hy = ne[1] + (hd.up ?? 0);
  const P = { L, H, W, by, nb, ne, hx, hy, hr: hd.r, coat };
  add('head', part(G.ball(1), { at: [hx, hy, 0], size: [hd.r * (hd.len ?? 1), hd.r * (hd.h ?? 0.9), hd.r * 0.85], rot: [0, 0, hd.tilt ?? 0], color: hd.color || coat }));
  if (o.snout) {
    const sn = o.snout;
    add('head', part(G.ball(1), { at: [hx + hd.r * (hd.len ?? 1) * 0.75, hy - hd.r * (sn.down ?? 0.25), 0], size: [sn.len, sn.r, sn.r * 1.05], rot: [0, 0, sn.tilt ?? 0], color: sn.color || coat }));
    add('head', part(G.ball(0), { at: [hx + hd.r * (hd.len ?? 1) * 0.75 + sn.len * 0.9, hy - hd.r * (sn.down ?? 0.25) + sn.r * 0.35, 0], size: [sn.r * 0.35, sn.r * 0.3, sn.r * 0.45], color: o.nose || '#2c2422', jitter: 0 }));
  }
  const ey = eyes(hx + hd.r * (hd.len ?? 1) * 0.45, hy + hd.r * 0.22, hd.r * 0.62, hd.r * (o.eyeR ?? 0.16), o.iris);
  add('head', ...ey);
  // ears
  const er = o.ears;
  if (er) for (const sd of [1, -1]) {
    const ex = hx - hd.r * 0.15, ez = hd.r * 0.55 * sd, eyy = hy + hd.r * 0.7;
    if (er.kind === 'round') {
      add('head', part(G.ball(1), { at: [ex, eyy, ez], size: [er.size * 0.5, er.size, er.size], color: er.color || coat }));
    } else if (er.kind === 'point' || er.kind === 'tall') {
      add('head', part(G.cone(er.size * 0.45, er.size * (er.kind === 'tall' ? 3.2 : 1.7), 4), { at: [ex, eyy + er.size * 0.5, ez], rot: [0.35 * sd * -1, 0, er.lean ?? -0.15], size: [0.6, 1, 1], color: er.color || coat }));
    }
  }
  // tail
  if (o.tail) {
    const t = o.tail, ta = (t.ang * PI) / 180, tb = [-L * 0.47, by + H * 0.15, 0], te = [tb[0] - C(ta) * t.len, tb[1] + S(ta) * t.len, 0];
    parts.tail.push(stick(tb, te, t.r, t.r * 0.7, t.color || coat, 5));
    if (t.tuft) parts.tail.push(part(G.ball(1), { at: te, size: [t.r * 3, t.r * 4, t.r * 3], color: t.tuft, jitter: 0.15 }));
    P.tb = tb; P.te = te;
  }
  if (o.extra) o.extra(add, P);
  const head = joint([ne[0], ne[1], 0], parts.head);
  const neck = joint(nb, parts.neck, head);
  const tail = joint(P.tb || [-L / 2, by, 0], parts.tail);
  const body = joint([0, by, 0], parts.body, neck, tail);
  const root = new THREE.Group();
  root.add(body, ...legs);
  const pace = !!o.pace; // giraffes and elephants move both legs on one side together
  const off = pace ? [0, PI, 0, PI] : [0, PI, PI, 0];
  let ph = 0, blink = 0;
  return {
    root,
    update(t, dt, moving) {
      if (moving) ph += dt * (o.stride ?? 7);
      const a = moving ? (o.swing ?? 0.5) : 0;
      legs.forEach((lgj, i) => { lgj.rotation.z += ((moving ? S(ph + off[i]) * a : 0) - lgj.rotation.z) * Math.min(1, dt * 12); });
      body.position.y = by + (moving ? Math.abs(S(ph)) * H * 0.04 : S(t * 2) * H * 0.008);
      body.rotation.x = moving && o.waddle ? S(ph) * 0.06 : 0;
      neck.rotation.z = moving ? S(ph * 2) * 0.05 : S(t * 0.7) * 0.03;
      head.rotation.y = moving ? 0 : S(t * 0.45) * 0.35;
      tail.rotation.x = S(t * (moving ? 6 : 1.6)) * 0.35;
      tail.rotation.z = moving ? 0.1 : S(t * 0.9) * 0.08;
      if ((blink -= dt) < -2.6 - hash(t | 0, 1, 2) * 2) blink = 0.13;
      ey.forEach(e => { e.scale.y = blink > 0 ? 0.15 : 1; });
      o.anim?.(P, t, ph, moving);
    },
  };
}

// Swimmer (fish, whale, dolphin). The body is a stretched ball shaped by o.profile(u) (u = 0 tail .. 1 snout).
function swimmer(o) {
  const { L, H, W } = o, half = L / 2, by = o.y ?? H;
  const prof = o.profile || (u => (u < 0.62 ? 0.22 + 0.78 * S((u / 0.62) * PI / 2) : 1 - 0.42 * ((u - 0.62) / 0.38) ** 2));
  const shape = v => { const f = prof((v.x + 1) / 2); v.y *= f; v.z *= f; if (o.bend) o.bend(v); };
  const coat = o.coat || o.c, mat = o.glass ? GLASS : MAT;
  const front = [], back = [];
  // the body: front 60% is rigid, the tail end bends
  front.push(part(G.ball(o.detail ?? 2), { at: [0, by, 0], size: [half, H / 2, W / 2], shape, color: coat, mat, jitter: o.jitter ?? 0.04 }));
  const P = { L, H, W, by, half };
  const add = (where, ...m) => (where === 'tail' ? back : front).push(...m);
  const ey = eyes(half * (o.eyeX ?? 0.6), by + H * (o.eyeY ?? 0.08), W * (o.eyeZ ?? 0.3), H * (o.eyeR ?? 0.07));
  front.push(...ey);
  if (o.extra) o.extra(add, P);
  const tail = joint([-half * 0.78, by, 0], back);
  const body = joint([0, by, 0], front, tail);
  const root = new THREE.Group(); root.add(body);
  let ph = 0;
  const vert = o.flukes !== false && o.kind !== 'fish'; // whales and dolphins beat up and down, fish side to side
  return {
    root,
    update(t, dt, moving) {
      ph += dt * (moving ? (o.beat ?? 5) : 1.6);
      const a = moving ? 0.38 : 0.16;
      if (vert) { tail.rotation.z = S(ph) * a; body.rotation.z = -S(ph) * a * 0.12; } else { tail.rotation.y = S(ph) * a * 1.2; body.rotation.y = -S(ph) * a * 0.15; }
      body.position.y = by + S(t * 1.3) * H * 0.06;
      o.anim?.(P, t, ph, moving, body);
    },
  };
}

// Flying bird. Wings are flat plates on shoulder joints; o.wing = { span, chord, kind: 'broad' | 'pointed' | 'round', sweep }.
function wingOutline(w) {
  const s = w.span, c = w.chord, sw = w.sweep ?? 0;
  const k = (x, y) => [x - sw * (y / s) ** 2 * s, y];
  if (w.kind === 'broad') return [k(0.25 * c, 0), k(0.32 * c, 0.45 * s), k(0.18 * c, 0.86 * s), k(0.02 * c, s), k(-0.1 * c, 0.9 * s), k(-0.14 * c, 0.99 * s), k(-0.26 * c, 0.88 * s),
    k(-0.3 * c, 0.95 * s), k(-0.42 * c, 0.82 * s), k(-0.5 * c, 0.86 * s), k(-0.58 * c, 0.7 * s), k(-0.72 * c, 0.35 * s), k(-0.78 * c, 0)];
  if (w.kind === 'round') return [k(0.3 * c, 0), k(0.3 * c, 0.6 * s), k(0.05 * c, s), k(-0.25 * c, 0.85 * s), k(-0.55 * c, 0.4 * s), k(-0.6 * c, 0)];
  return [k(0.25 * c, 0), k(0.28 * c, 0.4 * s), k(0.1 * c, 0.8 * s), k(-0.15 * c, s), k(-0.3 * c, 0.75 * s), k(-0.55 * c, 0.35 * s), k(-0.7 * c, 0)];
}
function bird(o) {
  const { L, H, W } = o, by = o.y ?? 0.5, coat = o.coat || o.c;
  const parts = [];
  parts.push(part(G.ball(2), { at: [0, by, 0], size: [L / 2, H / 2, W / 2], color: coat, shape: v => { if (v.x < 0) { v.y *= 1 + v.x * 0.35; v.z *= 1 + v.x * 0.3; } } }));
  // neck + head
  const hd = o.head, hx = L * 0.42 + (o.neck?.len ?? 0), hy = by + H * 0.18 + (o.neck?.up ?? 0);
  if (o.neck) parts.push(stick([L * 0.3, by + H * 0.1, 0], [hx, hy, 0], o.neck.r * 1.2, o.neck.r, o.neck.color || coat, 6));
  parts.push(part(G.ball(1), { at: [hx, hy, 0], size: [hd.r * 1.1, hd.r, hd.r * 0.9], color: hd.color || coat }));
  const bk = o.beak;
  parts.push(part(G.cone(bk.r, bk.len, 5), { at: [hx + hd.r * 0.85 + bk.len / 2, hy - (bk.down ?? 0.15) * hd.r, 0], rot: [0, 0, -PI / 2 - (bk.droop ?? 0)], color: bk.color, jitter: 0.02 }));
  const ea = o.eyeAt || [0.45, 0.25, 0.62], ey = eyes(hx + hd.r * ea[0], hy + hd.r * ea[1], hd.r * ea[2], hd.r * (o.eyeR ?? 0.2));
  parts.push(...ey);
  // tail
  const tl = o.tail, tx = -L * 0.45;
  const tpts = tl.fork ? [[0, -tl.w * 0.3], [-tl.len, -tl.w], [-tl.len * 0.55, 0], [-tl.len, tl.w], [0, tl.w * 0.3]] : [[0, -tl.w * 0.35], [-tl.len, -tl.w], [-tl.len * 1.06, 0], [-tl.len, tl.w], [0, tl.w * 0.35]];
  const tail = joint([tx, by, 0], part(G.flat(tpts, 0.025), { at: [tx, by + H * 0.05, 0], rot: [PI / 2, 0, 0], color: tl.color || coat, mat: MAT2, jitter: 0.01 }));
  // feet tucked under
  if (o.feet) for (const sd of [1, -1]) parts.push(stick([-L * 0.05, by - H * 0.4, W * 0.18 * sd], [-L * 0.3, by - H * 0.52, W * 0.18 * sd], H * 0.05, H * 0.04, o.feet, 4));
  // wings
  const w = o.wing, sy = by + H * 0.22, sz = W * 0.35;
  const wingCol = (x, y, z) => { const f = (Math.abs(z) - sz) / w.span; return w.tip && f > (w.tipAt ?? 0.62) ? w.tip : w.bar && x < -w.chord * 0.35 ? w.bar : typeof w.color === 'function' ? w.color(x, y, z) : w.color; };
  const outline = wingOutline(w);
  const wings = [1, -1].map(sd => joint([L * 0.08, sy, sz * sd],
    part(G.flat(outline, 0.035), { at: [L * 0.08, sy, sz * sd], rot: [PI / 2 * sd, 0, 0], size: [1, 1, 1], color: wingCol, mat: MAT2, jitter: 0.012, shade: 0.06 })));
  if (o.extra) o.extra(p => parts.push(p), { L, H, W, by, hx, hy, hr: hd.r });
  const body = joint([0, by, 0], parts, tail, wings);
  const root = new THREE.Group(); root.add(body);
  let ph = 0;
  const hover = !!o.hover;
  return {
    root,
    update(t, dt, moving) {
      ph += dt * (moving ? (o.beat ?? 7) : 0);
      const flap = moving ? S(ph) * (o.flapAmp ?? 0.75) + 0.1 : 0.12 + S(t * 1.1) * 0.04;
      wings[0].rotation.x = -flap; wings[1].rotation.x = flap;
      if (hover) { wings.forEach((g, i) => { g.rotation.y = moving ? S(ph * 2) * 0.35 * (i ? -1 : 1) : 0; }); body.rotation.z = 0.5; }
      else body.rotation.z = moving ? 0.04 : S(t * 0.6) * 0.05;
      body.rotation.x = moving ? 0 : S(t * 0.5) * 0.12;
      body.position.y = by + (moving ? -S(ph) * H * 0.12 : S(t * 1.2) * H * 0.05);
      tail.rotation.z = S(t * 1.3) * 0.08;
      if (Math.floor(t * 0.37) !== Math.floor((t - dt) * 0.37)) ey.forEach(e => { e.scale.y = 0.15; setTimeout(() => { e.scale.y = 1; }, 120); });
    },
  };
}

// ---------- the recipes ----------
const belly = (top, bot, cut) => (x, y) => (y < cut ? bot : top);
const R = {
  lion: () => quad({
    L: 1.55, H: 0.72, W: 0.6, c: (x, y) => (y < 0.82 ? '#ecca8c' : '#d9a352'),
    leg: { len: 0.62, r: 0.1, rb: 0.085, hoof: '#c98f4a', hoofH: 0.05 },
    neck: { len: 0.25, ang: 38, r: 0.2 }, head: { r: 0.27, len: 1.1 }, snout: { len: 0.15, r: 0.13, color: '#f3dba7', down: 0.32 }, nose: '#6b3a2c',
    ears: { kind: 'round', size: 0.08 }, tail: { len: 0.75, r: 0.035, ang: -35, tuft: '#5b3519' },
    extra(add, P) { // the mane
      add('head', part(G.ball(1), { at: [P.hx - 0.1, P.hy - 0.02, 0], size: [0.3, 0.42, 0.42], color: '#8c4c1c', jitter: 0.22 }));
      add('head', part(G.ball(1), { at: [P.hx - 0.2, P.hy - 0.16, 0], size: [0.3, 0.34, 0.36], color: '#7a3f16', jitter: 0.22 }));
      add('neck', part(G.ball(1), { at: [P.nb[0], P.nb[1] - 0.05, 0], size: [0.3, 0.32, 0.32], color: '#8c4c1c', jitter: 0.22 }));
    },
  }),
  elephant: () => quad({
    L: 1.9, H: 1.25, W: 1.0, c: '#8f959b', detail: 2, pace: true, stride: 4.5, swing: 0.32,
    leg: { len: 0.82, r: 0.2, rb: 0.21, hoof: '#d9d2c3', hoofH: 0.06 },
    neck: { len: 0.16, ang: 15, r: 0.42 }, head: { r: 0.46, len: 1.0, h: 1.0 }, eyeR: 0.1,
    tail: { len: 0.6, r: 0.03, ang: -70, tuft: '#3d3f42' },
    extra(add, P) {
      for (const sd of [1, -1]) {
        add('head', part(G.ball(1), { at: [P.hx - 0.2, P.hy + 0.02, 0.4 * sd], size: [0.08, 0.5, 0.42], rot: [0, -0.35 * sd, 0.15], color: (x, y, z) => (Math.abs(z) < 0.43 ? '#b7a3a3' : '#8a9096'), mat: MAT2 }));
        add('head', part(G.cone(0.05, 0.42, 5), { at: [P.hx + 0.42, P.hy - 0.38, 0.18 * sd], rot: [0, 0, -2.2], color: '#f4ecd8', jitter: 0.01 }));
      }
      // trunk: a chain of tubes curving down
      let a = [P.hx + 0.42, P.hy - 0.05, 0], ang = -0.6, r = 0.13;
      for (let i = 0; i < 6; i++) {
        const b = [a[0] + C(ang) * 0.17, a[1] + S(ang) * 0.17, 0];
        add('head', stick(a, b, r, r * 0.85, '#8a9096', 6));
        a = b; ang -= 0.22; r *= 0.86;
      }
    },
  }),
  giraffe: () => {
    const coat = patches(7, '#f4e2bb', '#c47c32');
    return quad({
      L: 1.25, H: 0.72, W: 0.5, c: coat, detail: 3, pace: true, stride: 5, swing: 0.4,
      legColor: (x, y, z) => (y < 0.55 ? '#f1dfba' : coat(x, y, z)),
      leg: { len: 1.4, r: 0.07, rb: 0.055, hoof: '#3a2c22', hoofH: 0.05, zs: 0.24 },
      neck: { len: 1.45, ang: 68, r: 0.11, color: coat }, head: { r: 0.15, len: 1.6, tilt: -0.3, color: '#d79a55' }, snout: { len: 0.12, r: 0.08, color: '#e9c590', down: 0.45, tilt: -0.3 },
      ears: { kind: 'point', size: 0.07, lean: -0.9 }, tail: { len: 0.6, r: 0.025, ang: -75, tuft: '#2f241c' },
      extra(add, P) {
        for (const sd of [1, -1]) add('head', stick([P.hx - 0.06, P.hy + 0.1, 0.05 * sd], [P.hx - 0.1, P.hy + 0.25, 0.06 * sd], 0.022, 0.02, '#c98e4f', 5),
          part(G.ball(0), { at: [P.hx - 0.1, P.hy + 0.26, 0.06 * sd], size: [0.035, 0.035, 0.035], color: '#3a2c22', jitter: 0 }));
        add('neck', stick([P.nb[0] - 0.06, P.nb[1] + 0.08, 0], [P.ne[0] - 0.07, P.ne[1] - 0.02, 0], 0.035, 0.03, '#7a4a22', 4));
      },
    });
  },
  zebra: () => {
    const st = stripes(13, '#1f1f22', '#f4f1e8');
    return quad({
      L: 1.45, H: 0.72, W: 0.5, c: st, detail: 4, legColor: (x, y) => (y > 0.45 ? st(x, y, 0) : S(y * 30) > 0 ? '#1f1f22' : '#f4f1e8'),
      leg: { len: 0.72, r: 0.075, rb: 0.055, hoof: '#1a1a1a', hoofH: 0.05, hs: 10 },
      neck: { len: 0.55, ang: 52, r: 0.15, color: st }, head: { r: 0.18, len: 1.75, tilt: -0.45, color: st }, snout: { len: 0.13, r: 0.11, color: '#26262a', down: 0.55, tilt: -0.45 },
      ears: { kind: 'point', size: 0.09 }, tail: { len: 0.5, r: 0.03, ang: -65, tuft: '#1f1f22' },
      extra(add, P) { add('neck', stick([P.nb[0] - 0.04, P.nb[1] + 0.12, 0], [P.ne[0] - 0.08, P.ne[1] + 0.08, 0], 0.05, 0.04, stripes(60, '#1f1f22', '#f4f1e8'), 4)); },
    });
  },
  panda: () => quad({
    L: 1.2, H: 0.85, W: 0.85, c: (x, y) => (x > 0.06 && x < 0.34 ? '#26262b' : '#f6f4ee'), stride: 4.5, swing: 0.35, waddle: true,
    legColor: '#26262b', leg: { len: 0.36, r: 0.16, rb: 0.15, hoof: '#1c1c20', hoofH: 0.04, zs: 0.3 },
    neck: { len: 0.1, ang: 15, r: 0.36 }, head: { r: 0.38, len: 1.0, h: 0.92, color: '#f8f6f0' }, snout: { len: 0.13, r: 0.12, color: '#f2efe6', down: 0.35 }, nose: '#1c1c20', eyeR: 0.1,
    ears: { kind: 'round', size: 0.12, color: '#26262b' }, tail: { len: 0.1, r: 0.05, ang: -20, color: '#f6f4ee' },
    extra(add, P) { for (const sd of [1, -1]) add('head', part(G.ball(1), { at: [P.hx + 0.2, P.hy + 0.06, 0.2 * sd], size: [0.06, 0.12, 0.09], rot: [0.5 * sd, 0, 0.3], color: '#26262b', jitter: 0.02 })); },
  }),
  kangaroo: () => kangaroo(),
  tiger: () => {
    const O = '#e2862f', K = '#2b1c14', W = '#f8f0e0';
    const coat = (x, y, z) => (S(x * 25 + S(y * 9 + (z > 0 ? 0 : 1.3)) * 1.2) > 0.62 ? K : y < 0.56 ? W : O);
    return quad({
      L: 1.6, H: 0.62, W: 0.54, c: coat, detail: 9, jitter: 0.03, stride: 6,
      leg: { len: 0.52, r: 0.105, rb: 0.09, hoof: W, hoofH: 0.06, hs: 6 }, legColor: (x, y) => (S(y * 34) > 0.6 && y > 0.22 ? K : O),
      neck: { len: 0.24, ang: 26, r: 0.2, color: coat }, head: { r: 0.26, len: 1.05, color: O }, snout: { len: 0.13, r: 0.125, color: W, down: 0.36 }, nose: '#c9705f',
      ears: { kind: 'round', size: 0.08, color: K }, tail: { len: 0.72, r: 0.045, ang: -28, color: O },
      extra(add, P) {
        add('tail', part(G.ball(1), { at: P.te, size: [0.06, 0.045, 0.04], rot: [0, 0, 0.5], color: K, jitter: 0.02 }));
        for (const sd of [1, -1]) {
          add('head', part(G.ball(1), { at: [P.hx + 0.02, P.hy - 0.1, 0.17 * sd], size: [0.13, 0.12, 0.08], color: W, jitter: 0.05 })); // cheeks
          add('head', part(G.ball(1), { at: [P.hx + 0.14, P.hy + 0.125, 0.1 * sd], size: [0.045, 0.028, 0.045], color: W, jitter: 0 })); // white above the eyes
          add('head', part(G.ball(0), { at: [P.hx - 0.13, P.hy + 0.19, 0.16 * sd], size: [0.012, 0.022, 0.022], color: W, jitter: 0 })); // the white spot behind each ear
          for (const [a, b] of [[0, 0.02], [-0.08, -0.04]]) add('head', stick([P.hx + a, P.hy + b, 0.225 * sd], [P.hx + a - 0.03, P.hy + b - 0.11, 0.215 * sd], 0.016, 0.01, K, 4));
        }
        for (const [a, w] of [[0.1, 0.05], [0.03, 0.08], [-0.05, 0.1]]) add('head', stick([P.hx + a, P.hy + 0.225 - Math.abs(a) * 0.35, -w], [P.hx + a, P.hy + 0.225 - Math.abs(a) * 0.35, w], 0.016, 0.016, K, 4)); // forehead
        for (let i = 1; i < 5; i++) { const k = i / 5, x = P.tb[0] + (P.te[0] - P.tb[0]) * k, y = P.tb[1] + (P.te[1] - P.tb[1]) * k; add('tail', stick([x, y, 0], [x - 0.05, y - 0.027, 0], 0.05 - k * 0.008, 0.049 - k * 0.008, K, 6)); }
      },
    });
  },
  polarbear: () => quad({
    L: 1.62, H: 0.86, W: 0.74, c: (x, y, z) => (hash(x * 9, y * 9, z * 9) > 0.7 ? '#e9e1cb' : '#f6f2e6'), detail: 3, stride: 4.5, swing: 0.36, waddle: true,
    legColor: '#f0ead9', leg: { len: 0.52, r: 0.16, rb: 0.155, hoof: '#ddd4bd', hoofH: 0.05, zs: 0.28 },
    neck: { len: 0.36, ang: 14, r: 0.24, color: '#f6f2e6' }, head: { r: 0.23, len: 1.2, h: 0.88, color: '#f8f5ea' }, snout: { len: 0.17, r: 0.115, color: '#f1ebda', down: 0.28 }, nose: '#1b1b1f', eyeR: 0.12,
    ears: { kind: 'round', size: 0.065, color: '#e6dec8' }, tail: { len: 0.1, r: 0.06, ang: -30 },
  }),
  jaguar: () => {
    const coat = spots(6.2, '#dca04a', '#33241a', '#f1d8a6');
    return quad({
      L: 1.5, H: 0.6, W: 0.54, c: coat, detail: 4, stride: 6.5,
      leg: { len: 0.5, r: 0.1, rb: 0.085, hoof: '#e9c27c', hoofH: 0.05, hs: 6 }, legColor: spots(9, '#dca04a', '#33241a', '#dca04a'),
      neck: { len: 0.24, ang: 22, r: 0.19, color: coat }, head: { r: 0.24, len: 1.1, color: '#dca04a' }, snout: { len: 0.13, r: 0.12, color: '#f5e2b8', down: 0.34 }, nose: '#8a4a3c',
      ears: { kind: 'round', size: 0.075, color: '#4a3524' }, tail: { len: 0.62, r: 0.045, ang: -32, color: spots(9, '#dca04a', '#33241a', '#dca04a'), tuft: '#33241a' },
      extra(add, P) { // small dots on the forehead and cheeks
        for (const [a, b] of [[0.02, 0], [-0.06, 0.09], [-0.06, -0.09], [0.07, 0.07], [0.07, -0.07]]) add('head', part(G.ball(0), { at: [P.hx + a, P.hy + 0.2, b], size: [0.028, 0.014, 0.022], color: '#33241a', jitter: 0 }));
        for (const sd of [1, -1]) add('head', part(G.ball(0), { at: [P.hx - 0.02, P.hy - 0.02, 0.2 * sd], size: [0.03, 0.03, 0.012], color: '#33241a', jitter: 0 }));
      },
    });
  },
  sloth: () => quad({
    L: 1.0, H: 0.52, W: 0.54, stride: 1.6, swing: 0.28, detail: 3,
    c: (x, y, z) => (y > 0.72 && hash(x * 9, 1, z * 9) > 0.55 ? '#8f9a68' : hash(x * 14, y * 14, z * 14) > 0.6 ? '#8d7a5f' : '#a5916f'),
    leg: { len: 0.4, r: 0.1, rb: 0.085, hoof: '#efe4c8', hoofH: 0.06, zs: 0.34, fx: 0.36, bx: 0.34 },
    neck: { len: 0.12, ang: 40, r: 0.18 }, head: { r: 0.25, len: 0.95, h: 0.95, color: (x, y) => (x > 0.62 ? '#dfcda8' : '#a5916f') }, snout: { len: 0.07, r: 0.09, color: '#cdb88f', down: 0.2 }, eyeR: 0.13,
    tail: { len: 0.05, r: 0.05, ang: 0 },
    extra(add, P) {
      for (const sd of [1, -1]) {
        add('head', part(G.ball(1), { at: [P.hx + 0.13, P.hy + 0.03, 0.15 * sd], size: [0.07, 0.055, 0.11], rot: [0.5 * sd, 0.5 * sd, 0], color: '#4a392b', jitter: 0.02 })); // the dark eye mask
        add('head', stick([P.hx + 0.23, P.hy - 0.13, 0.02 * sd], [P.hx + 0.16, P.hy - 0.08, 0.14 * sd], 0.012, 0.01, '#4a392b', 4)); // the smile
      }
    },
  }),
  llama: () => {
    const wool = (x, y, z) => (x < 0.02 && y > 0.78 || (x > 0.2 && x < 0.36 && y > 0.95) ? '#b98a5e' : hash(x * 12, y * 12, z * 12) > 0.6 ? '#e4d6bf' : '#f3eadb');
    return quad({
      L: 1.2, H: 0.76, W: 0.64, c: wool, detail: 3, legColor: '#f0e6d5',
      leg: { len: 0.66, r: 0.09, rb: 0.06, hoof: '#4a3c33', hoofH: 0.06 },
      neck: { len: 0.72, ang: 76, r: 0.15, color: '#f3eadb' }, head: { r: 0.16, len: 1.35, color: '#f3eadb' }, snout: { len: 0.12, r: 0.09, color: '#dcc9ae', down: 0.3 }, nose: '#4a3a30', eyeR: 0.2,
      ears: { kind: 'tall', size: 0.075, color: '#b98a5e', lean: 0.05 }, tail: { len: 0.14, r: 0.08, ang: 25, color: '#b98a5e' },
      extra(add, P) { // fluffy wool on the chest and head
        add('neck', part(G.ball(1), { at: [P.nb[0] + 0.02, P.nb[1] + 0.02, 0], size: [0.26, 0.3, 0.26], color: '#f3eadb', jitter: 0.14 }));
        add('head', part(G.ball(1), { at: [P.hx - 0.05, P.hy + 0.13, 0], size: [0.11, 0.08, 0.1], color: '#efe4d0', jitter: 0.15 }));
      },
    });
  },
  lemur: () => quad({
    L: 0.86, H: 0.42, W: 0.38, c: (x, y) => (y < 0.5 ? '#f1efe9' : '#a19f9c'), iris: '#f09a2c', stride: 8,
    legColor: '#a9a7a4', leg: { len: 0.44, r: 0.065, rb: 0.05, hoof: '#2e2e32', hoofH: 0.06 },
    neck: { len: 0.14, ang: 45, r: 0.12 }, head: { r: 0.2, len: 1, color: (x, y) => (y > 1.0 ? '#8a8886' : '#f5f3ee') }, snout: { len: 0.13, r: 0.07, color: '#2a2a2e', down: 0.25 }, eyeR: 0.2,
    ears: { kind: 'point', size: 0.12, color: '#f5f3ee' }, tail: { len: 0.02, r: 0.05, ang: 60 },
    extra(add, P) {
      for (const sd of [1, -1]) add('head', part(G.ball(1), { at: [P.hx + 0.07, P.hy + 0.04, 0.12 * sd], size: [0.06, 0.065, 0.055], color: '#2a2a2e', jitter: 0.02 }));
      let a = [...P.tb], ang = 2.5; // the long ringed tail, held up high
      for (let i = 0; i < 13; i++) {
        const b = [a[0] + C(ang) * 0.1, a[1] + S(ang) * 0.1, 0];
        add('tail', stick(a, b, 0.055, 0.058, i % 2 ? '#26262a' : '#f3f0ea', 6));
        a = b; ang -= i < 4 ? 0.22 : 0.16;
      }
    },
  }),
  gorilla: () => ape({
    sh: 1.02, hh: 0.62, r: [0.56, 0.42, 0.46], c: (x, y, z) => (x < 0.05 && y > 0.88 ? '#9a9ca6' : hash(x * 11, y * 11, z * 11) > 0.6 ? '#3b3b43' : '#46464f'),
    fur: '#42424a', skin: '#2b2a30', arm: 0.145, leg: 0.15, head: 0.25,
    extra(add, hx, hy) {
      add(part(G.ball(1), { at: [hx - 0.08, hy + 0.17, 0], size: [0.2, 0.2, 0.17], color: '#46464f', jitter: 0.05 })); // the crest
      add(part(G.ball(1), { at: [hx + 0.14, hy + 0.1, 0], size: [0.1, 0.045, 0.19], color: '#2f2e35', jitter: 0.02 })); // the brow
      add(part(G.ball(1), { at: [hx + 0.17, hy - 0.09, 0], size: [0.13, 0.12, 0.15], color: '#38363d', jitter: 0.03 }));
      for (const sd of [1, -1]) add(part(G.ball(0), { at: [hx + 0.29, hy - 0.03, 0.04 * sd], size: [0.02, 0.025, 0.03], color: '#17161a', jitter: 0 }), part(G.ball(1), { at: [hx - 0.04, hy + 0.02, 0.24 * sd], size: [0.035, 0.06, 0.03], color: '#2b2a30', jitter: 0 }));
    },
  }),
  orangutan: () => ape({
    sh: 0.88, hh: 0.56, r: [0.5, 0.38, 0.42], c: (x, y, z) => (hash(x * 11, y * 11, z * 11) > 0.55 ? '#b3551f' : '#cd6a30'), shaggy: 0.13,
    fur: '#cd6a30', skin: '#6b4a42', arm: 0.12, leg: 0.12, head: 0.24, iris: '#3a2318', stride: 3.2,
    extra(add, hx, hy) {
      for (const sd of [1, -1]) add(part(G.ball(1), { at: [hx + 0.06, hy - 0.01, 0.2 * sd], size: [0.06, 0.2, 0.13], rot: [0, 0.45 * sd, 0], color: '#5f423c', jitter: 0.03 })); // cheek pads
      add(part(G.ball(1), { at: [hx + 0.1, hy, 0], size: [0.14, 0.19, 0.17], color: '#76534a', jitter: 0.02 }));
      add(part(G.ball(1), { at: [hx + 0.2, hy - 0.1, 0], size: [0.11, 0.1, 0.13], color: '#a57f6c', jitter: 0.03 }));
      add(part(G.cone(0.13, 0.24, 6), { at: [hx + 0.12, hy - 0.28, 0], rot: [PI, 0, 0], color: '#df8444', jitter: 0.06 })); // the beard
      add(part(G.ball(1), { at: [hx - 0.02, hy + 0.2, 0], size: [0.19, 0.1, 0.19], color: '#b3551f', jitter: 0.14 }));
      for (const sd of [1, -1]) add(part(G.ball(0), { at: [hx + 0.3, hy - 0.06, 0.03 * sd], size: [0.015, 0.018, 0.018], color: '#3a2620', jitter: 0 }));
    },
  }),
  penguin: () => penguin(),
  dolphin: () => swimmer({
    L: 2.1, H: 0.5, W: 0.48, c: (x, y) => (y < 0.42 ? '#e1e8ee' : '#7f95a8'), y: 0.5, eyeX: 0.62, eyeY: 0.02, eyeZ: 0.34,
    extra(add, P) {
      add('body', part(G.ball(1), { at: [P.half + 0.06, P.by - 0.06, 0], size: [0.16, 0.06, 0.07], color: '#8ea2b3' }));
      add('body', part(G.flat([[0.2, 0], [-0.05, 0.32], [-0.18, 0.3], [-0.12, 0]], 0.04), { at: [-0.1, P.by + 0.2, 0], color: '#6e8396', mat: MAT2 }));
      for (const sd of [1, -1]) add('body', part(G.flat([[0.1, 0], [-0.25, 0.22], [-0.12, 0]], 0.03), { at: [0.45, P.by - 0.1, 0.18 * sd], rot: [PI / 2 * sd + 0.5 * sd, 0, 0], color: '#6e8396', mat: MAT2 }));
      add('tail', part(G.flat([[0, 0], [-0.32, 0.36], [-0.22, 0.04], [-0.32, -0.36]].map(([a, b]) => [a, b]), 0.03), { at: [-P.half * 0.92, P.by, 0], rot: [PI / 2, 0, 0], color: '#6e8396', mat: MAT2 }));
    },
  }),
  spermwhale: () => swimmer({
    L: 3, H: 0.8, W: 0.68, c: '#5c636b', y: 0.6, eyeX: 0.32, eyeY: -0.12, eyeZ: 0.42, eyeR: 0.05, beat: 3,
    profile: u => (u > 0.42 ? 1 : 0.28 + 0.72 * (u / 0.42) ** 0.75),
    bend: v => { if (v.x > 0.3) { v.y = Math.max(v.y, -0.55); } },
    extra(add, P) {
      add('body', part(G.ball(1), { at: [0.9, P.by - 0.3, 0], size: [0.55, 0.06, 0.12], color: '#d9d3c8' }));
      add('body', part(G.ball(1), { at: [-0.35, P.by + 0.3, 0], size: [0.2, 0.08, 0.1], color: '#545b63' }));
      for (const sd of [1, -1]) add('body', part(G.flat([[0.08, 0], [-0.2, 0.18], [-0.12, 0]], 0.03), { at: [0.6, P.by - 0.22, 0.3 * sd], rot: [PI / 2 * sd + 0.6 * sd, 0, 0], color: '#4c535a', mat: MAT2 }));
      add('tail', part(G.flat([[0, 0], [-0.4, 0.5], [-0.3, 0.05], [-0.4, -0.5]], 0.04), { at: [-P.half * 0.9, P.by, 0], rot: [PI / 2, 0, 0], color: '#4c535a', mat: MAT2 }));
    },
  }),
  humpback: () => swimmer({
    L: 2.8, H: 0.74, W: 0.7, y: 0.6, eyeX: 0.46, eyeY: -0.1, eyeZ: 0.42, eyeR: 0.05, beat: 3, detail: 4,
    c: (x, y, z) => (y < 0.5 && x > -0.35 ? (S(z * 46) > -0.2 ? '#e6e4dc' : '#8b949b') : '#414d59'), // the grooves under the chin
    profile: u => (u < 0.55 ? 0.2 + 0.8 * S((u / 0.55) * PI / 2) : 1 - 0.5 * ((u - 0.55) / 0.45) ** 2.4),
    extra(add, P) {
      add('body', part(G.flat([[0.16, 0], [-0.1, 0.13], [-0.16, 0.1], [-0.2, 0]], 0.06), { at: [-0.45, P.by + 0.27, 0], color: '#3a454f', mat: MAT2 }));
      for (const sd of [1, -1]) { // very long flippers with a bumpy front edge
        const f = part(G.flat([[0.12, 0], [0.13, 0.2], [0.07, 0.42], [0.06, 0.62], [-0.06, 0.92], [-0.16, 0.8], [-0.14, 0.4], [-0.12, 0]], 0.04), { at: [0.5, P.by - 0.16, 0.26 * sd], rot: [PI / 2 * sd + 0.45 * sd, 0, 0], color: (x, y, z) => (Math.abs(z) > 0.42 ? '#eeece4' : '#56626d'), mat: MAT2 });
        add('body', f);
      }
      for (const [x, a] of [[1.24, 0], [1.14, 0.45], [1.14, -0.45], [1.0, 0], [0.88, 0.35], [0.88, -0.35], [1.18, 1.3], [1.18, -1.3], [1.04, 1.4], [1.04, -1.4]]) {
        const k = Math.sqrt(1 - (x / P.half) ** 2) * (1 - 0.5 * ((x / P.half - 0.1) / 0.9) ** 2.4) * 0.97; // on the skin
        add('body', part(G.ball(0), { at: [x, P.by + C(a) * k * P.H / 2, S(a) * k * P.W / 2], size: [0.034, 0.026, 0.034], color: '#5f6d79', jitter: 0 })); // knobs on the head
      }
      add('tail', part(G.flat([[0.08, 0.05], [-0.18, 0.55], [-0.36, 0.62], [-0.26, 0.3], [-0.24, 0], [-0.26, -0.3], [-0.36, -0.62], [-0.18, -0.55], [0.08, -0.05]], 0.05), { at: [-P.half * 0.92, P.by, 0], rot: [PI / 2, 0, 0], color: '#3a454f', mat: MAT2 }));
    },
  }),
  shark: () => swimmer({
    L: 2.3, H: 0.62, W: 0.5, y: 0.6, kind: 'fish', detail: 4, eyeX: 0.66, eyeY: 0.06, eyeZ: 0.3, eyeR: 0.05, beat: 4,
    c: (x, y) => (y < 0.55 ? '#f3f4f1' : '#7a8893'),
    profile: u => (u < 0.55 ? 0.14 + 0.86 * S((u / 0.55) * PI / 2) : 1 - 0.55 * ((u - 0.55) / 0.45) ** 1.8),
    extra(add, P) {
      const g = '#6f7d88';
      add('body', part(G.flat([[0.2, 0], [-0.12, 0.36], [-0.2, 0.36], [-0.17, 0]], 0.045), { at: [0.05, P.by + 0.27, 0], color: g, mat: MAT2 }));
      add('body', part(G.flat([[0.05, 0], [-0.06, 0.08], [-0.07, 0]], 0.03), { at: [-0.68, P.by + 0.15, 0], color: g, mat: MAT2 }));
      for (const sd of [1, -1]) {
        add('body', part(G.flat([[0.18, 0], [-0.22, 0.52], [-0.3, 0.5], [-0.14, 0]], 0.035), { at: [0.38, P.by - 0.12, 0.18 * sd], rot: [PI / 2 * sd + 0.35 * sd, 0, 0], color: g, mat: MAT2 }));
        for (let i = 0; i < 4; i++) add('body', stick([0.52 - i * 0.05, P.by + 0.07, 0.238 * sd], [0.5 - i * 0.05, P.by - 0.09, 0.235 * sd], 0.008, 0.008, '#4e5a64', 4)); // gills
        add('body', stick([1.0, P.by - 0.075, 0.03 * sd], [0.76, P.by - 0.12, 0.165 * sd], 0.009, 0.007, '#5b6770', 4)); // the mouth
      }
      add('tail', part(G.flat([[0.1, 0.05], [-0.22, 0.48], [-0.32, 0.5], [-0.2, 0.06], [-0.28, -0.32], [-0.18, -0.3], [0.1, -0.05]], 0.04), { at: [-P.half * 0.93, P.by, 0], color: g, mat: MAT2 }));
    },
  }),
  clownfish: () => {
    const O = '#f27a1f', K = '#1d1a1c', W = '#fbfaf5', at = [0.26, -0.06, -0.41];
    const coat = x => { for (const b of at) { const d = Math.abs(x - b); if (d < 0.055) return W; if (d < 0.085) return K; } return O; };
    const fin = (pts, o) => part(G.flat(pts, 0.025), { color: O, mat: MAT2, jitter: 0.01, ...o });
    return swimmer({
      L: 1.15, H: 0.6, W: 0.32, y: 0.5, kind: 'fish', detail: 14, jitter: 0.012, c: coat, eyeX: 0.72, eyeY: 0.12, eyeZ: 0.3, eyeR: 0.07, beat: 7,
      profile: u => (u < 0.55 ? 0.34 + 0.66 * S((u / 0.55) * PI / 2) : 1 - 0.42 * ((u - 0.55) / 0.45) ** 2),
      extra(add, P) {
        add('body', fin([[0.22, -0.04], [0.14, 0.13], [0, 0.12], [-0.08, 0.08], [-0.2, 0.17], [-0.34, 0.1], [-0.36, -0.05]], { at: [0, P.by + 0.27, 0] }));
        add('body', fin([[0.02, 0.04], [-0.14, -0.13], [-0.28, -0.1], [-0.3, 0.05]], { at: [-0.05, P.by - 0.27, 0] }));
        for (const sd of [1, -1]) {
          add('body', fin([[0, 0.05], [-0.16, 0.13], [-0.24, 0], [-0.16, -0.12], [0, -0.05]], { at: [0.13, P.by - 0.06, 0.15 * sd], rot: [0, 0.6 * sd, 0], color: x => (x < -0.05 ? K : O) }));
          add('body', fin([[0.04, 0], [-0.08, -0.2], [-0.16, -0.14], [-0.08, 0]], { at: [0.14, P.by - 0.26, 0.06 * sd], rot: [0.3 * sd, 0, 0] }));
        }
        add('tail', fin([[0.06, 0.08], [-0.16, 0.2], [-0.27, 0.1], [-0.29, 0], [-0.27, -0.1], [-0.16, -0.2], [0.06, -0.08]], { at: [-P.half * 0.95, P.by, 0], color: x => (x < -0.75 ? K : O) }));
      },
    });
  },
  octopus: () => octopus(),
  seaturtle: () => turtle({ shell: patches(4.6, '#cdb67c', '#6f5c34'), skin: '#5f6d48', edge: '#dcd3a2', under: '#efe6bd' }),
  leatherback: () => turtle(),
  jelly: () => jelly(),
  dumbo: () => dumbo(),
  angler: () => swimmer({
    L: 1.1, H: 0.8, W: 0.66, c: '#3e3236', kind: 'fish', y: 0.55, eyeX: 0.5, eyeY: 0.22, eyeZ: 0.26, eyeR: 0.05,
    profile: u => (u < 0.5 ? 0.25 + 0.75 * S((u / 0.5) * PI / 2) : 1 - 0.1 * ((u - 0.5) / 0.5) ** 2),
    extra(add, P) {
      add('body', part(G.ball(1), { at: [P.half * 0.82, P.by - 0.06, 0], size: [0.12, 0.2, 0.24], color: '#7a1f2b' }));
      for (let i = 0; i < 9; i++) {
        const a = -0.9 + (i / 8) * 1.8;
        add('body', part(G.cone(0.025, 0.12, 4), { at: [P.half * 0.92, P.by + 0.12, S(a) * 0.2], rot: [0, 0, PI], color: '#f4f0e6', jitter: 0 }));
        add('body', part(G.cone(0.025, 0.14, 4), { at: [P.half * 0.95, P.by - 0.24, S(a) * 0.22], color: '#f4f0e6', jitter: 0 }));
      }
      // the glowing lure
      const pts = [[0.15, P.by + 0.38], [0.35, P.by + 0.62], [0.6, P.by + 0.66], [0.72, P.by + 0.52]];
      for (let i = 0; i < 3; i++) add('body', stick([...pts[i], 0], [...pts[i + 1], 0], 0.018, 0.014, '#5a4a4e', 4));
      const bulb = part(G.ball(1), { at: [0.74, P.by + 0.46, 0], size: [0.06, 0.06, 0.06], mat: GLOW, jitter: 0 });
      add('body', bulb);
      const light = new THREE.PointLight('#9ff6ff', 1.2, 1.4); light.position.set(0.74, P.by + 0.46, 0); add('body', light);
      add('tail', part(G.flat([[0, 0], [-0.3, 0.24], [-0.26, -0.24]], 0.03), { at: [-P.half * 0.9, P.by, 0], color: '#2f2629', mat: MAT2 }));
      for (const sd of [1, -1]) add('body', part(G.flat([[0, 0], [-0.18, 0.12], [-0.16, -0.08]], 0.02), { at: [0.05, P.by - 0.1, 0.32 * sd], rot: [0, 0.6 * sd, 0], color: '#2f2629', mat: MAT2 }));
    },
    anim(P, t) { /* lure light pulses */ },
  }),
  snailfish: () => swimmer({
    L: 1.4, H: 0.42, W: 0.34, c: (x, y) => (y < 0.42 ? '#f6e2de' : '#efcdc6'), kind: 'fish', y: 0.5, glass: true, eyeX: 0.7, eyeY: 0.1, eyeZ: 0.3, eyeR: 0.08,
    profile: u => (u < 0.55 ? 0.12 + 0.88 * (u / 0.55) ** 0.8 : 1 - 0.25 * ((u - 0.55) / 0.45) ** 2),
    extra(add, P) {
      add('tail', part(G.flat([[0.35, 0], [-0.55, 0.12], [-0.6, 0], [-0.55, -0.12], [0.35, 0]], 0.015), { at: [-0.1, P.by, 0], color: '#f2d6d0', mat: GLASS, jitter: 0 }));
      add('body', part(G.flat([[0.5, 0], [-0.2, 0.14], [-0.3, 0]], 0.015), { at: [0, P.by + 0.14, 0], color: '#f2d6d0', mat: GLASS, jitter: 0 }));
    },
  }),
  hummingbird: () => bird({
    L: 0.5, H: 0.26, W: 0.24, y: 0.6, c: (x, y) => (y < 0.54 ? '#eef0e8' : '#4f9a5c'), hover: true, beat: 34, flapAmp: 0.9,
    head: { r: 0.11, color: (x, y) => (y < 0.67 ? '#c8243b' : '#4f9a5c') }, beak: { r: 0.012, len: 0.24, color: '#1f2125', down: 0.05 },
    tail: { len: 0.16, w: 0.08, color: '#3e6b48' },
    wing: { span: 0.42, chord: 0.16, kind: 'pointed', sweep: 0.08, color: '#6d7c73' },
  }),
  barnowl: () => bird({
    L: 0.62, H: 0.36, W: 0.36, y: 0.6, beat: 5, flapAmp: 0.65, eyeR: 0.15, eyeAt: [0.98, 0.1, 0.34],
    c: (x, y, z) => (y < 0.62 ? '#fbf6ea' : hash(x * 15, y * 15, z * 15) > 0.72 ? '#a9a39a' : '#d9a55c'), feet: '#f0e7d3',
    head: { r: 0.19, color: (x, y) => (x < 0.3 ? '#d3a05a' : '#fdfaf2') }, beak: { r: 0.022, len: 0.07, color: '#e9cfae', down: 0.25, droop: 1.0 },
    tail: { len: 0.17, w: 0.12, color: '#e0b878' },
    wing: { span: 0.82, chord: 0.36, kind: 'round', color: (x, y, z) => (hash(x * 12, 1, z * 12) > 0.76 ? '#a9a39a' : '#dcac66'), bar: '#c08d4c' },
    extra(add, P) { // the heart-shaped face: two pale discs with a brown rim
      for (const sd of [1, -1]) {
        add(part(G.ball(2), { at: [P.hx + 0.1, P.hy + 0.02, 0.075 * sd], size: [0.075, 0.15, 0.115], rot: [0.25 * sd, 0, 0], color: '#b57c3c', jitter: 0 }));
        add(part(G.ball(2), { at: [P.hx + 0.122, P.hy + 0.02, 0.072 * sd], size: [0.07, 0.132, 0.1], rot: [0.25 * sd, 0, 0], color: '#fffdf7', jitter: 0 }));
      }
    },
  }),
  macaw: () => bird({
    L: 0.66, H: 0.28, W: 0.28, y: 0.6, c: '#d62a26', beat: 6, eyeR: 0.14, feet: '#4b4642',
    head: { r: 0.135, color: '#d62a26' }, beak: { r: 0.075, len: 0.15, color: '#f3ead6', down: 0.2, droop: 0.65 },
    tail: { len: 0.72, w: 0.085, color: (x, y, z) => (Math.abs(z) > 0.045 || x < -0.85 ? '#2f63b8' : '#d62a26') },
    wing: { span: 0.78, chord: 0.27, kind: 'pointed', sweep: 0.12, color: (x, y, z) => (Math.abs(z) < 0.32 ? '#d62a26' : Math.abs(z) < 0.48 ? '#f5c52c' : '#2a66c4'), bar: '#2a66c4' },
    extra(add, P) {
      add(part(G.cone(0.045, 0.09, 5), { at: [P.hx + 0.13, P.hy - 0.085, 0], rot: [0, 0, -PI / 2 - 0.4], color: '#26211f', jitter: 0.01 })); // the dark lower beak
      for (const sd of [1, -1]) add(part(G.ball(1), { at: [P.hx + 0.062, P.hy, 0.074 * sd], size: [0.068, 0.07, 0.05], color: '#fbf3ea', jitter: 0 })); // bare white cheeks
    },
  }),
  tern: () => bird({
    L: 0.6, H: 0.22, W: 0.24, y: 0.6, c: (x, y) => (y < 0.56 ? '#ffffff' : '#e9edf0'), beat: 6,
    head: { r: 0.1, color: (x, y) => (y > 0.71 ? '#15171a' : '#ffffff') }, beak: { r: 0.025, len: 0.15, color: '#d8342a' }, feet: '#d8342a',
    tail: { len: 0.34, w: 0.13, fork: true, color: '#ffffff' },
    wing: { span: 0.75, chord: 0.2, kind: 'pointed', sweep: 0.18, color: '#cfd6dd', tip: '#7f8a93', tipAt: 0.7 },
  }),
  swift: () => bird({
    L: 0.5, H: 0.18, W: 0.2, y: 0.6, c: '#463f39', beat: 10,
    head: { r: 0.085, color: (x, y) => (y < 0.62 && x > 0.28 ? '#bdb3a6' : '#463f39') }, beak: { r: 0.02, len: 0.05, color: '#1b1816' },
    tail: { len: 0.2, w: 0.09, fork: true, color: '#3a342f' },
    wing: { span: 0.72, chord: 0.14, kind: 'pointed', sweep: 0.42, color: '#3d3732', tip: '#2b2622', tipAt: 0.7 },
  }),
  goose: () => bird({
    L: 0.8, H: 0.34, W: 0.34, y: 0.6, c: (x, y) => (y < 0.52 ? '#f1efe9' : '#b9b5ad'), beat: 5, eyeR: 0.18,
    neck: { len: 0.32, up: 0.14, r: 0.055, color: (x, y) => (y > 0.85 ? '#f6f4ef' : '#6f6b66') },
    head: { r: 0.09, color: (x, y) => (Math.abs(x - 1.09) < 0.02 || Math.abs(x - 1.15) < 0.02 ? '#26262a' : '#f6f4ef') }, beak: { r: 0.03, len: 0.13, color: '#f0a43a' }, feet: '#f0a43a',
    tail: { len: 0.16, w: 0.12, color: '#8a867f' },
    wing: { span: 0.85, chord: 0.3, kind: 'pointed', sweep: 0.12, color: '#b4b0a8', bar: '#a19c93', tip: '#5f5c58', tipAt: 0.6 },
  }),
  vulture: () => bird({
    L: 0.9, H: 0.4, W: 0.42, y: 0.65, beat: 4, flapAmp: 0.55, eyeR: 0.16,
    c: (x, y, z) => (hash(x * 13, y * 13, z * 13) > 0.7 ? '#b89a74' : '#7a5f43'),
    neck: { len: 0.26, up: 0.1, r: 0.05, color: '#d8c7b3' },
    head: { r: 0.09, color: '#8e98a3' }, beak: { r: 0.035, len: 0.1, color: '#e7d27a', droop: 0.25 },
    tail: { len: 0.26, w: 0.18, color: '#4a3a29' },
    wing: { span: 1.2, chord: 0.4, kind: 'broad', color: (x, y, z) => (hash(x * 11, y * 5, z * 11) > 0.72 ? '#b89a74' : '#7a6044'), tip: '#2f2419', tipAt: 0.68, bar: '#5d4630' },
    extra(add, P) { add(part(G.ball(1), { at: [P.L * 0.33, P.by + P.H * 0.12, 0], size: [0.1, 0.1, 0.16], color: '#efe6d8', jitter: 0.2 })); },
  }),
};

// Great ape walking on its knuckles: long arms, short legs, sloping back. o = shoulder and hip height, body radii, colours.
function ape(o) {
  const { sh, hh, r } = o, sx = 0.3, bx = -0.34, z1 = r[2] * 0.82, z2 = r[2] * 0.55, jit = o.shaggy ?? 0.05;
  const body = [part(G.ball(2), { at: [-0.02, (sh + hh) / 2, 0], size: r, rot: [0, 0, Math.atan2(sh - hh, sx - bx)], color: o.c, jitter: jit }),
    part(G.ball(1), { at: [sx - 0.06, sh - 0.08, 0], size: [r[1] * 0.75, r[1] * 0.75, r[2] * 1.02], color: o.c, jitter: jit })];
  const limb = (x, y, z, rad, elbow) => joint([x, y, z],
    part(G.ball(1), { at: [x, y - 0.05, z], size: [rad * 1.35, rad * 1.6, rad * 1.15], color: o.fur, jitter: jit }),
    stick([x, y, z], [x + elbow, y * 0.5, z * 1.08], rad * 1.1, rad, o.fur, 7), stick([x + elbow, y * 0.52, z * 1.08], [x + 0.03, 0.08, z], rad * 1.05, rad * 0.72, o.fur, 7),
    part(G.ball(1), { at: [x + 0.06, 0.06, z], size: [rad * 1.05, 0.06, rad * 0.8], color: o.skin, jitter: 0.02 }));
  const limbs = [limb(sx, sh - 0.12, z1, o.arm, 0.08), limb(sx, sh - 0.12, -z1, o.arm, 0.08), limb(bx, hh - 0.08, z2, o.leg, 0.09), limb(bx, hh - 0.08, -z2, o.leg, 0.09)];
  const hx = sx + 0.26, hy = sh + 0.16, h = o.head, hp = [part(G.ball(1), { at: [hx, hy, 0], size: [h, h, h * 0.95], color: o.fur, jitter: jit })];
  o.extra((...m) => hp.push(...m), hx, hy);
  const ey = eyes(hx + h * 0.93, hy + 0.045, 0.075, 0.03, o.iris || '#5a3416');
  const head = joint([sx + 0.1, sh, 0], hp, ey), top = joint([0, hh, 0], body, head), root = new THREE.Group();
  root.add(top, ...limbs);
  let ph = 0;
  return {
    root,
    update(t, dt, moving) {
      if (moving) ph += dt * (o.stride ?? 4.5);
      limbs.forEach((l, i) => { l.rotation.z += ((moving ? S(ph + [0, PI, PI, 0][i]) * 0.36 : 0) - l.rotation.z) * Math.min(1, dt * 10); });
      top.position.y = hh + (moving ? Math.abs(S(ph)) * 0.03 : S(t * 1.6) * 0.008);
      top.rotation.x = moving ? S(ph) * 0.04 : 0;
      head.rotation.y = moving ? 0 : S(t * 0.45) * 0.4;
      head.rotation.z = S(t * 0.8) * 0.04;
      ey.forEach(e => { e.scale.y = (t % 3.7) < 0.13 ? 0.15 : 1; });
    },
  };
}

function penguin() {
  const K = '#2f3745', W = '#f8f7f1', by = 0.56;
  const coat = (x, y) => (x < 0.07 ? K : y > 0.84 ? '#f9d873' : W);
  const body = [part(G.ball(3), { at: [0, by, 0], size: [0.27, 0.5, 0.28], color: coat, jitter: 0.03, shape: v => { const f = 1 - Math.max(0, v.y) * 0.32; v.x *= f; v.z *= f; } }),
    part(G.cone(0.1, 0.24, 4), { at: [-0.22, 0.12, 0], rot: [0, 0, 2.2], color: K })];
  const hy = 1.1, head = joint([0.02, 0.98, 0], part(G.ball(2), { at: [0.03, hy, 0], size: [0.165, 0.165, 0.15], color: '#262d39', jitter: 0.02 }),
    part(G.cone(0.035, 0.2, 5), { at: [0.27, hy - 0.01, 0], rot: [0, 0, -PI / 2 - 0.15], color: (x, y) => (y < hy - 0.02 ? '#ef8f3a' : '#262d39'), jitter: 0.01 }),
    [1, -1].map(sd => part(G.ball(1), { at: [0.01, hy - 0.06, 0.115 * sd], size: [0.06, 0.1, 0.05], color: '#f8c23c', jitter: 0.02 })));
  const ey = eyes(0.13, hy + 0.05, 0.095, 0.022, '#0d0f13');
  head.add(...ey.map(e => { e.position.sub(head.position); return e; }));
  const wings = [1, -1].map(sd => joint([0, 0.86, 0.22 * sd], part(G.ball(1), { at: [-0.01, 0.62, 0.29 * sd], size: [0.1, 0.27, 0.035], rot: [-0.2 * sd, 0, 0.1], color: K, jitter: 0.02 })));
  const feet = [1, -1].map(sd => joint([0, 0.1, 0.11 * sd], part(G.ball(1), { at: [0.07, 0.035, 0.11 * sd], size: [0.14, 0.035, 0.08], color: '#3a3230', jitter: 0.02 })));
  const top = joint([0, 0.08, 0], body, head, wings), root = new THREE.Group();
  root.add(top, ...feet);
  let ph = 0;
  return {
    root,
    update(t, dt, moving) {
      if (moving) ph += dt * 6;
      top.rotation.x = moving ? S(ph) * 0.13 : S(t * 0.8) * 0.02; // the waddle
      feet.forEach((f, i) => { f.position.y = 0.1 + (moving ? Math.max(0, S(ph + i * PI)) * 0.07 : 0); });
      wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * (moving ? 0.35 + S(ph * 2) * 0.12 : 0.05 + Math.max(0, S(t * 0.7)) ** 6 * 0.5); });
      head.rotation.y = moving ? 0 : S(t * 0.5) * 0.5;
      ey.forEach(e => { e.scale.y = (t % 3.1) < 0.12 ? 0.15 : 1; });
    },
  };
}

function kangaroo() {
  const fur = (x, y) => (y < 0.62 && x > 0.05 ? '#e7c7a3' : '#b9653a');
  const parts = [], legs = [];
  const by = 0.62;
  parts.push(part(G.ball(2), { at: [0, by, 0], size: [0.22, 0.4, 0.2], rot: [0, 0, -0.4], color: fur, shape: v => { const f = v.y < 0 ? 1.3 : 1 - v.y * 0.3; v.x *= f; v.z *= f; } }));
  const head = joint([0.2, by + 0.38, 0],
    part(G.ball(1), { at: [0.3, by + 0.45, 0], size: [0.16, 0.12, 0.115], rot: [0, 0, -0.15], color: '#b9653a' }),
    part(G.ball(1), { at: [0.44, by + 0.41, 0], size: [0.09, 0.07, 0.07], color: '#c98258' }),
    part(G.ball(0), { at: [0.52, by + 0.43, 0], size: [0.025, 0.02, 0.03], color: '#2a1f1a', jitter: 0 }),
    ...[1, -1].map(sd => part(G.cone(0.05, 0.22, 4), { at: [0.24, by + 0.62, 0.07 * sd], rot: [-0.25 * sd, 0, -0.2], size: [0.55, 1, 1], color: '#a65a33' })));
  const ey = eyes(0.38, by + 0.49, 0.075, 0.022);
  head.add(...ey.map(e => { e.position.sub(head.position); return e; }));
  for (const sd of [1, -1]) {
    parts.push(stick([0.16, by + 0.15, 0.13 * sd], [0.3, by - 0.05, 0.13 * sd], 0.035, 0.03, '#b9653a', 5));
    legs.push(joint([-0.08, by - 0.18, 0.17 * sd],
      part(G.ball(1), { at: [-0.04, by - 0.26, 0.17 * sd], size: [0.2, 0.2, 0.11], color: '#b9653a' }),
      stick([-0.08, by - 0.3, 0.17 * sd], [-0.2, 0.08, 0.17 * sd], 0.06, 0.05, '#b9653a', 5),
      stick([-0.22, 0.05, 0.17 * sd], [0.12, 0.03, 0.17 * sd], 0.045, 0.035, '#8f4d2b', 5)));
  }
  const tail = joint([-0.25, by - 0.25, 0], stick([-0.25, by - 0.25, 0], [-0.85, 0.08, 0], 0.1, 0.03, '#b0603a', 6));
  const body = joint([0, by, 0], parts, head);
  const root = new THREE.Group(); root.add(body, tail, ...legs);
  let ph = 0;
  return {
    root,
    update(t, dt, moving) {
      if (moving) ph += dt * 6;
      const hop = moving ? Math.max(0, S(ph)) : 0;
      root.position.y = hop * 0.28;
      legs.forEach(l => { l.rotation.z = moving ? -S(ph) * 0.45 : 0; });
      tail.rotation.z = moving ? S(ph) * 0.2 : S(t) * 0.04;
      body.rotation.z = moving ? -0.25 + S(ph) * 0.1 : S(t * 2) * 0.01;
      head.rotation.y = moving ? 0 : S(t * 0.5) * 0.35;
      head.rotation.z = moving ? 0.25 : 0;
      ey.forEach(e => { e.scale.y = (t % 3.3) < 0.12 ? 0.15 : 1; });
    },
  };
}

// o = colours: shell (function), skin, edge (pale lines on the skin), under. Without them: the leatherback.
function turtle(o = { skin: '#3b3f44', edge: '#c9ccd0', under: '#d9d4cc' }) {
  const by = 0.4, parts = [];
  const shell = o.shell ? (x, y, z) => (y < by - 0.03 ? o.under : o.shell(x, y, z)) : (x, y, z) => { const a = Math.atan2(z, y - by); return Math.abs(S(a * 3.5)) < 0.18 ? '#6b7177' : hash(x * 20, y * 20, z * 20) > 0.85 ? '#a8adb2' : '#2f3337'; };
  parts.push(part(G.ball(o.shell ? 9 : 3), { at: [0, by, 0], size: [0.75, 0.3, 0.5], color: shell, shape: v => { if (v.y < 0) v.y *= 0.45; if (v.x < 0) { v.z *= 1 + v.x * 0.45; v.y *= 1 + v.x * 0.3; } } }));
  const head = joint([0.72, by, 0], part(G.ball(1), { at: [0.86, by + 0.02, 0], size: [0.18, 0.13, 0.14], color: (x, y) => (y < by - 0.04 ? o.under : o.skin) }), ...eyes(0.95, by + 0.06, 0.1, 0.022));
  const flip = (x, len, wd, sd, back) => joint([x, by - 0.05, 0.4 * sd],
    part(G.flat(back ? [[0.08, 0], [-0.08, 0.22], [-0.16, 0.18], [-0.08, 0]] : [[0.12, 0], [-0.1, len * 0.6], [-0.42, len], [-0.2, len * 0.55], [-0.1, 0]], 0.04),
      { at: [x, by - 0.05, 0.38 * sd], rot: [PI / 2 * sd, 0, 0], color: (px, py, pz) => (hash(px * 30, 1, pz * 30) > 0.8 ? o.edge : o.skin), mat: MAT2 }));
  const front = [1, -1].map(sd => flip(0.3, 0.75, 0.2, sd, false));
  const back = [1, -1].map(sd => flip(-0.55, 0.3, 0.1, sd, true));
  const body = joint([0, by, 0], parts, head, front, back);
  const root = new THREE.Group(); root.add(body);
  let ph = 0;
  return {
    root,
    update(t, dt, moving) {
      ph += dt * (moving ? 3 : 1.2);
      const a = moving ? 0.55 : 0.15;
      front[0].rotation.x = -S(ph) * a; front[1].rotation.x = S(ph) * a;
      back.forEach((b, i) => { b.rotation.y = S(ph + 1) * 0.2 * (i ? -1 : 1); });
      head.rotation.y = S(t * 0.4) * 0.2;
      body.position.y = by + S(ph) * 0.03;
    },
  };
}

function jelly() {
  const by = 0.75, rim = [];
  const bell = part(G.dome(12), { at: [0, by, 0], size: [0.5, 0.36, 0.5], color: '#f3d9ea', mat: GLASS, jitter: 0.02, shade: 0.02 });
  const inner = [0, 1, 2, 3].map(i => part(G.ball(1), { at: [C(i * PI / 2) * 0.13, by + 0.08, S(i * PI / 2) * 0.13], size: [0.08, 0.04, 0.08], color: '#d973b0', jitter: 0 }));
  const arms = [0, 1, 2, 3].map(i => {
    const a = i * PI / 2 + PI / 4;
    return joint([C(a) * 0.05, by, S(a) * 0.05], part(G.flat([[0.03, 0], [0.06, -0.25], [0.02, -0.55], [-0.03, -0.5], [-0.04, -0.2], [-0.03, 0]], 0.01),
      { at: [C(a) * 0.05, by, S(a) * 0.05], rot: [0, -a, 0], color: '#f0c3dc', mat: GLASS, jitter: 0 }));
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2, x = C(a) * 0.47, z = S(a) * 0.47;
    rim.push(joint([x, by, z], stick([x, by, z], [x * 1.02, by - 0.45, z * 1.02], 0.006, 0.004, '#f6e3ef', 3, GLASS)));
  }
  const body = joint([0, by, 0], bell, inner, arms, rim);
  const root = new THREE.Group(); root.add(body);
  return {
    root,
    update(t, dt, moving) {
      const p = S(t * (moving ? 4 : 2));
      bell.scale.set(1 + p * 0.07, 1 - p * 0.06, 1 + p * 0.07);
      body.position.y = by + (moving ? (t * 0.15) % 0.3 - 0.15 : S(t * 0.8) * 0.04);
      rim.forEach((r, i) => { r.rotation.x = S(t * 2 + i) * 0.15; r.rotation.z = C(t * 1.7 + i) * 0.15; });
      arms.forEach((r, i) => { r.rotation.x = S(t * 1.3 + i * 2) * 0.12; });
    },
  };
}

// Common octopus: a soft bag of a body behind two raised eyes, and eight long arms that curl.
function octopus() {
  const by = 0.42, skin = (x, y, z) => { const h = hash(x * 14, y * 14, z * 14); return h > 0.8 ? '#e2a77c' : h > 0.45 ? '#b9623d' : '#a4512f'; };
  const mantle = joint([-0.02, by + 0.06, 0], part(G.ball(3), { at: [-0.26, by + 0.26, 0], size: [0.36, 0.25, 0.25], rot: [0, 0, -0.55], color: skin, jitter: 0.05 }));
  const head = part(G.ball(2), { at: [0.02, by + 0.03, 0], size: [0.22, 0.19, 0.2], color: skin, jitter: 0.05 });
  const lids = [1, -1].map(sd => part(G.ball(1), { at: [0.09, by + 0.19, 0.12 * sd], size: [0.09, 0.085, 0.075], color: '#c9764c', jitter: 0.02 }));
  const ey = eyes(0.155, by + 0.205, 0.15, 0.036);
  const arms = [];
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * PI * 2, n = 7, len = 0.135;
    let p = [C(a) * 0.12, by - 0.06, S(a) * 0.12], r = 0.062, dir = a;
    const bits = [];
    for (let k = 0; k < n; k++) { // down to the ground, out, then curling at the end
      const up = k < 2 ? -0.75 : k < 4 ? -0.18 : 0.12 + (k - 4) * 0.2, flat = Math.sqrt(1 - Math.min(0.95, up * up));
      const q = [p[0] + C(dir) * len * flat, Math.max(0.03, p[1] + up * len), p[2] + S(dir) * len * flat];
      bits.push(stick(p, q, r, r * 0.8, skin, 6));
      if (k > 1 && k < 6) bits.push(part(G.ball(0), { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - r * 0.75, (p[2] + q[2]) / 2], size: [r * 0.5, r * 0.3, r * 0.5], color: '#f3d9c4', jitter: 0 })); // suckers
      p = q; r *= 0.8; dir += (i % 2 ? 1 : -1) * (k < 2 ? 0.05 : 0.34);
    }
    arms.push(joint([C(a) * 0.1, by - 0.05, S(a) * 0.1], bits));
  }
  const body = joint([0, by, 0], mantle, head, lids, ey, arms), root = new THREE.Group();
  root.add(body);
  return {
    root,
    update(t, dt, moving) {
      const breath = S(t * 1.8) * 0.04;
      mantle.scale.set(1 - breath, 1 + breath, 1 + breath);
      arms.forEach((a, i) => { a.rotation.y = S(t * (moving ? 3 : 0.9) + i * 1.7) * (moving ? 0.22 : 0.1); a.rotation.z = Math.max(0, S(t * (moving ? 3 : 0.7) + i * 2.1)) * (moving ? 0.12 : 0.05) * (C((i + 0.5) / 8 * PI * 2) > 0 ? 1 : -1); });
      body.position.y = by + (moving ? S(t * 3) * 0.02 + 0.02 : 0);
      ey.forEach(e => { e.scale.y = (t % 4.3) < 0.13 ? 0.2 : 1; });
    },
  };
}

function dumbo() {
  const by = 0.6, pink = '#e9a2a8';
  const mantle = part(G.ball(2), { at: [0, by + 0.12, 0], size: [0.3, 0.36, 0.3], color: (x, y) => (y > by + 0.3 ? '#f0b5b9' : pink) });
  const fins = [1, -1].map(sd => joint([0, by + 0.32, 0.26 * sd], part(G.ball(1), { at: [0, by + 0.34, 0.38 * sd], size: [0.14, 0.04, 0.16], color: '#f2b9bd', mat: MAT2 })));
  const skirt = part(new THREE.ConeGeometry(0.45, 0.32, 8, 1, true), { at: [0, by - 0.14, 0], color: '#df8f97', mat: MAT2, jitter: 0.02 });
  const arms = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    arms.push(joint([0, by - 0.1, 0], stick([C(a) * 0.1, by - 0.1, S(a) * 0.1], [C(a) * 0.44, by - 0.32, S(a) * 0.44], 0.035, 0.02, '#e39aa1', 4)));
  }
  const ey = eyes(0.2, by + 0.08, 0.18, 0.05);
  const body = joint([0, by, 0], mantle, fins, skirt, arms, ey);
  const root = new THREE.Group(); root.add(body);
  return {
    root,
    update(t, dt, moving) {
      const f = S(t * (moving ? 5 : 2.2));
      fins[0].rotation.x = -f * 0.5; fins[1].rotation.x = f * 0.5;
      skirt.scale.set(1 + f * 0.05, 1, 1 + f * 0.05);
      arms.forEach((a, i) => { a.rotation.z = S(t * 1.5 + i) * 0.05; });
      body.position.y = by + S(t * 1.1) * 0.05;
      body.rotation.z = moving ? -0.3 : 0;
    },
  };
}

// ---------- ready-made animated models (CC0, Quaternius) ----------
// The files carry no colours, so each part is painted here. `turn` makes the model face +x.
const READY = {
  wolf: { file: 'wolf', turn: 0, walk: 'Walking', idle: 'Idle',
    paint: (x, y, z, b) => (y < b.min.y + (b.max.y - b.min.y) * 0.38 || x > b.max.x - (b.max.x - b.min.x) * 0.1 && y < b.min.y + (b.max.y - b.min.y) * 0.62 ? '#e2dccf' : y > b.min.y + (b.max.y - b.min.y) * 0.7 ? '#6d6a66' : '#8f8b85') },
  fox: { file: 'fox', turn: -PI / 2, walk: 0, idle: null, mats: { 'Material.001': '#d8662f', 'Material.002': '#f5efe6' } },
  // glide: the second in the flying clip when the wings are flattest
  eagle: { file: 'eagle', turn: -PI / 2, walk: 'EagleArmature|Flying', idle: null, glide: 0, mats: { Wings: '#5a3a20', Head: '#f6f2ea', Beak: '#f0b72f', Claws: '#f0b72f' } },
  // the same eagle, repainted: brown above, white below, a pale shaggy crest and a big blue-grey beak
  philippineeagle: { file: 'eagle', turn: -PI / 2, walk: 'EagleArmature|Flying', idle: null, glide: 0,
    paint: (x, y, z, b, n, part) => {
      if (part === 'Beak') return z < 0 ? '#6f8294' : '#e3bd4e'; // the head is at the low z end; its yellow legs share this part
      if (part === 'Claws') return '#2b2a2c';
      if (z < 0 && Math.abs(x) < 60) return z < -72 ? '#5b5752' : hash(x, y, z) > 0.7 ? '#8a5f38' : '#e2c796';
      const under = Math.abs(x) < 45 ? n.y < -0.1 : -Math.sign(x) * n.x - n.y > 0.1; // the wings are folded down in the file
      return under ? '#f4efe4' : hash(x, y, z) > 0.8 ? '#654529' : '#54371f';
    },
    crest: { bone: 'Bone003', color: '#c9a36c' } },
};
const fbxCache = {}, fits = {}; // files, and the size and place worked out for each animal
async function ready(id) {
  const cfg = READY[id];
  const { SkeletonUtils } = await import('three/addons/utils/SkeletonUtils.js').then(m => ({ SkeletonUtils: m }));
  fbxCache[cfg.file] ||= new FBXLoader().loadAsync(new URL(`../assets/models/${cfg.file}.fbx`, import.meta.url).href);
  const src = await fbxCache[cfg.file];
  const obj = SkeletonUtils.clone(src);
  obj.animations = src.animations;
  obj.updateMatrixWorld(true);
  obj.traverse(m => {
    if (!m.isMesh) return;
    m.castShadow = true;
    if (cfg.paint) {
      m.geometry = m.geometry.clone();
      const p = m.geometry.attributes.position, v = V(), nm = V(), cols = new Float32Array(p.count * 3), box = new THREE.Box3(), names = [], mats = [].concat(m.material);
      for (const g of m.geometry.groups) names.fill(mats[g.materialIndex]?.name, names.length, names.length = g.start + g.count);
      m.geometry.clearGroups();
      for (let i = 0; i < p.count; i++) box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld));
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        nm.fromBufferAttribute(m.geometry.attributes.normal, i).transformDirection(m.matrixWorld);
        col.set(cfg.paint(v.x, v.y, v.z, box, nm, names[i]));
        cols.set([col.r, col.g, col.b], i * 3);
      }
      m.geometry.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      m.material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
    } else {
      m.material = [].concat(m.material).map(q => new THREE.MeshStandardMaterial({ color: cfg.mats[q.name] || '#cccccc', flatShading: true, roughness: 0.85, side: THREE.DoubleSide }));
      if (m.material.length === 1) m.material = m.material[0];
    }
  });
  if (cfg.crest) { // shaggy feathers behind the head, fixed to the head bone so they move with it
    const bone = obj.getObjectByName(cfg.crest.bone), at = bone.getWorldPosition(V());
    for (let i = 0; i < 11; i++) {
      const side = (i % 5 - 2) * 9, back = i / 11, len = 44 + hash(i, 1, 2) * 22;
      const f = part(G.cone(7, len, 4), { rot: [0.7 + back * 0.6, 0, -side * 0.022], color: i % 3 ? cfg.crest.color : '#8a5f38', jitter: 0.5 });
      f.position.set(at.x + side, at.y + 26 - Math.abs(side) * 0.5, at.z - 45 + back * 45);
      obj.add(f); obj.updateMatrixWorld(true); bone.attach(f);
    }
  }
  const holder = new THREE.Group(); holder.add(obj);
  obj.rotation.y = cfg.turn;
  const mixer = new THREE.AnimationMixer(obj);
  const clip = n => (n == null ? null : typeof n === 'number' ? src.animations[n] : src.animations.find(a => a.name.endsWith(n)));
  const walk = clip(cfg.walk) && mixer.clipAction(clip(cfg.walk)), idle = clip(cfg.idle) && mixer.clipAction(clip(cfg.idle));
  let cur = null;
  const play = a => { if (a === cur) return; if (cur) { cur.fadeOut(0.3); a?.reset().fadeIn(0.3).play(); } else a?.reset().play(); cur = a; };
  play(idle || walk);
  const glide = !idle && walk ? cfg.glide ?? null : null; // birds with only a flying clip rest in a glide
  if (glide != null) { walk.time = glide; mixer.update(0); } else mixer.update(0.3);
  // scale to about 1.3 units, stand on the ground, face +x (measured in the posed shape, not the bind pose)
  const fit = fits[id] ||= (() => {
    holder.updateMatrixWorld(true);
    const sz = new THREE.Box3().setFromObject(obj, true).getSize(V()), k = 1.3 / Math.max(sz.x, sz.y, sz.z);
    obj.scale.multiplyScalar(k);
    holder.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(obj, true), c = b.getCenter(V());
    return { scale: obj.scale.clone(), at: V(-c.x, -b.min.y + (cfg.file === 'eagle' ? 0.25 : 0), -c.z) };
  })();
  obj.scale.copy(fit.scale); obj.position.copy(fit.at);
  holder.updateMatrixWorld(true); // so the next one to measure it sees the right size
  return {
    root: holder, readyMade: true,
    update(t, dt, moving) {
      if (!walk) { /* no clips */ } else if (glide != null) { walk.timeScale = moving ? 1 : 0; if (!moving) walk.time += (glide - walk.time) * Math.min(1, dt * 4); } else if (!idle) walk.timeScale = moving ? 1 : 0.15;
      else play(moving ? walk : idle);
      mixer.update(dt);
    },
  };
}

// ---------- public ----------
// Reads the ready-made models early, one at a time in quiet moments, so landing somewhere does not have to wait for them.
export async function preload() {
  if (navigator.connection?.saveData) return;
  for (const id of ['wolf', 'fox', 'eagle']) { await quiet(4000); await ready(id).catch(() => {}); }
}
export const HAS_READY = id => id in READY;
// Make a fresh animal model: { root, update(time, dt, moving) }. Async because ready-made models load from a file.
export async function makeAnimal(id) {
  if (READY[id]) return ready(id);
  const r = R[id];
  if (!r) throw new Error(`No 3D recipe for ${id}`);
  const m = r();
  // normalise: about 1.3 units at the biggest side, standing on y = 0, centred
  const b = new THREE.Box3().setFromObject(m.root), sz = b.getSize(V()), k = 1.3 / Math.max(sz.x, sz.y, sz.z);
  const holder = new THREE.Group(); holder.add(m.root);
  m.root.scale.setScalar(k);
  const c = b.getCenter(V()).multiplyScalar(k);
  m.root.position.set(-c.x, -b.min.y * k, -c.z);
  return { root: holder, update: m.update };
}

// Snapshot pictures of each animal (for cards), drawn once by one shared hidden renderer.
let snapR = null, line = Promise.resolve(); // one picture at a time, in quiet moments
const snaps = {};
// The picture just drawn, as an image address. toDataURL() would freeze the page until the graphics card is done; this asks and comes back later.
async function photo(gl, size) {
  const buf = gl.createBuffer(), px = new Uint8ClampedArray(size * size * 4), out = new ImageData(size, size), row = size * 4;
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf);
  gl.bufferData(gl.PIXEL_PACK_BUFFER, px.length, gl.STREAM_READ);
  gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, 0);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  for (let s = gl.TIMEOUT_EXPIRED; s === gl.TIMEOUT_EXPIRED;) { await new Promise(r => setTimeout(r, 8)); s = gl.clientWaitSync(done, 0, 0); if (s === gl.WAIT_FAILED) throw new Error('No picture'); }
  gl.deleteSync(done);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf);
  gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(buf);
  for (let y = 0; y < size; y++) for (let x = 0; x < row; x += 4) { // upside down, and see-through edges are stored darker
    const i = (size - 1 - y) * row + x, o = y * row + x, a = px[i + 3], k = a ? 255 / a : 0;
    out.data[o] = px[i] * k; out.data[o + 1] = px[i + 1] * k; out.data[o + 2] = px[i + 2] * k; out.data[o + 3] = a;
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  cv.getContext('2d', { willReadFrequently: true }).putImageData(out, 0, 0);
  return new Promise((ok, no) => cv.toBlob(b => (b ? ok(URL.createObjectURL(b)) : no(new Error('No picture')))));
}
export function snapshot(id, { size = 200, yaw = -0.55 } = {}) {
  if (snaps[id + size]) return snaps[id + size];
  const job = snaps[id + size] = line.then(() => quiet()).then(async () => {
    snapR ||= new THREE.WebGLRenderer({ antialias: true, alpha: true });
    snapR.setSize(size, size, false);
    snapR.setPixelRatio(1);
    const sc = new THREE.Scene();
    addLights(sc, false);
    const a = await makeAnimal(id);
    a.update(1.3, 0.016, false);
    sc.add(a.root);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    const b = new THREE.Box3().setFromObject(a.root), c = b.getCenter(V()), r = b.getSize(V()).length() * 0.5;
    cam.position.set(c.x + S(-yaw) * r * 3.6, c.y + r * 1.2, c.z + C(yaw) * r * 3.6);
    cam.lookAt(c);
    await snapR.compileAsync(sc, cam);
    snapR.render(sc, cam);
    return photo(snapR.getContext(), size);
  });
  line = job.catch(() => {});
  return job;
}

export function addLights(scene, shadows = true) {
  scene.add(new THREE.HemisphereLight('#dff1ff', '#8a7a5a', 1.6));
  const sun = new THREE.DirectionalLight('#fff3dd', 2.4);
  sun.position.set(2.5, 4, 3);
  if (shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 12 });
    sun.shadow.radius = 4; sun.shadow.bias = -0.002;
  }
  scene.add(sun);
  const rim = new THREE.DirectionalLight('#bcd8ff', 0.9); rim.position.set(-3, 2, -2.5); scene.add(rim);
  return sun;
}
