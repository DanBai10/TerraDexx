// Hide and seek (play.html): a real photo hides behind bushes. Every peek, hint and wrong guess costs points.
// Playing never unlocks an animal: My Dex only fills in when its photo is rubbed free on the animal page.
import { frame } from '../data/animals.js';
import { SPECIES, byId } from '../data/species.js';
import { mainPhoto } from '../parts/wiki.js';
import { isFound, foundCount, onProgress } from '../parts/progress.js';
import { $, esc, calm } from '../parts/ui.js';

const ROUNDS = 5, FULL = 100, MIN = 10, WRONG = 25, HINT = 10;
// long and short = bushes along the long and the short side of the photo
const LEVELS = {
  easy: { name: 'Easy', long: 4, short: 3, names: 4, peek: 8, text: '12 big bushes, 4 names' },
  hard: { name: 'Hard', long: 6, short: 5, names: 6, peek: 4, text: '30 small bushes, 6 names' },
};
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- saved: the best score of each level, and the last game (to come back to from an animal page) ----------
const BEST = 'terradex:play-best:v1', LAST = 'terradex:play-last';
const load = (store, key) => { try { return JSON.parse(store().getItem(key)); } catch { return null; } };
const keep = (store, key, value) => { try { store().setItem(key, JSON.stringify(value)); } catch { /* private mode */ } };
const local = () => localStorage, session = () => sessionStorage;
const best = level => Number(load(local, BEST)?.[level]) || 0;

// ---------- photos ----------
// Resolves to { img, w, h, credit, page }. The pixel sprite takes the photo's place when it cannot load.
const photos = new Map();
const late = ms => new Promise((_, no) => { setTimeout(no, ms, new Error('The photo took too long')); });
function photo(a) {
  if (!photos.has(a.id)) {
    const get = mainPhoto(a).then(p => new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => ok({ img, w: img.naturalWidth, h: img.naturalHeight, credit: p.credit, page: p.page });
      img.onerror = () => no(new Error(`No photo for ${a.id}`));
      img.src = p.src;
    }));
    photos.set(a.id, Promise.race([get, late(15000)]).catch(err => {
      console.warn(err);
      photos.delete(a.id); // try again next time
      const f = frame(a);
      return { img: f, w: f.width, h: f.height, sprite: true };
    }));
  }
  return photos.get(a.id);
}
function picture(p) {
  const cv = document.createElement('canvas'), k = Math.min(1, 1300 / Math.max(p.w, p.h));
  cv.width = Math.round(p.w * k); cv.height = Math.round(p.h * k);
  cv.className = p.sprite ? 'shot is-sprite' : 'shot';
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  c.drawImage(p.img, 0, 0, cv.width, cv.height);
  return cv;
}
async function credits(list) {
  const by = (await Promise.all(list.map(async a => ({ a, p: await photo(a) })))).filter(({ p }) => p.page)
    .map(({ a, p }) => `<a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(a.name)}</a> by ${esc(p.credit)}`);
  return by.length ? `Photo${by.length > 1 ? 's' : ''} (Wikimedia Commons): ${by.join(' · ')}` : '';
}

// ---------- bushes, drawn as pixels ----------
const GREENS = [['#1f6b3a', '#2f8a4a', '#48a65c', '#7cc96f'], ['#1b5f43', '#2a7d55', '#3f9a67', '#74c188'], ['#3a6b1f', '#51892c', '#6ea63d', '#a0cc5f']];
function bush(n) {
  const S = 26, cv = document.createElement('canvas'), c = cv.getContext('2d'), g = GREENS[(n * 7 + Math.floor(n / 4)) % 3];
  let seed = n * 97 + 13;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, at = (from, size) => from + Math.floor(rnd() * size);
  cv.width = cv.height = S; c.fillStyle = g[0]; c.fillRect(0, 0, S, S);
  for (let layer = 1; layer < 4; layer++) for (let i = 0; i < 34 - layer * 7; i++) {
    const x = at(0, S), y = at(0, S), w = 5 - layer;
    c.fillStyle = g[layer]; c.fillRect(x - w, y, w * 2 - 1, 2); c.fillRect(x - w + 1, y - 1, w * 2 - 3, 1);
  }
  if (n % 4 === 1) for (let i = 0; i < 3; i++) { // flowers
    const x = at(4, 18), y = at(4, 18);
    c.fillStyle = '#fff'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); c.fillStyle = '#f2a541'; c.fillRect(x, y, 1, 1);
  }
  return cv;
}

// ---------- the first screen ----------
const show = id => { for (const s of ['intro', 'game', 'end']) $(`#${s}`).hidden = s !== id; scrollTo(0, 0); };
const levelButtons = () => Object.entries(LEVELS).map(([id, l]) => `<button data-level="${id}"><b>${l.name}</b><span>${l.text}</span><small>${best(id) ? `Best score: ${best(id)}` : 'Not played yet'}</small></button>`).join('');
const pickLevel = e => { const b = e.target.closest('[data-level]'); if (b) start(b.dataset.level); };
function intro() { $('#levels').innerHTML = levelButtons(); show('intro'); }

