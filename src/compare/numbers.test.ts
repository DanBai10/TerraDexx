import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SPECIES, byId } from '../../js/data/species.js';
import type { Animal } from '../types';
import { candles, compare, laneOf, pairFrom, plural, round, rows, sentence, tilt, weightSentence, type Way } from './numbers.ts';

const ALL = SPECIES as Animal[], get = (id: string) => byId(id) as Animal;
const say = (a: string, b: string, way: Way) => sentence(compare(get(a), get(b), way), way);

test('says who has more, and how much', () => {
  assert.equal(say('lion', 'elephant', 'speed'), 'The lion is about twice as fast.');
  assert.equal(say('elephant', 'lion', 'weight'), 'The African elephant is about 32 times as heavy.');
  assert.equal(say('elephant', 'lion', 'lifespan'), 'The African elephant lives about 5 times as long.');
  assert.equal(say('giraffe', 'zebra', 'speed'), 'They are about equally fast.');
});

test('close numbers count as the same', () => {
  assert.equal(say('lion', 'tiger', 'weight'), 'They weigh about the same.');
  assert.equal(compare(get('lion'), get('tiger'), 'lifespan').kind, 'same');
});

test('never picks a winner without a real number', () => {
  assert.equal(say('panda', 'lion', 'speed'), 'There is no exact top speed for the giant panda.');
  assert.equal(say('clownfish', 'shark', 'weight'), 'There is no exact weight for the clownfish.');
  assert.equal(say('octopus', 'macaw', 'speed'), 'There is no exact top speed for the common octopus or the scarlet macaw.');
  for (const a of ALL) for (const b of ALL) if (a !== b) for (const way of ['speed', 'weight', 'lifespan'] as const) {
    const r = compare(a, b, way);
    if (r.kind === 'more') assert.ok(/\d/.test(a.stats[way]) && /\d/.test(b.stats[way]), `${a.id} ${b.id} ${way}`);
  }
});

test('does not count with "well under 1 km/h"', () => assert.equal(say('sloth', 'lion', 'speed'), 'The lion is much faster.'));

test('every pair gives the same answer both ways round, in a clean sentence', () => {
  for (const a of ALL) for (const b of ALL) if (a !== b) for (const way of ['speed', 'weight', 'lifespan'] as const) {
    const one = compare(a, b, way), two = compare(b, a, way), text = sentence(one, way);
    assert.equal(one.kind, two.kind);
    if (one.kind === 'more') { assert.equal(text, sentence(two, way)); assert.equal(tilt(one, a), -tilt(two, b)); }
    assert.match(text, /^[A-Z][^.]*(\.\d[^.]*)?\.$/);
    assert.doesNotMatch(text + weightSentence(one), /NaN|undefined|Infinity/);
  }
});

test('counts how many small animals weigh as much as a big one', () => {
  const w = (a: string, b: string) => weightSentence(compare(get(a), get(b), 'weight'));
  assert.equal(w('elephant', 'lion'), '1 African elephant weighs as much as about 32 lions.');
  assert.equal(w('polarbear', 'wolf'), '1 polar bear weighs as much as about 10 gray wolves.');
  assert.equal(w('humpback', 'hummingbird'), '1 humpback whale weighs as much as about 8.6 million ruby-throated hummingbirds.');
  assert.equal(plural(get('octopus')), 'common octopuses');
});

test('rounds in a friendly way', () => assert.deepEqual([2.4, 5.8, 32.1, 2609, 8571428].map(round), ['2.5', '6', '32', '2,600', '8.6 million']));

test('the seesaw leans to the heavier side', () => {
  const r = compare(get('elephant'), get('lion'), 'weight');
  assert.ok(tilt(r, get('elephant')) < 0 && tilt(r, get('lion')) > 0);
  assert.equal(tilt(compare(get('lion'), get('tiger'), 'weight'), get('lion')), 0);
});

test('candles', () => {
  assert.deepEqual(candles(get('lion'), 1).length, 14);
  assert.deepEqual(candles(get('octopus'), 1), [1, 0.5]);
  assert.equal(candles(get('octopus'), 5).length, 1);
});

test('penguins race in the water', () => assert.deepEqual(['penguin', 'eagle', 'lion'].map(id => laneOf(get(id))), ['water', 'sky', 'land']));

test('every row has words on both sides', () => {
  for (const a of ALL) for (const r of rows(a, get(a.id === 'lion' ? 'tiger' : 'lion'))) assert.ok(r.left && r.right, `${a.id} ${r.name}`);
});

test('the address always gives two different animals', () => {
  const ids = (s: string) => pairFrom(s, ALL).map(a => a.id).join();
  assert.equal(ids('?a=wolf&b=fox'), 'wolf,fox');
  assert.equal(ids(''), 'elephant,lion');
  assert.equal(ids('?a=lion'), 'lion,elephant');
  assert.equal(ids('?b=elephant'), 'lion,elephant');
  assert.equal(ids('?a=wolf&b=wolf'), 'wolf,lion');
  assert.equal(ids('?a=dragon&b=<script>'), 'elephant,lion');
});
