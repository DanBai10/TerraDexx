// The AI panda's way to DeepSeek, with a pretend DeepSeek: nothing is sent and nothing costs money.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { answer, MODEL } from './panda.js';
import server from './index.js';
import { AGREEMENT } from '../js/panda/ai-switch.js';

// A real SQLite database in memory that talks like Cloudflare's D1.
function database() {
  const db = new DatabaseSync(':memory:');
  const prepare = (sql, values = []) => ({ bind: (...v) => prepare(sql, v), first: async () => db.prepare(sql).get(...values) ?? null, run: async () => db.prepare(sql).run(...values) });
  return { prepare, batch: async list => { for (const one of list) await one.run(); }, rows: () => db.prepare('SELECT * FROM panda_use').all() };
}
const KEY = 'pretend-key', GOOD = { say: 'Lions eat meat.', animal: 'lion', place: '', action: 'none' };
// Runs one question. status: what DeepSeek says, safe: what the safety AI says.
async function ask(text, { status = 200, said = GOOD, safe = 'safe', key = KEY, DB = database(), tokens = 2500, talk = [], more = {} } = {}) {
  const sent = [], models = [], notes = [], real = globalThis.fetch;
  globalThis.fetch = async (url, options) => { sent.push({ url, ...options, body: JSON.parse(options.body) }); return Response.json({ choices: [{ message: { content: JSON.stringify(said) } }], usage: { total_tokens: tokens } }, { status }); };
  const AI = { run: async model => { models.push(model); if (!model.includes('guard')) throw new Error('no such model'); return { response: safe }; } };
  try { return { got: await answer({ text, talk }, { AI, DB, DEEPSEEK_API_KEY: key, ...more }, (what, value) => notes.push([what, value])), sent, models, notes, DB }; } finally { globalThis.fetch = real; }
}

test('a question goes to DeepSeek once, and the safety AI checks the answer', async () => {
  const { got, sent, models } = await ask('What do lions eat?');
  assert.equal(got.say, GOOD.say);
  assert.equal(got.animal, 'lion');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, 'https://api.deepseek.com/chat/completions');
  assert.equal(sent[0].headers.Authorization, `Bearer ${KEY}`);
  assert.equal(sent[0].body.model, MODEL);
  assert.deepEqual(sent[0].body.thinking, { type: 'disabled' });
  assert.equal(sent[0].body.max_tokens, 300);
  assert.equal(models.length, 1);
});
test('what the panda said before goes along in the shape we ask for (plain words gave empty answers)', async () => {
  const { sent } = await ask('What do they eat?', { talk: [{ who: 'child', text: 'Tell me about lions' }, { who: 'panda', text: 'The lion lives in a pride.' }] });
  const [, child, panda, now] = sent[0].body.messages;
  assert.deepEqual([child, now], [{ role: 'user', content: 'Tell me about lions' }, { role: 'user', content: 'What do they eat?' }]);
  assert.equal(panda.role, 'assistant');
  assert.deepEqual(JSON.parse(panda.content), { say: 'The lion lives in a pride.', animal: 'lion', place: '', action: 'none' });
});
test('no question, or a private or worrying one: DeepSeek is not asked and nothing is paid', async () => {
  for (const text of ['', '   ', 'my name is Ana', 'my phone number is 012 345 6789']) assert.equal((await ask(text)).sent.length, 0, text);
});
test('wrong key, no money left, too busy, broken: the simple rules answer', async () => {
  for (const status of [401, 402, 429, 500]) assert.deepEqual((await ask('What do lions eat?', { status })).got, { why: 'ai' });
});
test('without a key DeepSeek is never asked', async () => {
  const { got, sent } = await ask('What do lions eat?', { key: '' });
  assert.equal(sent.length, 0);
  assert.deepEqual(got, { why: 'ai' });
});
test('made-up numbers and unsafe answers are thrown away', async () => {
  assert.deepEqual((await ask('What do lions eat?', { said: { ...GOOD, say: 'It runs 987 km/h.' } })).got, { why: 'check' });
  assert.deepEqual((await ask('What do lions eat?', { safe: 'unsafe\nS1' })).got, { why: 'guard' });
});
test('the key is never in the answer or the notes', async () => {
  for (const status of [200, 401]) { const { got, notes } = await ask('What do lions eat?', { status }); assert.ok(!JSON.stringify([got, notes]).includes(KEY)); }
});

