// The home page: a clean 3D Earth with every country and sea. Tap one to land there: a 3D place with its animals, where you pick one.
// The address remembers where you are (?place=kenya&hab=land, ?hab=sky, ?list=1&q=wolf), so Back and links work.
import { createPlanet, latLon, toLatLon } from '../world/planet.js';
import { createLand, SPOTS } from '../world/land.js';
import { AREAS, findArea, loadWorld, flag } from '../data/areas.js';
import { SPECIES, HABITATS, DIETS, SORTS, whoLives, search, searchAreas, refine } from '../data/species.js';
import { foundCount, onProgress } from '../parts/progress.js';
import { createGuide } from '../panda/guide.js';
import { createPanda } from '../panda/panda.js';
import { createClock, shortTime, longTime } from '../parts/clock.js';
import { preload } from '../world/lowpoly.js';
import { quiet } from '../world/smooth.js';
import { $, esc, calm, addCards, refreshCards } from '../parts/ui.js';

const PAGE = 12; // cards shown at a time in the list
const FAR = 4.1; // camera distance in space
const stage = $('#earth'), visit = $('#visit'), panel = $('#panel'), tray = $('#tray'), tip = $('#tip');
const wait = ms => new Promise(r => setTimeout(r, ms));
const plural = n => `${n} animal${n === 1 ? '' : 's'}`;
const countIn = area => SPECIES.filter(a => a.home.areas.includes(area.key)).length, hasAnimals = area => countIn(area) > 0;

let world = null;          // the country map
let P = null, land = null; // the planet and the 3D place (null if 3D does not work on this device)
let at = null;             // null = space, { area, hab } = an area (area null = the whole sky), { list: true, q } = every animal
let filters = {}, shown = PAGE, page = 0, current = [], listOpen = false, trip = 0;
const visiting = () => !!at && !at.list;

// ---------- the first-visit guide ----------
const guide = createGuide(stage);
function guideStep() {
  if (!guide.active) return;
  if (at) guide.show('meet', { target: at.list ? $('#cards') : $('#tray') });
  else if (!guide.spun) guide.show('spin', { act: () => { guide.didSpin(); guideStep(); } });
  else guide.show('land', { act: () => goArea(findArea('kenya')) });
}

// ---------- the red panda in the corner ----------
let chatting = false;
const panda = createPanda(stage, {
  // The panda takes you somewhere. From another place you see the Earth again first, so it feels like a trip.
  async go(key, hab) {
    const area = findArea(key), to = { area, hab: habitatsOf(area).includes(hab) ? hab : firstHab(area) };
    if (visiting() && at.area === area && at.hab === to.hab) return;
    if (visiting() && at.area !== area && land) { go(null, { push: false, focus: false }); await wait(1300); }
    await go(to, { focus: false });
    await wait(500);
  },
  onOpen(on) { chatting = on; if (!visiting()) makeRoom(); },
});
// Moves the Earth aside for the list or the chat. (On wide screens the chat has its own room, see earth.css.)
function makeRoom() {
  const wide = innerWidth > 720;
  P?.shiftView(...(at ? (wide ? [200, 0] : [0, stage.clientHeight * 0.28]) : chatting && !wide ? [0, stage.clientHeight * 0.3] : chatting && innerWidth < 1000 ? [-200, 0] : [0, 0]));
}

// ---------- the clock: your own time, or the time in the place you point at or visit ----------
const clock = createClock($('#clock'));
const tellTime = () => clock.show((visiting() ? at.area : pointed?.area) || null);
const placeTime = () => { if (visiting()) $('#vTime').textContent = at.area ? longTime(at.area) : ''; };
setInterval(placeTime, 5000);

