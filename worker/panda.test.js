// The AI panda's way to DeepSeek, with a pretend DeepSeek: nothing is sent and nothing costs money.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer, MODEL } from './panda.js';

const KEY = 'pretend-key', GOOD = { say: 'Lions eat meat.', animal: 'lion', place: '', action: 'none' };
// Runs one question. status: what DeepSeek says, safe: what the safety AI says.
async function ask(text, { status = 200, said = GOOD, safe = 'safe', key = KEY } = {}) {
  const sent = [], models = [], notes = [], real = globalThis.fetch;
  globalThis.fetch = async (url, options) => { sent.push({ url, ...options, body: JSON.parse(options.body) }); return Response.json({ choices: [{ message: { content: JSON.stringify(said) } }] }, { status }); };
  const AI = { run: async model => { models.push(model); if (!model.includes('guard')) throw new Error('no such model'); return { response: safe }; } };
  try { return { got: await answer({ text }, { AI, DEEPSEEK_API_KEY: key }, (what, value) => notes.push([what, value])), sent, models, notes }; } finally { globalThis.fetch = real; }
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
