// The red panda's chat box on the Earth page: a pixel game box with a little world that changes with the animal you talk about.
// It answers with simple rules (panda-brain.js). With an AI (panda-ai.js) that a grown-up turned on, typed questions go to the AI first. panda.js opens it.
import { think, FIRST, HELLO } from './panda-brain.js';
import { askAI, restingUntil } from './panda-ai.js';
import { AI_ON } from './ai-switch.js';
import { agreed, createAgree } from './panda-agree.js';
import { createStage, drawBasket } from './panda-stage.js';
import { race, miniQuiz, sprite } from './panda-games.js';
import { SCENES, START } from './panda-scenes.js';
import { byId, the } from '../data/species.js';
import { $, esc, calm } from '../parts/ui.js';

const wait = ms => new Promise(r => setTimeout(r, ms)), pick = list => list[Math.floor(Math.random() * list.length)];

// go(area key, habitat) flies there. onOpen(open) runs when the box opens or closes. ai answers typed questions (null = only the simple rules).
export function createChat({ go, onOpen, ai = AI_ON ? askAI : null }) {
  const root = document.createElement('div');
  root.className = 'pc';
  root.innerHTML = `
      <section class="pc-box" id="chat" aria-label="Ask the red panda">
        <header class="pc-head"><b>Ask the red panda</b><button id="shut" aria-label="Close the chat">✕</button></header>
        <div class="pc-scene" id="scene"><canvas class="scene" aria-hidden="true"></canvas><span class="s-place" id="place" aria-hidden="true"></span>
          <button class="s-panda" id="pat" aria-label="Pat the red panda"><canvas></canvas></button>
          <button class="s-food" id="feed" aria-label="Feed the red panda bamboo"><canvas></canvas><span>Feed me</span></button></div>
        <div class="pc-log" id="log"></div>
        <div class="pc-chips" id="chips"></div>
        <div class="pc-play"><button type="button" data-do="trip"><i>🌍</i>Trip</button><button type="button" data-do="race"><i>🏁</i>Race</button><button type="button" data-do="quiz"><i>❓</i>Quiz</button><button type="button" data-do="surprise"><i>🎁</i>Surprise</button></div>
        <form class="pc-form" id="form"><input id="ask" maxlength="200" autocomplete="off" placeholder="Ask me about animals…" aria-label="Ask the red panda"><button aria-label="Send">➤</button></form>
        <p class="pc-safe"><span id="brain"></span>Never type your name, school or address.</p>
        <p class="pc-read" role="status" id="read"></p>
      </section>`;
  document.body.append(root);
  const log = $('#log'), box = $('#chat'), ask = $('#ask'), move = !calm;
  drawBasket($('#feed canvas'));
  let busy = false, fed = 0, hurry = false, last = null, talk = [], told = false; // talk: the last messages, so the AI understands "and why?"; gone when you leave the page
  const stage = createStage($('#scene'), {
    move, onAnimal: id => { if (!busy) say(`${pick(byId(id).facts)}`); },
    onScene: s => { box.style.setProperty('--head', s.head); const t = $('#place'); t.textContent = s.name; t.classList.remove('show'); t.offsetWidth; t.classList.add('show'); },
  });
  box.style.setProperty('--head', SCENES[START].head);

  let shown = false;
  function open(on) {
    if (on === shown) return;
    shown = on; root.classList.toggle('on', on); box.inert = !on;
    if (on) { stage.hello(); if (innerWidth > 720) ask.focus({ preventScroll: true }); }
    onOpen(on);
  }
  $('#shut').onclick = () => open(false);
  const WARN = 'The panda is an AI and can be wrong. ', warn = () => { $('#brain').textContent = agreed() ? WARN : ''; };
  if (ai) {
    warn();
    createAgree(box, $('.pc-safe'), on => {
      talk = []; warn();
      job(async () => { await say(on ? 'My smart brain is awake! Ask me anything about animals.' : 'My smart brain is off. I still know a lot about our animals!'); setChips(FIRST.slice(0, 3)); });
    });
  }
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); } }); // only the chat closes, not the place

  // ---------- the tools: what the panda can do on the website ----------
  const tools = { look: () => wait(650), go };

  // ---------- talking ----------
  const down = () => { log.scrollTop = log.scrollHeight; };
  const add = (cls, html = '') => { const el = document.createElement('div'); el.className = `pc-msg ${cls}`; el.innerHTML = html; log.append(el); down(); return el; };
  const setChips = list => { $('#chips').innerHTML = list.map(c => `<button type="button">${esc(c)}</button>`).join(''); };
  // The answer types itself like in a game. The hidden rest keeps the bubble the right size; a tap shows it all.
  async function say(text) {
    const el = add('panda', `<span></span><span class="rest">${esc(text)}</span>`);
    $('#read').textContent = text;
    log.scrollTop += el.getBoundingClientRect().top - log.getBoundingClientRect().top - 10; // keep the words in view
    if (move) {
      hurry = false; el.onclick = () => { hurry = true; };
      stage.mood('talk');
      for (let i = 1; i < text.length && !hurry; i += 2) { el.firstChild.textContent = text.slice(0, i); el.lastChild.textContent = text.slice(i); await wait(22); }
      stage.mood('');
    }
    el.textContent = text;
    return el;
  }
  function cards(ids) {
    if (!ids.length) return;
    const row = add('cards');
    for (const a of ids.map(byId)) { const b = document.createElement('button'); b.type = 'button'; b.append(sprite(a), a.name); b.onclick = () => { if (!busy) send(`Take me to ${the(a)}`); }; row.append(b); }
  }
  // A button to the animal's page, so the chat never leaves by itself.
  function pageLink(a, quiz) {
    const b = document.createElement('a');
    b.href = `animal.html?id=${encodeURIComponent(a.id)}${quiz ? '#quiz' : ''}`; b.className = 'pc-link';
    b.append(sprite(a), quiz ? 'Start the quiz ›' : `Meet ${the(a)} ›`);
    add('cards').append(b);
  }
  const job = async fn => { if (busy) return; busy = true; box.classList.add('busy'); setChips([]); try { await fn(); } finally { busy = false; box.classList.remove('busy'); } };

  const newGame = () => { log.querySelectorAll('.game').forEach(g => { g.inert = true; }); return add('game'); }; // only the newest game can be played
  const GAMES = {
    async race() { await say('Ready, steady… who wins?'); race(newGame(), (right, words, a) => over(right, words, a, ['Race again!', `Tell me about ${the(a)}`])); down(); },
    async quiz() {
      const el = newGame(), a = miniQuiz(el, null, (right, words, b) => over(right, words, b, ['Another question!', `Quiz me on ${the(b)}`]));
      stage.visit(a.id); stage.mood('think', 2500); down();
    },
  };
  const over = (right, words, a, chips) => job(async () => {
    stage.visit(a.id);
    if (right) stage.float('star', 6);
    await say(`${right ? pick(['Yes! Well done!', 'You got it!', 'Great pick!']) : pick(['Good try!', 'So close!'])} ${words}`);
    if (right) stage.mood('happy', 1800);
    last = a; setChips(chips); down();
  });

  function send(text, typed = false) {
    if (!text.trim()) return;
    return job(async () => {
      ask.value = '';
      add('me', esc(text));
      const dots = add('panda', '<span class="pc-dots"><i></i><i></i><i></i></span>');
      stage.mood('think');
      const before = last, rules = think(text), smart = ai && agreed() && typed && !rules.own;
      const [found] = await Promise.all([smart ? ai(text, { talk, about: before }) : null, wait(700)]), r = found || rules;
      dots.remove();
      const back = smart && restingUntil(), at = back && new Date(back).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });
      if (smart && agreed()) $('#brain').textContent = back ? `The panda’s smart brain is resting until ${at}. ` : WARN;
      if (back && !told) { told = true; stage.mood('sleep', 2500); await say(`My smart brain is tired from so many questions! It is back at ${at}. I can still show you animals and places.`); await wait(1800); } // once is enough
      if (r.about) last = r.about;
      if (found) talk = [...talk, { who: 'child', text }, { who: 'panda', text: r.say }].slice(-4);
      if (r.game) { stage.mood(''); return GAMES[r.game](); }
      if (r.pet) { stage.mood(''); return CARE[r.pet](); }
      if (r.about) stage.visit(r.about.id);
      if (r.steps.length) {
        const list = add('steps');
        for (const [words, tool, ...args] of r.steps) {
          const s = document.createElement('p'); s.className = 'now'; s.textContent = words; list.append(s); down();
          await tools[tool](...args).catch(() => {});
          s.className = 'did';
        }
      }
      const answer = await say(r.say);
      if (r.page) pageLink(byId(r.page), r.quiz);
      cards(innerWidth < 1000 && r.here ? r.here : r.cards.filter(id => id !== r.page)); setChips(r.chips);
      log.scrollTop += answer.getBoundingClientRect().top - log.getBoundingClientRect().top - 10;
    });
  }

  // ---------- playing with the panda ----------
  const CARE = {
    async pat() { stage.mood('happy', 1900); stage.float('heart', 6); await wait(900); await say(pick(['Hee hee, that tickles!', 'Again, again!', 'My tail is also my blanket. I wrap it around me when it is cold.', 'I am red, but I am not a fox. Red pandas have a family of their own!'])); stage.mood('happy', 900); setChips(['Feed you bamboo', 'Which animal is the fastest?']); },
    async feed() {
      stage.mood('eat', 2700); await wait(2700); fed++;
      if (fed % 4 === 0) { await say('I’m so full! Time for a little nap…'); const was = stage.place; stage.scene('camp'); stage.mood('sleep', 5200); stage.float('z', 4); await wait(5200); stage.scene(was); stage.hello(); await say('I’m awake! What shall we do now?'); setChips(FIRST.slice(0, 3)); return; }
      stage.float('heart', 3); stage.mood('happy', 1200); await say(pick(['Yum! Bamboo is my favourite food.', 'Crunch, crunch! Red pandas eat mostly bamboo leaves and shoots.', 'Thank you! I also like fruit and berries.'])); setChips(['What does a giant panda eat?', 'Which animal is the fastest?']);
    },
  };
  $('#pat').onclick = () => job(CARE.pat);
  $('#feed').onclick = () => job(CARE.feed);
  $('.pc-play').onclick = e => {
    const what = e.target.closest('button')?.dataset.do;
    if (what === 'trip') send(`Take me to ${pick(['Kenya', 'Brazil', 'China', 'Madagascar', 'Peru', 'Canada', 'Australia', 'Botswana', 'the Philippines'])}`);
    if (what === 'surprise') send('Surprise me!');
    if (GAMES[what]) job(GAMES[what]);
  };
  $('#form').onsubmit = e => { e.preventDefault(); send(ask.value, true); };
  $('#chips').onclick = e => { const b = e.target.closest('button'); if (b) send(b.textContent); };

  box.inert = true;
  add('panda', HELLO); setChips(FIRST.slice(0, 3));
  return { open };
}
