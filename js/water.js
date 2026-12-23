// Sea animals: pixel sprites + field-guide facts, in the same shape as LAND in animals.js.
// Only one so far, to test the sea on the Earth. Add more here (plus their home in places.js and a 3D recipe in lowpoly.js).
import { shade } from './pixel.js';

const S = Math.sin;
const eye = (g, x, y, c = '#101418') => { g.set(x, y, c); };

export const WATER = [
  {
    id: 'dolphin', name: 'Bottlenose Dolphin', sci: 'Tursiops truncatus', status: 'Least Concern', statusCode: 'LC', wiki: 'Common bottlenose dolphin',
    accent: '#7d93a6', tagline: 'The smart, chatty dolphin of warm seas', group: 'Mammal', zone: 'sunlight', at: 30, gait: 'swim',
    stats: { diet: 'Carnivore', weight: '150–650 kg', speed: 'up to 35 km/h', lifespan: '40–50 years', length: '2–4 m' },
    bars: { speed: 35, weight: 300, lifespan: 45 },
    eats: 'Fish, squid and shrimp. Groups often work together to herd fish into a tight ball.',
    habitat: 'Warm and mild seas around the world, from shallow bays to the open ocean.',
    about: 'Bottlenose dolphins live in groups called pods. They are mammals, not fish: they breathe air, stay warm and feed their babies milk. They are quick learners and love to surf the waves made by boats.',
    facts: ['Dolphins breathe air through a blowhole on top of the head.', 'They find food with clicks and echoes (echolocation).', 'Each dolphin has its own signature whistle, like a name.'],
    sprite: { w: 58, h: 28, draw(g, t) {
      const w = t.moving ? Math.round(S(t.th) * 2) : 0, B = '#7d93a6';
      g.poly([[24, 9], [31, 2], [33, 9]], shade(B, -0.1));
      g.poly([[10, 14], [2, 8 + w], [5, 14 + w * 0.5], [2, 20 + w], [10, 15]], B);
      g.path([[9, 14], [20, 12], [34, 11], [44, 13]], 3, 6.5, B);
      g.capsule(44, 14, 53, 16, 2.6, B, 2);
      g.ellipse(32, 17, 13, 3, '#dbe4ec', { on: B });
      g.poly([[30, 17], [25, 24], [35, 18]], shade(B, -0.12));
      eye(g, 45, 12); g.set(50, 16, shade(B, -0.4)); g.set(51, 16, shade(B, -0.4));
    } },
  },
];
