// My Dex (dex.html): the collection, shown as an explorer's gadget with a screen and a numbered list.
// Every animal starts as a pixel shadow and fills in once its photo was revealed. ?id=wolf opens on that animal.
import { frame } from './animals.js';
import { SPECIES, HABITATS } from './species.js';
import { HOME, findPlace } from './places.js';
import { snapshot } from './lowpoly.js';
import { mainPhoto } from './wiki.js';
import { isFound, hasStar, onProgress } from './progress.js';
import { $, esc, calm } from './ui.js';

// An animal's number is its place in HOME (places.js), so it never changes as long as new animals go at the end there.
const numbers = Object.keys(HOME);
const no = a => String(numbers.indexOf(a.id) + 1).padStart(3, '0');
const ALL = [...SPECIES].sort((a, b) => numbers.indexOf(a.id) - numbers.indexOf(b.id));
const found = a => isFound(a.id), star = a => hasStar(a.id);
const nameOf = a => (found(a) ? a.name : '???');
const hint = a => `${HABITATS[a.hab].kind} · ${a.home.where}`;
const label = a => (found(a) ? `Number ${no(a)}, ${a.name}${star(a) ? ', quiz star won' : ''}` : `Number ${no(a)}, not found yet. Hint: ${hint(a)}`);

// Animals found since the last visit are marked "New" and play a "fills in" animation.
const SEEN = 'terradex:dex-seen:v1';
let seen = [];
try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch { /* first visit */ }
const fresh = new Set(ALL.filter(a => found(a) && !seen.includes(a.id)).map(a => a.id));
try { localStorage.setItem(SEEN, JSON.stringify(ALL.filter(found).map(a => a.id))); } catch { /* private mode */ }
const badges = a => `${star(a) ? '<span class="star" title="Quiz star">★</span>' : ''}${fresh.has(a.id) ? '<span class="new">New</span>' : ''}`;

