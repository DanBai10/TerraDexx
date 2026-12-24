// Every animal on the site in one list, with its habitat and home, plus the questions the pages ask about them:
// who lives here, search, filter and sort. Nothing here depends on how many animals there are.
import { LAND } from './animals.js';
import { WATER } from './water.js';
import { SKY } from './sky.js';
import { HOME, findPlace } from './places.js';
import { AREAS, areaName } from './areas.js';

export const HABITATS = {
  land: { icon: '🦁', name: 'On the land', kind: 'Land animal', move: 'Walk' },
  water: { icon: '🐬', name: 'In the water', kind: 'Sea animal', move: 'Swim' },
  sky: { icon: '🦅', name: 'In the sky', kind: 'Sky animal', move: 'Fly' },
};
const add = (list, habitat) => list.map(a => ({ group: 'Mammal', ...a, hab: habitat, home: HOME[a.id] }));
export const SPECIES = [...add(LAND, 'land'), ...add(WATER, 'water'), ...add(SKY, 'sky')];
export const byId = id => SPECIES.find(a => a.id === id);
// Is there a real number for its speed, weight or lifespan?
export const knows = (a, way) => a.bars[way] > 0 && !/^not known/.test(a.stats[way]);
// The name inside a sentence: "the African elephant".
export const the = a => `the ${a.name.split(' ').map(w => (/^(African|Bornean|Philippine)$/.test(w) ? w : w.toLowerCase())).join(' ')}`;

// The animals of one habitat, everywhere (no area) or in one area of the Earth.
export const whoLives = (hab, area = null) => SPECIES.filter(a => a.hab === hab && (!area || a.home.areas.includes(area.key)));

export const DIETS = [['Carnivore', 'Meat eaters'], ['Herbivore', 'Plant eaters'], ['Omnivore', 'Eat both']];

// Other names people use for a country.
const ALSO = { US: 'USA America', GB: 'UK England Scotland Wales Britain', AE: 'UAE Emirates', NL: 'Holland', TR: 'Turkiye', MM: 'Burma', CZ: 'Czech Republic', SZ: 'Swaziland', CD: 'Congo Kinshasa', CI: 'Cote d Ivoire', KR: 'Korea', KP: 'Korea', TL: 'East Timor', CN: 'PRC' };

// Search in names, group, diet and places. Every word typed has to match the start of some word.
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const index = new Map(SPECIES.map(a => [a.id, plain([a.name, a.sci, a.group, a.stats.diet, DIETS.find(d => a.stats.diet.startsWith(d[0]))?.[1] || '', a.home.where, ...a.home.places.map(id => findPlace(id)?.name), ...a.home.areas.map(k => `${areaName(k)} ${ALSO[k] || ''}`), a.habitat].join(' ')).replace(/[^a-z0-9]+/g, ' ').replace(/^ ?/, ' ')]));
export function search(text) {
  const words = plain(text).split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.length) return SPECIES;
  const first = a => (plain(a.name).startsWith(words[0]) ? 0 : plain(a.name).includes(words[0]) ? 1 : 2);
  return SPECIES.filter(a => words.every(w => index.get(a.id).includes(` ${w}`))).sort((a, b) => first(a) - first(b));
}

// Countries and seas whose name (or another name people use, or continent) starts with what is typed.
export function searchAreas(text) {
  const q = plain(text).trim();
  if (q.length < 2) return [];
  const starts = s => plain(s).split(/[\s-]+/).some((w, i, all) => all.slice(i).join(' ').startsWith(q));
  const rank = a => (plain(ALSO[a.key] || '').split(' ').includes(q) ? -1 : plain(a.name).startsWith(q) ? 0 : starts(`${a.name} ${ALSO[a.key] || ''}`) ? 1 : starts(findPlace(a.part)?.name || '') ? 2 : 9);
  return AREAS.map(a => [rank(a), a]).filter(([r]) => r < 9).sort((x, y) => x[0] - y[0] || y[1].size - x[1].size).map(([, a]) => a);
}

const AT_RISK = ['VU', 'EN', 'CR'];
export const SORTS = [['az', 'A–Z'], ['speed', 'Fastest'], ['weight', 'Heaviest'], ['lifespan', 'Longest life']];
export function refine(list, { diet = '', group = '', risk = false, sort = '' } = {}) {
  const out = list.filter(a => (!diet || a.stats.diet.startsWith(diet)) && (!group || a.group === group) && (!risk || AT_RISK.includes(a.statusCode)));
  if (sort === 'az') out.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort) out.sort((a, b) => (b.bars[sort] || 0) - (a.bars[sort] || 0));
  return out;
}
export const sortNote = (a, sort) => ({
  speed: `⚡ ${a.stats.speed}`, weight: `⚖ ${a.stats.weight}`, lifespan: `⌛ ${a.stats.lifespan}`,
})[sort] || a.tagline;
