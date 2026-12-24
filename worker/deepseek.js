// Asks DeepSeek. The key is a secret on the server (DEEPSEEK_API_KEY): it is never in the code, never sent to the page and never in an error.
const URL = 'https://api.deepseek.com/chat/completions';
const PATIENCE = 8000; // ms: the page stops waiting after 9 seconds

export async function deepseek(key, model, { messages, max_tokens, temperature }, send = fetch) {
  const r = await send(URL, {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(PATIENCE),
    // It promises JSON but not our exact shape: RULES in panda.js explains the shape. Without thinking first: faster and cheaper.
    body: JSON.stringify({ model, messages, max_tokens, temperature, response_format: { type: 'json_object' }, thinking: { type: 'disabled' } }),
  });
  if (!r.ok) throw new Error(`DeepSeek error ${r.status}`); // 401 = wrong key, 402 = no money left, 429 = too many questions
  return r.json();
}