// ---------- the limits ----------
const total = DB => DB.rows().find(r => r.who === 'all tokens')?.n;
test('counts the tokens that DeepSeek really used', async () => {
  const { DB } = await ask('What do lions eat?');
  assert.equal(total(DB), 2500);
  await ask('What do lions eat?', { DB, tokens: 3000 });
  assert.equal(total(DB), 5500);
});
test('stops when the tokens of the day are used up, and never goes over', async () => {
  const DB = database(), more = { DAY_TOKENS: '20000' };
  let asked = 0, last;
  for (let i = 0; i < 12; i++) { last = await ask('What do lions eat?', { DB, more }); asked += last.sent.length; }
  assert.ok(asked >= 3 && asked < 12, `${asked} questions`);
  assert.deepEqual(last.got, { why: 'used' });
  assert.equal(last.sent.length, 0);
  assert.ok(total(DB) <= 20000);
});
test('many questions at the same moment cannot go over the limit', async () => {
  const DB = database(), sent = [], real = globalThis.fetch;
  globalThis.fetch = async () => { sent.push(1); return Response.json({}, { status: 500 }); }; // no answer: the tokens stay counted
  try { await Promise.all(Array.from({ length: 50 }, () => answer({ text: 'What do lions eat?' }, { AI: {}, DB, DEEPSEEK_API_KEY: KEY, DAY_TOKENS: '30000' }))); } finally { globalThis.fetch = real; }
  assert.ok(sent.length > 0 && sent.length < 12, `${sent.length} questions`);
  assert.ok(total(DB) <= 30000);
});
test('puts enough aside: the guess is higher than the real number', async () => {
  for (const text of ['What do lions eat?', 'Where do elephants, lions and tigers live, and why?', '狮子吃什么？'.repeat(30)]) {
    const { DB, sent } = await ask(text, { status: 500 }), letters = sent[0].body.messages.reduce((s, m) => s + m.content.length, 0);
    assert.ok(total(DB) > letters / 3.2 + 300, `${total(DB)} for ${letters} letters`);
  }
});
test('no counter or a broken counter: DeepSeek is not asked', async () => {
  const broken = { prepare() { throw new Error('down'); }, batch() { throw new Error('down'); } };
  for (const DB of [undefined, broken]) { // undefined would use the normal database, so it goes in through more
    const { got, sent } = await ask('What do lions eat?', { more: { DB } });
    assert.equal(sent.length, 0);
    assert.deepEqual(got, { why: 'ai' });
  }
});
test('0 tokens a day switches DeepSeek off', async () => assert.equal((await ask('What do lions eat?', { more: { DAY_TOKENS: '0' } })).sent.length, 0));

// A visitor's question to the whole server.
async function visit(address, DB, more = {}, agreed = AGREEMENT) {
  let asked = 0;
  const real = globalThis.fetch;
  globalThis.fetch = async () => { asked++; return Response.json({ choices: [{ message: { content: JSON.stringify(GOOD) } }], usage: { total_tokens: 100 } }); };
  const headers = { Origin: 'https://x.test', 'Content-Type': 'application/json', 'CF-Connecting-IP': address };
  try {
    const r = await server.fetch(new Request('https://x.test/api/panda', { method: 'POST', headers, body: JSON.stringify({ text: 'What do lions eat?', agreed }) }), { AI: { run: async () => ({ response: 'safe' }) }, DB, DEEPSEEK_API_KEY: KEY, ...more });
    return { status: r.status, asked, ...await r.json() };
  } finally { globalThis.fetch = real; }
}
test('one visitor gets 20 questions a day, and others can still ask', async () => {
  const DB = database();
  for (let i = 0; i < 20; i++) assert.equal((await visit('203.0.113.7', DB)).say, GOOD.say);
  assert.deepEqual(await visit('203.0.113.7', DB), { status: 429, asked: 0, why: 'used' });
  assert.equal((await visit('203.0.113.8', DB)).say, GOOD.say);
});
test('without the yes of a grown-up, or with an old one, nothing is asked or counted', async () => {
  for (const agreed of [undefined, false, true, AGREEMENT - 1]) {
    const DB = database();
    assert.deepEqual(await visit('203.0.113.7', DB, {}, agreed ?? null), { status: 403, asked: 0, why: 'agree' });
    assert.throws(() => DB.rows(), /no such table/);
  }
});
test('changing the end of an IPv6 address does not give more questions', async () => {
  const DB = database(), more = { DAY_QUESTIONS: '1' };
  assert.equal((await visit('2001:db8:1:2::1', DB, more)).status, 200);
  assert.equal((await visit('2001:db8:1:2:aaaa::9', DB, more)).status, 429);
  assert.equal((await visit('2001:db8:1:3::1', DB, more)).status, 200);
});
test('the counters start again the next day, and the old day is thrown away', async t => {
  const DB = database(), more = { DAY_QUESTIONS: '1', DAY_TOKENS: '20000' };
  assert.equal((await visit('203.0.113.7', DB, more)).status, 200);
  assert.equal((await visit('203.0.113.7', DB, more)).status, 429);
  const tomorrow = Date.now() + 864e5;
  t.mock.timers.enable({ apis: ['Date'], now: tomorrow });
  assert.equal((await visit('203.0.113.7', DB, more)).status, 200);
  assert.deepEqual([...new Set(DB.rows().map(r => r.day))], [new Date(tomorrow).toISOString().slice(0, 10)]);
});
test('the internet address is not in the database', async () => {
  const DB = database();
  await visit('203.0.113.7', DB);
  assert.ok(!JSON.stringify(DB.rows()).includes('203.0.113'));
});
