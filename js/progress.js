// Saved progress (in this browser): which animals were revealed, which quiz stars were won and the best quiz scores.
// Same storage as the classic savanna page, so both show the same progress.
const KEY = 'terradex:progress:v1';
const listeners = new Set();
let data = { revealed: [], quiz: {}, best: {} };
const read = () => { try { const p = JSON.parse(localStorage.getItem(KEY)); if (p) data = { revealed: p.revealed || [], quiz: p.quiz || {}, best: p.best || {} }; } catch { /* fresh start */ } };
read();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode */ } listeners.forEach(fn => fn()); };

export const isFound = id => data.revealed.includes(id);
export const hasStar = id => !!data.quiz[id];
export const foundCount = () => data.revealed.length;
export const starCount = () => Object.values(data.quiz).filter(Boolean).length;
export const onProgress = fn => { listeners.add(fn); };
export const bestQuiz = id => data.best[id] || 0;
export function saveQuiz(id, score) { if (score > bestQuiz(id)) { data.best[id] = score; save(); } }
// Both return true the first time only.
export function markFound(id) { if (isFound(id)) return false; data.revealed.push(id); save(); return true; }
export function giveStar(id) { if (hasStar(id)) return false; data.quiz[id] = true; save(); return true; }
// coming back to a page with the browser's back button, or another tab changed it
const refresh = () => { read(); listeners.forEach(fn => fn()); };
addEventListener('pageshow', e => { if (e.persisted) refresh(); });
addEventListener('storage', e => { if (e.key === KEY) refresh(); });
