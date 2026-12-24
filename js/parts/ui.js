// Small helpers shared by the Earth page and the animal page.
import { frame } from '../data/animals.js';
import { sortNote } from '../data/species.js';
import { isFound, hasStar } from './progress.js';
import { snapshot } from '../world/lowpoly.js';

export const $ = (s, el = document) => el.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Animal cards: links to the animal page. The pixel sprite shows first, then the 3D picture replaces it.
export function addCards(el, list, sort = '') {
  for (const a of list) {
    const card = document.createElement('a');
    card.className = 'acard';
    card.href = `animal.html?id=${encodeURIComponent(a.id)}`;
    card.dataset.id = a.id;
    card.innerHTML = `<span class="pic"></span><b>${esc(a.name)}</b><small>${esc(sortNote(a, sort))}</small>`;
    const f = frame(a), cv = document.createElement('canvas');
    cv.width = f.width; cv.height = f.height;
    cv.getContext('2d').drawImage(f, 0, 0);
    $('.pic', card).append(cv);
    snapshot(a.id).then(src => { const img = new Image(); img.src = src; img.alt = ''; cv.replaceWith(img); }).catch(() => { /* keep the sprite */ });
    markCard(card);
    el.append(card);
  }
}
const markCard = card => {
  const found = isFound(card.dataset.id), star = hasStar(card.dataset.id);
  card.classList.toggle('is-found', found);
  $('.badge', card)?.remove();
  if (found || star) $('.pic', card).insertAdjacentHTML('beforeend', `<span class="badge">${found ? '✓ Revealed' : ''}${star ? ' ★' : ''}</span>`);
};
export const refreshCards = () => document.querySelectorAll('.acard').forEach(markCard);

let timer;
export function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('show'), 2800);
}
