// The server for the AI panda: a Cloudflare Worker that serves the site and answers POST /api/panda. See docs/ai-panda.md.
// env.DEEPSEEK_API_KEY = the key for the AI (a secret), env.AI = Cloudflare's AI, for the safety check, env.ASSETS = the site's files, env.LIMIT = how often one visitor may ask (optional).
import { answer } from './panda.js';

const MAX_BODY = 4000;
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

async function panda(request, env, url) {
  if (request.method !== 'POST') return reply({ why: 'method' }, 405);
  if (request.headers.get('Origin') !== url.origin) return reply({ why: 'origin' }, 403); // only from our own pages
  if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return reply({ why: 'type' }, 415);
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) return reply({ why: 'big' }, 413);
  if (env.LIMIT) { // the address is only used to count, never saved by us
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return reply({ why: 'limit' }, 429);
  }
  let ask;
  try { const body = await request.text(); if (body.length > MAX_BODY) return reply({ why: 'big' }, 413); ask = JSON.parse(body); } catch { return reply({ why: 'json' }, 400); }
  return reply(await answer(ask, env));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/panda') return panda(request, env, url);
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  },
};
