// The quiz on the animal page: five questions, one at a time, with the reason after every answer. TO_WIN right answers win the star.
import { quizFor, TO_WIN } from '../data/quizzes.js';
import { hasStar, giveStar, bestQuiz, saveQuiz } from './progress.js';
import { $, esc, toast } from './ui.js';

export function createQuiz(box, a) {
  const body = $('.quiz-body', box);
  let list = [], at = 0, results = []; // results: true or false for every answered question

  const dots = () => `<span class="q-dots" aria-hidden="true">${list.map((_, i) => `<i class="${i < results.length ? (results[i] ? 'good' : 'bad') : i === at ? 'now' : ''}"></i>`).join('')}</span>`;
  const note = () => (hasStar(a.id) ? `★ You have this star.${bestQuiz(a.id) ? ` Best score: ${bestQuiz(a.id)} of ${list.length}.` : ''} Play again for fun!` : `Get ${TO_WIN} of ${list.length} right to win the star.`);

  function ask(focus = true) {
    const q = list[at];
    body.innerHTML = `<div class="q-top">${dots()}<span>Question ${at + 1} of ${list.length}</span></div>
      ${at ? '' : `<p class="q-note">${note()}</p>`}
      <p class="q" tabindex="-1">${esc(q.q)}</p>
      <div class="opts">${q.options.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <div class="q-why" role="status"></div>`;
    if (focus) $('.q', body).focus({ preventScroll: true });
  }

  function answer(i) {
    const q = list[at], good = i === q.answer, last = at === list.length - 1;
    results.push(good);
    body.querySelectorAll('.opts button').forEach((b, k) => {
      b.disabled = true;
      if (k === q.answer) { b.classList.add('right'); b.insertAdjacentHTML('afterbegin', '<span aria-hidden="true">✓ </span>'); }
      else if (k === i) { b.classList.add('wrong'); b.insertAdjacentHTML('afterbegin', '<span aria-hidden="true">✗ </span>'); }
    });
    $('.q-dots', body).outerHTML = dots();
    $('.q-why', body).innerHTML = `<p><b>${good ? 'Correct!' : `Not quite. The answer is “${esc(q.options[q.answer])}”.`}</b> ${esc(q.why)}</p>`;
    $('.q-why', body).insertAdjacentHTML('afterend', `<button class="btn" data-next>${last ? 'See my score' : 'Next question'}</button>`);
    $('[data-next]', body).focus({ preventScroll: true });
  }

  function finish() {
    const score = results.filter(Boolean).length, all = list.length, won = score >= TO_WIN, first = won && giveStar(a.id);
    saveQuiz(a.id, score);
    const missed = list.filter((_, i) => !results[i]);
    body.innerHTML = `<div class="q-top">${dots()}</div>
      <p class="q-score" tabindex="-1"><b>${score} of ${all}</b> ${score === all ? 'Perfect!' : won ? 'Well done!' : 'Good try!'}</p>
      <p>${first ? `★ You won the ${esc(a.name)} star!` : hasStar(a.id) ? '★ You have this star.' : `You need ${TO_WIN} to win the star. The facts above can help.`}</p>
      ${missed.length ? `<h3>Good to remember</h3><ul class="q-missed">${missed.map(q => `<li>${esc(q.q)} <b>${esc(q.options[q.answer])}</b></li>`).join('')}</ul>` : ''}
      <button class="btn" data-again>${won ? 'Play again' : 'Try again'}</button>`;
    $('.q-score', body).focus({ preventScroll: true });
    if (first) toast('★ Star earned!');
  }

  function start(focus) { list = quizFor(a.id); at = 0; results = []; box.hidden = !list.length; if (list.length) ask(focus); }
  body.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.i) answer(+b.dataset.i);
    else if ('next' in b.dataset) { if (++at < list.length) ask(); else finish(); } else start();
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }); // on phones, keep the question in view
  });
  start(false);
}
