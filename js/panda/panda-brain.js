// What the red panda says: simple rules, no AI, and only facts that are on the site. These rules send nothing anywhere.
// The buttons always use these rules. If the AI is on (panda-ai.js), typed questions go there first, except when own = true.
// think(text) returns { say, steps, cards, chips }: say = the answer, steps = [[words, tool, ...arguments]] (what it does on the
// website first), cards = animals to show, chips = what to ask next. page (with quiz) = an animal whose page gets a button.
// Sometimes game ('race' or 'quiz') or pet ('pat' or 'feed') instead: something to do inside the chat.
// here = the animals of a place, for small screens where the chat covers them.
import { SPECIES, byId, refine, the } from '../data/species.js';
import { AREAS, areaName, withThe } from '../data/areas.js';
import { PLACES } from '../data/places.js';
import { matching, keysOf, nameKeys } from './facts.js';
import { isPrivate, isUpset } from './panda-safe.js';

const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const cap = s => s[0].toUpperCase() + s.slice(1);
const pick = list => list[Math.floor(Math.random() * list.length)];

// ---------- finding animals and places in a sentence ----------
const PLURAL = { wolves: 'wolf', foxes: 'fox', sloths: 'sloth', octopuses: 'octopus', parrot: 'macaw', parrots: 'macaw' }; // and other words for the same animal
const words = text => plain(text).split(' ').map(w => PLURAL[w] || w);
const same = (a, b) => a === b || a === `${b}s`;
// How many letters are different, for spelling mistakes: "elefant", "jagwar". Only for longer names, so "while" is never a whale.
function apart(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) row = row.reduce((next, up, j) => [...next, j ? Math.min(up + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i], []);
  return row.at(-1);
}
const LAST = [...new Set(SPECIES.map(a => plain(a.name).split(' ').at(-1)))].filter(n => n.length > 5);
const spell = w => (w.length < 5 ? w : LAST.find(n => same(w, n)) || LAST.find(n => apart(w.replace(/s$/, ''), n) <= (n.length > 6 ? 2 : 1)) || w);
export function animalsIn(text) {
  const exact = namesIn(text);
  return exact.length ? exact : namesIn(plain(text).split(' ').map(spell).join(' '));
}
function namesIn(text) {
  const said = words(text.replace(/red pandas?/gi, ' '));
  const score = a => { const name = plain(a.name).split(' '); return said.some(w => same(w, name.at(-1))) ? name.filter(n => said.some(w => same(w, n))).length : 0; };
  const hits = SPECIES.map(a => [score(a), a]).filter(([s]) => s).sort((x, y) => y[0] - x[0]);
  const seen = new Set();
  return hits.filter(([, a]) => { const kind = plain(a.name).split(' ').at(-1); return !seen.has(kind) && seen.add(kind); }).map(([, a]) => a);
}
const regions = new Intl.DisplayNames(['en'], { type: 'region' }), letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const NOT = new Set(['EU', 'EZ', 'UN', 'UK', 'XA', 'XB', 'ZZ', 'QO', 'AC', 'CP', 'DG', 'EA', 'IC', 'TA', 'CQ', 'AN', 'CS', 'SU', 'YU', 'DD', 'FX', 'TP', 'ZR', 'BU']);
export const COUNTRIES = letters.flatMap(a => letters.map(b => a + b)).filter(c => !NOT.has(c) && regions.of(c) !== c).map(c => ({ key: c, name: regions.of(c) }));
const ALSO = { usa: 'US', america: 'US', england: 'GB', uk: 'GB', britain: 'GB' };
const OCEAN = { pacific: 'tropicalpacific', atlantic: 'northatlantic' };
export function placeIn(text) {
  const said = ` ${plain(text)} `, has = n => said.includes(` ${n} `);
  const ocean = Object.keys(OCEAN).find(n => has(n) && !has(`north ${n}`) && !has(`south ${n}`)), sea = ocean && AREAS.find(a => a.key === OCEAN[ocean] || a.id === OCEAN[ocean]);
  if (sea) return { key: sea.id, sea: sea.key, name: sea.name };
  const also = Object.keys(ALSO).find(n => has(n) && !/(north|south) america/.test(said));
  if (also) return { key: ALSO[also], name: areaName(ALSO[also]) };
  return [...COUNTRIES, ...AREAS.filter(a => a.sea).map(a => ({ key: a.id, sea: a.key, name: a.name }))].sort((a, b) => b.name.length - a.name.length).find(a => has(plain(a.name)));
}
const continentIn = text => PLACES.find(p => ` ${plain(text)} `.includes(` ${plain(p.name)} `));
export const homeOf = a => { const main = { lion: 'KE', elephant: 'BW', giraffe: 'TZ', zebra: 'TZ', fox: 'GB', wolf: 'CA', jaguar: 'BR', sloth: 'BR', llama: 'PE', orangutan: 'ID', eagle: 'US', tiger: 'MY', polarbear: 'CA', barnowl: 'GB', macaw: 'CR', hummingbird: 'US' }[a.id]; return main || a.home.areas[0]; };
const nameOf = key => AREAS.find(a => a.id === key || a.key === key)?.name || areaName(key);