// ---------- address ----------
const toUrl = s => {
  if (!s) return '../';
  const q = new URLSearchParams();
  if (s.list) { q.set('list', '1'); if (s.q) q.set('q', s.q); } else { if (s.area) q.set('place', s.area.id); q.set('hab', s.hab); }
  return `./?${q}`;
};
function fromUrl() {
  const q = new URLSearchParams(location.search), area = findArea(q.get('place')), hab = q.get('hab');
  if (q.has('list')) return { list: true, q: q.get('q') || '' };
  if (area) return { area, hab: habitatsOf(area).includes(hab) ? hab : firstHab(area) };
  return hab === 'sky' ? { area: null, hab } : null;
}
const remember = () => { try { sessionStorage.setItem('terradex:back', toUrl(at)); sessionStorage.setItem('terradex:backName', at?.area?.name || ''); } catch { /* private mode */ } };
// What you can look at in an area: sea areas have water, land areas have land and maybe birds.
const habitatsOf = area => (!area ? ['sky'] : area.sea ? ['water'] : ['land', ...(whoLives('sky', area).length ? ['sky'] : [])]);
// Where you arrive first: on the land, unless only the sky has animals.
const firstHab = area => { const habs = habitatsOf(area); return habs.find(k => whoLives(k, area).length) || habs[0]; };

// ---------- going places ----------
async function go(next, { push = true, focus = true, instant = calm } = {}) {
  const was = visiting(), from = at, my = ++trip;
  at = next; filters = {}; shown = PAGE; page = 0; listOpen = false;
  if (push) history.pushState(null, '', toUrl(at));
  remember(); hideTip(); point(null); tellTime();
  if (!at?.list) $('#search').value = ''; else if ($('#search').value !== at.q) $('#search').value = at.q;
  document.body.classList.toggle('away', !!at);
  if (at) render();
  guideStep();
  showPanel(); panel.scrollTop = 0;
  if (!visiting()) { // in space, maybe with the list open
    document.body.classList.remove('visiting'); visit.inert = true;
    P?.pause(false);
    makeRoom();
    if (P && was) { P.setSpin(false); fly(from.area ? { lat: Math.max(-30, Math.min(35, from.area.lat)), lon: from.area.lon } : null, FAR); }
    P?.setSpin(!calm && !at);
    if (at && focus) $('#pTitle').focus({ preventScroll: true });
    setTimeout(() => { if (my === trip) land?.run(false); }, 500);
    return;
  }
  if (!land) { document.body.classList.add('visiting'); return; } // no 3D: the list panel shows the animals
  land.setPlace(at.hab === 'sky' ? 'sky' : at.area.scene, at.hab);
  const ready = [land.prepare(), showAnimals()];
  if (!was && !instant && P) { // fly down, then fade into the place
    P.setSpin(false);
    const c = toLatLon(P.camera.position), to = at.area || c;
    P.flyTo(to.lat, to.lon, 1.5, 950);
    await new Promise(r => setTimeout(r, 620));
    if (my !== trip) return;
  }
  if (!instant) await ready[0]; // a direct link goes straight there
  if (my !== trip) return;
  land.run(true); visit.inert = false;
  document.body.classList.add('visiting');
  if (focus) $('#vTitle').focus({ preventScroll: true });
  await Promise.all([ready[1], new Promise(r => setTimeout(r, 600))]);
  if (my === trip) P?.pause(true); // the Earth is covered now
}
async function fly(to, d) {
  const c = to || toLatLon(P.camera.position);
  await P.flyTo(c.lat, c.lon, d, calm ? 1 : 1100);
  P.setSpin(P.spin); // flying stops the slow turning, so switch it back on if it was on
}

