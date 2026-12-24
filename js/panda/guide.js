// The first-visit guide: a pixel red panda that gives one short tip at a time, and moves on when you do the thing. It starts on
// the Earth page and follows you to the first animal. It shows once; "Show me around" in the About box plays it again.
import { redPanda } from './redpanda.js';
import { foundCount, starCount } from '../parts/progress.js';
import { $, esc, calm } from '../parts/ui.js';

// title and say = the tip, act = the words on its button (the page decides what the button does)
const STEPS = [
  { id: 'spin', icon: '🌍', title: 'Welcome!', say: 'Hi, I’m your guide. <b>Drag the Earth</b> to spin it around.', act: 'Next' },
  { id: 'land', icon: '📍', title: 'Pick a place', say: '<b>Tap a country or a sea</b> to land there.', act: 'Take me to Kenya' },
  { id: 'meet', icon: '🐾', title: 'Say hello', say: '<b>Tap an animal</b> to meet it.', act: 'Next' },
  { id: 'rub', icon: '🔍', title: 'Who is hiding?', say: '<b>Rub the pixels away</b> to see the real photo!', act: 'Show me where' },
  { id: 'done', icon: '⭐', title: 'You found it!', say: 'The {name} is in <b>My Dex</b> now. Read the facts, then win its star in the quiz.', act: 'Go to the quiz' },
];

// The chat box: a title bar, the tip, then the progress and the button.
function chatBox(i, { name = '', button = true } = {}) {
  const s = STEPS[i], n = STEPS.length, last = i === n - 1;
  return `<div class="g-head"><span class="g-title"><span aria-hidden="true">${s.icon}</span>${s.title}</span><button class="g-skip" data-guide="stop" aria-label="${last ? 'Close' : 'Skip'} the guide"><span class="g-word">${last ? 'Close' : 'Skip'} </span>✕</button></div>
    <p class="g-say">${s.say.replace('{name}', esc(name))}</p>
    <div class="g-foot"><span class="g-dots" role="img" aria-label="Tip ${i + 1} of ${n}">${STEPS.map((_, k) => `<i class="${k < i ? 'did' : k === i ? 'now' : ''}"></i>`).join('')}</span>${button ? `<button class="btn" data-guide="act">${esc(s.act)}</button>` : ''}</div>`;
}

// What is saved: nothing yet, 'new', 'spun' (did the first step) or 'done'.
const KEY = 'terradex:guide:v1';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = value => { try { localStorage.setItem(KEY, value); return true; } catch { return false; } };

// place: the element the guide is put in.
export function createGuide(place) {
  let state = read(), root = null, hello = null, now = '', doAct = null, glow = null;
  const save = value => { state = value; return write(value); };
  const light = el => { glow?.classList.remove('guide-glow'); glow = el; glow?.classList.add('guide-glow'); };
  function build() {
    root = document.createElement('div');
    root.className = 'guide';
    root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Guide');
    root.innerHTML = '<canvas class="g-panda" aria-hidden="true"></canvas><div class="g-box" aria-live="polite"></div>';
    root.addEventListener('click', e => {
      const what = e.target.closest('[data-guide]')?.dataset.guide;
      if (what === 'stop') guide.stop(); else if (what === 'act') doAct?.();
    });
    place.append(root);
    hello = redPanda($('.g-panda', root), !calm);
    document.body.classList.add('guided');
    addEventListener('pointerdown', () => document.body.classList.remove('guide-hello'), { once: true });
  }

  const guide = {
    get active() { return state === 'new' || state === 'spun'; },
    get spun() { return state === 'spun'; },
    // A first visit: nothing saved yet. Without storage it stays away, or it would come back on every page.
    welcome() { if (state === null && !foundCount() && !starCount()) guide.start(); },
    start() { if (!save('new')) state = 'done'; },
    didSpin() { if (state === 'new') save('spun'); },
    stop() { save('done'); root?.remove(); root = null; now = ''; light(null); document.body.classList.remove('guided', 'guide-hello'); },
    // Shows one step. target glows; act runs when the button is pressed (no act = no button).
    show(id, { target = null, name = '', act = null } = {}) {
      if (!guide.active) return;
      const i = STEPS.findIndex(s => s.id === id);
      if (!root) { build(); document.body.classList.toggle('guide-hello', i === 0); } // the first tip dims the page until you touch it
      else if (id !== now) { hello(); document.body.classList.remove('guide-hello'); }
      const fresh = id !== now;
      now = id; doAct = act;
      light(target);
      $('.g-box', root).innerHTML = chatBox(i, { name, button: !!act });
      if (fresh) { root.classList.remove('pop'); void root.offsetWidth; root.classList.add('pop'); } // a new tip bounces in
      if (id === 'done' && !calm) hello.mood('happy', 5000);
      if (i === STEPS.length - 1) save('done'); // leaving the page now ends the guide
    },
  };
  return guide;
}
