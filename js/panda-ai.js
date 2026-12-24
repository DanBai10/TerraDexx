// Asks the AI panda on the server (worker/). Everything the page does without it still works: null means "use the simple rules".
import { fromAI } from './panda-brain.js';
import { isPrivate, isUpset } from './panda-safe.js';

export const AI_ON = false; // turn on when the site is online with its server, see docs/ai-panda.md (privacy.html must change on the same day)
const PATIENCE = 9000, REST = 2 * 60000; // ms: how long to wait for an answer, and how long to leave the AI alone after a failure
let restUntil = 0, usedUntil = 0;
const nextDay = () => new Date().setUTCHours(24, 0, 0, 0); // Cloudflare's free part starts again at 00:00 UTC
// When the free part of today is used up: the time it starts again. Otherwise 0.
export const restingUntil = () => (usedUntil > Date.now() ? usedUntil : 0);

async function post(ask) {
  const r = await fetch('/api/panda', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ask), signal: AbortSignal.timeout(PATIENCE) });
  return r.json();
}
// talk: the last few messages, about: the animal you talked about. send can be replaced by the test page.
export async function askAI(text, { talk = [], about = null } = {}, send = post) {
  if (isPrivate(text) || isUpset(text) || Date.now() < restUntil) return null;
  let r;
  try { r = await send({ text, talk, about: about?.id || '' }); } catch { r = { why: 'ai' }; }
  usedUntil = r?.why === 'used' ? nextDay() : 0;
  if (typeof r?.say === 'string' && r.say) return fromAI(r);
  if (send === post && usedUntil) restUntil = usedUntil;
  if (send === post && ['ai', 'limit'].includes(r?.why)) restUntil = Date.now() + REST; // broken: do not keep people waiting
  return null;
}