// ---------- pictures ----------
// The animal's pixel sprite, or only its shadow while it is not found.
function sprite(a, colour) {
  const f = frame(a), cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = f.width; cv.height = f.height;
  c.drawImage(f, 0, 0);
  if (!found(a)) { c.globalCompositeOperation = 'source-in'; c.fillStyle = colour; c.fillRect(0, 0, cv.width, cv.height); }
  return cv;
}
function picture(el, a) {
  const cv = sprite(a, '#050d18');
  el.append(cv);
  el.classList.toggle('dark', !found(a)); // the 3D picture of a missing animal is only a shadow too
  if (fresh.has(a.id) && !calm) el.classList.add('fills-in');
  snapshot(a.id, { size: 320 }).then(src => { const img = new Image(); img.src = src; img.alt = ''; cv.replaceWith(img); }).catch(() => { /* keep the sprite */ });
}
// The real photo, whole, on a blurred copy of itself, with its credit.
function photo(el, credit, a) {
  mainPhoto(a).then(p => {
    const img = new Image();
    img.alt = `Photo: ${a.name}`;
    img.onload = () => { el.style.setProperty('--photo', `url("${p.thumb}")`); el.classList.add('has-photo'); el.replaceChildren(img); };
    img.onerror = () => el.remove();
    img.src = p.thumb;
    credit.innerHTML = `Photo: ${esc(p.credit)}, <a href="${esc(p.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
  }).catch(() => el.remove());
}

// ---------- the gadget ----------
const screen = $('#screen'), rows = $('#rows');
let picked = new URLSearchParams(location.search).get('id') || '';

function pick(a) {
  picked = a.id;
  try { history.replaceState(null, '', `?id=${encodeURIComponent(a.id)}`); } catch { /* the address is only a nicety */ }
  rows.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === a.id));
  const S = a.stats, got = found(a);
  const facts = [['Weight', S.weight], ['Speed', S.speed], ['Lifespan', S.lifespan], ['Status', a.status]].filter(([, v]) => v);
  screen.innerHTML = `<div class="g-pics"><div class="pic"></div>${got ? '<div class="pic shot"></div>' : ''}</div>
    <p class="no">No. ${no(a)} ${badges(a)}</p><h2>${esc(nameOf(a))}</h2>
    ${got ? `<p class="sci">${esc(a.sci)}</p><p>${esc(a.tagline)}.</p><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : `<p>Not found yet.</p><p>Hint: ${esc(hint(a))}</p>`}
    <a class="btn" href="animal.html?id=${encodeURIComponent(a.id)}">${got ? 'Open its page' : 'Go and reveal it'}</a><p class="credit"></p>`;
  picture($('.pic', screen), a);
  if (got) photo($('.shot', screen), $('.credit', screen), a);
}
rows.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  pick(ALL.find(a => a.id === b.dataset.id));
  // on phones the screen sits above the list: bring it back into view
  if (screen.getBoundingClientRect().top < 60) $('#gadget').scrollIntoView({ block: 'start' });
});
// Animal pages opened from here lead back here, to the same animal.
screen.addEventListener('click', e => {
  if (e.target.closest('a[href^="animal.html"]')) try { sessionStorage.setItem('terradex:back', `./dex.html?id=${encodeURIComponent(picked)}`); sessionStorage.setItem('terradex:backName', 'My Dex'); } catch { /* private mode */ }
});

// ---------- the page ----------
let show = 'all', where = '';
const SHOW = [['all', 'All', () => true], ['found', 'Found', found], ['missing', 'Missing', a => !found(a)]];
const lives = a => !where || a.home.places.includes(where);

function render() {
  const got = ALL.filter(found), n = ALL.length, last = ALL.filter(a => fresh.has(a.id));
  $('#count').textContent = `${got.length} of ${n} found`;
  $('#bar').style.width = `${(got.length / n) * 100}%`;
  $('#stars').textContent = `★ ${ALL.filter(star).length}/${n}`;
  $('#say').textContent = got.length === n ? 'You found them all! Great exploring.'
    : last.length ? (last.length > 3 ? `${last.length} new animals in your Dex!` : `New in your Dex: ${last.map(a => a.name).join(', ')}!`)
      : got.length ? 'Pick a shadow to find your next animal.' : 'Every animal is a mystery. Pick a shadow, then rub away the pixels to find it.';
  $('#show').innerHTML = SHOW.map(([id, name, test]) => `<button class="chip${id === show ? ' on' : ''}" data-show="${id}" aria-pressed="${id === show}">${name} <small>${ALL.filter(a => test(a) && lives(a)).length}</small></button>`).join('');
  const places = [...new Set(ALL.flatMap(a => a.home.places))].map(id => { const here = ALL.filter(a => a.home.places.includes(id)); return `<option value="${id}"${id === where ? ' selected' : ''}>${esc(findPlace(id).name)} (${here.filter(found).length}/${here.length})</option>`; });
  $('#place').innerHTML = `<option value="">Everywhere</option>${places.join('')}`;

  const list = ALL.filter(a => SHOW.find(s => s[0] === show)[2](a) && lives(a));
  $('#gadget').hidden = !list.length;
  $('#none').hidden = !!list.length;
  $('#none').textContent = show === 'missing' ? 'Nothing missing here. You found them all!' : 'Nothing found here yet. Try "All" and pick a shadow.';
  if (!list.length) return;
  rows.replaceChildren(...list.map(a => {
    const b = document.createElement('button');
    b.className = found(a) ? 'is-found' : 'is-missing';
    b.dataset.id = a.id; b.setAttribute('aria-label', label(a));
    b.innerHTML = `<span class="no">${no(a)}</span><span class="mini"></span><b>${esc(nameOf(a))}</b>${badges(a)}`;
    $('.mini', b).append(sprite(a, '#4a6485'));
    return b;
  }));
  const a = list.find(x => x.id === picked) || list.find(x => fresh.has(x.id)) || list.find(found) || list[0];
  pick(a);
  const b = $(`[data-id="${a.id}"]`, rows);
  rows.scrollTop = b.offsetTop - (rows.clientHeight - b.offsetHeight) / 2; // show the picked one in the list
}
$('#show').addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (b) { show = b.dataset.show; render(); $(`[data-show=${show}]`).focus(); } });
$('#place').addEventListener('change', e => { where = e.target.value; render(); $('#place').focus(); });
onProgress(render);
render();
