// The 3D animal viewer for the animal page: one low-poly animal on a little diorama (grass island, sea floor or clouds)
// that you can spin, zoom and watch walk, swim or fly.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeAnimal, addLights, hash } from './lowpoly.js';
import { keepSmooth } from './smooth.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const flat = c => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.9 });
function jit(geo, j = 0.06) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.round(v.x * 1e3), b = Math.round(v.y * 1e3), c = Math.round(v.z * 1e3);
    p.setXYZ(i, v.x + (hash(a, b, c) - 0.5) * j, v.y + (hash(b, c, a) - 0.5) * j * 0.5, v.z + (hash(c, a, b) - 0.5) * j);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- dioramas ----------
// An animal's `ground` (js/data/animals.js) picks another island than the green one.
const GROUND = {
  grass: { top: '#86c95a', side: '#9b6b43', tufts: ['#5fae45', '#74c04f', '#4f9a3c'], blooms: ['#ffd34f', '#ff8fb1', '#ffffff', '#b98cff'], rock: '#a59d93', bg: 'linear-gradient(#8fd0f2, #dff1e6 75%)' },
  sand: { top: '#d9814a', side: '#a65a34', tufts: ['#c9b05a', '#b9a04c', '#d8c474'], blooms: ['#ffd34f', '#ffffff', '#ffe9a8', '#ffd34f'], rock: '#b5603a', bg: 'linear-gradient(#7fc4ee, #f6e3c8 75%)' },
  ice: { top: '#f2f7fb', side: '#a9cfe6', tufts: null, rock: '#cfe6f3', bg: 'linear-gradient(#8cc6ec, #eaf4fa 75%)' },
};
function island(kind) {
  const look = GROUND[kind] || GROUND.grass;
  const g = new THREE.Group(), movers = [];
  const top = new THREE.Mesh(jit(new THREE.CylinderGeometry(2.3, 2.1, 0.18, 14, 1), 0.05), flat(look.top));
  top.position.y = -0.09; top.receiveShadow = true;
  const dirt = new THREE.Mesh(jit(new THREE.CylinderGeometry(2.1, 1.2, 0.7, 14, 2), 0.12), flat(look.side));
  dirt.position.y = -0.52;
  g.add(top, dirt);
  const tuft = new THREE.ConeGeometry(0.035, 0.14, 4), rock = new THREE.IcosahedronGeometry(0.09, 0), bloom = new THREE.IcosahedronGeometry(0.03, 0);
  for (let i = 0; i < 70; i++) {
    const a = hash(i, 1, 2) * Math.PI * 2, r = Math.sqrt(hash(i, 3, 4)) * 2.0;
    const kind = i % 9 === 0 ? 'rock' : i % 4 === 0 ? 'flower' : 'grass';
    if (!look.tufts && kind !== 'rock') continue;
    const m = new THREE.Mesh(kind === 'rock' ? rock : kind === 'flower' ? bloom : tuft,
      flat(kind === 'rock' ? look.rock : kind === 'flower' ? look.blooms[i % 4] : look.tufts[i % 3]));
    m.position.set(Math.cos(a) * r, kind === 'grass' ? 0.06 : kind === 'flower' ? 0.04 : 0.02, Math.sin(a) * r);
    m.scale.setScalar(0.7 + hash(i, 5, 6) * 0.8);
    m.castShadow = kind === 'rock';
    g.add(m); movers.push(m);
  }
  // three little trees at the back, or blocks of ice
  for (const [x, z, s] of [[-1.2, -1.3, 1], [0.9, -1.55, 0.8], [1.6, -0.6, 0.6]]) {
    if (!look.tufts) { const m = new THREE.Mesh(jit(new THREE.IcosahedronGeometry(0.34 * s, 0), 0.1), flat(look.rock)); m.position.set(x, 0.1, z); m.scale.y = 1.5; m.castShadow = true; g.add(m); continue; }
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.4, 5), flat('#7a5232')); trunk.position.y = 0.2;
    const crown = new THREE.Mesh(jit(new THREE.IcosahedronGeometry(0.32, 0), 0.08), flat('#4fa64a')); crown.position.y = 0.6;
    trunk.castShadow = crown.castShadow = true;
    t.add(trunk, crown); t.position.set(x, 0, z); t.scale.setScalar(s);
    g.add(t);
  }
  return { g, movers, lift: 0, bg: look.bg, walkAxis: 'x', limit: 2.0, polar: 1.42 };
}
function seabed() {
  const g = new THREE.Group(), movers = [], weeds = [];
  const sand = new THREE.Mesh(jit(new THREE.CylinderGeometry(2.3, 2.1, 0.16, 14), 0.05), flat('#e9d39c'));
  sand.position.y = -0.08; sand.receiveShadow = true;
  const rock = new THREE.Mesh(jit(new THREE.CylinderGeometry(2.1, 1.3, 0.6, 14, 2), 0.12), flat('#8b8f99'));
  rock.position.y = -0.46;
  g.add(sand, rock);
  for (let i = 0; i < 9; i++) { // seaweed: stacked bending segments
    const a = hash(i, 7, 1) * Math.PI * 2, r = 1.1 + hash(i, 2, 9) * 0.8, w = new THREE.Group();
    w.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    let parent = w;
    for (let k = 0; k < 5; k++) {
      const seg = new THREE.Group(); seg.position.y = k ? 0.17 : 0;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.02), flat(k % 2 ? '#3f9a5a' : '#4fb06a')); m.position.y = 0.09;
      seg.add(m); parent.add(seg); parent = seg; weeds.push([seg, i + k * 0.4]);
    }
    g.add(w);
  }
  const coral = ['#ff8a7a', '#ffb35c', '#ff7fb6', '#b98cff'];
  for (let i = 0; i < 14; i++) {
    const a = hash(i, 4, 4) * Math.PI * 2, r = 0.9 + hash(i, 8, 3) * 1.1;
    const m = new THREE.Mesh(jit(new THREE.IcosahedronGeometry(0.1 + hash(i, 1, 1) * 0.12, 0), 0.06), flat(coral[i % 4]));
    m.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); m.castShadow = true;
    g.add(m); movers.push(m);
  }
  const bubbles = [];
  const bg = new THREE.IcosahedronGeometry(0.03, 1), bm = new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.55, roughness: 0.1 });
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(bg, bm); b.position.set((hash(i, 2, 2) - 0.5) * 3, hash(i, 3, 3) * 2.6, (hash(i, 4, 4) - 0.5) * 3); b.scale.setScalar(0.5 + hash(i, 5, 5)); g.add(b); bubbles.push(b); }
  return {
    g, movers, lift: 0.35, bg: 'linear-gradient(#4fc1e8, #1d6aa5 80%)', walkAxis: 'x', limit: 2.0, polar: Math.PI * 0.62,
    tick(t, dt) {
      weeds.forEach(([s, p]) => { s.rotation.z = Math.sin(t * 1.4 + p) * 0.18; });
      bubbles.forEach((b, i) => { b.position.y += dt * (0.25 + (i % 5) * 0.06); if (b.position.y > 2.8) b.position.y = 0.1; });
    },
  };
}
function skyland() {
  const g = new THREE.Group(), movers = [];
  const puff = new THREE.IcosahedronGeometry(1, 1), mat = new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.15 });
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group(), a = (i / 9) * Math.PI * 2 + hash(i, 1, 1), r = 1.2 + hash(i, 2, 2) * 1.4;
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(puff, mat); m.scale.set(0.3, 0.2, 0.25).multiplyScalar(0.7 + hash(i, k, 3) * 0.7); m.position.set((k - 1.5) * 0.22, hash(i, k, 4) * 0.08, hash(i, k, 5) * 0.1); c.add(m); }
    c.position.set(Math.cos(a) * r, -0.2 - hash(i, 6, 6) * 0.9, Math.sin(a) * r);
    g.add(c); movers.push(c);
  }
  return { g, movers, lift: 0.4, bg: 'linear-gradient(#6fb1ea, #d9eefb 85%)', walkAxis: 'x', limit: 2.8, polar: Math.PI * 0.75, noShadow: true };
}
const SETS = { land: island, water: seabed, sky: skyland };

