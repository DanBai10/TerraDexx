import { PixelGrid } from './pixel.js';
import { LAND, CATEGORIES, frame } from './animals.js';
import { createScene } from './scene.js';
import { createReveal } from './reveal.js';
import { wikiInfo, mainPhoto } from './wiki.js';
import { drawSize } from './size.js';
import { quizFor } from './quizzes.js';

const $ = (s, el = document) => el.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const IUCN = [
  ['LC', 'Least Concern'], ['NT', 'Near Threatened'], ['VU', 'Vulnerable'], ['EN', 'Endangered'],
  ['CR', 'Critically Endangered'], ['EW', 'Extinct in the Wild'], ['EX', 'Extinct'],
];

// ---------- saved progress ----------
const STORE = 'terradex:progress:v1';
const progress = (() => {
  try { const p = JSON.parse(localStorage.getItem(STORE)); if (p) return { revealed: p.revealed || [], quiz: p.quiz || {}, best: p.best || {} }; } catch { /* fresh start */ }
  return { revealed: [], quiz: {}, best: {} };
})();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch { /* private mode */ } };

function updateProgress() {
  const r = LAND.filter(a => progress.revealed.includes(a.id)).length, q = LAND.filter(a => progress.quiz[a.id]).length, n = LAND.length;
  $('#revealCount').textContent = `${r}/${n}`;
  $('#revealBar').style.width = `${(r / n) * 100}%`;
  $('#quizCount').textContent = `★ ${q}/${n}`;
  document.querySelectorAll('.card').forEach(c => {
    const id = c.dataset.id;
    c.classList.toggle('is-revealed', progress.revealed.includes(id));
    c.classList.toggle('has-star', !!progress.quiz[id]);
  });
}

// ---------- toast ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.innerHTML = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ---------- pixel icons ----------
function icon(kind, size = 16) {
  const g = new PixelGrid(size, size);
  if (kind === 'land') {
    g.ellipse(8, 11, 4.2, 3.4, '#f2a541');
    [[3.5, 6.5], [6.5, 3.5], [10, 3.5], [13, 6.5]].forEach(([x, y]) => g.ellipse(x, y, 1.6, 2, '#f2a541'));
  } else if (kind === 'water') {
    g.ellipse(7, 8, 5.5, 3.6, '#3fa9d6'); g.poly([[11, 8], [15.5, 4], [15.5, 12]], '#3fa9d6');
    g.rect(4, 7, 1, 1, '#13263a'); g.rect(1, 13, 14, 1, '#7ed0ef');
  } else if (kind === 'sky') {
    g.ellipse(8, 9, 5, 3, '#e8475f'); g.circle(12.5, 6.5, 2.4, '#e8475f'); g.poly([[14, 6], [16, 7], [14, 8]], '#f2a541');
    g.poly([[4, 8], [8, 2], [10, 8]], '#b8324a'); g.rect(12, 6, 1, 1, '#13263a');
  } else {
    g.ellipse(8, 9, 4, 5, '#5aa654'); g.circle(8, 4, 2.4, '#3d7a3a'); g.rect(8, 5, 1, 9, '#2c5a2a');
    [[3, 7], [3, 10], [12, 7], [12, 10]].forEach(([x, y]) => g.rect(x, y, 2, 1, '#2c5a2a'));
  }
  g.outline(0.55);
  const cv = g.toCanvas();
  cv.className = 'px-icon';
  return cv;
}

// ---------- categories ----------
function renderCats() {
  const wrap = $('#cats');
  for (const c of CATEGORIES) {
    const b = el('button', 'cat' + (c.ready ? ' is-on' : ' is-locked'));
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', c.ready ? 'true' : 'false');
    b.append(icon(c.id), el('span', 'cat-name', c.name));
    if (!c.ready) b.append(el('span', 'soon', 'soon'));
    b.addEventListener('click', () => {
      if (c.ready) { $('#guide').scrollIntoView({ behavior: 'smooth' }); return; }
      toast(`<b>${c.name}</b> animals are still being pixelated. Check back soon!`);
    });
    wrap.append(b);
  }
  const soon = {
    water: ['Bottlenose dolphin', 'Green sea turtle', 'Octopus', 'Clownfish'],
    sky: ['Bald eagle', 'Hummingbird', 'Snowy owl', 'Flamingo'],
    creepers: ['Honeybee', 'Chameleon', 'Monarch butterfly', 'Tarantula'],
  };
  const row = $('#coming');
  for (const c of CATEGORIES.filter(c => !c.ready)) {
    const card = el('div', 'soon-card');
    card.append(icon(c.id), el('h3', '', c.name), el('p', '', soon[c.id].join(' · ')), el('span', 'lock', 'Coming soon'));
    row.append(card);
  }
}

