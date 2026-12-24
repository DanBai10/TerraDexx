// The two small games inside the red panda chat: a race and a one-question quiz. Both use only facts that are on the site.
import { SPECIES, byId, the } from '../data/species.js';
import { quizFor } from '../data/quizzes.js';
import { frame } from '../data/animals.js';
import { esc, calm } from '../parts/ui.js';
import { SCENES, homeOf } from './panda-scenes.js';

const pick = list => list[Math.floor(Math.random() * list.length)];
const kmh = a => +(a.stats.speed.match(/^up to (\d+) km\/h$/)?.[1] || 0);
const RUNNERS = SPECIES.filter(a => a.hab === 'land' && kmh(a)); // only animals with a clear running speed

// A small moving picture of an animal, in the colours of its home.
export function sprite(a) {
  const cv = document.createElement('canvas'), f = frame(a), home = SCENES[homeOf(a.id)];
  cv.width = f.width; cv.height = f.height; cv.dataset.sprite = a.id; cv.style.background = `linear-gradient(${home.sky[1]} 72%, ${home.ground[0]} 72%)`; cv.getContext('2d').drawImage(f, 0, 0);
  return cv;
}
let tick = 0;
if (!calm) setInterval(() => { // only the pictures you can see
  tick++;
  for (const cv of document.querySelectorAll('canvas[data-sprite]')) if (cv.offsetParent) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(frame(byId(cv.dataset.sprite), { moving: cv.closest('button')?.matches(':hover, :focus-visible') || false, i: tick, blink: tick % 19 === 18 }), 0, 0); }
}, 130);

// box: an empty element in the chat. done(right, words, animal) runs at the end.
export function race(box, done) {
  const a = pick(RUNNERS), b = pick(RUNNERS.filter(x => Math.abs(kmh(x) - kmh(a)) >= 5)), two = [a, b];
  box.innerHTML = '<b class="p-title">Who runs faster? Tap your pick!</b><div class="p-two"></div>';
  for (const x of two) { const t = document.createElement('button'); t.type = 'button'; t.append(sprite(x), x.name); t.onclick = () => run(x); box.lastChild.append(t); }
  function run(mine) {
    const win = kmh(a) > kmh(b) ? a : b, lose = win === a ? b : a, W = 348, H = 116, cv = document.createElement('canvas'), c = cv.getContext('2d'), t0 = performance.now(), total = calm ? 1 : 3400;
    cv.width = W; cv.height = H; cv.className = 'p-track';
    box.innerHTML = `<b class="p-title">Go, ${esc(mine.name)}!</b>`; box.append(cv);
    (function draw() {
      if (!cv.isConnected) return;
      const p = Math.min(1, (performance.now() - t0) / total);
      two.forEach((x, i) => {
        const top = i * 58; c.fillStyle = i ? '#e3b777' : '#eac48a'; c.fillRect(0, top, W, 58); c.fillStyle = '#c99a59'; c.fillRect(0, top + 56, W, 2);
        for (let q = 0; q < W; q += 24) c.fillRect(q, top + 30 + (q * 7) % 20, 5, 1);
        for (let y = 0; y < 58; y += 6) for (let z = 0; z < 2; z++) { c.fillStyle = (y / 6 + z) % 2 ? '#ffffff' : '#13263a'; c.fillRect(W - 40 + z * 6, top + y, 6, 6); }
        const f = frame(x, { moving: p < 1, i: Math.floor((performance.now() - t0) / 70) }), s = Math.min(1, 52 / f.height), end = W - 30 - f.width * s * 0.5, at = p * kmh(x) / kmh(win);
        c.imageSmoothingEnabled = false; c.drawImage(f, 4 + at * (end - 4), top + 55 - f.bounds.y1 * s, f.width * s, f.height * s);
      });
      if (p < 1) return requestAnimationFrame(draw);
      box.firstChild.textContent = mine === win ? '★ You picked the winner!' : `T${the(win).slice(1)} wins!`;
      done(mine === win, `T${the(win).slice(1)} can run at up to ${kmh(win)} km/h, and ${the(lose)} at up to ${kmh(lose)} km/h.`, win);
    })();
  }
}

export function miniQuiz(box, animal, done) {
  const a = animal || pick(SPECIES), q = pick(quizFor(a.id));
  box.innerHTML = `<b class="p-title">${esc(q.q)}</b><div class="p-opts">${q.options.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  box.onclick = e => {
    const i = e.target.closest('[data-i]')?.dataset.i;
    if (i === undefined) return;
    box.onclick = null;
    box.querySelectorAll('[data-i]').forEach((t, n) => { t.disabled = true; if (n === q.answer) { t.className = 'right'; t.prepend('✓ '); } else if (n === +i) { t.className = 'wrong'; t.prepend('✗ '); } });
    done(+i === q.answer, q.why, a);
  };
  return a;
}