// Animals pop up behind the hedge.
const hedge = $('#hedge'), peeker = document.createElement('div');
peeker.className = 'peeker';
hedge.append(peeker, ...Array.from({ length: 9 }, (_, i) => bush(i + 2)));
let popped = shuffle(SPECIES);
function pop() {
  if (!popped.length) popped = shuffle(SPECIES);
  const f = frame(popped.pop()), cv = document.createElement('canvas');
  cv.width = f.width; cv.height = f.height; cv.getContext('2d').drawImage(f, 0, 0);
  peeker.style.left = `${15 + Math.random() * 70}%`;
  peeker.replaceChildren(cv);
}
pop();
if (!calm) peeker.addEventListener('animationiteration', pop);

// ---------- the game ----------
const board = $('#board'), names = $('#names'), hints = $('#hints'), result = $('#result'), say = $('#say');
let level = 'easy', queue = [], round = 0, score = 0, log = [], now = null;

function start(id) {
  const before = new Set(queue); // not the same animals twice in a row
  level = id; round = 0; score = 0; log = [];
  queue = shuffle(SPECIES).sort((x, y) => before.has(x) - before.has(y)).slice(0, ROUNDS);
  history.replaceState(null, '', 'play.html');
  show('game');
  play();
}
function setLeft(v) {
  now.left = Math.max(MIN, v);
  $('#left').textContent = `${now.left} points`;
  $('#bar').style.width = `${now.left}%`;
}
const head = () => { $('#round').textContent = `Animal ${round + 1} of ${ROUNDS}`; $('#score').textContent = `${LEVELS[level].name} · Score ${score}`; };

