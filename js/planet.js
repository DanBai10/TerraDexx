// A cute low-poly 3D Earth (three.js): raised continents with deserts, forests, mountains and snow, a clear wavy sea,
// drifting clouds, a glowing sky and stars. The animals live on it: walkers wander their home, sea creatures swim under
// the waves and birds circle above. Pages use it through createPlanet(), which returns a small API (picking, highlight,
// habitat modes, fly-to, screen positions).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mapAt, PLACE_INDEX, OCEAN_INDEX } from './earth.js';
import { makeAnimal, hash } from './lowpoly.js';
import { keepSmooth } from './smooth.js';

const D2R = Math.PI / 180;
export const latLon = (lat, lon, r = 1) => new THREE.Vector3(Math.cos(lat * D2R) * Math.sin(lon * D2R) * r, Math.sin(lat * D2R) * r, Math.cos(lat * D2R) * Math.cos(lon * D2R) * r);
export const toLatLon = v => { const r = v.length(); return { lat: Math.asin(v.y / r) / D2R, lon: Math.atan2(v.x, v.z) / D2R }; };
const angDist = (a1, o1, a2, o2) => { const p = latLon(a1, o1), q = latLon(a2, o2); return Math.acos(Math.min(1, p.dot(q))) / D2R; };

// smooth 3D value noise
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x - X, fy = y - Y, fz = z - Z;
  const s = t => t * t * (3 - 2 * t), u = s(fx), v = s(fy), w = s(fz);
  const h = (i, j, k) => hash(X + i, Y + j, Z + k);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm = (p, k = 3) => { let a = 0, f = 1, amp = 0.5; for (let i = 0; i < k; i++) { a += amp * noise(p.x * f * 4 + 11, p.y * f * 4 + 7, p.z * f * 4 + 3); f *= 2.1; amp *= 0.5; } return a; };

// ---------- where things are ----------
const ANTARCTICA = 7;
function roughLand(lat, lon) { // without a country map: hand-made outlines
  if (lat < -68) return { land: 'antarctica', id: ANTARCTICA, ocean: null };
  const m = mapAt(lat, lon);
  return { land: m.land, id: m.land ? PLACE_INDEX[m.land] : 0, ocean: m.land ? null : (m.ocean || 'pacific') };
}
const RANGES = [ // mountains: lat, lon, radius (deg), height
  [30, 84, 7, 0.05], [34, 90, 10, 0.03], [40, 75, 5, 0.03], [46, 10, 3, 0.03], [9, 39, 5, 0.022], [-28, 150, 4, 0.016], [-3, 37, 2.5, 0.025],
  [47, -114, 7, 0.032], [40, -108, 6, 0.03], [57, -128, 6, 0.026], [62, -150, 4, 0.03], [20, -101, 4, 0.02],
  [5, -75, 4, 0.032], [-10, -76, 5, 0.036], [-20, -68, 6, 0.04], [-32, -70, 4, 0.036], [-42, -72, 3, 0.026], [43, 44, 3, 0.022], [62, 9, 4, 0.016],
];
const DESERTS = [[15, 31, -15, 32], [15, 31, 35, 58], [25, 35, 50, 70], [38, 47, 92, 112], [-31, -19, 118, 142], [-27, -20, 17, 25], [28, 37, -117, -104], [-30, -17, -71, -68]];
const inBox = (lat, lon, b, m) => lat > b[0] - m && lat < b[1] + m && lon > b[2] - m && lon < b[3] + m;
function terrain(lat, lon, land, p) {
  if (!land) return { h: -0.026 };
  const n = fbm(p);
  let m = 0;
  for (const [a, o, r, hh] of RANGES) { const d = angDist(lat, lon, a, o); if (d < r) m = Math.max(m, hh * (1 - d / r) ** 1.4); }
  m *= 0.6 + n * 0.8;
  return { h: 0.011 + n * 0.012 + m, n, m };
}
function biome(lat, lon, land, t, p) {
  const al = Math.abs(lat), n = t.n ?? 0.5;
  if (land === 'antarctica' || (land === 'namerica' && lon > -60 && lon < -15 && lat > 59) || al > 74) return 'ice';
  if (t.m > 0.03 || t.h > 0.05) return 'snow';
  if (t.m > 0.017) return 'rock';
  if (DESERTS.some(b => inBox(lat, lon, b, (n - 0.5) * 6))) return 'desert';
  if (lat > 64 || lat < -54) return 'tundra';
  if (lat > 50) return 'boreal';
  if (al < 9 && ((land === 'africa' && lon > 8 && lon < 32) || land === 'samerica' || (land === 'asia' && lon > 95) || (land === 'australia' && lat > -12))) return 'jungle';
  if (al < 17 && land !== 'europe') return n > 0.55 ? 'savanna2' : 'savanna';
  return n > 0.58 ? 'forest' : 'grass';
}
const BIOME = { ice: '#f4f8fb', snow: '#ffffff', rock: '#9a8f86', desert: '#ecd08e', tundra: '#a9b58a', boreal: '#3f8a57', jungle: '#2f9a48', savanna: '#c2c35a', savanna2: '#a9bb52', forest: '#4fa94e', grass: '#76c255' };
const TREES = { boreal: 0.4, jungle: 0.45, forest: 0.35, grass: 0.05, savanna: 0.04, savanna2: 0.07 };