// ---------- field guide cards ----------
const cardCanvases = [];
function renderCards() {
  const wrap = $('#cards');
  wrap.innerHTML = '';
  cardCanvases.length = 0;
  const diet = $('#dietChips .is-on').dataset.diet;
  const sort = $('#sortSel').value;
  let list = LAND.filter(a => diet === 'all' || a.stats.diet.startsWith(diet));
  list = [...list].sort((a, b) => sort === 'az' ? a.name.localeCompare(b.name) : b.bars[sort] - a.bars[sort]);
  if (!list.length) wrap.append(el('p', 'empty', 'No animals match that filter yet.'));
  for (const a of list) {
    const card = el('button', 'card');
    card.dataset.id = a.id;
    card.style.setProperty('--accent', a.accent);
    card.setAttribute('aria-label', `${a.name}, open field guide entry`);
    const art = el('div', 'card-art');
    const cv = document.createElement('canvas');
    const f0 = frame(a, {});
    cv.width = f0.width; cv.height = f0.height;
    cv.style.width = `${f0.width * 2}px`; cv.style.height = `${f0.height * 2}px`;
    art.append(cv, el('span', 'stamp', 'Revealed'), el('span', 'qstar', '★'));
    const body = el('div', 'card-body', `
      <h3>${esc(a.name)}</h3>
      <p class="sci">${esc(a.sci)}</p>
      <div class="card-meta">
        <span class="status s-${a.statusCode}" title="${esc(a.status)}">${a.statusCode}</span>
        <span class="diet">${esc(a.stats.diet.split(' ')[0])}</span>
        <span class="metric">${sort === 'az' ? esc(a.tagline) : metricLabel(a, sort)}</span>
      </div>`);
    card.append(art, body);
    card.addEventListener('click', () => openDetail(a));
    card.addEventListener('pointerenter', () => { card.dataset.hover = '1'; });
    card.addEventListener('pointerleave', () => { delete card.dataset.hover; });
    wrap.append(card);
    cardCanvases.push({ a, cv, card, seed: Math.random() * 8 });
  }
  updateProgress();
}

function metricLabel(a, k) {
  if (k === 'speed') return `⚡ ${a.bars.speed} km/h`;
  if (k === 'weight') return `⚖ ~${a.bars.weight.toLocaleString()} kg`;
  return `⌛ ${a.bars.lifespan} yrs`;
}

let cardT = 0;
function animateCards(dt) {
  cardT += dt;
  for (const c of cardCanvases) {
    const moving = !!c.card.dataset.hover;
    const i = Math.floor((cardT + c.seed) * (moving ? 9 : 2.5));
    const blink = !moving && ((cardT + c.seed * 3) % 4) < 0.15;
    const f = frame(c.a, { moving, i, blink });
    const ctx = c.cv.getContext('2d');
    ctx.clearRect(0, 0, c.cv.width, c.cv.height);
    ctx.drawImage(f, 0, 0);
  }
}

// ---------- detail dialog ----------
const dlg = $('#detail');
let current = null, revealer = null, loadToken = 0;

function iucnRow(code) {
  return IUCN.map(([c, n]) => `<span class="iu s-${c}${c === code ? ' is-on' : ''}" title="${n}">${c}</span>`).join('') +
    `<span class="iu-name">${esc(IUCN.find(i => i[0] === code)[1])}</span>`;
}