async function play() {
  const a = queue[round], L = LEVELS[level];
  // the other names come from the same habitat when there are enough animals there
  const others = shuffle(SPECIES.filter(x => x !== a)).sort((x, y) => (y.hab === a.hab) - (x.hab === a.hab)).slice(0, L.names - 1);
  const me = now = { a, options: shuffle([a, ...others]), left: FULL, peeks: 0, wrong: 0, ready: false, done: false };
  board.replaceChildren(); board.classList.add('is-loading');
  result.hidden = true; say.textContent = '';
  for (const el of [names, hints, $('#pts'), $('#how')]) { el.hidden = false; el.inert = true; }
  $('#ask').textContent = 'Who is hiding?';
  $('#how').textContent = `Tap a bush to peek behind it (−${L.peek} points).`;
  names.innerHTML = me.options.map((o, i) => `<button data-id="${o.id}"><span class="key" aria-hidden="true">${i + 1}</span>${esc(o.name)}</button>`).join('');
  hints.innerHTML = `<button data-hint="where">Where it lives <small>−${HINT}</small></button><button data-hint="food">What it eats <small>−${HINT}</small></button>`;
  setLeft(FULL); head();
  $('#ask').focus({ preventScroll: true });

  const p = await photo(a);
  if (now !== me) return;
  const tall = p.h > p.w, cols = tall ? L.short : L.long, rows = tall ? L.long : L.short;
  const woods = document.createElement('div'), grid = document.createElement('div');
  woods.className = 'woods'; grid.className = 'bushes';
  woods.style.setProperty('--ratio', p.w / p.h); woods.style.setProperty('--cols', cols);
  const shift = Math.floor(Math.random() * 40); // other bushes every time
  for (let i = 0; i < cols * rows; i++) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Peek behind bush ${i + 1}`); b.append(bush(i + shift));
    grid.append(b);
  }
  woods.append(picture(p), grid);
  board.classList.remove('is-loading'); board.replaceChildren(woods);
  for (const el of [names, hints, $('#pts'), $('#how')]) el.inert = false;
  me.ready = true;
  if (queue[round + 1]) photo(queue[round + 1]); // get the next one ready
}
const playing = () => now?.ready && !now.done && !$('#game').hidden;
const open = b => { b.classList.add('gone'); b.disabled = true; };

board.addEventListener('click', e => {
  const b = e.target.closest('.bushes button');
  if (!b || b.disabled || !playing()) return;
  const all = [...b.parentElement.children], next = all.slice(all.indexOf(b)).concat(all).find(x => x !== b && !x.disabled);
  const typed = document.activeElement === b;
  open(b); now.peeks++; setLeft(now.left - LEVELS[level].peek);
  if (typed) next?.focus({ preventScroll: true }); // keyboard players stay in the bushes
});
hints.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || !playing()) return;
  const [k, v] = b.dataset.hint === 'where' ? ['Lives in', now.a.home.where] : ['Diet', now.a.stats.diet];
  setLeft(now.left - HINT);
  b.outerHTML = `<p><small>${k}</small>${esc(v)}</p>`;
  say.textContent = '';
});
names.addEventListener('click', e => { const b = e.target.closest('button'); if (b) guess(b.dataset.id); });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !playing()) return;
  const o = now.options[Number(e.key) - 1];
  if (o) guess(o.id);
});

function guess(id) {
  const b = $(`[data-id="${id}"]`, names);
  if (!playing() || !b || b.disabled) return;
  if (id !== now.a.id) {
    b.disabled = true; now.wrong++; setLeft(now.left - WRONG);
    say.textContent = `Not the ${byId(id).name}. Minus ${WRONG} points, try again.`;
    return;
  }
  const me = now, last = round + 1 >= ROUNDS;
  me.done = true; score += me.left; log.push({ id, won: me.left }); head();
  board.querySelectorAll('.bushes button').forEach((x, i) => setTimeout(open, calm ? 0 : i * 540 / board.querySelectorAll('.bushes button').length, x));
  for (const el of [names, hints, $('#pts'), $('#how')]) el.hidden = true;
  say.textContent = '';
  $('#ask').textContent = `${me.a.name}!`;
  result.hidden = false;
  result.innerHTML = `<p class="won">+${me.left} points</p><p>${me.wrong || me.peeks > 3 ? '' : ['Without a single peek!', 'With only 1 peek!', 'With only 2 peeks!', 'With only 3 peeks!'][me.peeks]} ${esc(me.a.facts[0])}</p><button class="btn">${last ? 'See my score' : 'Next animal'}</button><p class="credit"></p>`;
  $('.btn', result).addEventListener('click', () => { if (last) finish(); else { round++; play(); } });
  $('#ask').focus({ preventScroll: true });
  credits([me.a]).then(html => { if (now === me) $('.credit', result).innerHTML = html; });
}

// ---------- the score ----------
function finish() {
  const record = score > best(level), first = !best(level);
  if (record) keep(local, BEST, { ...load(local, BEST), [level]: score });
  keep(session, LAST, { level, score, log });
  history.replaceState(null, '', 'play.html?score');
  end({ level, score, log }, record && !first);
}
function end(game, record) {
  const full = ROUNDS * FULL, el = $('#end'), todo = game.log.filter(x => !isFound(x.id)).length;
  const line = game.score >= full * 0.8 ? 'Amazing! You really know your animals.' : game.score >= full * 0.5 ? 'Great exploring! Can you do it with fewer peeks?' : 'Good try! You will spot them faster next time.';
  el.innerHTML = `<h1 tabindex="-1">${game.score} of ${full} points</h1>
    <p>${record ? '<b class="record">New best score!</b> ' : ''}${line}</p>
    <ul>${game.log.map(({ id, won }) => { const a = byId(id), got = isFound(id); return `<li><span class="frame" data-id="${id}"></span><b>${esc(a.name)}</b><small>+${won} points</small><a class="${got ? 'has' : 'btn'}" href="animal.html?id=${id}" aria-label="${got ? `${esc(a.name)} is in My Dex. Open its page` : `Go and reveal the ${esc(a.name)}`}">${got ? '✓ In My Dex' : 'Go and reveal it'}</a></li>`; }).join('')}</ul>
    ${todo ? `<p>${todo === 1 ? 'One of these is' : `${todo} of these are`} not in your Dex yet. Rub away the pixels on ${todo === 1 ? 'its page' : 'their pages'} to add ${todo === 1 ? 'it' : 'them'}.</p>` : ''}
    <h2>Play again</h2><div class="levels" role="group" aria-label="Choose a level">${levelButtons()}</div><p class="credit"></p>`;
  show('end');
  $('h1', el).focus({ preventScroll: true });
  const list = game.log.map(x => byId(x.id));
  for (const a of list) photo(a).then(p => $(`.frame[data-id="${a.id}"]`, el)?.replaceChildren(picture(p)));
  credits(list).then(html => { const c = $('.credit', el); if (c) c.innerHTML = html; });
}
$('#levels').addEventListener('click', pickLevel);
$('#end').addEventListener('click', e => {
  pickLevel(e);
  // the animal page's back button returns to this score
  if (e.target.closest('a[href^="animal.html"]')) try { sessionStorage.setItem('terradex:back', './play.html?score'); sessionStorage.setItem('terradex:backName', 'my score'); } catch { /* private mode */ }
});

const count = () => { $('#found').textContent = `✓ ${foundCount()}/${SPECIES.length}`; };
const lastGame = () => { const g = load(session, LAST); return g && g.level in LEVELS && g.log?.length && g.log.every(x => byId(x.id)) ? g : null; };
onProgress(() => { count(); if (!$('#end').hidden && lastGame()) end(lastGame()); });
count();
if (new URLSearchParams(location.search).has('score') && lastGame()) end(lastGame()); else intro();