// ---------- what it does ----------
const meet = a => [[`Flying to ${withThe(nameOf(homeOf(a)))}`, 'go', homeOf(a), a.hab]];
const look = [`Looking at ${SPECIES.length} animals`, 'look'];
const after = a => [`What does ${the(a)} eat?`, `Take me to ${the(a)}`, `Quiz me on ${the(a)}`];
const BIG_CATS = ['tiger', 'lion', 'jaguar'];
const MISSING = 'leopard|cheetah|crocodile|snake|rabbit|cat|dog|horse|monkey|chimpanzee|hippo|rhino|frog|spider|bee|butterfly|flamingo|dinosaur|camel|deer|koala|otter|seal';
export const FIRST = ['Which animal is the fastest?', 'Show me animals in Kenya', 'What does a panda eat?', 'I like big cats!', 'Quiz me!'];
export const HELLO = 'Hi, I’m the red panda! Ask me about an animal, or tell me where to go.';

// Words the rules below understand by themselves. The other words of a question are looked up in the facts.
const NUMBERS = new Set(keysOf('fast faster fastest quick speed run move heavy heavier heaviest biggest largest longest oldest smallest lightest slowest weigh weight size tall large small tiny age lifespan eat food diet hungry home endangered danger risk extinct status rare'));
const MOVES = new Set(keysOf('swim fly dive jump climb walk')); // "how fast can it swim?" is about the speed
const ASKS = /^(and |but |so |please )*(what|whats|why|how|who|whos|where|when|which|can|could|do|does|did|is|are|was|has|have|will|tell me (what|why|how|who))\b/;
const DOING = /^(please |can (i|we|you) (please )?|lets |let me |id like to |i (want|wanna|would like) (to )?|go )*(show|take|go|see|meet|open|find|visit|fly|bring|look)\b/;
const eats = t => /\b(eats?|food|diet)\b/.test(t);
const YESNO = /^(can|could|do|does|did|is|are|was|has|have|will)\b/;
const COUNT = /\d|\b(two|three|four|five|six|seven|eight|nine|ten|dozens?|hundreds?|half|no|both)\b/i;
// What a good answer looks like, to choose between facts with the same words.
const wishOf = (t, asked) => /\bhow (many|much)\b/.test(t) ? COUNT : /\bhow (long|old|often)\b/.test(t) ? new RegExp(`\\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?${/\bhow long (is|are)\b/.test(t) ? '|cm|m' : ''})\\b`) : /\bhow (far|high|deep|big|small|tall)\b/.test(t) ? /\d.*\b(cm|k?m|kg|g|metres)\b/
  : /\bwhy\b|\bfor$/.test(t) ? /\b(help|helps|because|so|to|let|letting|works? (like|as)|keeps?)\b/ : /^what(s| is| are)\b/.test(t) && asked.length ? new RegExp(`\\b(${asked.join('|')})\\w* (is|are|means)\\b|called`, 'i') : null;
