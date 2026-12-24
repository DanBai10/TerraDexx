// Finds the facts of our animals that share words with a question. No AI. The red panda's simple rules use it (panda-brain.js), and
// the AI server uses it to choose which facts the AI gets (worker/panda.js). New animals are included automatically.
import { SPECIES } from '../data/species.js';

// Words that mean the same for a child, so "how loud is a lion" finds the roar.
const SAME = [
  ['jump', 'hop', 'leap'], ['baby', 'cub', 'joey', 'pup', 'chick', 'newborn'], ['loud', 'roar'], ['sound', 'noise', 'screech', 'hoot', 'howl'], ['swim', 'swimmer'], ['underwater', 'dive', 'water'],
  ['pregnant', 'pregnancy'], ['dad', 'father', 'daddy'], ['mum', 'mom', 'mother', 'mummy'], ['speak', 'talk'], ['color', 'colour'], ['smell', 'scent', 'stink'], ['related', 'relative', 'descended', 'cousin'],
  ['paw', 'feet', 'foot'], ['angry', 'annoyed'], ['teeth', 'tooth'], ['girl', 'female'], ['boy', 'male'], ['bone', 'skeleton'], ['wolf', 'wolves'], ['octopus', 'octopuses'],
];
const stem = w => /* flies are insects here, fly is what a bird does */ { const s = w.replace(/(?<!fl)ies$/, 'y').replace(/(?<=...)(ing|ed|es|s|e)$/, ''); return /[^aeiouls]$/.test(s) && s.at(-1) === s.at(-2) ? s.slice(0, -1) : s; }; // hopping, hops, hop → hop
const GROUP = new Map(SAME.flatMap(g => g.map(w => [stem(w), stem(g[0])])));
const key = w => GROUP.get(stem(w)) || stem(w);
// Words that say nothing about which fact is meant.
const COMMON = new Set(`about after again all also always and animal another any are around because been before being best big bigger but can come could did different does doing done down each even ever every few find for from
  get give good got had has have having her here him his how into its just keep keeps kind know last left less let like little live lives long look looks lot made make makes many may maybe more most much must name names need
  never new next nice not now off often old one only open other our out over own part people place please put really right said same say says see she should show some something sometimes still such take takes tell than thank that the
  their them then there these they thing things think this those time times today together too two under until use used uses usually very want was way week well went were what when where which while who whole whom whose why will with
  without word words world would year years yes yet you your`.split(/\s+/).map(stem));
export const keysOf = text => [...new Set((text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']s\b/g, '').match(/[a-z]{3,}/g) || []).filter(w => !COMMON.has(stem(w))).map(key))];

// A sentence that starts with "Then" or "But" stays with the one before it. food = the line about what it eats.
const ALL = SPECIES.flatMap(a => [...a.facts, a.eats, ...a.about.split(/(?<=[.!?]) (?!(?:Then|But|So|And)\b)/)].map(text => ({ a, text, food: text === a.eats, keys: new Set(keysOf(text)) })));
const often = {};
for (const f of ALL) for (const k of f.keys) often[k] = (often[k] || 0) + 1;

// The best facts first. Rare words count more. hits = how many of the words are in the fact. only / not = lists of animals.
// food: true = only what they eat, false = everything else. wish = a pattern that a good answer has, such as a number for "how many".
export function matching(text, { only = null, not = [], most = 6, food = null, wish = null } = {}) {
  const asked = Array.isArray(text) ? text : keysOf(text);
  return ALL.filter(f => (!only || only.includes(f.a)) && !not.includes(f.a) && (food === null || f.food === food))
    .map(f => { const hit = asked.filter(k => f.keys.has(k)); return { ...f, hits: hit.length, score: hit.reduce((s, k) => s + 1 / often[k], 0) }; })
    .filter(f => f.hits).sort((p, q) => q.hits - p.hits || (wish ? wish.test(q.text) - wish.test(p.text) : 0) || q.score - p.score).slice(0, most);
}
// The words of an animal's own name do not help to choose one of its facts.
export const nameKeys = a => keysOf(a.name);
