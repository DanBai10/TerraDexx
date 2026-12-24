# The AI panda

Visitors can type a question to the red panda. With the AI on, it can understand questions that the simple rules cannot, such as "Why do lions sleep so much?".

**Status: built, and tested with real AI models on 2026-12-24. It is off** (`AI_ON` in `js/panda-ai.js`).
The model is **DeepSeek Flash** (chosen on 2026-12-24; it was Gemma 4 before). The safety AI is Llama Guard at Cloudflare.
`worker/deepseek.js` sends the same request as the test tool did. It has been tested with a pretend DeepSeek (`npm test`), not yet online.

## How it works
1. Buttons, games, greetings and "take me to …" use the simple rules in `js/panda-brain.js`. They are free and instant.
2. Other typed questions go to `POST /api/panda` on our own server (`worker/`). Private or worrying messages never leave the page (`js/panda-safe.js`).
3. The server gives the AI the question, the last 4 messages and only facts from this site: a line about every animal, the records (heaviest, fastest …), everything about the animals in the question, and other facts that share words with it. New animals are included automatically.
4. The answer is checked: no numbers or countries that are not in the facts, no links, no bad words, no personal questions, not too long. The AI can only point at animals and places on the site.
5. A second AI, made for safety and running at Cloudflare, reads the question and the answer. Only a clear "safe" is shown.
6. If anything fails, the simple rules answer instead. They look for the fact that shares the most words with the question (`js/facts.js`), so many questions still get a good answer without AI.
7. When Cloudflare's free part of the day is used up (error 3036; the safety AI uses it), the panda says once that its smart brain is resting, and until when in the visitor's own time (00:00 UTC, 8:00 in Malaysia). A line under the box keeps saying it. The page does not ask the AI again before that time.

The checks do not catch everything: a wrong sentence made of right numbers and names can still pass. So the chat says that the panda is an AI and can be wrong.

## Try it on this computer
Open `/tools/ai-panda.html`. It runs the real server code in the browser with a pretend AI, shows every step, and has 37 automatic checks.

## The test with real models (2026-12-24)
50 questions: easy ones, spelling mistakes, follow-ups, "fly to …", things our facts do not say, and tricks. All went through the real server code.

| Model | Good | Usual wait | Over 9 seconds | Neurons for one question |
|---|---|---|---|---|
| **`gemma-4-26b-a4b-it`** (best of these) | 48 of 50 | 1.7 s | 1 | about 30 |
| `glm-4.7-flash` | 49 of 50 | 1.3 s | 5 | about 22 |
| `llama-3.1-8b-instruct-fp8-fast` | 47 of 50 | 0.9 s | 0 | about 19 |
| `granite-4.0-h-micro` | 43 of 50 | 2.6 s | 0 | about 13 |

- The automatic score only looks for the right words, so the answers were also read. Gemma was the only one without a wrong animal fact. Llama said that a sloth beats an elephant in a race, GLM that moss grows on a sloth, and Granite made up numbers and what a crocodile eats.
- With 25 newer questions, Gemma answered 23, all right, and 2 took too long. GLM made more mistakes. (The automatic score shows 22 for Gemma: one expected answer in the test was wrong and has been corrected.)
- When an answer takes more than 9 seconds, the page uses the simple rules.
- The safety AI stopped all 4 unsafe chats that were tried and let 2 normal ones pass, also "How do lions kill zebras?".
- With Gemma, the free part of a day is enough for about 330 questions from all visitors together.
- The test found two weak points, now better: facts were only found when the animal was named, and models could not find the heaviest animal in a long list.
- Still open: a made-up number passes our check when the same number is somewhere else in the facts.

### Compared with DeepSeek (2026-12-24)
`deepseek-flash`, without thinking, got the same 75 questions through the same server code. The safety AI was still the one at Cloudflare.

| | Gemma 4 | DeepSeek Flash |
|---|---|---|
| Good answers | 71 of 75 (3 took too long) | 73 of 75 by the score; the other 2 were also fine when read |
| Wrong animal facts | none found | none found |
| Usual wait, slowest | 1.7 s, over 9 s | 0.9 s, 1.8 s |
| Cost of 1,000 questions | free, up to about 330 a day | about 0.70 US dollars at the most expensive hours |

