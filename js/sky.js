// Sky animals: pixel sprites + field-guide facts, in the same shape as LAND in animals.js.
// Add more here, plus their home in places.js and a 3D recipe in lowpoly.js.
import { shade } from './pixel.js';

const S = Math.sin;
const eye = (g, x, y, c = '#101418') => { g.set(x, y, c); };

// A side-view flying bird. o: colours and sizes; t.th drives the wing beat.
export function flyer(g, t, o) {
  const flap = t.moving ? S(t.th * (o.fast ? 3 : 1)) : 0.3;
  const { cx, cy } = o;
  const tipY = cy - o.span * 0.55 * flap;
  // far wing (darker), behind the body
  g.poly([[cx - o.len * 0.05, cy - 1], [cx + o.len * 0.18, cy - 1], [cx - o.len * 0.1 + o.sweep, tipY - 2]], shade(o.wing, -0.18));
  g.capsule(cx - o.len * 0.42, cy + 1, cx + o.len * 0.3, cy, o.thick, o.body, o.thick * 0.8);
  if (o.belly) g.ellipse(cx, cy + o.thick * 0.5, o.len * 0.3, o.thick * 0.45, o.belly, { on: o.body });
  // tail
  const tx = cx - o.len * 0.42;
  if (o.fork) g.poly([[tx + 2, cy - 1], [tx - o.tail, cy - 4], [tx - o.tail * 0.5, cy + 1], [tx - o.tail, cy + 5], [tx + 2, cy + 2]], o.tailC || o.body);
  else g.poly([[tx + 2, cy - 2], [tx - o.tail, cy - 1], [tx - o.tail, cy + 3], [tx + 2, cy + 2]], o.tailC || o.body);
  // head + beak
  const hx = cx + o.len * 0.3 + (o.neck || 0), hy = cy - (o.neckUp || 1);
  if (o.neck) g.capsule(cx + o.len * 0.25, cy, hx, hy, o.thick * 0.45, o.neckC || o.body, o.thick * 0.4);
  g.circle(hx, hy, o.head, o.headC || o.body);
  g.poly([[hx + o.head - 1, hy - 1], [hx + o.head + o.beak, hy + (o.hook ? 1 : 0)], [hx + o.head - 1, hy + 1.5]], o.beakC);
  eye(g, Math.round(hx + o.head * 0.3), Math.round(hy - o.head * 0.3));
  // near wing, in front
  g.poly([[cx - o.len * 0.12, cy], [cx + o.len * 0.14, cy], [cx - o.len * 0.02 + o.sweep, tipY]], o.wing);
  if (o.tip) g.poly([[cx - o.len * 0.06 + o.sweep * 0.7, cy - (cy - tipY) * 0.7], [cx - o.len * 0.02 + o.sweep, tipY], [cx + o.len * 0.02 + o.sweep * 0.7, cy - (cy - tipY) * 0.7]], o.tip);
}

// A wide wing seen from the side. f: 1 = up, -1 = down. c = near the body, tip = the long outer feathers, mid = a band between them.
function broadWing(g, x, y, f, len, c, tip, dx, mid) {
  const at = (k, off) => [x + dx + off - k * 7, y - f * len * k];
  g.poly([at(0, -7), at(0, 7), at(0.55, 9), at(1, 3), at(0.95, -5), at(0.5, -9)], c);
  if (mid) g.poly([at(0.3, -9), at(0.36, 9), at(0.6, 9.5), at(0.5, -10)], mid, { on: c });
  g.poly([at(0.5, -10), at(0.6, 9.5), at(1.05, 4), at(1, -6)], tip, { on: c });
}