const told = f => { const name = the(f.a), short = plain(f.a.name).split(' ').at(-1); return `${!f.food && plain(f.text).includes(short) ? '' : `${cap(name)}: `}${f.text}`; }; // says who it is about, when the fact does not

let last = null; // the animal we talked about, so "what does it eat?" works
export function think(text) {
  const t = plain(text), found = animalsIn(text), it = /\b(it|its|they|them|their)\b/.test(t) ? last : null, a = found[0] || it, place = placeIn(text), part = continentIn(text);
  const clear = /^(please )?(take|show|fly|bring) me\b/.test(t) && !!(found.length || place || part); // "Take me to Kenya" needs no AI
  const reply = (say, more = {}) => { if (more.about) last = more.about; return { say, steps: [], cards: [], chips: [], own: clear, ...more }; };

  if (isUpset(text)) return reply('That sounds hard, and I am only a website panda. Please tell a grown-up you trust, like a parent or a teacher. If you are in danger, call the emergency number now.', { own: true });
  if (isPrivate(text)) return reply('Let’s keep that a secret! Please don’t tell me your name, school, address or phone number. Ask me about animals instead.', { own: true, chips: FIRST.slice(0, 3) });
  if (/\brace\b/.test(t) && found.length < 2) return reply('', { game: 'race', own: true });
  if (/\banother question\b/.test(t) || (/\bquiz\b/.test(t) && !a)) return reply('', { game: 'quiz', own: true });
  if (/^(can i |i want to |let me )?(feed|give) (you|the red panda)\b/.test(t)) return reply('', { pet: 'feed', own: true });
  if (/^(can i |i want to |let me )?(pat|pet|hug|cuddle|stroke) (you|the red panda)\b/.test(t)) return reply('', { pet: 'pat', own: true });
  if (/\bred pandas?\b/.test(t) || /\bwho are you\b/.test(t)) return reply('That’s me! I’m your guide. I don’t have my own page in the Dex yet.', { own: true, chips: ['Surprise me!', 'Show me animals in China'] });
  if (/\b(do|can) you eat\b|\byour (favou?rite )?food\b/.test(t)) return reply('I eat mostly bamboo leaves and shoots. I like fruit and berries too!', { own: true, chips: ['Feed you bamboo', 'What does a giant panda eat?'] });
  if (/\bare you (a |an )?(real|human|person|robot|bot|ai|alive)\b/.test(t)) return reply('I’m a pixel red panda, the guide of this website. I’m not a real person.', { own: true, chips: FIRST.slice(0, 3) });
  if (/^how are you\b/.test(t)) return reply('I’m happy, because you are here! Which animal do you like?', { own: true, chips: FIRST.slice(0, 3) });
  if (/^(hi|hello|hey|hiya)( there| panda)?$/.test(t)) return reply('Hello! What would you like to find out?', { own: true, chips: FIRST.slice(0, 3) });
  if (/\b(thanks|thank you)\b/.test(t)) return reply('You’re welcome! Want to meet another animal?', { own: true, chips: ['Surprise me!', 'Quiz me!'] });
  if (/\bquiz\b/.test(t)) { const b = a || pick(SPECIES); return reply(`Quiz time! Five questions about ${the(b)}. Get four right to win its star.`, { steps: [look], page: b.id, quiz: true, about: b, own: true }); }
  if (/\b(surprise|random|any animal)\b/.test(t)) { const b = pick(SPECIES); return reply(`Meet ${the(b)}! ${b.facts[0]}`, { steps: meet(b), page: b.id, chips: after(b).slice(0, 1).concat('Surprise me!'), about: b, own: true }); }

  // two animals: "which is faster, a lion or a zebra?"
  const way = /\b(faster|quicker|race|speed)\b/.test(t) ? ['speed', 'is faster'] : /\b(heavier|bigger|larger)\b/.test(t) ? ['weight', 'is heavier'] : /\b(older|longer)\b/.test(t) ? ['lifespan', 'lives longer'] : null;
  if (way && found.length > 1) {
    const two = found.slice(0, 2), [key, words] = way, [x, y] = [...two].sort((p, q) => (q.bars[key] || 0) - (p.bars[key] || 0));
    const say = two.some(b => !b.bars[key] || /^not known/.test(b.stats[key])) ? `Nobody knows that for sure about ${the(two.find(b => !b.bars[key] || /^not known/.test(b.stats[key])))}.` : x.bars[key] === y.bars[key] ? 'They are about the same!' : `${cap(the(x))} ${words}!`;
    return reply(`${say} ${cap(the(x))}: ${x.stats[key]}. ${cap(the(y))}: ${y.stats[key]}.`, { cards: [x.id, y.id], chips: [`Tell me about ${the(x)}`, `Tell me about ${the(y)}`], about: x });
  }
  const least = /\b(slowest)\b/.test(t) ? ['speed', 'slowest', b => `Speed: ${b.stats.speed}`] : /\b(smallest|lightest|tiniest)\b/.test(t) ? ['weight', 'lightest', b => `Weight: ${b.stats.weight}`] : null;
  if (least && !a) {
    const b = refine(SPECIES, { sort: least[0] }).filter(s => s.bars[least[0]] && !/^not known/.test(s.stats[least[0]])).at(-1);
    return reply(`Of the animals here, ${the(b)} is the ${least[1]}! ${least[2](b)}.`, { steps: [look], cards: [b.id], chips: after(b), about: b, own: true });
  }
  if (/\b(biggest|largest|heaviest) (big )?cats?\b/.test(t)) { const b = BIG_CATS.map(byId).sort((p, q) => q.bars.weight - p.bars.weight || +q.stats.weight.match(/\d+(?= kg)/)[0] - +p.stats.weight.match(/\d+(?= kg)/)[0])[0]; return reply(`The biggest cat here is ${the(b)}! It weighs ${b.stats.weight}.`, { cards: [b.id], chips: after(b), about: b }); }

  const most = /\b(fastest|quickest)\b/.test(t) ? ['speed', 'fastest', b => (b.id === 'eagle' ? 'It can dive at up to 160 km/h' : `Top speed: ${b.stats.speed}`)]
    : /\b(heaviest|biggest|largest)\b/.test(t) ? ['weight', 'heaviest', b => `It weighs ${b.stats.weight.replace('~', 'about ')}`]
      : /\b(oldest|longest living|lives? (the )?longest)\b/.test(t) ? ['lifespan', 'one that lives longest', b => `It lives ${b.stats.lifespan}`] : null;
  // "fastest animal in the sea", "which animals can fly?"
  const zone = /\b(sea|ocean|sea animal|underwater|fish)\b/.test(t) ? 'water' : /\b(bird|birds|sky|air|can fly|flying)\b/.test(t) ? 'sky' : /\b(land|ground)\b/.test(t) ? 'land' : '';
  const where = zone ? SPECIES.filter(b => b.hab === zone) : SPECIES;
  if (!a && !eats(t) && /\b(which|what|show me|all) (the )?(animals?|birds)\b.*\b(can fly|fly|live in the (sea|ocean|water|sky|air)|live (on|under) (land|the ground|water))\b/.test(t) && !/\b(not|cannot|cant|backwards)\b/.test(t) && where.length < SPECIES.length) return reply(`${where.length} of our animals live ${{ water: 'in the water', sky: 'in the sky', land: 'on land' }[zone]}. ${where.length > 6 ? 'Here are some of them!' : 'Here they are!'}`, { steps: [look], cards: where.slice(0, 6).map(b => b.id), chips: [`Tell me about ${the(where[0])}`, 'Surprise me!'] });
  if (most) {
    // "which animal has the biggest nest?" is about nests, not about the biggest animal
    const thing = a ? [] : keysOf(text).filter(k => !NUMBERS.has(k)), size = t.match(/\b(fastest|quickest|heaviest|biggest|largest|oldest|longest)\b/)?.[0];
    const f = matching(thing, { food: false, most: 12 }).find(g => size && g.text.includes(size));
    if (f) return reply(told(f), { cards: [f.a.id], chips: after(f.a), about: f.a });
    const pool = refine(where, { sort: most[0] }).filter(b => b.bars[most[0]] && !/^not known/.test(b.stats[most[0]])), [first, second] = pool;
    return reply(`Of the ${{ water: 'sea animals', sky: 'birds', land: 'land animals' }[zone] || 'animals'} here${most[0] === 'speed' && where.some(b => !b.bars.speed || /^not known/.test(b.stats.speed)) ? ' whose top speed we know' : ''}, ${the(first)} is the ${most[1]}! ${most[2](first)}. Next comes ${the(second)}.`, { steps: [look], cards: [first.id, second.id], chips: [`Take me to ${the(first)}`, `Quiz me on ${the(first)}`], about: first, own: !a });
  }
  if (/\bbig cats?\b/.test(t)) { const b = byId('tiger'); return reply(`Let’s meet ${the(b)}! ${b.facts[0]} We have ${the(byId('lion'))} and ${the(byId('jaguar'))} too.`, { steps: [look, ...meet(b)], cards: BIG_CATS, page: b.id, chips: ['What does the lion eat?', 'Quiz me on the tiger'], about: b }); }
  if (/\b(endangered|danger|risk|extinct)\b/.test(t) && !a) { const list = refine(SPECIES, { risk: true }); return reply(`${list.length} of our animals are at risk in the wild. Many people work hard to protect them.`, { steps: [look], cards: list.filter(b => b.statusCode === 'CR').slice(0, 3).map(b => b.id), chips: ['Where do gorillas live?', 'Show me animals in the Philippines'] }); }

  if (a) {
    // the words that are not the animal's name and not about speed, weight … : is there a fact about them?
    const speed = /\b(fast|speed|quick)\b/.test(t), names = nameKeys(a), special = keysOf(plain(text).split(' ').map(spell).join(' ')).filter(k => !names.includes(k) && !NUMBERS.has(k) && !(speed && MOVES.has(k)));
    const doing = DOING.test(t), home = /\b(where|which country|what country)\b.*\b(live|lives|from|home|find|see)\b/.test(t), eating = /\b(eats?|food|diet|hungry)\b/.test(t);
    if (special.length && !doing && !home && !eating && !/\b(left|endangered|risk|extinct|rare)\b/.test(t)) {
      const [f] = matching(special, { only: [a], most: 1, food: false, wish: wishOf(t, special) }), enough = f && (YESNO.test(t) ? f.hits * 2 > special.length : f.hits * 2 >= special.length);
      if (enough && (!/\bhow many\b/.test(t) || COUNT.test(f.text))) return reply(told(f), { cards: [a.id], chips: after(a), about: a });
      if (ASKS.test(t) || text.includes('?')) return reply(`I don’t know that one yet, but here is something else. ${told(enough ? f : { a, text: pick(a.facts) })}`, { cards: [a.id], chips: after(a), about: a });
    }
    if (/\b(eats?|food|diet|hungry)\b/.test(t)) return reply(`${cap(the(a))}: ${a.eats}`, { cards: [a.id], chips: [after(a)[1], after(a)[2]], about: a });
    if (/\b(fast|speed|quick)\b/.test(t)) return reply(`${a.bars.speed ? 'Top speed' : 'Speed'} of ${the(a)}: ${a.stats.speed}.`, { cards: [a.id], chips: after(a), about: a });
    if (/\b(heavy|weigh|weight)\b/.test(t)) return reply(`Weight of ${the(a)}: ${a.stats.weight}.`, { cards: [a.id], chips: after(a), about: a });
    if (/\b(big|tall|small|size)\b|\bhow long (is|are)\b/.test(t)) return reply(`Size of ${the(a)}: ${a.heightLabel || a.stats.length}.`, { cards: [a.id], chips: after(a), about: a });
    if (/\b(old|lifespan|long|longest)\b/.test(t)) return reply(`How long ${the(a)} lives: ${a.stats.lifespan}.`, { cards: [a.id], chips: after(a), about: a });
    if (/\b(where|home|live|lives)\b/.test(t)) return reply(`${cap(the(a))} lives here: ${a.habitat}`, { steps: meet(a), page: a.id, chips: [after(a)[1], after(a)[0]], about: a });
    if (/\b(endangered|danger|risk|extinct|rare|left)\b/.test(t)) return reply(`Status of ${the(a)}: ${a.status}.`, { cards: [a.id], chips: after(a), about: a });
    if (doing || /\b(show|take|go|see|meet|open|find|visit)\b/.test(t)) return reply(`Here is ${the(a)}! On its page you can rub the pixels away to see the real one.`, { steps: meet(a), page: a.id, chips: [after(a)[0], after(a)[2]], about: a });
    if (/^(what(s| is| are)|tell me about|who (is|are))\b/.test(t)) return reply(told({ a, text: a.about.split(/(?<=[.!?]) /).slice(0, 2).join(' ') }), { cards: [a.id], chips: after(a), about: a });
    return reply(`${pick(a.facts)} Want to know more?`, { cards: [a.id], chips: after(a), about: a });
  }
  if (place) {
    const here = SPECIES.filter(b => b.home.areas.includes(place.sea || place.key));
    if (!here.length) return reply(`We don’t have animals from ${withThe(place.name)} yet, but let’s look around!`, { steps: [[`Flying to ${withThe(place.name)}`, 'go', place.key]], chips: ['Surprise me!'] });
    return reply(`Welcome to ${withThe(place.name)}! ${here.length === 1 ? 'One animal lives' : `${here.length} of our animals live`} here. Tap one to meet it.`, { steps: [look, [`Flying to ${withThe(place.name)}`, 'go', place.key]], here: here.slice(0, 4).map(b => b.id), chips: after(here[0]).slice(0, 2), about: here[0] });
  }
  if (part) { const here = SPECIES.filter(b => b.home.places.includes(part.id)); return reply(`${here.length} of our animals live in ${part.name}. Which one do you want to meet?`, { steps: [look], cards: here.slice(0, 6).map(b => b.id), chips: here.slice(0, 2).map(b => `Take me to ${the(b)}`) }); }
  const no = t.match(new RegExp(`\\b(${MISSING})s?\\b`));
  if (no && !/^(which|what) cats?\b/.test(t)) return reply(`We don’t have a ${no[1]} yet. New animals are added step by step!`, { steps: [look], chips: ['Surprise me!', 'Which animal is the fastest?'] });
  const food = eats(t), asked = keysOf(text.replace(/\b(animal|bird|who|that|what) flies\b/i, '$1 fly')).filter(k => !food || !NUMBERS.has(k)), facts = matching(asked, { most: 12, food, wish: wishOf(t, asked) }), top = facts.filter(f => f.hits === facts[0].hits); // no animal in the question: "who has blue blood?"
  if (top.length && top[0].hits * 2 > asked.length && (ASKS.test(t) || top[0].hits > 1 || /\banimals?\b/.test(t))) {
    const say = top.filter((f, i) => top.findIndex(g => g.a === f.a) === i).slice(0, /\b(animals|who|birds|cats)\b/.test(t) && !/\b(not|cannot|cant|dont|never|most|best)\b/.test(t) ? 2 : 1), b = say[0].a;
    return reply(say.map(told).join(' '), { cards: say.map(f => f.a.id), chips: after(b), about: b });
  }
  return reply('Hmm, I don’t know that one. I only know the animals on this website.', { chips: FIRST.slice(0, 3) });
}

// Turns an answer of the AI (worker/panda.js) into the same shape. The ids are looked up again here, so it can only point at what is on the site.
export function fromAI({ say, animal, place, action }) {
  const a = byId(animal) || null, to = placeIn(nameOf(place || '')) || null, quiz = action === 'quiz' && !!a, page = quiz || action === 'meet' && !!a;
  if (a) last = a;
  const steps = action === 'go' && to ? [[`Flying to ${withThe(to.name)}`, 'go', to.key, a?.hab]] : action === 'meet' && a ? meet(a) : [];
  return { say, steps, cards: a && !page ? [a.id] : [], chips: a ? after(a) : FIRST.slice(0, 3), about: a, page: page ? a.id : '', quiz };
}
