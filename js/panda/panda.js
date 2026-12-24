// The red panda in the corner of the Earth page. Tap it and it opens its chat (panda-chat.js), which is only loaded then,
// so it does not slow down the first visit. It also tells who lives in the place you point at.
import { redPanda } from './redpanda.js';
import { withThe } from '../data/areas.js';
import { whoLives, SPECIES } from '../data/species.js';
import { $, esc, calm, toast } from '../parts/ui.js';

const style = href => new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = ok; l.onerror = no; document.head.append(l); });

// ---------- what it says about a place ----------
const ASK = 'Ask me!', SETTLE = 250, STAY = 1800; // ms: wait before talking, so it does not chatter when the mouse passes by; keep the words after you leave
const IRREGULAR = { wolf: 'wolves', fox: 'foxes', octopus: 'octopuses', clownfish: 'clownfish' };
// "Brown-throated Sloth" -> "sloths". The giant panda keeps its whole name, because a red panda is talking, and so do bears.
const many = a => { const name = a.name.toLowerCase(), last = name.split(' ').at(-1); return ['panda', 'bear'].includes(last) ? `${name}s` : IRREGULAR[last] || `${last}s`; };
const DOES = { water: 'swim', sky: 'fly' };
// area: a country or a sea, or 'sky' for the whole sky.
function aboutPlace(area) {
  const sky = area === 'sky', where = sky ? 'up here' : `in ${esc(withThe(area.name))}`;
  const list = sky ? whoLives('sky') : SPECIES.filter(a => a.home.areas.includes(area.key));
  if (!list.length) return sky ? 'No sky animals yet. They are coming soon!' : `We don’t have animals from ${esc(withThe(area.name))} yet. Coming soon!`;
  const names = [...new Set(list.map(many))], rest = names.length > 4 ? names.length - 3 : 0;
  const said = rest ? [...names.slice(0, 3), `${rest} more`] : names, first = said.slice(0, -1).join(', ');
  const text = first ? `${first} and ${said.at(-1)}` : said[0], does = list.every(a => a.hab === list[0].hab) && DOES[list[0].hab] || 'live';
  return `<b>${esc(text[0].toUpperCase() + text.slice(1))}</b> ${does} ${where}!`;
}

// place: where the panda stands. go(area key, habitat) flies there, onOpen(open) runs when the chat opens or closes.
export function createPanda(place, { go, onOpen }) {
  const b = document.createElement('button');
  b.className = 'panda-btn'; b.type = 'button'; b.setAttribute('aria-label', 'Ask the red panda');
  b.innerHTML = '<canvas></canvas><span></span>';
  place.append(b);
  const wave = redPanda($('canvas', b), !calm);
  let chat = null, loading = null;
  const load = () => (loading ||= Promise.all([import('./panda-chat.js'), style(new URL('../../css/panda.css', import.meta.url).href)]).then(([m]) => {
    chat = m.createChat({ go, onOpen(on) { document.body.classList.toggle('chatting', on); onOpen(on); if (!on) { wave(); b.focus({ preventScroll: true }); } } });
  }).catch(err => { loading = null; throw err; }));
  b.addEventListener('pointerenter', () => load().catch(() => {}));
  b.addEventListener('click', () => load().then(() => chat.open(true)).catch(() => toast('The red panda is asleep. Please try again.')));

  // Talks about an area (or 'sky'); null = you point at nothing now. Fine to call on every mouse move.
  const words = $('span', b);
  let now = null, next = null, timer = 0;
  words.textContent = ASK;
  function say(area, stay = 0) {
    if (area === next && !stay) return;
    next = area; clearTimeout(timer);
    if (area === now) { if (stay) timer = setTimeout(say, stay, null); return; }
    timer = setTimeout(() => {
      now = area;
      b.classList.toggle('talking', !!area);
      if (area) { words.innerHTML = aboutPlace(area); if (!calm) wave.mood('talk', 1400); } else words.textContent = ASK;
      if (area && stay) timer = setTimeout(say, stay, null);
    }, area ? SETTLE : STAY);
  }
  return { close: () => chat?.open(false), say };
}
