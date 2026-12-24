// One animal's page (animal.html?id=lion): a big 3D picture, then the pixel reveal, fact cards, the map, comparisons and the quiz.
import { SPECIES, HABITATS, byId, whoLives } from '../data/species.js';
import { createStage } from '../world/stage3d.js';
import { HAS_READY } from '../world/lowpoly.js';
import { createReveal } from '../parts/reveal.js';
import { wikiInfo, mainPhoto } from '../parts/wiki.js';
import { MEDIA } from '../data/media.js';
import { createGallery } from '../parts/gallery.js';
import { hasSize, drawSize } from '../parts/size.js';
import { createHomeMap } from '../parts/homemap.js';
import { createCompare } from '../parts/compare.js';
import { createQuiz } from '../parts/quiz.js';
import { createGuide } from '../panda/guide.js';
import { foundCount, starCount, isFound, markFound, onProgress } from '../parts/progress.js';
import { areaName, isCountry, flag } from '../data/areas.js';
import { cheer } from '../panda/cheer.js';
import { $, esc, calm, addCards, refreshCards } from '../parts/ui.js';

// How the animal is doing in the wild: a colour and easy words for each code of the Red List.
const LEVELS = [['LC', 'Doing well', '#7cc07a'], ['NT', 'Needs watching', '#c4dd6b'], ['VU', 'At risk', '#f6d55c'], ['EN', 'In danger', '#f39a4c'], ['CR', 'In great danger', '#f0707f'], ['EW', 'Only left in zoos', '#b79adb'], ['EX', 'Gone forever', '#c9c9c9']];
const a = byId(new URLSearchParams(location.search).get('id')) || SPECIES[0];
const hab = HABITATS[a.hab];

// ---------- text ----------
document.title = `${a.name} — TerraDexx`;
$('#kind').textContent = `${hab.icon} ${hab.kind} · ${a.group}`;
$('#name').textContent = a.name;
$('#sci').textContent = a.sci;
$('#tagline').textContent = `${a.tagline}.`;
const level = LEVELS.find(l => l[0] === a.statusCode); // none for farm animals
$('#risk').innerHTML = level
  ? `<span class="r-bar" aria-hidden="true">${LEVELS.slice(0, 5).map(l => `<i style="--c:${l[2]}"${l === level ? ' class="on"' : ''}></i>`).join('')}</span><span><b>${level[1]}</b> · ${esc(a.status)}</span>`
  : `<b>${esc(a.status)}</b>`;
const S = a.stats;
$('#numbers').innerHTML = [['⚖️', 'Weight', S.weight], ['📏', 'Size', S.length || a.heightLabel], ['⚡', a.bars.speed ? 'Top speed' : 'Speed', S.speed], ['⏳', 'Lifespan', S.lifespan], ['🍽️', 'Food', S.diet]]
  .filter(([, , v]) => v).map(([icon, k, v]) => `<li><span aria-hidden="true">${icon}</span><small>${k}</small><b>${esc(v)}</b></li>`).join('');
