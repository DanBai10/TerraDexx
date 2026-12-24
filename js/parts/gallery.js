// The photo and video gallery on an animal's page. The files stay on Wikimedia Commons: js/data/media.js only lists their names.
// It is locked (pixelated) until the main photo is revealed, so the first look at the real animal is still a surprise.
import { commonsFiles } from './wiki.js';
import { $, esc } from './ui.js';

const time = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export async function createGallery(card, name, media) {
  const grid = $('.shots', card), box = $('.viewbox', card), note = $('.g-note', card);
  let items = [], open = -1, locked = true;
  const setLocked = on => {
    locked = on;
    card.classList.toggle('locked', on);
    note.textContent = on ? '🔒 Reveal the real animal first to unlock these.' : 'Tap one to see it bigger.';
    grid.querySelectorAll('button').forEach(b => { b.disabled = on; });
  };
  const show = i => {
    open = (i + items.length) % items.length;
    const it = items[open], frame = $('.v-frame', box);
    frame.innerHTML = it.video
      ? `<video controls autoplay playsinline poster="${esc(it.thumb)}">${it.sources.map(s => `<source src="${esc(s.src)}" type="${esc(s.type)}">`).join('')}</video>`
      : `<img src="${esc(it.big)}" alt="${esc(`${name}: ${it.text}`)}">`;
    $('.v-text', box).textContent = it.text;
    $('.v-credit', box).innerHTML = `${it.video ? 'Video' : 'Photo'}: ${esc(it.artist)}, ${it.licenceUrl ? `<a href="${esc(it.licenceUrl)}" target="_blank" rel="noopener">${esc(it.licence)}</a>` : esc(it.licence)}, <a href="${esc(it.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
    $('.v-count', box).textContent = `${open + 1} / ${items.length}`;
    const v = $('video', frame), sorry = () => { frame.innerHTML = `<p>This ${it.video ? 'video' : 'photo'} won't play here. <a href="${esc(it.page)}" target="_blank" rel="noopener">Open it on Wikimedia Commons</a></p>`; };
    if (v) $('source:last-child', v)?.addEventListener('error', sorry); else $('img', frame).addEventListener('error', sorry);
    if (!box.open) box.showModal();
  };
  grid.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !locked) show(+b.dataset.i); });
  $('.v-prev', box).addEventListener('click', () => show(open - 1));
  $('.v-next', box).addEventListener('click', () => show(open + 1));
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-close]')) box.close(); });
  box.addEventListener('keydown', e => { if (e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowLeft') show(open - 1); if (e.key === 'ArrowRight') show(open + 1); });
  box.addEventListener('close', () => { $('.v-frame', box).innerHTML = ''; grid.children[open]?.focus(); }); // also stops the video

  setLocked(true);
  const files = await commonsFiles(media.map(m => m[0]));
  items = media.map(([file, text]) => files[file] && { ...files[file], text }).filter(Boolean);
  if (!items.length) return { unlock() {}, empty: true };
  card.hidden = false;
  grid.innerHTML = items.map((it, i) => `<button data-i="${i}" style="--photo:url('${esc(it.thumb).replace(/&#39;/g, '%27')}')" aria-label="${it.video ? 'Play video' : 'See photo'}: ${esc(it.text)}"><img src="${esc(it.thumb)}" alt="" loading="lazy">${it.video ? `<span class="play">▶ ${time(it.seconds)}</span>` : ''}</button>`).join('');
  const count = v => items.filter(it => !!it.video === v).length, photos = count(false), videos = count(true);
  $('h2', card).textContent = [photos && `${photos} photo${photos > 1 ? 's' : ''}`, videos && `${videos} video${videos > 1 ? 's' : ''}`].filter(Boolean).join(' and ');
  setLocked(locked);
  return { unlock: () => setLocked(false) };
}
