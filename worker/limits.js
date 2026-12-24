// Keeps the AI cheap and fair. Two counters start again every day at 00:00 UTC (8:00 in Malaysia):
// all tokens of all visitors together, and the questions of each visitor. They live in a small Cloudflare D1 database (env.DB).
export const DAY_TOKENS = 200_000; // about 80 questions, less than 0.10 US dollars a day. env.DAY_TOKENS can change it
export const DAY_QUESTIONS = 20; // for one visitor. env.DAY_QUESTIONS can change it
const ALL = 'all tokens';
const ready = new WeakMap(); // for each database: the day for which this server has made the table and thrown away the old days

const today = () => new Date().toISOString().slice(0, 10);
const setting = (value, normal) => (/^\d+$/.test(value ?? '') ? Number(value) : normal); // 0 = nobody may ask

// Adds n to a counter, unless that goes over the limit. One step in the database, so visitors who ask at the same moment cannot slip through.
async function add(db, who, n, limit) {
  const day = today();
  if (ready.get(db) !== day) {
    await db.batch([db.prepare('CREATE TABLE IF NOT EXISTS panda_use (day TEXT, who TEXT, n INTEGER, PRIMARY KEY (day, who))'), db.prepare('DELETE FROM panda_use WHERE day < ?1').bind(day)]);
    ready.set(db, day);
  }
  if (n > limit) return null;
  const row = await db.prepare('INSERT INTO panda_use (day, who, n) VALUES (?1, ?2, ?3) ON CONFLICT (day, who) DO UPDATE SET n = n + ?3 WHERE n + ?3 <= ?4 RETURNING n').bind(day, who, n, limit).first();
  return row ? { day, n } : null;
}

// The internet address is never saved: only a code made from it, the day and our secret key. The code is different every day.
async function codeFor(address, secret) {
  const home = address.includes(':') ? address.split(':').slice(0, 4).join(':') : address; // one home has very many IPv6 addresses that start the same
  const bytes = text => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const code = await crypto.subtle.sign('HMAC', key, bytes(`${today()} ${home}`));
  return [...new Uint8Array(code)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}
export const mayAsk = async (env, address) => !!await add(env.DB, await codeFor(address, env.DEEPSEEK_API_KEY), 1, setting(env.DAY_QUESTIONS, DAY_QUESTIONS));

// Tokens are put aside before the question goes out, a little too many on purpose, and corrected when DeepSeek says how many it used.
// If the answer never comes they stay counted, because DeepSeek may still charge for them.
const guess = ({ messages, max_tokens }) => Math.ceil(messages.reduce((sum, m) => sum + m.content.length * (m.role === 'system' ? 0.4 : 2), 0)) + max_tokens; // our facts are English; a visitor may write any language
export const putAside = (env, input) => add(env.DB, ALL, guess(input), setting(env.DAY_TOKENS, DAY_TOKENS));
export const correct = (env, { day, n }, used) => (used > 0 ? env.DB.prepare('UPDATE panda_use SET n = n + ?1 WHERE day = ?2 AND who = ?3').bind(used - n, day, ALL).run() : null);