if (hasSize(a)) drawSize(a, $('#sizeCv'), $('#sizeCap')); else $('#sizeBox').hidden = true;
$('#aboutText').textContent = a.about;
$('#eats').textContent = a.eats;
$('#facts').innerHTML = a.facts.map((f, k) => `<li><button aria-expanded="false"><span class="f-front"><i aria-hidden="true">?</i>Fact ${k + 1}<small>Tap to turn</small></span><span class="f-back">${esc(f)}</span></button></li>`).join('');
$('#facts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); });

// ---------- where it lives ----------
const goTo = key => `./?place=${key.toLowerCase()}&hab=${a.hab}`;
if (a.statusCode === 'DOM') $('#homeTitle').textContent = 'Its homeland';
$('#lives').textContent = a.habitat;
const FIRST = 8; // the other places are behind a "more" button
const places = a.home.areas.map(k => [areaName(k), k]).sort((p, q) => p[0].localeCompare(q[0]))
  .map(([name, k]) => `<a class="chip" href="${goTo(k)}">${isCountry(k) ? flag(k) : '<span aria-hidden="true">🌊</span> '}${esc(name)}</a>`);
$('#places').innerHTML = places.slice(0, FIRST).join('') + (places.length > FIRST ? `<button class="chip" id="morePlaces">+ ${places.length - FIRST} more</button>` : '');
$('#morePlaces')?.addEventListener('click', () => { $('#places').innerHTML = places.join(''); $('#places').children[FIRST].focus(); });
createHomeMap($('#map'), a, { onPick: p => { location.href = goTo(p.key); } });

// ---------- moving around ----------
// The back button returns to the place you came from, and says its name.
try {
  const b = sessionStorage.getItem('terradex:back'), name = sessionStorage.getItem('terradex:backName');
  if (b?.startsWith('../')) { $('#back').href = b; if (name) $('#back').textContent = `← Back to ${name}`; }
} catch { /* private mode */ }
const link = x => `animal.html?id=${encodeURIComponent(x.id)}`;
const i = SPECIES.indexOf(a), n = SPECIES.length, prev = SPECIES[(i + n - 1) % n], next = SPECIES[(i + 1) % n];
$('#prev').href = link(prev); $('#prev').innerHTML = `<span aria-hidden="true">‹</span><span class="who">${esc(prev.name)}</span>`; $('#prev').setAttribute('aria-label', `Previous animal: ${prev.name}`);
$('#next').href = link(next); $('#next').innerHTML = `<span class="who">${esc(next.name)}</span><span aria-hidden="true">›</span>`; $('#next').setAttribute('aria-label', `Next animal: ${next.name}`);
const near = whoLives(a.hab).filter(x => x !== a && x.home.areas.some(id => a.home.areas.includes(id))).slice(0, 4);
if (near.length) { $('#nearby').hidden = false; addCards($('#nearCards'), near); }
const count = () => { $('#found').textContent = `✓ ${foundCount()}/${n}  ★ ${starCount()}/${n}`; refreshCards(); };
onProgress(count); count();
createCompare($('#compare'), a, link);
$('#versus').href = `compare.html?a=${encodeURIComponent(a.id)}`;
const showMe = el => el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
document.querySelectorAll('.hero-go a').forEach(l => l.addEventListener('click', e => { e.preventDefault(); showMe($(l.getAttribute('href'))); }));

// ---------- 3D ----------
try {
  $('#viewer').addEventListener('wheel', e => e.stopPropagation(), { capture: true }); // the picture is as big as the screen: the wheel scrolls the page, + and - zoom
  const view = createStage($('#viewer'));
  const small = matchMedia('(max-width: 900px)'); // the animal stands beside its name, or above it on a small screen
  const place = () => view.shiftBy(small.matches ? 0 : 0.17, small.matches ? 0.14 : 0, true);
  place(); small.addEventListener('change', place);
  const moveBtn = $('[data-v=walk]'), label = `▶ ${hab.move}`;
  moveBtn.textContent = label;
  view.setAnimal(a, a.hab);
  $('#credit3d').hidden = !HAS_READY(a.id);
  $('#vbar').addEventListener('click', e => {
    const v = e.target.closest('[data-v]')?.dataset.v;
    if (!v) return;
    if (v === 'walk') { view.setMoving(!view.moving); moveBtn.textContent = view.moving ? '❚❚ Stop' : label; moveBtn.classList.toggle('on', view.moving); moveBtn.setAttribute('aria-pressed', view.moving); }
    else if (v === 'in') view.zoomBy(1.2);
    else if (v === 'out') view.zoomBy(1 / 1.2);
    else view.view(v);
  });
} catch (err) { console.warn('3D is not available on this device.', err); $('#viewer').hidden = true; }

// ---------- pixel reveal ----------
const gallery = createGallery($('#gallery'), a.name, MEDIA[a.id] || []).catch(err => { console.warn('No gallery right now.', err); return { unlock() {} }; });
if (isFound(a.id)) gallery.then(g => g.unlock());
const stage = $('#stage'), img = $('.photo', stage);
const revealer = createReveal(stage, {
  onProgress: p => { $('#meter').style.width = `${Math.round(p * 100)}%`; },
  onReveal: () => {
    const guided = guide.active; // then the guide, who is the same red panda, says it
    guideDone(); gallery.then(g => g.unlock()); $('#reveal').textContent = 'Pixelate again';
    if (markFound(a.id) && !guided) cheer(a, foundCount(), n);
  },
});
revealer.load(a);
$('#reveal').addEventListener('click', () => {
  if (revealer.revealed) { revealer.repixelate(); $('#reveal').textContent = 'Reveal now'; } else revealer.revealAll();
});
img.alt = `Photo: ${a.name}`;
const noPhoto = () => { $('#photoError').hidden = false; };
mainPhoto(a).then(p => {
  img.onload = () => stage.classList.add('photo-ready'); img.onerror = noPhoto; img.src = p.src;
  stage.style.setProperty('--photo', `url("${p.src}")`);
  $('#credit').innerHTML = `Photo: ${esc(p.credit)}, <a href="${esc(p.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
}).catch(noPhoto);
wikiInfo(a.wiki).then(info => {
  if (info.extract) { $('#wiki').innerHTML = `${esc(info.extract)}<cite>Live summary from <a href="${esc(info.url)}" target="_blank" rel="noopener">Wikipedia</a></cite>`; $('#wikiCard').hidden = false; }
}).catch(() => { /* the page works without the summary */ });

// ---------- quiz ----------
createQuiz($('#quiz'), a);
if (location.hash === '#quiz') addEventListener('load', () => $('#quiz').scrollIntoView()); // from the red panda: the page has its full height now

// ---------- the first-visit guide: its last two steps ----------
const guide = createGuide(document.body);
function guideDone() { if (guide.active) guide.show('done', { target: $('#quiz'), name: a.name, act: () => { guide.stop(); showMe($('#quiz')); } }); }
// The picture is further down, so the tip gets a button that scrolls to it.
const rubTip = act => guide.show('rub', { target: stage, act });
if (guide.active) rubTip(stage.getBoundingClientRect().bottom > innerHeight - 60 ? () => { showMe(stage); rubTip(null); } : null);