// ---------- the list of animals here ----------
function render() {
  const base = at.list ? search(at.q) : whoLives(at.hab, at.area);
  current = refine(base, filters);
  const name = at.list ? (at.q ? `🔍 “${at.q}”` : '🌍 All animals') : at.area?.name || 'The whole sky';
  $('#pTitle').textContent = name;
  $('#pSub').textContent = current.length < base.length ? `${current.length} of ${plural(base.length)}.` : base.length ? `${plural(base.length)}. Tap one to meet it.` : at.list ? 'No animal matches that yet.' : 'No animals added yet.';
  const spots = at.list && at.q ? searchAreas(at.q).slice(0, 8) : [];
  $('#goto').innerHTML = spots.length ? `<b>Go to</b>${spots.map(a => `<button class="chip" data-area="${a.id}">${flag(a.code)}${esc(a.name)}</button>`).join('')}` : '';
  renderFilters(base); renderCards();
  if (at.list) return;
  $('#vTitle').innerHTML = flag(at.area?.code) + esc(name);
  $('#vSub').textContent = base.length ? `${plural(base.length)} ${at.hab === 'water' ? 'in the water' : at.hab === 'sky' ? 'in the sky' : 'on the land'}. Tap one to meet it.` : at.area ? 'No animals here yet. These are the nearest ones.' : '';
  placeTime();
  const habs = habitatsOf(at.area);
  $('#habs').innerHTML = habs.length < 2 ? '' : habs.map(k => `<button class="chip${k === at.hab ? ' on' : ''}" data-hab="${k}" aria-pressed="${k === at.hab}">${HABITATS[k].icon} ${HABITATS[k].name} <small>${whoLives(k, at.area).length}</small></button>`).join('');
  renderTray(base);
}
const onStage = () => current.slice(page * SPOTS, (page + 1) * SPOTS);
function renderTray(base) {
  const pages = Math.ceil(current.length / SPOTS), box = $('#picks'), now = onStage();
  box.innerHTML = '';
  addCards(box, now);
  if (!base.length) addNearby(box);
  else if (!current.length) box.innerHTML = '<p class="soon">No animals match these filters.</p>';
  $('#prevSet').hidden = $('#nextSet').hidden = pages < 2;
  $('#prevSet').disabled = page === 0; $('#nextSet').disabled = page >= pages - 1;
  $('#range').textContent = pages < 2 ? '' : `${page * SPOTS + 1}–${page * SPOTS + now.length} of ${current.length}`;
  $('#listBtn').hidden = base.length < 3;
}
const showAnimals = () => (land && visiting() ? land.setAnimals(onStage()) : null);
function turnPage(by) { page += by; renderTray(whoLives(at.hab, at.area)); showAnimals(); }
// A place without animals shows the closest ones instead, each with the country or sea it lives in.
function nearby(area, max = 4) {
  const p = latLon(area.lat, area.lon), d = a => latLon(a.lat, a.lon).dot(p), out = [];
  for (const from of AREAS.filter(a => a !== area && a.sea === area.sea && hasAnimals(a)).sort((a, b) => d(b) - d(a))) {
    for (const animal of whoLives(at.hab, from)) if (out.length < max && !out.some(o => o.animal === animal)) out.push({ animal, from });
    if (out.length >= max) break;
  }
  return out;
}
function addNearby(el) {
  if (!at.area) return;
  const first = el.children.length;
  for (const [i, { animal, from }] of nearby(at.area).entries()) {
    addCards(el, [animal]);
    el.children[first + i].insertAdjacentHTML('beforeend', `<span class="from">${flag(from.code)}${esc(from.name)}</span>`);
  }
}
function showPanel() {
  const open = !!at && (at.list || listOpen || !land);
  panel.classList.toggle('open', open); panel.inert = !open;
  $('#listBtn').setAttribute('aria-expanded', open);
}
function renderFilters(base) {
  const box = $('#filters');
  if (base.length < 3) { box.innerHTML = ''; return; }
  const groups = [...new Set(base.map(a => a.group))].sort();
  const select = (name, label, all, opts) => `<select data-f="${name}" aria-label="${label}"><option value="">${all}</option>${opts.map(([v, t]) => `<option value="${v}"${filters[name] === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  box.innerHTML = select('diet', 'Filter by diet', 'Any food', DIETS)
    + (groups.length > 1 ? select('group', 'Filter by animal group', 'Any group', groups.map(g => [g, `${g}s`])) : '')
    + select('sort', 'Sort', 'Sort by…', SORTS)
    + `<button class="chip${filters.risk ? ' on' : ''}" data-risk aria-pressed="${!!filters.risk}">At risk</button>`;
}
function renderCards() {
  const el = $('#cards');
  el.innerHTML = '';
  addCards(el, current.slice(0, shown), filters.sort);
  $('#more').hidden = current.length <= shown;
  const empty = !at.list && !whoLives(at.hab, at.area).length;
  if (!current.length) el.innerHTML = `<p class="soon">${empty ? 'No animals here yet. These are the nearest ones.' : Object.values(filters).some(Boolean) ? 'No animals match these filters.' : at.list ? 'Try another name, or a country like “Kenya”.' : 'More animals are coming soon!'}</p>`;
  if (empty) addNearby(el);
}
const refilter = () => { const f = document.activeElement?.dataset; shown = PAGE; page = 0; render(); showAnimals(); const again = f?.f ? `[data-f="${f.f}"]` : f && 'risk' in f ? '[data-risk]' : null; if (again) $(again, panel)?.focus(); };
$('#filters').addEventListener('change', e => { filters[e.target.dataset.f] = e.target.value; refilter(); });
$('#filters').addEventListener('click', e => { if (e.target.closest('[data-risk]')) { filters.risk = !filters.risk; refilter(); } });
$('#more').addEventListener('click', () => { addCards($('#cards'), current.slice(shown, shown + PAGE), filters.sort); shown += PAGE; $('#more').hidden = current.length <= shown; });
$('#habs').addEventListener('click', e => { const b = e.target.closest('[data-hab]'); if (b) { go({ ...at, hab: b.dataset.hab }, { focus: false }); $(`[data-hab="${b.dataset.hab}"]`)?.focus(); } });
document.addEventListener('click', e => { const id = e.target.closest?.('[data-area]')?.dataset.area; if (id) goArea(findArea(id)); });
$('#prevSet').addEventListener('click', () => turnPage(-1));
$('#nextSet').addEventListener('click', () => turnPage(1));
$('#listBtn').addEventListener('click', () => { listOpen = !listOpen; showPanel(); if (listOpen) $('#pTitle').focus({ preventScroll: true }); });
for (const [type, id] of [['pointerover', 1], ['focusin', 1], ['pointerout', 0], ['focusout', 0]]) $('#picks').addEventListener(type, e => { const c = e.target.closest('.acard'); if (c) land?.point(id ? c.dataset.id : null); });
const goArea = (area, opts) => go({ area, hab: firstHab(area) }, opts);

// ---------- search ----------
let typing;
$('#search').addEventListener('input', e => {
  clearTimeout(typing);
  typing = setTimeout(() => {
    const q = e.target.value.trim();
    if (!q && !at?.list) return;
    if (at?.list) { at.q = q; history.replaceState(null, '', toUrl(at)); remember(); shown = PAGE; render(); } else go({ list: true, q }, { focus: false });
  }, 250);
});
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); if (at?.list && current.length === 1) location.href = `animal.html?id=${encodeURIComponent(current[0].id)}`; });
$('#allBtn').addEventListener('click', () => { $('#search').value = ''; go({ list: true, q: '' }); });