function fillDetail(a) {
  current = a;
  dlg.style.setProperty('--accent', a.accent);
  $('#dName').textContent = a.name;
  $('#dSci').textContent = a.sci;
  $('#dTag').textContent = a.tagline;
  $('#dIucn').innerHTML = iucnRow(a.statusCode);
  const s = a.stats;
  $('#dStats').innerHTML = [
    ['Weight', s.weight], ['Size', s.length], ['Top speed', s.speed], ['Lifespan', s.lifespan], ['Diet', s.diet],
  ].map(([k, v]) => `<div class="stat"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
  const bar = (label, val, max, text, log) => {
    const pct = log ? Math.log10(val) / Math.log10(max) : val / max;
    return `<div class="bar"><span class="bl">${label}</span><span class="bt"><i style="--w:${Math.max(4, Math.min(100, pct * 100)).toFixed(1)}%"></i></span><span class="bv">${text}</span></div>`;
  };
  $('#dBars').innerHTML =
    bar('Speed', a.bars.speed, 80, `${a.id === 'panda' ? '~' : ''}${a.bars.speed} km/h`) +
    bar('Weight', a.bars.weight, 6000, `~${a.bars.weight.toLocaleString()} kg`, true) +
    bar('Lifespan', a.bars.lifespan, 70, `${a.bars.lifespan} yrs`) +
    '<p class="bar-note">Bars compare the land animals in this guide. Weight uses a log scale.</p>';
  requestAnimationFrame(() => $('#dBars').classList.add('go'));
  $('#dAbout').textContent = a.about;
  $('#dEats').textContent = a.eats;
  $('#dHab').textContent = a.habitat;
  $('#dFacts').innerHTML = a.facts.map((f, i) =>
    `<button class="fact" aria-pressed="false"><span class="front"><b>#${i + 1}</b><em>Tap to flip</em></span><span class="back">${esc(f)}</span></button>`).join('');
  $('#dFacts').querySelectorAll('.fact').forEach(b => b.addEventListener('click', () => {
    b.classList.toggle('flipped'); b.setAttribute('aria-pressed', b.classList.contains('flipped'));
  }));
  renderQuiz(a);
  const idx = LAND.indexOf(a);
  $('#dPrev').textContent = `← ${LAND[(idx + LAND.length - 1) % LAND.length].name}`;
  $('#dNext').textContent = `${LAND[(idx + 1) % LAND.length].name} →`;
  $('#dPos').textContent = `${idx + 1} / ${LAND.length}`;
  $('#dMore').href = `https://en.wikipedia.org/wiki/${encodeURIComponent(a.wiki.replace(/ /g, '_'))}`;
  $('#dWiki').hidden = true;
  $('#credit').textContent = '';
  $('#meter').style.width = '0%';
  $('#revealBtn').hidden = false;
  $('#repixBtn').hidden = true;
  drawSize(a, $('#sizeCv'), $('#sizeCap'));
  loadPhoto(a);
}

function renderQuiz(a) {
  const q = quizFor(a.id)[0], box = $('#dQuiz');
  box.innerHTML = `<p class="q">${esc(q.q)}</p><div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><p class="qfb" aria-live="polite"></p>`;
  if (progress.quiz[a.id]) {
    box.querySelector(`[data-i="${q.answer}"]`).classList.add('right');
    box.querySelector('.qfb').textContent = '★ You already earned this star.';
  }
  box.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    box.querySelectorAll('.opt').forEach(o => o.classList.remove('wrong'));
    if (i === q.answer) {
      b.classList.add('right');
      box.querySelector('.qfb').textContent = 'Correct! ★ Star earned.';
      if (!progress.quiz[a.id]) {
        progress.quiz[a.id] = true; save(); updateProgress();
        const stars = LAND.filter(x => progress.quiz[x.id]).length;
        if (stars === LAND.length) toast('★ <b>Quiz master!</b> You earned every land star.');
      }
    } else {
      b.classList.add('wrong');
      box.querySelector('.qfb').textContent = 'Not quite. Try again! (Hint: check the facts above.)';
    }
  }));
}