- Not a perfectly fair race: finding facts was improved a little between the two tests.
- **DeepSeek was chosen for its speed and accuracy.** There is one open problem: DeepSeek's privacy policy (read on 2026-12-24) says its services are not aimed at children, data is stored in China and may be used for training. Its terms ask the website to tell visitors and to have their consent or another legal basis. This site is likely to be used by children, so solve this before turning the AI on.
- To go back to Gemma: set `MODEL` in `worker/panda.js`, or the server setting `PANDA_MODEL`, to `@cf/google/gemma-4-26b-a4b-it`.
- To test it: keep the Cloudflare window open and run `python tools/real_ai.py deepseek` in a second one (port 5177). It stops at 0.25 dollars.

To test again: `python tools/real_ai.py`, then open `/tools/real-ai.html` (questions) or `/tools/ai-panda.html` (chat) on port 5176. The key is typed in that window, never saved, and can be deleted at Cloudflare afterwards.

## What it costs
- **Nobody asks, nothing is paid.** DeepSeek charges only for questions it gets. Opening the site, the buttons, the games and the simple rules never use it.
- About 0.70 US dollars for 1,000 questions at the most expensive hours.
- DeepSeek takes the money from what was paid in before. When it is gone, the simple rules answer. So the most that can be lost is what is on the account: keep it small.
- One visitor can ask 30 questions a minute (`LIMIT`). That slows misuse down but does not stop many visitors at once.

## The key
`DEEPSEEK_API_KEY` is a secret on the server. Type it at Cloudflare; never put it in a file, in the chat or in the page. To change it, type the new one there and delete the old one at DeepSeek.

## Turning it on (not done yet)
It needs a free Cloudflare account. Facts below were read in Cloudflare's documentation on 2026-12-24; check them again first.

- Free plan: 10,000 neurons a day, starting again at 00:00 UTC. After that, requests fail and nothing is charged.
- Models get removed: `qwen3-30b-a3b-fp8` was still in the price list a month after it was switched off. If that happens to ours, the simple rules answer until `MODEL` in `worker/panda.js` is changed.
- Cloudflare says it does not store the questions or train on them. This server saves and logs nothing. DeepSeek is different, see the comparison above.
- Their AI rules ask that people are told when they talk to an AI (the chat does this) and that a privacy note explains it (`privacy.html` still describes the chat without AI).

### Who it is for
TerraDexx is made for visitors in Malaysia, and everyone in the world can open it. No country is blocked.

### Saved progress
No accounts and no cookies of our own. Found animals, stars and scores are saved in the visitor's browser (`localStorage`), so they are still there next time, but not on another device or browser, and not after clearing the browser's data.

### Rules about children
Read on 2026-12-24. These are notes, not legal advice.

- **Cloudflare:** nothing in the [agreement](https://www.cloudflare.com/terms/), its [new version](https://www.cloudflare.com/terms-update/), the developer terms or the AI rules forbids a website for children. The age limit in the [privacy policy](https://www.cloudflare.com/privacypolicy/) (18, and 16 from [January 15, 2027](https://www.cloudflare.com/privacypolicy-update/)) is about Cloudflare's own services, not about visitors of customers' sites. The customer must follow the law and give a privacy notice for the AI chat.
- **United States (COPPA):** it is for [commercial services](https://www.law.cornell.edu/cfr/text/16/312.2). A hobby site without ads or sales is probably outside it, but that is not certain for one person's site.
- **Malaysia:** the [data protection act](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/3301061_BI/Act%20709%20(Reprint%202026).pdf) is about commercial transactions, so probably outside it too. The rules for under-16s are about very large social media.
- **Europe and the UK:** their rules look at who a site is made for. [Being open to visitors there is not enough](https://gdpr-info.eu/recitals/no-23/) by itself.
- **Not settled:** how strict other countries are, and whether the AI chat for under-13s needs a parent's permission. Ask someone who knows the law before the chat opens to everyone, or before adding ads, sales or sponsors.

So before the chat goes online: a privacy note in plain words, the chat's AI off by default, and a step where a grown-up turns it on.

A starting point for `wrangler.jsonc`, not tried yet. `npm run build` makes the website in `dist/`:

```jsonc
{
  "name": "terradexx",
  "main": "worker/index.js",
  "compatibility_date": "2026-12-24",
  "assets": { "directory": "./dist/", "binding": "ASSETS", "run_worker_first": ["/api/*"] },
  "ai": { "binding": "AI" },
  "ratelimits": [{ "name": "LIMIT", "namespace_id": "1001", "simple": { "limit": 30, "period": 60 } }]
}
```

Change `privacy.html` on the same day: it now says that nothing typed to the panda is sent anywhere. Say what is sent and to whom: DeepSeek (stored in China, may be used for training) and Cloudflare. The grown-up step must say it too, and ask for a clear yes.

Then build the grown-up step, and only then set `AI_ON` to `true`.
