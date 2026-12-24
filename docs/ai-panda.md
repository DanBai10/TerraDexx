# The AI panda

Visitors can type a question to the red panda. With the AI on, it can understand questions that the simple rules cannot, such as "Why do lions sleep so much?".

**Status: on since 2026-12-25** (`AI_ON` in `js/panda/ai-switch.js`). For each visitor it stays off until a grown-up agrees.
The model is **DeepSeek Flash** (chosen on 2026-12-24; it was Gemma 4 before). The safety AI is Llama Guard at Cloudflare.
`worker/deepseek.js` sends the same request as the test tool did. It has been tested with a pretend DeepSeek (`npm test`), and online with two real questions on 2026-12-25 (1.0 and 1.6 seconds, 4,657 tokens together).

## How it works
1. Buttons, games, greetings and "take me to …" use the simple rules in `js/panda/panda-brain.js`. They are free and instant.
2. When a grown-up has turned the AI on (see "The grown-up step"), other typed questions go to `POST /api/panda` on our own server (`worker/`). Private or worrying messages never leave the page (`js/panda/panda-safe.js`).
3. The server gives the AI the question, the last 4 messages and only facts from this site: a line about every animal, the records (heaviest, fastest …), everything about the animals in the question, and other facts that share words with it. New animals are included automatically.
4. The answer is checked: no numbers or countries that are not in the facts, no links, no bad words, no personal questions, not too long. The AI can only point at animals and places on the site.
5. A second AI, made for safety and running at Cloudflare, reads the question and the answer. Only a clear "safe" is shown.
6. If anything fails, the simple rules answer instead. They look for the fact that shares the most words with the question (`js/panda/facts.js`), so many questions still get a good answer without AI.
7. When today's tokens or a visitor's questions are used up (see "Limits"), or Cloudflare's free part of the day (error 3036; the safety AI uses it), the panda says once that its smart brain is resting, and until when in the visitor's own time (00:00 UTC, 8:00 in Malaysia). A line under the box keeps saying it. The page does not ask the AI again before that time.

The checks do not catch everything: a wrong sentence made of right numbers and names can still pass. So the chat says that the panda is an AI and can be wrong.

## Try it on this computer
Open `/tools/ai-panda.html`. It runs the real server code in the browser with a pretend AI, shows every step, and has 38 automatic checks. Turn the AI on with the line under the chat, like a visitor.

## Found later with the real DeepSeek (2026-12-24)
In the middle of a chat DeepSeek often sent back an empty answer: "What do they eat?" after a question about lions failed 3 of 3 times. The panda's earlier answers were sent as plain words. Now they are sent in the JSON shape we ask for, and 12 of 12 tries worked. The pretend AI cannot show this kind of mistake, so test follow-up questions with the real one.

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
- **DeepSeek was chosen for its speed and accuracy.** There is one open problem: DeepSeek's privacy policy (read on 2026-12-24) says its services are not aimed at children, data is stored in China and may be used for training. Its terms ask the website to tell visitors and to have their consent or another legal basis. This site is likely to be used by children (see "Open questions").
- To go back to Gemma: set `MODEL` in `worker/panda.js`, or the server setting `PANDA_MODEL`, to `@cf/google/gemma-4-26b-a4b-it`.
- To test it: keep the Cloudflare window open and run `python tools/real_ai.py deepseek` in a second one (port 5177). It stops at 0.25 dollars.

To test again: `python tools/real_ai.py`, then open `/tools/real-ai.html` (questions) or `/tools/ai-panda.html` (chat) on port 5176. The key is typed in that window, never saved, and can be deleted at Cloudflare afterwards.

## What it costs
- **Nobody asks, nothing is paid.** DeepSeek charges only for questions it gets. Opening the site, the buttons, the games and the simple rules never use it.
- About 0.70 US dollars for 1,000 questions at the most expensive hours.
- DeepSeek takes the money from what was paid in before. When it is gone, the simple rules answer. So the most that can be lost is what is on the account: keep it small.

## Limits
`worker/limits.js` counts in a small free Cloudflare database (D1, named `DB` for the server). Both counters start again at 00:00 UTC, 8:00 in Malaysia. Until then the simple rules answer.

| Limit | Normal | Change it with | Stops |
|---|---|---|---|
| Tokens of everybody together | 200,000 a day, about 80 questions, less than 0.10 US dollars | `DAY_TOKENS` (`0` = off) | A big bill, whatever happens |
| Questions of one visitor | 20 a day | `DAY_QUESTIONS` | One person using up everything |
| Questions of one visitor | 30 a minute, optional | `LIMIT` | Programs that ask very fast |

- **Locked without counters:** if the database is missing or broken, DeepSeek is never asked.
- Tokens are put aside before a question goes out, a little too many on purpose, and corrected afterwards. So many visitors at the same moment cannot go over the limit.
- Visitors are counted by a code made from their internet address, the day and our secret key. The address itself is not saved, and a day's codes are deleted when the first question of a later day comes in. People who share one internet connection, such as a school, share the 20 questions.
- Someone with many internet addresses can still use up a day's tokens. Then the others get the simple rules until the next day, but it cannot cost more.