async function loadPhoto(a) {
  const token = ++loadToken;
  const stage = $('#stage');
  const img = $('.photo', stage);
  const err = $('.photo-error', stage);
  stage.classList.remove('photo-ready');
  err.hidden = true;
  img.removeAttribute('src'); stage.style.removeProperty('--photo');
  img.alt = `Photo of a ${a.name.toLowerCase()}`;
  wikiInfo(a.wiki).then(info => {
    if (token !== loadToken || !info.extract) return;
    const q = $('#dWiki');
    q.innerHTML = `${esc(info.extract)}<cite>Live summary from <a href="${esc(info.url)}" target="_blank" rel="noopener">Wikipedia</a></cite>`;
    q.hidden = false;
  }).catch(() => { /* the page works without the summary */ });
  try {
    const p = await mainPhoto(a);
    if (token !== loadToken) return;
    img.onload = () => { if (token === loadToken) stage.classList.add('photo-ready'); };
    img.onerror = () => { if (token === loadToken) showErr(); };
    img.src = p.src; stage.style.setProperty('--photo', `url("${p.src}")`);
    $('#credit').innerHTML = `Photo: ${esc(p.credit)}, <a href="${esc(p.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
  } catch {
    if (token === loadToken) showErr();
  }
  function showErr() {
    err.hidden = false;
    $('a', err).href = $('#dMore').href;
    stage.classList.add('photo-ready');
  }
}

function openDetail(a) {
  if (!dlg.open) dlg.showModal();
  $('.dlg', dlg).scrollTop = 0;
  dlg.scrollTop = 0;
  fillDetail(a);
  revealer.load(a);
  $('#stage').classList.remove('hint-off');
}

function onRevealed(a) {
  $('#revealBtn').hidden = true;
  $('#repixBtn').hidden = false;
  $('#meter').style.width = '100%';
  if (!progress.revealed.includes(a.id)) {
    progress.revealed.push(a.id); save(); updateProgress();
    const n = LAND.filter(x => progress.revealed.includes(x.id)).length;
    if (n === LAND.length) toast('🏅 <b>Savanna Ranger!</b> You revealed every land animal.');
    else toast(`You revealed the <b>${esc(a.name)}</b>! ${n}/${LAND.length} discovered.`);
  }
}

function initDialog() {
  revealer = createReveal($('#stage'), {
    onReveal: onRevealed,
    onProgress: p => {
      $('#meter').style.width = `${Math.round(p * 100)}%`;
      if (p > 0) $('#stage').classList.add('hint-off');
      if (p < 1 && !revealer?.revealed) { $('#revealBtn').hidden = false; $('#repixBtn').hidden = true; }
    },
  });
  $('#revealBtn').addEventListener('click', () => revealer.revealAll());
  $('#repixBtn').addEventListener('click', () => { revealer.repixelate(); $('#stage').classList.remove('hint-off'); });
  $('#dClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const step = d => openDetail(LAND[(LAND.indexOf(current) + d + LAND.length) % LAND.length]);
  $('#dPrev').addEventListener('click', () => step(-1));
  $('#dNext').addEventListener('click', () => step(1));
  dlg.addEventListener('keydown', e => {
    if (e.target.closest('select, input')) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}

// ---------- world ----------
function initWorld() {
  const tag = $('#tag');
  const scene = createScene($('#world'), LAND.slice(0, 8), { // the first eight; everyone is in the field guide
    onSelect: a => openDetail(a),
    onHover: (a, p) => {
      if (!a) { tag.hidden = true; return; }
      tag.hidden = false;
      tag.innerHTML = `<b>${esc(a.name)}</b><span>${progress.revealed.includes(a.id) ? '✓ revealed' : 'click to meet'}</span>`;
      tag.style.left = `${p.x * 100}%`;
      tag.style.top = `${p.y * 100}%`;
    },
  });
  const setTime = name => {
    scene.setTheme(name);
    document.querySelectorAll('.world-ui .pill').forEach(o => o.classList.toggle('is-on', o.dataset.theme === name));
  };
  document.querySelectorAll('.world-ui .pill').forEach(b => b.addEventListener('click', () => setTime(b.dataset.theme)));
  return { setTime };
}

// ---------- design style (temporary while choosing a look) ----------
const STYLE_KEY = 'terradex:style';
const STYLE_TIME = { arcade: 'night', glass: 'sunset' };
function initStylePicker(world) {
  const pick = $('#stylePick');
  const apply = id => {
    document.documentElement.dataset.style = id;
    pick.value = id;
    world.setTime(STYLE_TIME[id] || 'day');
  };
  apply(document.documentElement.dataset.style || 'savanna');
  pick.addEventListener('change', () => {
    try { localStorage.setItem(STYLE_KEY, pick.value); } catch { /* private mode */ }
    apply(pick.value);
  });
}

// ---------- boot ----------
renderCats();
renderCards();
const world = initWorld();
initStylePicker(world);
initDialog();
updateProgress();

$('#dietChips').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  document.querySelectorAll('#dietChips .chip').forEach(c => c.classList.toggle('is-on', c === b));
  renderCards();
});
$('#sortSel').addEventListener('change', renderCards);

// ?open=<id> opens an animal page straight away (used by the style comparison page).
const openId = new URLSearchParams(location.search).get('open');
const openAnimal = LAND.find(a => a.id === openId);
if (openAnimal) requestAnimationFrame(() => openDetail(openAnimal));

let last = performance.now();
(function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  animateCards(dt);
  requestAnimationFrame(tick);
})(last);
