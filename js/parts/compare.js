// "Fast, heavy, old?": all animals on one line, from the smallest number to the biggest, with this animal in the middle of attention.
import { SPECIES, knows } from '../data/species.js';
import { frame } from '../data/animals.js';
import { esc } from './ui.js';

const WAYS = {
  speed: { tab: 'Speed', unknown: 'Nobody knows its top speed for sure.', more: 'Faster than', ends: ['Slow', 'Fast'], top: 'It is the fastest of all our animals!', low: 'It is the slowest of our animals.', pos: v => v },
  weight: { tab: 'Weight', unknown: 'Nobody knows its weight for sure.', more: 'Heavier than', ends: ['Light', 'Heavy'], top: 'It is the heaviest of all our animals!', low: 'It is the lightest of our animals.', pos: v => Math.log10(v) },
  lifespan: { tab: 'Life', unknown: 'Nobody knows how long it lives.', more: 'Lives longer than', ends: ['Short', 'Long'], top: 'It lives the longest of all our animals!', low: 'It has the shortest life of our animals.', pos: v => v },
};
const pic = a => { const f = frame(a), b = f.bounds, cv = document.createElement('canvas'); cv.width = b.w; cv.height = b.h; cv.getContext('2d').drawImage(f, -b.x0, -b.y0); return cv; };

export function rank(a, way) {
  const w = WAYS[way], others = SPECIES.filter(x => x !== a && knows(x, way)), less = others.filter(x => x.bars[way] < a.bars[way]).length;
  if (!knows(a, way)) return w.unknown;
  return less === others.length ? w.top : less === 0 ? w.low : `${w.more} ${less} of the ${others.length} others we have numbers for.`;
}
export function createCompare(box, a, link) {
  box.innerHTML = `<div class="cp-tabs" role="group" aria-label="Compare">${Object.entries(WAYS).map(([k, w]) => `<button class="chip" data-way="${k}">${w.tab}</button>`).join('')}</div>
    <p class="cp-value"></p><div class="cp-line"></div><div class="cp-ends"><span></span><span></span></div><p class="cp-rank"></p>`;
  const line = box.querySelector('.cp-line');
  function show(way) {
    const w = WAYS[way], list = SPECIES.filter(x => knows(x, way)).sort((p, q) => p.bars[way] - q.bars[way]), lo = w.pos(list[0].bars[way]), hi = w.pos(list.at(-1).bars[way]);
    const at = x => 5 + 90 * (w.pos(x.bars[way]) - lo) / (hi - lo);
    box.querySelectorAll('[data-way]').forEach(b => { b.classList.toggle('on', b.dataset.way === way); b.setAttribute('aria-pressed', b.dataset.way === way); });
    box.querySelector('.cp-value').innerHTML = `<b>${esc(a.stats[way])}</b>`;
    box.querySelector('.cp-rank').textContent = rank(a, way);
    box.querySelectorAll('.cp-ends span').forEach((s, i) => { s.textContent = w.ends[i]; });
    // pictures only where there is room; the others are dots
    const gap = 12, shown = knows(a, way) ? [a] : [];
    for (const x of [list.at(-1), list[0], ...list]) if (!shown.includes(x) && shown.every(y => Math.abs(at(y) - at(x)) >= gap)) shown.push(x);
    line.replaceChildren(...list.map(x => {
      const el = document.createElement(x === a ? 'span' : 'a'), big = shown.includes(x);
      if (x !== a) { el.href = link(x); el.setAttribute('aria-label', `${x.name}: ${x.stats[way]}`); }
      el.className = `cp-one${x === a ? ' me' : ''}${big ? ' big' : ''}`; el.style.left = `${at(x)}%`; el.title = `${x.name}: ${x.stats[way]}`;
      if (big) el.append(pic(x));
      return el;
    }));
  }
  box.addEventListener('click', e => { const b = e.target.closest('[data-way]'); if (b) show(b.dataset.way); });
  show(['speed', 'weight', 'lifespan'].find(k => knows(a, k)) || 'lifespan');
  return { show };
}