export const SKY = [
  {
    id: 'eagle', name: 'Bald Eagle', sci: 'Haliaeetus leucocephalus', status: 'Least Concern', statusCode: 'LC', wiki: 'Bald eagle',
    accent: '#5a3b22', tagline: 'The big white-headed fish hunter', group: 'Bird', zone: 'low', at: 300, gait: 'fly', wings: ['#6b4a2c', '#3b2715'],
    stats: { diet: 'Carnivore (mostly fish)', weight: '3–6.3 kg', speed: 'up to 160 km/h in a dive', lifespan: '20–30 years', length: '70–100 cm' },
    bars: { speed: 160, weight: 4.5, lifespan: 25 },
    eats: 'Mostly fish, plus water birds, small mammals and animals that are already dead.',
    habitat: 'Near lakes, rivers and coasts in North America, where there are fish to catch and tall trees for nests.',
    about: 'Bald eagles are not really bald: their heads are covered in white feathers. Young eagles are brown all over and only get the white head and tail when they are about five years old. Pairs often come back to the same nest every year and make it bigger.',
    facts: ['It is the national bird of the United States.', 'Its nests are the biggest of any North American bird, sometimes over a tonne.', 'It catches fish with its sharp talons.'],
    sprite: { w: 72, h: 42, draw(g, t) {
      flyer(g, t, { cx: 32, cy: 24, len: 40, thick: 5, span: 36, sweep: -4, tail: 9, head: 4.6, beak: 5, hook: true, body: '#5a3b22',
        wing: '#6b4a2c', tip: '#3b2715', headC: '#f4f1ea', tailC: '#f4f1ea', beakC: '#f2c230' });
    } },
  },
  {
    id: 'philippineeagle', name: 'Philippine Eagle', sci: 'Pithecophaga jefferyi', status: 'Critically Endangered', statusCode: 'CR', wiki: 'Philippine eagle',
    accent: '#54371f', tagline: 'The shaggy-crested giant of the rainforest', group: 'Bird', zone: 'low', at: 300, gait: 'fly', wings: ['#5f4027', '#38230f'],
    stats: { diet: 'Carnivore', weight: '4.5–8 kg', speed: 'not known', lifespan: 'over 40 years in human care', length: '86–102 cm' },
    bars: { weight: 6, lifespan: 41 }, // no speed: no good measurement found
    eats: 'Colugos (gliding animals of the treetops), palm civets, monkeys, snakes, lizards and birds.',
    habitat: 'Big, old rainforests in the Philippines, often on steep mountains.',
    about: 'The Philippine eagle is one of the largest and most powerful eagles in the world. With its wings open it is about 2 metres across. A pair usually raises just one chick every two years. This eagle needs big, old forests, and many of those trees have been cut down. Scientists think there is only enough forest left for about 400 pairs, so people in the Philippines protect the forest and care for injured eagles.',
    facts: ['It lives in only one country: the Philippines. It is the national bird there.', 'A shaggy crest of long feathers stands up around its head, a bit like a lion’s mane.', 'It was once called the “monkey-eating eagle”, but it hunts many other animals too.'],
    sprite: { w: 72, h: 42, draw(g, t) {
      for (const [x, y, c] of [[36, 13, '#8a5f38'], [34, 17, '#c9a36c'], [40, 12, '#c9a36c'], [34, 21, '#8a5f38']]) g.poly([[43, 17], [x, y], [43, 23]], c); // crest
      flyer(g, t, { cx: 32, cy: 22, len: 40, thick: 5, span: 32, sweep: -4, tail: 11, head: 4.6, beak: 5, hook: true, body: '#54371f', belly: '#f4efe4',
        wing: '#5f4027', tip: '#38230f', headC: '#e2c796', beakC: '#6f8294' });
    } },
  },
  {
    id: 'barnowl', name: 'Barn Owl', sci: 'Tyto alba', status: 'Least Concern', statusCode: 'LC', wiki: 'Western barn owl',
    accent: '#d9a55a', tagline: 'The silent hunter with a heart-shaped face', group: 'Bird', zone: 'low', at: 30, gait: 'fly', wings: ['#e6bd7c', '#b98a4e'],
    stats: { diet: 'Carnivore', weight: 'about 270–435 g', speed: 'fastest measured: 48 km/h', lifespan: 'about 4 years, sometimes over 15', length: '33–39 cm' },
    bars: { speed: 48, weight: 0.35, lifespan: 4 },
    eats: 'Mice, voles, shrews and other small animals.',
    habitat: 'Fields and grassland in Europe, Africa and south-west Asia. It often lives in old barns and hollow trees.',
    about: 'Barn owls hunt mostly at night and at dusk, flying low and slowly over the fields. Soft feathers make their flight almost silent, so a mouse does not hear them coming. Busy roads can hurt these owls, and old barns are disappearing, so people help by putting up nest boxes. Very close cousins live in the Americas, southern Asia and Australia.',
    facts: ['It does not hoot. It screeches and hisses.', 'One ear is a little higher than the other, which helps it find a mouse by its sound.', 'It spits out a small ball of fur and bones, called a pellet.'],
    sprite: { w: 66, h: 56, draw(g, t) {
      const G = '#d9a55a', D = shade(G, -0.2), W = '#fbf4e4', f = t.moving ? S(t.th) : 0.75;
      broadWing(g, 34, 28, f, 21, D, shade(D, -0.12), 5);
      g.poly([[17, 29], [7, 31], [8, 36], [19, 34]], '#c99a55');
      g.capsule(18, 31, 40, 28, 4, G, 6); g.capsule(19, 33, 40, 31, 2.4, W, 3.8, { on: G });
      g.capsule(23, 34, 18, 38, 1, W, 0.8); g.capsule(26, 35, 21, 39, 1, W, 0.8);
      broadWing(g, 30, 28, f, 24, '#e6bd7c', '#b98a4e', 0);
      g.circle(46, 24, 7.6, G); g.ellipse(48, 24.6, 6.3, 6.6, '#a5713a'); g.ellipse(48.4, 24.6, 5.5, 5.8, '#fdfaf2');
      g.poly([[46.5, 17], [50.5, 17], [48.5, 21]], '#a5713a');
      for (const x of [46, 51]) if (t.blink) g.rect(x - 1, 24, 2, 1, '#a5713a'); else g.rect(x - 1, 23, 2, 2, '#15100d');
      g.rect(48, 25, 1, 4, '#e3a78c');
    } },
  },
  {
    id: 'macaw', name: 'Scarlet Macaw', sci: 'Ara macao', status: 'Least Concern', statusCode: 'LC', wiki: 'Scarlet macaw',
    accent: '#dd2a2a', tagline: 'A flying paint box of red, yellow and blue', group: 'Bird', zone: 'low', at: 60, gait: 'fly', wings: ['#dd2a2a', '#2f6fd0'],
    stats: { diet: 'Herbivore', weight: '0.9–1.2 kg', speed: 'not known', lifespan: '40–50 years', length: '81–96 cm' },
    bars: { weight: 1, lifespan: 45 }, // no speed: no good measurement found
    eats: 'Fruit, nuts and seeds, and also flowers and nectar.',
    habitat: 'Rainforests from southern Mexico to Bolivia and Brazil. It nests in holes in tall trees.',
    about: 'Scarlet macaws are big, noisy parrots. A pair stays together for life. In some places many macaws meet at a riverbank to eat clay, and scientists still study why. Their numbers are going down, because forests are cut down and some birds are caught to be sold as pets. In some places people protect their nests and set young macaws free.',
    facts: ['About half of its length is tail.', 'Its beak is so strong that it can crack very hard nuts.', 'It is the national bird of Honduras.'],
    sprite: { w: 78, h: 54, draw(g, t) {
      const R = '#dd2a2a', D = shade(R, -0.22), Y = '#f2c230', B = '#2f6fd0', f = t.moving ? S(t.th) : 0.75;
      broadWing(g, 45, 28, f, 21, D, shade(B, -0.2), 5);
      g.poly([[33, 29], [2, 40], [2, 42], [34, 35]], R); g.poly([[33, 33], [8, 41], [6, 43], [34, 36]], B);
      g.capsule(32, 32, 52, 26, 4, R, 5);
      broadWing(g, 41, 28, f, 24, R, B, 0, Y);
      g.circle(57, 22, 5.6, R); g.ellipse(59, 22.4, 3, 3, '#f7f1e6', { on: R });
      g.poly([[60, 17.5], [65, 19], [66.5, 24], [64, 26], [63, 23], [60, 23.4]], '#efe3cc'); g.poly([[60, 24], [63, 24], [62, 27], [60, 26]], '#2a2322');
      if (t.blink) g.rect(58, 21, 2, 1, D); else g.set(59, 21, '#15100d');
    } },
  },
  {
    id: 'hummingbird', name: 'Ruby-throated Hummingbird', sci: 'Archilochus colubris', status: 'Least Concern', statusCode: 'LC', wiki: 'Ruby-throated hummingbird',
    accent: '#3f8f4f', tagline: 'The tiny bird that can fly backwards', group: 'Bird', zone: 'low', at: 10, gait: 'fly', wings: ['#8fa89a', '#27603a'],
    stats: { diet: 'Omnivore', weight: 'usually 3–4 g', speed: 'not known', lifespan: 'up to about 9 years', length: '7–9 cm' },
    bars: { weight: 0.0035, lifespan: 9 }, // no speed: no good measurement found
    eats: 'Sweet nectar from flowers, plus small insects and spiders.',
    habitat: 'Gardens and the edges of forests. Summer in Canada and the United States, winter mostly in Mexico and Central America.',
    about: 'This little bird usually weighs less than a sheet of paper. It hovers in front of a flower and drinks the nectar with its long tongue. Before winter it eats until it is up to twice as heavy. Then some of these birds fly across the Gulf of Mexico without stopping, which is about 800 km. The mother holds her tiny nest together with spider silk.',
    facts: ['Its wings beat about 50 times every second.', 'It can stay still in the air, and even fly backwards.', 'Only grown-up males have the shiny red throat.'],
    sprite: { w: 52, h: 38, draw(g, t) {
      const G = '#3f8f4f', D = '#27603a', W = '#e9ebe2', R = '#d3203a', f = t.moving ? S(t.th * 3) : 0.7;
      g.poly([[27, 16], [31, 17], [20, 13 - f * 11], [16, 12 - f * 10]], '#8fa89a');
      g.poly([[19, 26], [9, 32], [11, 35], [21, 29]], '#33393a');
      g.capsule(20, 27, 31, 16, 4.2, G, 4.4); g.ellipse(27.5, 23, 3, 5, W, { on: G }); g.capsule(22, 28.5, 31, 19.5, 2, W, 2, { on: G });
      g.circle(33, 11.5, 4.6, G); g.ellipse(34.5, 14.8, 3.6, 2.4, R); g.capsule(37, 11, 48, 8.5, 0.75, '#22242a', 0.45);
      g.poly([[25, 18], [30, 19], [15, 18 - f * 13], [11, 17 - f * 11]], '#a9bdb0'); g.poly([[26, 18], [29, 19], [16, 17 - f * 11]], D);
      if (t.blink) g.rect(35, 10, 2, 1, D); else g.set(35, 10, '#101418'); g.set(36, 9, W);
    } },
  },
];