## The grown-up step
`js/panda/panda-agree.js`. With `AI_ON`, a line under the chat says "AI answers are off. For grown-ups: turn on". It opens a page in the box that says what is sent, to whom, and that the AI can be wrong. The adult solves a sum, ticks "I am 18 or older and I agree" and can turn it off again at any time.

- The yes is kept for that browser tab only (`sessionStorage`), so the next person starts without the AI.
- The server refuses questions without the yes, or with a yes to older words: add 1 to `AGREEMENT` in `js/panda/ai-switch.js` when the meaning of the words changes.
- The sum keeps small children from turning it on by accident. It does not prove that somebody is an adult or a parent.
- `privacy.html` has two texts about the chat. Visitors get the one that fits `AI_ON`; the other one is not in the finished website. See both with `npm run dev`: `privacy.html?ai=on` and `?ai=off`.

## The key
`DEEPSEEK_API_KEY` is a secret on the server. Type it at Cloudflare; never put it in a file, in the chat or in the page. To change it, type the new one there and delete the old one at DeepSeek.

## Switching it off and on
- **Hide it:** at Cloudflare, Workers & Pages > terradexx > Deployments, choose an upload with the AI off, ⋯ > Rollback to this deployment. The same button brings the newer one back.
- **Stop all costs at once:** delete the key at DeepSeek. The simple rules answer. Deleting it at Cloudflare only works after the next upload.
- **For good:** set `AI_ON` to `false`, build and upload.

## Cloudflare
It needs a free Cloudflare account. Facts below were read in Cloudflare's documentation on 2026-12-24; check them again first.

- Free plan: 10,000 neurons a day, starting again at 00:00 UTC. After that, requests fail and nothing is charged.
- Models get removed: `qwen3-30b-a3b-fp8` was still in the price list a month after it was switched off. If that happens to ours, the simple rules answer until `MODEL` in `worker/panda.js` is changed.
- Cloudflare says it does not store the questions or train on them. This server saves no questions, only the counters (see "Limits"). DeepSeek is different, see the comparison above.
- Their AI rules ask that people are told when they talk to an AI (the chat does this) and that a privacy note explains it (`privacy.html` does, once the AI is on).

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
- **Not settled:** how strict other countries are, and whether the AI chat for under-13s needs a parent's permission. Ask someone who knows the law, and again before adding ads, sales or sponsors.

So the AI is off by default, a grown-up has to turn it on, and the privacy page explains it in plain words.

### Open questions
Known when the AI was switched on.

1. **Does DeepSeek allow this site?** Its [terms of use](https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html) (March 27, 2026) say the services are "primarily intended for adults", and that under-18s need the consent of their guardian. They also forbid chatbots made to appeal specifically to under-18s (section 3.4, point 8). A cute panda that children like comes close to that, and a grown-up step may not be enough. If DeepSeek blocks the key, the simple rules answer. The way around it is Gemma at Cloudflare, tested above, where none of the rules we read forbid a children's site. Then the texts in `panda-agree.js` and `privacy.html` must change, and `AGREEMENT` goes up.
2. **How can a visitor reach us?** Solved on 2026-12-25: the privacy page links to the Issues page of the public GitHub repo. DeepSeek's [platform terms](https://cdn.deepseek.com/policies/en-US/deepseek-open-platform-terms-of-service.html) make this website responsible for visitors' data and questions about it. Messages there are public and need a GitHub account, so an email address would still be better.
3. Its rules do not say how long questions from websites are kept, or how a website can opt out of training.

### On the website
The website is a Cloudflare **Pages** project. `npm run build` also packs the server into one file, `dist/_worker.js` (settings: `worker/vite.config.ts`), and Pages runs it when `dist` is uploaded. `dist/_routes.json` sends only `/api/*` to it. Everything else stays a plain file.

It needs these in the project's settings at Cloudflare (Settings, Production). After a change there, upload again: a setting only works for uploads made after it.

| Kind | Name | What |
|---|---|---|
| D1 database binding | `DB` | The database for the counters, `terradexx-panda`. The server makes its table by itself |
| Workers AI binding | `AI` | The safety AI |
| Secret | `DEEPSEEK_API_KEY` | The key, typed by its owner |

- `LIMIT` (questions a minute) is not used here. The limits of a day are enough to keep the cost small.
- The free plan gives one question 10 ms of computing; waiting for DeepSeek does not count. One check needed about 50 ms the first time and was made faster (about 1 ms, 2026-12-25). Look at this again when there are many more animals.
- `worker/packed.test.js` tests the packed file in a room with only the tools that Cloudflare has.

To set it up again somewhere else: put the settings in, upload with `AI_ON` still `false`, ask the server one real question, then set it to `true`, build and upload again.
