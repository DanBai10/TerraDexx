// The red panda jumps up and cheers when you find a new animal (animal-page.js). It leaves by itself after a few seconds, or when you tap it.
import { redPanda } from './redpanda.js';
import { the } from '../data/species.js';
import { $, esc, calm } from '../parts/ui.js';

const STAY = 6500, LEAVE = 400; // ms: how long it stays, and how long it takes to jump away (the same as in earth.css)
const COLORS = ['#f2a541', '#7cc07a', '#f0707f', '#5ab4e8', '#fff8e8', '#b79adb'];

// The words under "You found the jaguar!": special ones for the first animal, half of them and all of them.
function words(count, total) {
  if (count >= total) return ['🏆', `That is all ${total}! You are a TerraDexx champion!`];
  if (count === 1) return ['🎉', `Your first animal! It is in My Dex now. ${total - 1} more to find.`];
  if (count === Math.ceil(total / 2)) return ['🎉', `${count} of ${total}. You are halfway there!`];
  if (count === total - 1) return ['🎉', `${count} of ${total}. Only one more to find!`];
  return ['🎉', `${count} of ${total} in My Dex.`];
}

// Pixel confetti that flies up from the panda and falls down.
const confetti = n => Array.from({ length: n }, (_, i) => {
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(1);
  return `<i style="--x:${r(-70, 330)}px;--y:${r(-300, -90)}px;--t:${r(1.1, 2)}s;--d:${r(0, 0.35)}s;--s:${i % 3 ? 8 : 12}px;background:${COLORS[i % COLORS.length]}"></i>`;
}).join('');

let leave = null;
// count: how many animals are found now, out of total.
export function cheer(animal, count, total) {
  leave?.();
  const [icon, more] = words(count, total), el = document.createElement('div');
  el.className = 'cheer';
  el.innerHTML = `<div class="c-bits" aria-hidden="true">${calm ? '' : confetti(count >= total ? 70 : 32)}</div><canvas aria-hidden="true"></canvas><p role="status"></p>`;
  document.body.append(el);
  document.body.classList.add('cheering');
  redPanda($('canvas', el), !calm).mood('happy');
  const say = `<b>${icon} You found ${esc(the(animal))}!</b> ${esc(more)}`;
  setTimeout(() => { $('p', el).innerHTML = say; }, 60); // a moment later, so screen readers notice the new words
  let done = false;
  const go = () => {
    if (done) return;
    done = true; clearTimeout(timer); leave = null;
    el.classList.add('bye'); document.body.classList.remove('cheering');
    setTimeout(() => el.remove(), calm ? 0 : LEAVE);
  };
  const timer = setTimeout(go, count === 1 || count >= total ? STAY * 1.5 : STAY);
  el.addEventListener('click', go);
  leave = go;
}
