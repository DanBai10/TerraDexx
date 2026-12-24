// The data behind My Dex: the numbers, what is found and what is new. No React here.
import { HABITATS, SPECIES } from '../../js/data/species.js';
import { HOME, findPlace } from '../../js/data/places.js';
import { hasStar, isFound } from '../../js/parts/progress.js';
import type { Animal } from '../types';

// An animal's number is its place in HOME (places.js), so it never changes as long as new animals go at the end there.
const numbers = Object.keys(HOME);
export const numberOf = (a: Animal) => String(numbers.indexOf(a.id) + 1).padStart(3, '0');

const species: Animal[] = SPECIES;
export const ALL = [...species].sort((a, b) => numbers.indexOf(a.id) - numbers.indexOf(b.id));

export const found = (a: Animal): boolean => isFound(a.id);
export const starred = (a: Animal): boolean => hasStar(a.id);
export const nameOf = (a: Animal) => (found(a) ? a.name : '???');
export const hintOf = (a: Animal) => `${HABITATS[a.hab].kind} · ${a.home.where}`;
export const labelOf = (a: Animal) => (found(a)
  ? `Number ${numberOf(a)}, ${a.name}${starred(a) ? ', quiz star won' : ''}`
  : `Number ${numberOf(a)}, not found yet. Hint: ${hintOf(a)}`);

// Animals found since the last visit are marked "New" and play a "fills in" animation.
const SEEN = 'terradex:dex-seen:v1';
function newSinceLastVisit(): Set<string> {
  let seen: string[] = [];
  try { seen = JSON.parse(localStorage.getItem(SEEN) ?? '[]') ?? []; } catch { /* first visit */ }
  const now = ALL.filter(found).map(a => a.id);
  try { localStorage.setItem(SEEN, JSON.stringify(now)); } catch { /* private mode */ }
  return new Set(now.filter(id => !seen.includes(id)));
}
const fresh = newSinceLastVisit();
export const isNew = (a: Animal) => fresh.has(a.id);

// ---------- filters ----------
export type Show = 'all' | 'found' | 'missing';
export const SHOWS: { id: Show; name: string; test: (a: Animal) => boolean }[] = [
  { id: 'all', name: 'All', test: () => true },
  { id: 'found', name: 'Found', test: found },
  { id: 'missing', name: 'Missing', test: a => !found(a) },
];
export const listFor = (show: Show, place: string) => {
  const { test } = SHOWS.find(s => s.id === show)!;
  return ALL.filter(a => test(a) && (!place || a.home.places.includes(place)));
};
export const placesWithAnimals = () => [...new Set(ALL.flatMap(a => a.home.places))].map(id => {
  const here = ALL.filter(a => a.home.places.includes(id));
  return { id, name: findPlace(id)?.name ?? id, found: here.filter(found).length, all: here.length };
});

// The animal to show: the one picked, else a new one, else one that is found.
export const choose = (list: Animal[], picked: string): Animal | undefined =>
  list.find(a => a.id === picked) ?? list.find(isNew) ?? list.find(found) ?? list[0];

export function message(): string {
  const got = ALL.filter(found), last = ALL.filter(isNew);
  if (got.length === ALL.length) return 'You found them all! Great exploring.';
  if (last.length > 3) return `${last.length} new animals in your Dex!`;
  if (last.length) return `New in your Dex: ${last.map(a => a.name).join(', ')}!`;
  if (got.length) return 'Pick a shadow to find your next animal.';
  return 'Every animal is a mystery. Pick a shadow, then rub away the pixels to find it.';
}
