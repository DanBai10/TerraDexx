// One animal's page (animal.html?id=lion): the 3D model, the pixel reveal, facts and the quiz.
import { SPECIES, HABITATS, byId, whoLives } from './species.js';
import { createStage } from './stage3d.js';
import { HAS_READY } from './lowpoly.js';
import { createReveal } from './reveal.js';
import { wikiInfo, mainPhoto } from './wiki.js';
import { MEDIA } from './media.js';
import { createGallery } from './gallery.js';
import { hasSize, drawSize } from './size.js';
import { createQuiz } from './quiz.js';
import { createGuide } from './guide.js';
import { foundCount, starCount, isFound, markFound, onProgress } from './progress.js';
import { areaName, isCountry, flag } from './areas.js';
import { $, esc, calm, addCards, refreshCards, toast } from './ui.js';

const IUCN = [['LC', 'Least Concern', '#7cc07a'], ['NT', 'Near Threatened', '#c4dd6b'], ['VU', 'Vulnerable', '#f6d55c'], ['EN', 'Endangered', '#f39a4c'], ['CR', 'Critically Endangered', '#f0707f'], ['EW', 'Extinct in the Wild', '#b79adb'], ['EX', 'Extinct', '#c9c9c9']];
const a = byId(new URLSearchParams(location.search).get('id')) || SPECIES[0];
const hab = HABITATS[a.hab];

// ---------- text ----------
document.title = `${a.name} — TerraDex`;
$('#kind').textContent = `${hab.icon} ${hab.kind} · ${a.group}`;
$('#name').textContent = a.name;
$('#sci').textContent = a.sci;
$('#tagline').textContent = `${a.tagline}.`;
$('#iucn').innerHTML = `${IUCN.map(([c, , col]) => `<span${c === a.statusCode ? ` class="on" style="--c:${col}"` : ''}>${c}</span>`).join('')}<b>${esc(a.status)}</b>`;
$('#iucn').setAttribute('aria-label', `Conservation status: ${a.status}`);
const S = a.stats;
$('#stats').innerHTML = [['Weight', S.weight], ['Size', S.length || a.heightLabel], ['Top speed', S.speed], ['Lifespan', S.lifespan], ['Diet', S.diet]]
  .filter(([, v]) => v).map(([k, v]) => `<div><span>${k}</span>${esc(v)}</div>`).join('');
if (hasSize(a)) drawSize(a, $('#sizeCv'), $('#sizeCap')); else $('#sizeBox').hidden = true;
$('#aboutText').textContent = a.about;
$('#eats').textContent = a.eats;
$('#lives').textContent = a.habitat;
const lands = a.home.areas.filter(isCountry).map(k => [areaName(k), k]).sort((p, q) => p[0].localeCompare(q[0]));
if (lands.length) {
  $('#inCountries').hidden = false;
  $('#inCountries summary').textContent = `${a.statusCode === 'DOM' ? 'Its homeland covers' : 'Lives in'} ${lands.length === 1 ? lands[0][0] : `${lands.length} countries and territories`}`;
  $('#countryList').innerHTML = lands.map(([name, k]) => `<a class="chip" href="./?place=${k.toLowerCase()}&hab=${a.hab}">${flag(k)}${esc(name)}</a>`).join('');
}
$('#facts').innerHTML = a.facts.map(f => `<li>${esc(f)}</li>`).join('');

// ---------- moving around ----------
// The back button returns to the place you came from, and says its name.
try {
  const b = sessionStorage.getItem('terradex:back'), name = sessionStorage.getItem('terradex:backName');
  if (b?.startsWith('./')) { $('#back').href = b; if (name) $('#back').textContent = `← Back to ${name}`; }
} catch { /* private mode */ }
const link = x => `animal.html?id=${encodeURIComponent(x.id)}`;
const i = SPECIES.indexOf(a), n = SPECIES.length, prev = SPECIES[(i + n - 1) % n], next = SPECIES[(i + 1) % n];
$('#prev').href = link(prev); $('#prev').innerHTML = `<span aria-hidden="true">‹</span><span class="who">${esc(prev.name)}</span>`; $('#prev').setAttribute('aria-label', `Previous animal: ${prev.name}`);
$('#next').href = link(next); $('#next').innerHTML = `<span class="who">${esc(next.name)}</span><span aria-hidden="true">›</span>`; $('#next').setAttribute('aria-label', `Next animal: ${next.name}`);
const near = whoLives(a.hab).filter(x => x !== a && x.home.areas.some(id => a.home.areas.includes(id))).slice(0, 4);
if (near.length) { $('#nearby').hidden = false; addCards($('#nearCards'), near); }
const count = () => { $('#found').textContent = `✓ ${foundCount()}/${n}  ★ ${starCount()}/${n}`; refreshCards(); };
onProgress(count); count();

// ---------- 3D ----------
try {
  const view = createStage($('#viewer'));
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
const showMe = el => el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
const stage = $('#stage'), img = $('.photo', stage);
const revealer = createReveal(stage, {
  onProgress: p => { $('#meter').style.width = `${Math.round(p * 100)}%`; },
  onReveal: () => { guideDone(); gallery.then(g => g.unlock()); $('#reveal').textContent = 'Pixelate again'; if (markFound(a.id)) toast(`${a.name} added to My Dex! ${foundCount()} of ${n} found.`); },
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

// ---------- the first-visit guide: its last two steps ----------
const guide = createGuide(document.body);
function guideDone() { if (guide.active) guide.show('done', { target: $('#quiz'), name: a.name, act: () => { guide.stop(); $('#quiz').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); } }); }
// On a phone the picture is further down, so the tip gets a button that scrolls to it.
const rubTip = act => guide.show('rub', { target: stage, act });
if (guide.active) rubTip(stage.getBoundingClientRect().bottom > innerHeight - 60 ? () => { showMe(stage); rubTip(null); } : null);
