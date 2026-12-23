// Sky animals: pixel sprites + field-guide facts, in the same shape as LAND in animals.js.
// Only one so far, to test the sky on the Earth. Add more here (plus their home in places.js and a 3D recipe in lowpoly.js).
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
];
