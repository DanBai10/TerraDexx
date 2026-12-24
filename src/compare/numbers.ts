// The rules for comparing two animals, and the sentences about it. No React here. Tested by numbers.test.ts (`npm test`).
import { knows, the } from '../../js/data/species.js';
import type { Animal } from '../types';

export type Way = 'speed' | 'weight' | 'lifespan';
export type Result =
  | { kind: 'unknown'; missing: Animal[] }
  | { kind: 'same' }
  | { kind: 'more'; winner: Animal; loser: Animal; times: number; rough: boolean };

const WORDS = {
  speed: { is: 'is', more: 'faster', as: 'as fast', same: 'They are about equally fast.', missing: 'exact top speed' },
  weight: { is: 'is', more: 'heavier', as: 'as heavy', same: 'They weigh about the same.', missing: 'exact weight' },
  lifespan: { is: 'lives', more: 'longer', as: 'as long', same: 'They live about equally long.', missing: 'exact lifespan' },
};
const SAME = 1.1; // the numbers are rough, so a smaller difference than this does not count
const A_BIT = 1.25;

// Some animals only have a rough number for sorting. If their page shows no number ("slow and careful climber"), we do not compare with it.
const hasNumber = (a: Animal, way: Way) => knows(a, way) && /\d/.test(a.stats[way]);

export function compare(a: Animal, b: Animal, way: Way): Result {
  const missing = [a, b].filter(x => !hasNumber(x, way));
  if (missing.length) return { kind: 'unknown', missing };
  const p = a.bars[way]!, q = b.bars[way]!, times = Math.max(p, q) / Math.min(p, q);
  if (times < SAME) return { kind: 'same' };
  const [winner, loser] = p > q ? [a, b] : [b, a];
  return { kind: 'more', winner, loser, times, rough: /under/.test(loser.stats[way]) }; // "well under 1 km/h" is no number to count with
}

// 2.4 -> "2.5", 32.1 -> "32", 2609 -> "2,600", 8571428 -> "8.6 million"
export function round(n: number): string {
  if (n >= 1e6) return `${+(n / 1e6).toPrecision(2)} million`;
  if (n < 4) return String(Math.round(n * 2) / 2);
  return (n < 100 ? Math.round(n) : +n.toPrecision(2)).toLocaleString('en');
}

const first = (s: string) => s[0].toUpperCase() + s.slice(1);
const joined = (list: Animal[]) => list.map(the).join(' or ');

export function sentence(result: Result, way: Way): string {
  const w = WORDS[way];
  if (result.kind === 'unknown') return `There is no ${w.missing} for ${joined(result.missing)}.`;
  if (result.kind === 'same') return w.same;
  const { winner, times, rough } = result, start = `${first(the(winner))} ${w.is}`;
  if (rough) return `${start} much ${w.more}.`;
  if (times < A_BIT) return `${start} a bit ${w.more}.`;
  const n = round(times);
  return `${start} about ${n === '2' ? 'twice' : `${n} times`} ${w.as}.`;
}

const IRREGULAR: Record<string, string> = { fox: 'foxes', wolf: 'wolves', octopus: 'octopuses', clownfish: 'clownfish' };
export function plural(a: Animal): string {
  const words = the(a).slice(4).split(' '), last = words.pop()!;
  return [...words, IRREGULAR[last] ?? `${last}s`].join(' ');
}

// "1 African elephant weighs as much as about 32 lions." Only when there are enough of them to count.
export function weightSentence(result: Result): string {
  if (result.kind !== 'more' || result.times < 4) return sentence(result, 'weight');
  return `1 ${the(result.winner).slice(4)} weighs as much as about ${round(result.times)} ${plural(result.loser)}.`;
}

// Where an animal reaches its top speed.
export type Lane = 'land' | 'water' | 'sky';
export const laneOf = (a: Animal): Lane => (/swims/.test(a.stats.speed) ? 'water' : a.hab);

// The seesaw: minus = the left side goes down. A bigger difference tilts more, up to 11 degrees.
export function tilt(result: Result, left: Animal): number {
  if (result.kind !== 'more') return 0;
  const angle = Math.min(11, 4 + 3 * Math.log10(result.times));
  return result.winner === left ? -angle : angle;
}

// The birthday candles: how high each one is, from 0 to 1. The last one can be shorter.
export const yearsPerCandle = (a: Animal, b: Animal) => (Math.max(a.bars.lifespan ?? 0, b.bars.lifespan ?? 0) > 25 ? 5 : 1);
export function candles(a: Animal, years: number): number[] {
  const n = (a.bars.lifespan ?? 0) / years, rest = n % 1, list = Array<number>(Math.floor(n)).fill(1);
  return rest > 0.1 || !list.length ? [...list, rest] : list;
}

export interface Row { name: string; left: string; right: string; star: 'left' | 'right' | '' }
export function rows(a: Animal, b: Animal): Row[] {
  const numbers = ([['Speed', 'speed'], ['Weight', 'weight'], ['Life', 'lifespan']] as const).map(([name, way]): Row => {
    const r = compare(a, b, way);
    return { name, left: a.stats[way], right: b.stats[way], star: r.kind !== 'more' ? '' : r.winner === a ? 'left' : 'right' };
  });
  const words = ([['Size', x => x.stats.length], ['Food', x => x.stats.diet], ['Lives in', x => x.home.where], ['Group', x => x.group], ['Status', x => x.status]] as [string, (x: Animal) => string][])
    .map(([name, of]): Row => ({ name, left: of(a), right: of(b), star: '' }));
  return [...numbers, ...words];
}

// The two animals in the address (?a=lion&b=tiger). Wrong or missing names get a good pair instead.
export function pairFrom(address: string, all: Animal[]): [Animal, Animal] {
  const q = new URLSearchParams(address), get = (key: string) => all.find(x => x.id === q.get(key));
  const a = get('a') ?? all.find(x => x.id === (q.get('b') === 'elephant' ? 'lion' : 'elephant'))!;
  const b = get('b');
  return [a, b && b !== a ? b : all.find(x => x.id === (a.id === 'lion' ? 'elephant' : 'lion'))!];
}
