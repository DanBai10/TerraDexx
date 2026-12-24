// "For a grown-up": the AI only gets questions after an adult has read what happens with them and agreed. Until then, and after
// "Turn off", the simple rules answer. The yes is kept for this tab only, so the next person starts without the AI.
import { AGREEMENT, AI_ON } from './ai-switch.js';

const KEY = 'terradex:panda-ai', SITE = import.meta.env?.BASE_URL ?? '../'; // while the AI is off, only the test page shows this: ?ai=on shows it the future privacy text
let here = false; // for browsers that do not let us save anything
export const agreed = () => { try { return sessionStorage.getItem(KEY) === String(AGREEMENT); } catch { return here; } };
const set = on => { here = on; try { if (on) sessionStorage.setItem(KEY, AGREEMENT); else sessionStorage.removeItem(KEY); } catch { /* this page only */ } };

// Puts the switch into the line under the chat, and shows the question to the grown-up in the box. onChange(on) runs after every change.
export function createAgree(box, line, onChange) {
  const button = document.createElement('button'), page = document.createElement('form');
  button.type = 'button'; button.className = 'pc-ai'; button.id = 'ai-switch';
  page.className = 'pc-agree'; page.noValidate = true; page.hidden = true;
  page.setAttribute('role', 'dialog'); page.setAttribute('aria-labelledby', 'agree-title');
  page.innerHTML = `
    <h2 id="agree-title" tabindex="-1">For a grown-up</h2>
    <p>The panda can use an AI to understand more questions. Please read this first.</p>
    <ul>
      <li><b>What is sent:</b> what you type here, and the last few messages of this chat.</li>
      <li><b>Who gets it:</b> DeepSeek, an AI company in China, writes the answer. It may keep what you type and use it to improve its services. Cloudflare delivers the question and checks that the answer is safe.</li>
      <li><b>The AI can be wrong.</b> Check important things somewhere else.</li>
      <li><b>Never type</b> a name, school, address or anything private.</li>
      <li><b>It turns off</b> when you close this tab, or when you press “Turn off”.</li>
    </ul>
    <p><a href="${SITE}privacy.html${AI_ON ? '' : '?ai=on'}#ai" target="_blank" rel="noopener">Read the privacy page</a></p>
    <label class="a-sum" for="agree-sum"><span></span><input id="agree-sum" inputmode="numeric" autocomplete="off" maxlength="4" aria-describedby="agree-no"></label>
    <label class="a-yes"><input type="checkbox" id="agree-yes" aria-describedby="agree-no"> <span>I am 18 or older and I agree. If a child uses the AI, I stay with them.</span></label>
    <p class="a-no" id="agree-no" role="alert"></p>
    <div class="a-do"><button type="button" id="agree-later">Not now</button><button class="go">Turn on the AI</button></div>`;
  line.append(button); box.append(page);
  const $ = s => page.querySelector(s), sum = $('#agree-sum'), yes = $('#agree-yes'), no = $('#agree-no');
  let right = 0;
  // Easy for an adult, hard for a small child. It keeps children from turning the AI on by accident; it does not prove an age.
  function newSum() {
    const a = 12 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
    right = a * b; sum.value = ''; $('.a-sum span').textContent = `How much is ${a} × ${b}?`;
  }
  const show = () => { button.textContent = agreed() ? 'AI answers are on. Turn off' : 'AI answers are off. For grown-ups: turn on'; };
  function open(on) {
    page.hidden = !on; box.classList.toggle('agreeing', on);
    if (on) { newSum(); yes.checked = false; no.textContent = ''; page.scrollTop = 0; $('h2').focus({ preventScroll: true }); } else button.focus({ preventScroll: true });
  }
  const change = on => { set(on); show(); onChange(on); };
  button.onclick = () => (agreed() ? change(false) : open(true));
  $('#agree-later').onclick = () => open(false);
  page.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); } }); // only this page closes, not the chat
  page.onsubmit = e => {
    e.preventDefault();
    if (Number(sum.value.trim() || NaN) !== right) { newSum(); no.textContent = 'That is not the right number. Here is a new one.'; sum.focus(); return; }
    if (!yes.checked) { no.textContent = 'Please tick the box if you agree.'; yes.focus(); return; }
    open(false); change(true);
  };
  show();
}