// ---------- closing ----------
$('#back').addEventListener('click', () => go(null));
$('#close').addEventListener('click', () => { if (visiting() && land) { listOpen = false; showPanel(); $('#listBtn').focus(); } else go(null); });
addEventListener('keydown', e => { if (e.key !== 'Escape' || !at || $('#about').open) return; if (visiting() && listOpen) $('#close').click(); else go(null); });
addEventListener('popstate', () => go(fromUrl(), { push: false }));

const about = $('#about');
$('#aboutBtn').addEventListener('click', () => about.showModal());
$('#tourBtn').addEventListener('click', () => { about.close(); panda.close(); guide.start(); if (at) go(null); else guideStep(); });
about.addEventListener('click', e => { if (e.target === about || e.target.closest('[data-close]')) about.close(); });

const countFound = () => { $('#found').textContent = `✓ ${foundCount()}/${SPECIES.length}`; refreshCards(); };
onProgress(countFound); countFound();

const showTip = (x, y, title, text) => { tip.innerHTML = `${esc(title)}<small>${esc(text)}</small>`; tip.classList.add('on'); tip.style.left = `${Math.min(x, innerWidth - tip.offsetWidth - 28)}px`; tip.style.top = `${y}px`; };
const hideTip = () => tip.classList.remove('on');
const meet = a => { location.href = `animal.html?id=${encodeURIComponent(a.id)}`; };