// ---------- the planet ----------
export function createPlanet(container, { start = { lat: 15, lon: 20 }, dist = 4.1, autoRotate = true, stars = true, controls: useControls = true, map = null } = {}) {
  // With a map (loadWorld() in areas.js) the Earth has real coastlines, countries with borders, and sea areas; without it, rough continents and oceans.
  const landAt = map ? map.landAt : roughLand;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const smooth = keepSmooth(renderer);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.className = 'planet-canvas';
  container.append(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 200);
  camera.position.copy(latLon(start.lat, start.lon, dist));
  camera.lookAt(0, 0, 0);

  // light
  scene.add(new THREE.HemisphereLight('#e8f4ff', '#3a4a6a', 1.25));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.6);
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#9cc8ff', 0.6);
  scene.add(fill);
  const lightRig = () => { // the sun stays up and to the right of the camera, so the side you look at is always lit
    const c = camera.position.clone().normalize(), right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), c).normalize();
    sun.position.copy(c.clone().multiplyScalar(5).add(right.multiplyScalar(-3.5)).add(new THREE.Vector3(0, 3, 0)));
    fill.position.copy(c.clone().multiplyScalar(-2).add(new THREE.Vector3(0, -3, 0)));
  };

  const uniforms = { uTime: { value: 0 }, uHiLand: { value: -1 }, uHiSea: { value: -1 } };
  // With a map, land asks a picture of the world which country each point is in. Borders and the glow are drawn from it, so they stay sharp.
  if (map) {
    const tex = new THREE.DataTexture(map.pixels, map.W, map.H, THREE.RedFormat, THREE.UnsignedByteType);
    tex.wrapS = THREE.RepeatWrapping; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true;
    uniforms.uMap = { value: tex };
    // One number per country: 255 = full colour, 0 = faded (see fadeAreas). All in full colour at first.
    const lit = new THREE.DataTexture(new Uint8Array(256).fill(255), 256, 1, THREE.RedFormat, THREE.UnsignedByteType);
    lit.magFilter = lit.minFilter = THREE.NearestFilter; lit.needsUpdate = true;
    uniforms.uLit = { value: lit };
  }
  const countryPatch = mat => {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uTime: uniforms.uTime, uHi: uniforms.uHiLand, uMap: uniforms.uMap, uLit: uniforms.uLit });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlobe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlobe = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uTime; uniform float uHi; uniform sampler2D uMap; uniform sampler2D uLit; varying vec3 vGlobe;
        float country(vec2 uv) { return floor(texture2D(uMap, uv).r * 255.0 + 0.5); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float far = length(vGlobe); vec3 g = vGlobe / far;
        vec2 uv = vec2(atan(g.x, g.z) / 6.2831853 + 0.5, asin(clamp(g.y, -1.0, 1.0)) / 3.14159265 + 0.5);
        float px = max(0.0011, length(fwidth(g)) * 0.62), me = country(uv);
        vec2 d = vec2(px / 6.2831853 / max(0.05, sqrt(1.0 - g.y * g.y)), px / 3.14159265);
        float a = country(uv + vec2(d.x, 0.0)), b = country(uv - vec2(d.x, 0.0)), c = country(uv + vec2(0.0, d.y)), e = country(uv - vec2(0.0, d.y));
        if (me > 0.5 && texture2D(uLit, vec2((me + 0.5) / 256.0, 0.5)).r < 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * 0.85 + 0.1), 0.72);
        if (uHi > 0.0 && abs(me - uHi) < 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.9, 0.5), 0.45 + 0.12 * sin(uTime * 5.0));
        if (far > 1.0 && me > 0.5 && ((a > 0.5 && a != me) || (b > 0.5 && b != me) || (c > 0.5 && c != me) || (e > 0.5 && e != me))) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.62);`);
    };
  };
  const glowPatch = (mat, uni, bend = '') => { // bend: extra code that moves the corners
    mat.customProgramCacheKey = () => `glow${bend}`;
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = uniforms.uTime; sh.uniforms.uHi = uniforms[uni];
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRegion;\nvarying float vRegion;\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRegion = aRegion;\n${bend}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uHi;\nvarying float vRegion;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif (uHi > 0.0 && abs(vRegion - uHi) < 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.93, 0.62), 0.32 + 0.12 * sin(uTime * 5.0));');
    };
  };

  // ground: land raised, sea floor sunk, one flat colour per triangle
  const ground = (() => {
    const g = new THREE.IcosahedronGeometry(1, map ? 64 : 56);
    const p = g.attributes.position, cnt = p.count, v = new THREE.Vector3();
    const cache = new Map(), info = new Array(cnt);
    for (let i = 0; i < cnt; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
      let it = cache.get(key);
      if (!it) {
        const { lat, lon } = toLatLon(v), L = landAt(lat, lon), t = terrain(lat, lon, L.land, v);
        it = { lat, lon, L, t, r: 1 + t.h };
        cache.set(key, it);
      }
      info[i] = it;
      p.setXYZ(i, v.x * it.r, v.y * it.r, v.z * it.r);
    }
    const cols = new Float32Array(cnt * 3), reg = new Float32Array(cnt), c = new THREE.Color(), faces = [];
    for (let i = 0; i < cnt; i += 3) {
      const a = info[i], b = info[i + 1], d = info[i + 2];
      const lands = [a, b, d].filter(x => x.L.land).length;
      v.set(0, 0, 0).add(latLon(a.lat, a.lon)).add(latLon(b.lat, b.lon)).add(latLon(d.lat, d.lon)).normalize();
      const { lat, lon } = toLatLon(v);
      const L = (lands >= 2 ? [a, b, d].find(x => x.L.land) : a).L;
      let col;
      if (lands === 0) { const deep = Math.min(a.t.h, b.t.h, d.t.h); col = deep < -0.02 ? '#1f5f9a' : '#2b84b8'; }
      else if (lands < 3) col = lands === 2 && Math.max(a.r, b.r, d.r) > 1.02 ? BIOME[biome(lat, lon, L.land, a.t, v)] : '#efdca4';
      else { const bm = biome(lat, lon, L.land, { h: (a.t.h + b.t.h + d.t.h) / 3, m: Math.max(a.t.m, b.t.m, d.t.m), n: a.t.n }, v); col = BIOME[bm]; if (TREES[bm]) faces.push({ v: v.clone(), r: (a.r + b.r + d.r) / 3, bm }); }
      c.set(col);
      const s = 1 + (hash(v.x * 50, v.y * 50, v.z * 50) - 0.5) * 0.09;
      const rid = lands < 2 ? 0 : L.id || 0;
      for (let k = 0; k < 3; k++) { cols.set([c.r * s, c.g * s, c.b * s], (i + k) * 3); reg[i + k] = rid; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('aRegion', new THREE.BufferAttribute(reg, 1));
    g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 });
    if (map) countryPatch(mat); else glowPatch(mat, 'uHiLand');
    const mesh = new THREE.Mesh(g, mat);
    mesh.userData.faces = faces;
    return mesh;
  })();
  const world = new THREE.Group();
  world.add(ground);
  scene.add(world);

  // trees (instanced)
  const trees = (() => {
    const grp = new THREE.Group();
    const pine = new THREE.ConeGeometry(0.0062, 0.021, 5); pine.translate(0, 0.0105, 0);
    const round = new THREE.IcosahedronGeometry(0.0075, 0); round.translate(0, 0.0095, 0);
    const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 });
    const sel = ground.userData.faces.filter(f => hash(f.v.x * 91, f.v.y * 91, f.v.z * 91) < TREES[f.bm]);
    const isPine = f => f.bm === 'boreal' || (f.bm === 'forest' && f.v.y > 0.6);
    const sets = [[pine, sel.filter(isPine)], [round, sel.filter(f => !isPine(f))]];
    const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), m = new THREE.Matrix4(), c = new THREE.Color();
    const meshes = sets.map(([geo, list]) => {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((f, i) => {
        q.setFromUnitVectors(up, f.v);
        const s = 0.7 + hash(f.v.z * 13, f.v.x * 13, 3) * 0.7;
        m.compose(f.v.clone().multiplyScalar(f.r - 0.002), q, new THREE.Vector3(s, s, s));
        im.setMatrixAt(i, m);
        c.set(f.bm === 'jungle' ? '#1f7d3a' : f.bm === 'boreal' ? '#2c6b45' : f.bm.startsWith('savanna') ? '#6e9a3a' : '#3f9444').offsetHSL(0, 0, (hash(i, 2, 3) - 0.5) * 0.08);
        im.setColorAt(i, c);
      });
      return im;
    });
    grp.add(...meshes);
    return grp;
  })();
  world.add(trees);

  // the sea: a clear shell with small waves, and a highlight per ocean
  const sea = (() => {
    const g = new THREE.IcosahedronGeometry(1.0, 18);
    const p = g.attributes.position, cnt = p.count, v = new THREE.Vector3();
    const reg = new Float32Array(cnt);
    for (let i = 0; i < cnt; i += 3) {
      v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.add(new THREE.Vector3().fromBufferAttribute(p, i + k));
      const { lat, lon } = toLatLon(v), L = landAt(lat, lon);
      for (let k = 0; k < 3; k++) reg[i + k] = !L.ocean ? 0 : map ? map.seaIndex(lat, lon) : OCEAN_INDEX[L.ocean];
    }
    g.setAttribute('aRegion', new THREE.BufferAttribute(reg, 1));
    const mat = new THREE.MeshStandardMaterial({ color: '#3aa6df', transparent: true, opacity: 0.78, roughness: 0.18, metalness: 0.05, flatShading: true });
    // the graphics card makes the waves
    glowPatch(mat, 'uHiSea', 'transformed *= 1.0 + sin(position.x * 23.0 + uTime * 1.3) * cos(position.z * 19.0 + uTime) * 0.0025 + sin(position.y * 29.0 + uTime * 1.7) * 0.0015;');
    return new THREE.Mesh(g, mat);
  })();
  world.add(sea);

  // soft borders between sea areas: every triangle edge with a different area on each side
  if (map) for (const [mesh, lift, opacity] of [[sea, 1.004, 0.22]]) {
    const p = mesh.geometry.attributes.position, reg = mesh.geometry.attributes.aRegion, seen = new Map(), out = [];
    const key = i => `${Math.round(p.getX(i) * 5000)},${Math.round(p.getY(i) * 5000)},${Math.round(p.getZ(i) * 5000)}`;
    for (let i = 0; i < p.count; i += 3) for (let k = 0; k < 3; k++) {
      const a = i + k, b = i + (k + 1) % 3, ka = key(a), kb = key(b), id = ka < kb ? ka + kb : kb + ka, r = reg.getX(a);
      if (!seen.has(id)) { seen.set(id, r); continue; }
      const o = seen.get(id);
      if (o && r && o !== r) for (const v of [a, b]) out.push(p.getX(v) * lift, p.getY(v) * lift, p.getZ(v) * lift);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    world.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity })));
  }

  // clouds: puffs on an instanced mesh, slowly turning
  const clouds = (() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.12, transparent: true, opacity: 0.95 });
    const N = 46, per = 4, im = new THREE.InstancedMesh(geo, mat, N * per);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    let k = 0;
    for (let i = 0; i < N; i++) {
      const lat = (hash(i, 1, 9) - 0.5) * 140, lon = hash(i, 4, 2) * 360 - 180, dir = latLon(lat, lon);
      q.setFromUnitVectors(up, dir);
      const side = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
      for (let j = 0; j < per; j++) {
        const s = 0.022 + hash(i, j, 5) * 0.022;
        const pos = dir.clone().multiplyScalar(1.1).add(side.clone().multiplyScalar((j - per / 2) * 0.03));
        m.compose(pos, q, new THREE.Vector3(s * 1.3, s * 0.75, s));
        im.setMatrixAt(k++, m);
      }
    }
    const g = new THREE.Group(); g.add(im);
    return g;
  })();
  world.add(clouds);

  // atmosphere glow
  const atmo = (() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uPow: { value: 1 }, uCol: { value: new THREE.Color('#7cc8ff') } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uPow; uniform vec3 uCol; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(0.72 - dot(vN, vV), 0.0, 1.0), 2.2) * 1.6 * uPow; gl_FragColor = vec4(uCol * f, f); }',
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
    });
    return new THREE.Mesh(new THREE.SphereGeometry(1.16, 48, 32), mat);
  })();
  scene.add(atmo);
  const skyShell = new THREE.Mesh(new THREE.SphereGeometry(1.16, 24, 16), new THREE.MeshBasicMaterial({ visible: false }));
  scene.add(skyShell);

  if (stars) {
    const g = new THREE.BufferGeometry(), N = 1400, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const v = latLon(Math.asin(hash(i, 7, 7) * 2 - 1) / D2R, hash(i, 3, 1) * 360, 60 + hash(i, 5, 5) * 30); pos.set([v.x, v.y, v.z], i * 3); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.22, sizeAttenuation: true, transparent: true, opacity: 0.85 })));
  }

  // butterflies for the "Creepy Crawlies" demo (hidden until that mode)
  const bugs = (() => {
    const g = new THREE.Group();
    const wing = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.012, 0.016), new THREE.Vector2(0.02, 0.004), new THREE.Vector2(0.012, -0.012)]));
    const cols = ['#ff9f43', '#ffd34f', '#7ad3ff', '#ff6fa8'];
    const spots = ground.userData.faces.filter((f, i) => i % 37 === 0).slice(0, 70);
    spots.forEach((f, i) => {
      const b = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: cols[i % 4], side: THREE.DoubleSide, flatShading: true, emissive: cols[i % 4], emissiveIntensity: 0.25 });
      const l = new THREE.Mesh(wing, mat), r = new THREE.Mesh(wing, mat); r.scale.x = -1;
      b.add(l, r);
      b.position.copy(f.v.clone().multiplyScalar(f.r + 0.03));
      b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), f.v);
      b.userData = { l, r, base: b.position.clone(), ph: i };
      g.add(b);
    });
    g.visible = false;
    return g;
  })();
  world.add(bugs);

  // ---------- controls ----------
  let controls = null;
  if (useControls) {
    controls = new OrbitControls(camera, canvas);
    Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minDistance: 1.35, maxDistance: 6, rotateSpeed: 0.55, zoomSpeed: 0.7, autoRotate, autoRotateSpeed: 0.8 });
    let idle;
    controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idle); });
    controls.addEventListener('end', () => { clearTimeout(idle); idle = setTimeout(() => { if (api.spin) controls.autoRotate = true; }, 3500); });
  }

  // ---------- animals living on the planet ----------
  const actors = [];
  const SIZE = { land: 0.075, water: 0.07, sky: 0.055 };
  async function addAnimals(list) { // list: [{ a, hab, home: {lat, lon} }]
    await Promise.all(list.map(async ({ a, hab, home }, i) => {
      const m = await makeAnimal(a.id);
      const holder = new THREE.Group(); holder.add(m.root);
      const big = a.id === 'spermwhale' ? 1.5 : a.id === 'elephant' || a.id === 'giraffe' ? 1.25 : 1;
      const s = SIZE[hab] * big;
      m.root.scale.multiplyScalar(s);
      const act = { a, hab, m, holder, home, usual: home, lat: home.lat, lon: home.lon, head: hash(i, 2, 8) * 360, t0: hash(i, 9, 1) * 10, show: 1, cur: 1, jump: 0, speed: hab === 'land' ? 1.2 : hab === 'water' ? 2.2 : 7 };
      world.add(holder);
      actors.push(act);
    }));
    applyShow();
  }
  const tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
  function moveActor(act, dt, t) {
    const h = act.home, R = act.hab === 'sky' ? 1.1 + Math.sin(t * 0.6 + act.t0) * 0.015 : act.hab === 'water' ? 0.988 : null;
    if (act.hab === 'sky') act.head += dt * 24; // birds circle
    else if (hash(Math.floor(t * 0.5 + act.t0), act.t0, 1) > 0.97) act.head += (hash(t, 1, act.t0) - 0.5) * 120 * dt * 10;
    const step = act.speed * dt;
    let nlat = act.lat + Math.cos(act.head * D2R) * step, nlon = act.lon + Math.sin(act.head * D2R) * step / Math.max(0.3, Math.cos(act.lat * D2R));
    const range = act.hab === 'sky' ? 14 : 9;
    const L = landAt(nlat, nlon);
    const ok = angDist(nlat, nlon, h.lat, h.lon) < range && (act.hab === 'sky' || (act.hab === 'land' ? !!L.land : !L.land));
    if (ok) { act.lat = nlat; act.lon = nlon; } else act.head += 140 + hash(t, act.t0, 3) * 80;
    const up = latLon(act.lat, act.lon);
    let r = R;
    if (r == null) { const t2 = terrain(act.lat, act.lon, L.land || 'x', up); r = 1 + t2.h; }
    if (act.a.id === 'dolphin') { // dolphins leap out of the sea now and then
      act.jump = Math.max(0, act.jump - dt);
      if (act.jump === 0 && hash(Math.floor(t * 0.3), act.t0, 7) > 0.8 && Math.floor(t * 30) % 90 === 0) act.jump = 1.2;
      if (act.jump > 0) r = 0.99 + Math.sin((1 - act.jump / 1.2) * Math.PI) * 0.06;
    }
    const pos = up.clone().multiplyScalar(r);
    // face along the heading: north / east tangents at this point
    const north = new THREE.Vector3(0, 1, 0).sub(up.clone().multiplyScalar(up.y)).normalize();
    const east = new THREE.Vector3().crossVectors(north, up);
    const fwd = north.multiplyScalar(Math.cos(act.head * D2R)).add(east.multiplyScalar(Math.sin(act.head * D2R))).normalize();
    tmpM.makeBasis(fwd, up, new THREE.Vector3().crossVectors(fwd, up));
    tmpQ.setFromRotationMatrix(tmpM);
    act.holder.position.copy(pos);
    act.holder.quaternion.slerp(tmpQ, Math.min(1, dt * 6));
    act.cur += (act.show - act.cur) * Math.min(1, dt * 6);
    act.holder.scale.setScalar(Math.max(0.0001, act.cur) * (act.focus ? 1.8 : 1));
    act.holder.visible = act.cur > 0.02;
    act.m.update(t + act.t0, dt, true);
  }

  // ---------- habitat modes ----------
  const MODES = {
    all: { land: 1, water: 1, sky: 1, sea: 0.78, cloud: 1, glow: 1, bugs: false },
    land: { land: 1.7, water: 0, sky: 0, sea: 0.85, cloud: 0, glow: 0.8, bugs: false },
    water: { land: 0, water: 1.7, sky: 0, sea: 0.42, cloud: 0, glow: 0.8, bugs: false },
    sky: { land: 0, water: 0, sky: 1.5, sea: 0.85, cloud: 1.35, glow: 1.6, bugs: false },
    none: { land: 0, water: 0, sky: 0, sea: 0.8, cloud: 0.9, glow: 1, bugs: false },
    bugs: { land: 0, water: 0, sky: 0, sea: 0.85, cloud: 0.3, glow: 0.9, bugs: true },
  };
  let mode = 'all', look = { ...MODES.all };
  let only = null; // ids to show, or null for everyone
  const applyShow = () => actors.forEach(a => { a.show = only && !only.has(a.a.id) ? 0 : MODES[mode][a.hab] ?? 1; });
  function setMode(m, ids = null) { mode = m; only = ids && new Set(ids); applyShow(); bugs.visible = MODES[m].bugs; }
  // Move an animal to another spot in its range (a wolf also lives in Asia), or back to its usual home with no spot.
  function settle(id, spot = null) {
    const act = actors.find(a => a.a.id === id), to = spot || act?.usual;
    if (!act || (act.home.lat === to.lat && act.home.lon === to.lon)) return;
    act.home = to; act.lat = to.lat; act.lon = to.lon; act.cur = 0;
  }

  // ---------- picking & screen ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const shell = new THREE.Sphere(new THREE.Vector3(), 1.09), spot = new THREE.Vector3(); // nothing on the ground is higher than this
  // Where the ray meets the Earth: small steps down to the ground or the sea. Much faster than testing all 85,000 triangles.
  function touch() {
    if (!ray.ray.intersectSphere(shell, spot)) return null;
    const dir = ray.ray.direction, STEP = 0.006;
    for (let i = 0; i < 160; i++) {
      const r = spot.length();
      if (r > 1.095) return null; // out on the other side
      const { lat, lon } = toLatLon(spot), L = landAt(lat, lon);
      if (r <= (L.land ? 1 + terrain(lat, lon, L.land, spot.clone().normalize()).h : 1)) return { lat, lon, L, point: spot.clone() };
      spot.addScaledVector(dir, STEP);
    }
    return null;
  }
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    // animals first
    const vis = actors.filter(a => a.holder.visible);
    const hitA = ray.intersectObjects(vis.map(a => a.holder), true)[0];
    if (hitA) { let o = hitA.object; while (o && !vis.some(a => a.holder === o)) o = o.parent; const act = vis.find(a => a.holder === o); if (act) return { kind: 'animal', act, a: act.a, hab: act.hab }; }
    const hit = touch();
    if (hit) return { kind: hit.L.land ? 'land' : 'water', place: hit.L.land || hit.L.ocean, lat: hit.lat, lon: hit.lon, point: hit.point };
    if (ray.intersectObject(skyShell)[0]) return { kind: 'sky' };
    return null;
  }
  function highlight({ land = null, sea = null, sky = false } = {}) {
    uniforms.uHiLand.value = land ? (land === 'antarctica' ? ANTARCTICA : PLACE_INDEX[land]) : -1;
    uniforms.uHiSea.value = sea ? OCEAN_INDEX[sea] : -1;
    skyHi = sky;
  }
  // Fades these countries to grey (the home page does it for the ones without animals yet).
  function fadeAreas(indexes) {
    if (!uniforms.uLit) return;
    const t = uniforms.uLit.value;
    t.image.data.fill(255);
    for (const i of indexes) t.image.data[i] = 0;
    t.needsUpdate = true;
  }
  function highlightArea(index = -1, sky = false) { uniforms.uHiLand.value = uniforms.uHiSea.value = index; skyHi = sky; }
  let skyHi = false;
  const toScreen = v3 => {
    const p = v3.clone().project(camera); // w and h are the size from the last frame: asking the page again for every dot is slow
    const camDir = camera.position.clone().normalize();
    return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, visible: v3.clone().normalize().dot(camDir) > 0.12 && p.z < 1 };
  };
  // animals on the side facing the camera
  const facing = () => { const c = camera.position.clone().normalize(); return actors.filter(a => a.show > 0.5 && a.holder.position.clone().normalize().dot(c) > 0.35); };

  // ---------- camera moves ----------
  let fly = null;
  function flyTo(lat, lon, d = 2.2, ms = 1400) {
    return new Promise(res => {
      const from = camera.position.clone(), fd = from.length(), to = latLon(lat, lon, 1);
      fly = { from: from.normalize(), fd, to, d, t: 0, ms, res };
      if (controls) { controls.enabled = false; controls.autoRotate = false; }
    });
  }
  function zoomTo(d, ms = 900) { const v = camera.position.clone().normalize(); const { lat, lon } = toLatLon(v); return flyTo(lat, lon, d, ms); }

  // ---------- loop ----------
  const frameFns = new Set();
  let last = performance.now(), t = 0, raf = 0, w = 0, h = 0;
  // shiftView moves the picture (not the camera) so a side or bottom panel does not cover the planet
  const sh = { x: 0, y: 0, gx: 0, gy: 0 };
  function resize() {
    const r = container.getBoundingClientRect();
    for (const k of ['x', 'y']) { const g = sh['g' + k]; sh[k] += (g - sh[k]) * 0.08; if (Math.abs(sh[k] - g) < 0.5) sh[k] = g; }
    const key = `${r.width}|${r.height}|${sh.x}|${sh.y}`;
    if (key === resize.k) return;
    resize.k = key;
    w = r.width; h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    // on tall phone screens keep the same side-to-side view, so the Earth still fits the width
    camera.fov = camera.aspect >= 1 ? 35 : Math.min(75, 2 * Math.atan(Math.tan(17.5 * D2R) / camera.aspect) / D2R);
    if (sh.x || sh.y) camera.setViewOffset(w, h, sh.x, sh.y, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    smooth(now - last);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    resize();
    uniforms.uTime.value = t;
    if (fly) {
      fly.t = Math.min(1, fly.t + dt * 1000 / fly.ms);
      const e = fly.t < 0.5 ? 2 * fly.t * fly.t : 1 - (-2 * fly.t + 2) ** 2 / 2;
      const dir = fly.from.clone().lerp(fly.to, e).normalize();
      camera.position.copy(dir.multiplyScalar(fly.fd + (fly.d - fly.fd) * e));
      camera.lookAt(0, 0, 0);
      if (fly.t >= 1) { const r = fly.res; fly = null; if (controls) controls.enabled = !api.locked; r(); }
    } else controls?.update(dt);
    lightRig();
    // ease the habitat look
    const L = MODES[mode];
    for (const k of ['sea', 'cloud', 'glow']) look[k] += ((k === 'glow' && skyHi ? L[k] + 0.9 : L[k]) - look[k]) * Math.min(1, dt * 4);
    sea.material.opacity = look.sea;
    clouds.scale.setScalar(0.92 + look.cloud * 0.08);
    clouds.children[0].material.opacity = Math.min(0.95, look.cloud) * (map ? Math.min(1, Math.max(0, (camera.position.length() - 1.9) / 0.9)) : 1); // clear skies when you zoom in on countries
    clouds.visible = clouds.children[0].material.opacity > 0.04;
    clouds.rotation.y += dt * 0.012;
    atmo.material.uniforms.uPow.value = look.glow + (skyHi ? Math.sin(t * 5) * 0.15 : 0);
    if (bugs.visible) bugs.children.forEach(b => { const f = Math.sin(t * 14 + b.userData.ph) * 0.9; b.userData.l.rotation.y = f; b.userData.r.rotation.y = -f; b.position.copy(b.userData.base).multiplyScalar(1 + Math.sin(t * 2 + b.userData.ph) * 0.006); });
    for (const a of actors) moveActor(a, dt, t);
    renderer.render(scene, camera);
    frameFns.forEach(fn => fn(dt, t));
  }
  raf = requestAnimationFrame(loop);

  const api = {
    scene, camera, renderer, canvas, controls, world, actors, sea, ground, clouds, bugs,
    spin: autoRotate, locked: false,
    pick, highlight, highlightArea, fadeAreas, setMode, settle, get mode() { return mode; }, flyTo, zoomTo, toScreen, facing, addAnimals, landAt,
    shiftView(px, py = 0) { sh.gx = px; sh.gy = py; },
    get view() { return { w, h, x: w / 2 - sh.x, y: h / 2 - sh.y }; },
    onFrame(fn) { frameFns.add(fn); return () => frameFns.delete(fn); },
    lock(on) { api.locked = on; if (controls) { controls.enabled = !on; if (on) controls.autoRotate = false; } },
    setSpin(on) { api.spin = on; if (controls) controls.autoRotate = on; },
    pause(on) { cancelAnimationFrame(raf); if (!on) { last = performance.now(); raf = requestAnimationFrame(loop); } }, // while something else covers the Earth
    destroy() { cancelAnimationFrame(raf); renderer.dispose(); canvas.remove(); },
  };
  window.__planet = api; // handy for poking at it in the browser console
  return api;
}