// ---------- the viewer ----------
export function createStage(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const smooth = keepSmooth(renderer);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'stage3d';
  container.append(canvas);
  const scene = new THREE.Scene();
  addLights(scene, true);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
  camera.position.setFromSpherical(new THREE.Spherical(3.6, 1.15, 0.95)).add(V(0, 0.6, 0));
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 1.6, maxDistance: 6.5, autoRotate: true, autoRotateSpeed: 1.1, rotateSpeed: 0.7 });
  controls.target.set(0, 0.6, 0);
  canvas.style.touchAction = 'pan-y'; // a finger going up or down still scrolls the page
  let idle;
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(idle); goal = null; });
  controls.addEventListener('end', () => { clearTimeout(idle); idle = setTimeout(() => { controls.autoRotate = true; }, 4000); });

  let set = null, hab = null, built = '', animal = null, moving = false, token = 0, goal = null;
  const holder = new THREE.Group(); scene.add(holder);
  async function setAnimal(a, habitat) {
    const my = ++token;
    const kind = `${habitat} ${a.ground || ''}`;
    if (kind !== built) {
      if (set) scene.remove(set.g);
      set = SETS[habitat](a.ground); hab = habitat; built = kind;
      scene.add(set.g);
      container.style.setProperty('--bg', set.bg);
      controls.maxPolarAngle = set.polar;
    }
    const m = await makeAnimal(a.id);
    if (my !== token) return;
    holder.clear();
    m.root.traverse(o => { if (o.isMesh) o.castShadow = !set.noShadow; });
    m.root.scale.multiplyScalar(1.25);
    holder.add(m.root);
    holder.position.y = set.lift;
    animal = m;
    holder.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(holder, true), c = b.getCenter(V());
    controls.target.set(0, Number.isFinite(c.y) ? c.y : 0.6, 0);
  }

  const VIEWS = { q: [0.95, 1.15], side: [0, 1.45], front: [Math.PI / 2, 1.42], top: [0.6, 0.12], back: [Math.PI, 1.3] };
  function view(name) {
    const [theta, phi] = VIEWS[name];
    controls.autoRotate = false; clearTimeout(idle);
    idle = setTimeout(() => { controls.autoRotate = true; }, 6000);
    goal = new THREE.Spherical(camera.position.distanceTo(controls.target), phi, theta);
  }
  function zoomBy(f) { const d = camera.position.clone().sub(controls.target); d.multiplyScalar(1 / f); d.clampLength(controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(d); }

  let last = performance.now(), t = 0, raf = 0, w = 0, h = 0;
  const shift = { x: 0, y: 0, toX: 0, toY: 0 }; // moves the picture sideways or up (a part of the width / height), to leave room for text
  const sph = new THREE.Spherical();
  function loop(now) {
    raf = requestAnimationFrame(loop);
    smooth(now - last);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const r = container.getBoundingClientRect();
    if (r.width !== w || r.height !== h) { w = r.width; h = r.height; renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.fov = camera.aspect >= 1 ? 32 : Math.min(60, 2 * Math.atan(Math.tan(16 * Math.PI / 180) / camera.aspect) * 180 / Math.PI); camera.updateProjectionMatrix(); }
    if (shift.x !== shift.toX || shift.y !== shift.toY || (shift.x || shift.y) && shift.w !== w + h) {
      for (const [k, to] of [['x', 'toX'], ['y', 'toY']]) shift[k] = Math.abs(shift[to] - shift[k]) < 0.001 ? shift[to] : shift[k] + (shift[to] - shift[k]) * Math.min(1, dt * 4);
      shift.w = w + h;
      if (shift.x || shift.y) camera.setViewOffset(w, h, -shift.x * w, shift.y * h, w, h); else camera.clearViewOffset();
    }
    if (goal) {
      sph.setFromVector3(camera.position.clone().sub(controls.target));
      let dth = goal.theta - sph.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      sph.theta += dth * Math.min(1, dt * 5); sph.phi += (goal.phi - sph.phi) * Math.min(1, dt * 5);
      camera.position.copy(controls.target).add(V().setFromSpherical(sph));
      if (Math.abs(dth) < 0.002 && Math.abs(goal.phi - sph.phi) < 0.002) goal = null;
    }
    controls.update(dt);
    if (animal) animal.update(t, dt, moving);
    if (set) {
      set.tick?.(t, dt);
      if (moving) { // the ground slides by so the animal seems to travel
        const sp = hab === 'sky' ? 1.2 : hab === 'water' ? 0.5 : 0.45;
        for (const m of set.movers) { m.position.x -= sp * dt; if (Math.hypot(m.position.x, m.position.z) > set.limit && m.position.x < 0) m.position.x = Math.sqrt(Math.max(0, set.limit ** 2 - m.position.z ** 2)) - 0.01; }
      }
    }
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(loop);
  return {
    setAnimal, view, zoomBy,
    shiftBy(x, y = 0, now = false) { shift.toX = x; shift.toY = y; if (now) { shift.x = x; shift.y = y; shift.w = 0; } },
    setMoving(on) { moving = on; },
    get moving() { return moving; },
    destroy() { cancelAnimationFrame(raf); renderer.dispose(); canvas.remove(); },
  };
}
