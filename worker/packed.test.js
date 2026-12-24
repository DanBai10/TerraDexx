// The packed server, dist/_worker.js, exactly as Cloudflare gets it, in a room with only the tools that Cloudflare has: no page, no Node.
// Run `npm run build` first. Without that file these tests are skipped. DeepSeek and the safety AI are pretend ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { AGREEMENT } from '../js/panda/ai-switch.js';

const FILE = new URL('../dist/_worker.js', import.meta.url), skip = !existsSync(FILE) && 'run `npm run build` first';
const HOME = 'https://terradexx.pages.dev';
let sent = [];
function server() {
  const fetch = async (url, options) => { sent.push({ url, ...options }); return Response.json({ choices: [{ message: { content: JSON.stringify({ say: 'Lions eat meat.', animal: 'lion', place: '', action: 'none' }) } }], usage: { total_tokens: 2000 } }); };
  const room = vm.createContext({ fetch, URL, Request, Response, Headers, TextEncoder, AbortSignal, crypto, console, setTimeout, clearTimeout });
  vm.runInContext(readFileSync(FILE, 'utf8').replace(/export\s*\{\s*(\w+) as default\s*\};?\s*$/, 'globalThis.server = $1;'), room);
  return room.server;
}
function environment() {
  const db = new DatabaseSync(':memory:');
  const prepare = (sql, values = []) => ({ bind: (...v) => prepare(sql, v), first: async () => db.prepare(sql).get(...values) ?? null, run: async () => db.prepare(sql).run(...values) });
  return { DEEPSEEK_API_KEY: 'pretend-key', DB: { prepare, batch: async list => { for (const one of list) await one.run(); } }, AI: { run: async () => ({ response: 'safe' }) }, ASSETS: { fetch: async () => new Response('a page') } };
}
const question = (more = {}, origin = HOME) => new Request(`${HOME}/api/panda`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': '203.0.113.7' }, body: JSON.stringify({ text: 'What do lions eat?', talk: [], agreed: AGREEMENT, ...more }) });

test('the packed server answers a question', { skip }, async () => {
  sent = [];
  const r = await server().fetch(question(), environment());
  assert.deepEqual([r.status, await r.json()], [200, { say: 'Lions eat meat.', animal: 'lion', place: '', action: 'none' }]);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].headers.Authorization, 'Bearer pretend-key');
});
test('the packed server asks nothing without the yes of a grown-up, from another website, or without the counters', { skip }, async () => {
  sent = [];
  const s = server();
  assert.equal((await s.fetch(question({ agreed: 0 }), environment())).status, 403);
  assert.equal((await s.fetch(question({}, 'https://example.com'), environment())).status, 403);
  assert.deepEqual(await (await s.fetch(question(), { ...environment(), DB: undefined })).json(), { why: 'ai' });
  assert.equal(sent.length, 0);
});
test('no key is packed in, and only /api/ goes through the server', { skip }, async () => {
  assert.doesNotMatch(readFileSync(FILE, 'utf8'), /\bsk-[\w-]{10,}|cfut_|cfat_/);
  assert.deepEqual(JSON.parse(readFileSync(new URL('_routes.json', FILE), 'utf8')), { version: 1, include: ['/api/*'], exclude: [] });
  assert.equal(await (await server().fetch(new Request(`${HOME}/`), environment())).text(), 'a page');
});