// ---------- the Earth ----------
let pointed = null; // { area } or { sky: true } under the mouse
function point(p) { pointed = p; P?.highlightArea(p?.area?.index ?? -1, !!p?.sky); tellTime(); panda.say(at || !p ? null : p.sky ? 'sky' : p.area); }

function startEarth() {
  P = createPlanet(stage, { start: { lat: 12, lon: 15 }, autoRotate: !calm, map: world });
  P.fadeAreas(AREAS.filter(a => !a.sea && !hasAnimals(a)).map(a => a.index)); // grey = no animals yet
  const areaOf = h => (h?.kind === 'land' || h?.kind === 'water' ? world.areaAt(h.lat, h.lon) : null);
  let down = null;
  P.canvas.addEventListener('pointermove', e => {
    if (down && e.buttons && !guide.spun && guide.active && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 60) { guide.didSpin(); guideStep(); }
    if (e.buttons || e.pointerType !== 'mouse') { point(null); return; }
    const h = P.pick(e.clientX, e.clientY), area = areaOf(h);
    point(area ? { area, spot: h.point } : h?.kind === 'sky' ? { sky: true } : null);
    P.canvas.style.cursor = h ? 'pointer' : '';
  });
  P.canvas.addEventListener('pointerleave', () => point(null));
  P.canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  P.canvas.addEventListener('pointerup', e => {
    const from = down; down = null;
    if (!from) return;
    if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) { // turned: a finger cannot point, so the panda talks about the middle of the Earth
      if (e.pointerType !== 'mouse') setTimeout(() => { if (at || down) return; const c = toLatLon(P.camera.position); panda.say(world.areaAt(c.lat, c.lon), 5000); }, 350);
      return;
    }
    const h = P.pick(e.clientX, e.clientY), area = areaOf(h);
    if (area) goArea(area); else if (h?.kind === 'sky') go({ area: null, hab: 'sky' });
  });

  // One small dot per country or sea area, with room between them: zoom in and more appear. They are buttons, so the Earth also works with the keyboard.
  const dots = AREAS.map(area => {
    const b = document.createElement('button'), n = countIn(area);
    b.className = `dot${area.sea ? ' sea' : ''}${n ? '' : ' empty'}`;
    b.setAttribute('aria-label', n ? `${area.name}, ${plural(n)}` : `${area.name}, animals coming soon`);
    b.addEventListener('click', () => goArea(area));
    b.addEventListener('pointerenter', () => point({ area })); b.addEventListener('pointerleave', () => point(null));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { point({ area }); P.setSpin(false); P.flyTo(area.lat, area.lon, FAR, calm ? 1 : 500); } });
    b.addEventListener('blur', () => point(null));
    $('#dots').append(b);
    return { b, area, pos: latLon(area.lat, area.lon), on: false, rank: area.size * (n ? 4 : 1) };
  }).sort((p, q) => q.rank - p.rank);
  const GAP = 54; // pixels between dots
  let tick = 0, seen = '';
  function thinOut() {
    const c = P.camera.position, key = `${c.x.toFixed(2)},${c.y.toFixed(2)},${c.z.toFixed(2)},${P.view.w}`;
    if (key === seen) return;
    seen = key;
    const eye = c.clone().normalize(), edge = Math.max(0.38, 1 / c.length() + 0.12), taken = [], zoomed = c.length() < 2.6;
    const busy = document.activeElement;
    for (const d of zoomed ? dots : [...dots.filter(d => d.on), ...dots.filter(d => !d.on)]) { // from far away, keep the ones already there, so they do not flicker
      d.on = false;
      if (d.pos.dot(eye) < edge) continue;
      const s = P.toScreen(d.pos);
      if (d.b !== busy && taken.some(t => Math.abs(t.x - s.x) < GAP && Math.abs(t.y - s.y) < GAP && Math.hypot(t.x - s.x, t.y - s.y) < GAP)) continue;
      d.on = true; taken.push(s);
    }
  }

  // Only one name at a time: the area you point at, or else the one in the middle of the Earth.
  const here = $('#here'), put = (el, x, y) => { el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; };
  let label = '', labelAt = 0, half = 0;
  P.onFrame(() => {
    if (visiting()) return;
    const eye = P.camera.position.clone().normalize(), c = toLatLon(eye), edge = Math.max(0.38, 1 / P.camera.position.length() + 0.12);
    if (tick++ % 12 === 0) { thinOut(); document.body.classList.toggle('close-up', P.camera.position.length() < 2.6); }
    for (const { b, pos, on: free } of dots) {
      const f = pos.dot(eye), on = free && f > edge;
      b.classList.toggle('on', on);
      if (on) { const s = P.toScreen(pos.clone().multiplyScalar(1.03)); put(b, s.x, s.y); b.style.opacity = Math.min(1, (f - edge) * 6); }
    }
    const area = pointed?.area || (pointed?.sky ? null : world.areaAt(c.lat, c.lon));
    const key = pointed?.sky ? 'sky' : area?.id || '', minute = Math.floor(Date.now() / 60000);
    if (key !== label || minute !== labelAt) {
      label = key; labelAt = minute;
      const time = area ? shortTime(area) : '', n = pointed?.sky ? whoLives('sky').length : area ? countIn(area) : 0;
      here.innerHTML = key ? `${pointed?.sky ? '' : flag(area.code)}<span>${pointed?.sky ? 'The sky' : esc(area.name)}<small>${n ? plural(n) : 'coming soon'}${time ? ` · ${time}` : ''}</small></span>` : '';
      half = here.offsetWidth / 2 + 8; // measured only when the text changes: measuring every frame is slow
    }
    let v;
    if (pointed?.sky) v = P.camera.up.clone().sub(eye.clone().multiplyScalar(P.camera.up.dot(eye))).setLength(1.02); // on the top edge
    else if (area) { v = latLon(area.lat, area.lon); if (v.dot(eye) < 0.45) v = pointed?.spot?.clone() || eye.clone(); }
    if (v) { const s = P.toScreen(v); put(here, Math.min(P.view.w - half, Math.max(half, s.x)), Math.max(30, s.y - (pointed?.sky ? 0 : 36))); }
  });
}

// ---------- start ----------
// Two frames first, so the page and its "Building the Earth" note are on screen before the heavy work.
requestAnimationFrame(() => requestAnimationFrame(async () => {
  try {
    world = await loadWorld();
    startEarth();
    land = createLand($('#land'), {
      onHover: (a, e) => (a ? showTip(e.clientX, e.clientY, a.name, 'Tap to meet it') : hideTip()),
      onPick: meet,
    });
  } catch (err) { console.warn('3D is not available, showing the list instead.', err); P = land = null; document.body.classList.add('no-3d'); }
  $('#loading').remove();
  const start = fromUrl() || (P ? null : { list: true, q: '' });
  guide.welcome();
  if (start) go(start, { push: false, focus: false, instant: true }); else guideStep();
  if (land) { await quiet(4000); await preload(); if (!visiting()) await land.warmUp(); } // get ready for the first landing
}));
