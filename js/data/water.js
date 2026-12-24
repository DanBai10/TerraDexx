// Sea animals: pixel sprites + field-guide facts, in the same shape as LAND in animals.js.
// Add more here, plus their home in places.js and a 3D recipe in lowpoly.js.
import { shade } from '../parts/pixel.js';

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
  {
    id: 'seaturtle', name: 'Green Sea Turtle', sci: 'Chelonia mydas', status: 'Least Concern', statusCode: 'LC', wiki: 'Green sea turtle',
    accent: '#6f8f4e', tagline: 'The gentle grazer of the seagrass', group: 'Reptile', zone: 'sunlight', at: 10, gait: 'swim',
    stats: { diet: 'Herbivore (adults)', weight: '110–190 kg', speed: 'usually 2–3 km/h', lifespan: '70 years or more', length: 'shell 80–120 cm' },
    bars: { weight: 150, lifespan: 70 }, // no speed: only the usual one is known, not the top speed
    eats: 'Seagrass and algae. Young turtles also eat small sea animals.',
    habitat: 'Warm seas around the world, near coasts with seagrass and sandy beaches.',
    about: 'Green sea turtles breathe air, but they can swim across whole seas. They can feel the Earth’s magnetic field, a bit like having a compass inside. A mother usually goes back to the area where she hatched to lay her eggs in the sand. People began to protect the beaches and the eggs, and it helped: in 2025 this turtle moved from Endangered to Least Concern. Fishing nets are still a danger, and some groups still need help.',
    facts: ['It is named after the green fat inside its body, not its shell.', 'Warm nests make more girls. Cooler nests make more boys.', 'The eggs hatch after about two months.'],
    sprite: { w: 62, h: 34, draw(g, t) {
      const f = t.moving ? S(t.th) : 0.3, G = '#6f8f4e', D = shade(G, -0.22), SH = '#8a6a3c', L = '#d8c48a';
      g.poly([[40, 18], [36, 18], [30, 12 - f * 7], [35, 9 - f * 8]], D);
      g.poly([[13, 19], [4, 15 + f * 2], [3, 19 + f * 2], [13, 22]], D);
      g.capsule(43, 17, 52, 14, 3.2, G, 3.4); g.ellipse(54, 13, 4.2, 3.6, G); g.ellipse(55, 15.4, 3, 1.4, L, { on: G });
      g.ellipse(28, 20, 18, 5.6, L);
      g.ellipse(28, 17, 18, 8.6, SH, { maxY: 19 });
      for (const [x, y] of [[18, 14], [25, 12], [32, 12], [39, 15], [14, 18], [21, 18], [29, 18], [36, 18]]) g.ellipse(x, y, 2.4, 1.6, shade(SH, 0.28), { on: SH });
      g.poly([[41, 20], [34, 21], [24, 25 + f * 6], [29, 27 + f * 6]], G); g.poly([[39, 21], [35, 22], [27, 25 + f * 6]], shade(G, 0.18), { on: G });
      g.poly([[14, 21], [5, 23 - f * 2], [6, 26 - f * 2], [17, 23]], G);
      for (const [x, y] of [[51, 11], [53, 10]]) g.set(x, y, D);
      eye(g, 56, 12); g.set(58, 15, D);
    } },
  },
  {
    id: 'clownfish', name: 'Clownfish', sci: 'Amphiprion ocellaris', status: 'Least Concern', statusCode: 'LC', wiki: 'Ocellaris clownfish',
    accent: '#f47b20', tagline: 'The little orange fish that lives among stinging arms', group: 'Fish', zone: 'sunlight', at: 8, gait: 'swim',
    stats: { diet: 'Omnivore', weight: 'not known, but very light', speed: 'not known', lifespan: 'about 6–10 years (wild)', length: 'up to 11 cm' },
    bars: { weight: 0.01, lifespan: 8 }, // weight: a rough sum for sorting (nobody has published one); no speed measured
    eats: 'Algae and tiny animals that float in the water.',
    habitat: 'Coral reefs and calm lagoons in warm seas, from Thailand and Malaysia to the Philippines, southern Japan and north-west Australia.',
    about: 'A clownfish lives in a sea anemone, an animal with stinging arms that keep bigger fish away. Slimy mucus on its skin helps to protect the clownfish. All clownfish start life as males. The biggest fish in the group is the female, and she is the boss. There are about 30 kinds of clownfish, and this one is called the ocellaris clownfish. It needs healthy coral reefs.',
    facts: ['Dad looks after the eggs and fans them with his fins.', 'The eggs hatch after about a week.', 'Some clownfish are black and white instead of orange.'],
    sprite: { w: 50, h: 34, draw(g, t) {
      const w = t.moving ? S(t.th) * 2 : 0, O = '#f47b20', K = '#1d1a1a', W = '#fbf7ee';
      g.poly([[10, 17], [2, 10 + w], [2, 24 + w]], O); g.rect(2, 10, 1, 16, K, { on: O });
      g.poly([[17, 9], [21, 3], [29, 5], [34, 9]], O); g.poly([[12, 11], [14, 5], [20, 8]], O);
      g.poly([[17, 25], [18, 31], [25, 26]], O); g.poly([[28, 25], [28, 31], [34, 25]], O);
      g.ellipse(27, 17, 19, 10, O);
      const band = (x, r, bend) => { for (const [rr, c] of [[r + 1.2, K], [r, W]]) for (let y = 5; y < 30; y++) { const cx = x + bend * (1 - ((y - 17) / 10) ** 2); g.rect(Math.round(cx - rr), y, Math.round(rr * 2), 1, c, { on: [O, K] }); } };
      band(35, 1.8, 1.2); band(23, 2, 2.6); band(11, 1.2, 0);
      g.ellipse(30, 19 + w * 0.3, 3.4, 4, shade(O, 0.12)); g.ellipse(28.4, 19 + w * 0.3, 1, 3.4, K);
      g.circle(41, 14, 1.6, W); g.rect(41, 13, 2, 2, K); g.rect(43, 19, 3, 1, shade(O, -0.35));
    } },
  },
  {
    id: 'shark', name: 'Great White Shark', sci: 'Carcharodon carcharias', status: 'Vulnerable', statusCode: 'VU', wiki: 'Great white shark',
    accent: '#7b8b99', tagline: 'The big traveller that is only white underneath', group: 'Fish', zone: 'sunlight', at: 50, gait: 'swim',
    stats: { diet: 'Carnivore', weight: '700–2,000 kg', speed: 'not known for sure', lifespan: 'about 70 years', length: '3.5–6 m' },
    bars: { weight: 1200, lifespan: 70 }, // no speed: the sources do not agree
    eats: 'Fish, seals, sea lions and dolphins. Young sharks eat mostly fish.',
    habitat: 'Mostly cool and mild seas around the world, near coasts and in the open ocean.',
    about: 'The great white shark is a fish, and it has a grey back and a white belly. Most fish are as cold as the water, but this shark can keep parts of its body warm. It usually swims slowly, yet it is strong enough to leap right out of the water. People are a much bigger danger to sharks than sharks are to people: many are caught in fishing nets.',
    facts: ['It has about 300 teeth, and grows new ones all its life.', 'It can feel the tiny electric signals that other animals make.', 'One shark swam from South Africa to Australia and back.'],
    sprite: { w: 74, h: 36, draw(g, t) {
      const w = t.moving ? S(t.th) * 2 : 0, B = '#7b8b99', D = shade(B, -0.2), W = '#eef1ee';
      g.poly([[31, 12], [32, 2], [35, 2], [42, 12]], B); g.poly([[16, 15], [16, 11], [20, 15]], B);
      g.poly([[13, 18], [3, 5 + w], [7, 17 + w * 0.5], [4, 29 + w], [13, 19]], B);
      g.path([[11, 18], [22, 17.5], [38, 17], [54, 17]], 1.8, 7.6, B); g.ellipse(40, 17, 18, 7.8, B);
      g.poly([[52, 9.5], [70, 16], [68, 19], [52, 24]], B);
      g.poly([[12, 19], [30, 19], [52, 20], [69, 18.5], [62, 22], [50, 27], [30, 26]], W, { on: B });
      g.poly([[44, 21], [34, 32], [38, 32], [50, 22]], D); g.poly([[24, 23], [21, 27], [27, 24]], D);
      for (let i = 0; i < 4; i++) g.rect(48 + i * 2, 15, 1, 5, D);
      eye(g, 61, 15); g.set(61, 14, '#101418'); g.rect(60, 20, 6, 1, '#59646e');
    } },
  },
  {
    id: 'humpback', name: 'Humpback Whale', sci: 'Megaptera novaeangliae', status: 'Least Concern', statusCode: 'LC', wiki: 'Humpback whale',
    accent: '#3d4c5c', tagline: 'The giant singer of the sea', group: 'Mammal', zone: 'sunlight', at: 60, gait: 'swim',
    stats: { diet: 'Carnivore', weight: 'up to about 40,000 kg', speed: 'up to about 27 km/h', lifespan: '80–90 years', length: '14–17 m' },
    bars: { speed: 27, weight: 30000, lifespan: 85 },
    eats: 'Krill (tiny shrimp-like animals) and small fish.',
    habitat: 'All the big oceans: cold seas in summer and warm seas in winter.',
    about: 'Humpback whales are mammals, so they breathe air and feed their babies milk. They are great travellers: they eat in cold seas in summer, and most have their babies in warm seas in winter. Some swim about 8,000 km one way. To catch small fish, a humpback can blow a ring of bubbles around them, like a net. Fishing ropes and ships can hurt these whales.',
    facts: ['Only the males sing. They can sing the same song again and again for hours.', 'Every humpback has its own pattern under the tail, like a fingerprint.', 'Its flippers can be almost a third as long as its body.'],
    sprite: { w: 78, h: 38, draw(g, t) {
      const w = t.moving ? S(t.th) * 2 : 0, B = '#3d4c5c', D = shade(B, -0.2), W = '#e6e9e8';
      g.poly([[12, 18], [3, 11 + w], [1.5, 14 + w], [6, 18 + w], [2, 21 + w], [12, 20]], B);
      g.poly([[22, 13], [22, 8], [28, 11]], B);
      g.path([[11, 19], [22, 17], [40, 16], [58, 17]], 2, 9.6, B); g.ellipse(46, 16.5, 20, 9.8, B);
      g.poly([[56, 7.5], [73, 14], [74, 18], [70, 23], [56, 26]], B);
      g.poly([[72, 19], [60, 20], [36, 21], [28, 24], [46, 28], [62, 26]], W, { on: B });
      for (let i = 0; i < 3; i++) g.path([[70 - i * 3, 21 + i * 1.6], [56, 22 + i * 1.7], [42 - i * 2, 22 + i * 1.6]], 0.45, 0.45, '#9aa6ae', { on: W });
      g.poly([[52, 21], [36, 33 + w], [34, 36 + w * 0.5], [40, 34], [57, 23]], W); g.poly([[54, 21], [40, 31 + w], [57, 23]], '#b9c3c8', { on: W });
      for (const [x, y] of [[62, 10], [65, 11], [68, 12.6], [66, 13.6], [70, 14.6], [71, 17]]) g.set(x, y, '#76879a');
      eye(g, 59, 19); g.path([[73, 18], [62, 19], [58, 21]], 0.4, 0.4, D);
    } },
  },
  {
    id: 'octopus', name: 'Common Octopus', sci: 'Octopus vulgaris', status: 'Least Concern', statusCode: 'LC', wiki: 'Common octopus',
    accent: '#c65f36', tagline: 'Eight arms, three hearts and a hundred disguises', group: 'Mollusc', zone: 'sunlight', at: 30, gait: 'swim',
    stats: { diet: 'Carnivore', weight: 'usually up to 3 kg, at most 10 kg', speed: 'not known', lifespan: '1–2 years', length: 'up to 1.3 m with its arms' },
    bars: { weight: 2, lifespan: 1.5 }, // no speed: no good measurement found
    eats: 'Crabs, clams and sea snails.',
    habitat: 'Rocky sea floors in the Mediterranean Sea and the eastern side of the North Atlantic.',
    about: 'An octopus has no bones. Its beak is its only hard part, so it can squeeze through very small gaps. It can change its colour and even the feel of its skin to look like the rocks around it. It hides in a den and puts stones and shells around the door. To get away fast, it shoots water out of its body. Snails and squid are its relatives.',
    facts: ['It has three hearts and blue blood.', 'It can taste with the suckers on its arms.', 'If it loses an arm, a new one grows back.'],
    sprite: { w: 54, h: 42, draw(g, t) {
      const C = '#c65f36', D = shade(C, -0.2), L = shade(C, 0.24), W = '#f0c9a0', m = t.moving ? 1 : 0.35;
      const arm = (x, k, dx, c, ph) => { const s = S(t.th + ph) * 2 * m; g.path([[x, 24], [x + dx * 0.5, 31 + k], [x + dx + s, 36 + k * 0.6], [x + dx * 1.35 + s, 35 - k]], 2.6, 1.1, c); };
      arm(22, 0, -10, D, 1); arm(26, 1, -4, D, 2.4); arm(33, 1, 5, D, 3.6); arm(36, 0, 9, D, 5);
      g.ellipse(21, 12, 12, 9.6, C); g.ellipse(18, 9, 7, 4.4, L, { on: C });
      g.circle(31, 20, 7.6, C);
      arm(23, 2, -13.5, C, 0); arm(28, 3, -7, C, 1.6); arm(32, 3, 3, C, 3); arm(36, 1, 9, C, 4.4);
      for (const [x, y] of [[14, 13], [22, 16], [25, 7], [16, 17], [28, 13], [30, 25], [26, 20]]) g.ellipse(x, y, 1.2, 1, W, { on: [C, L] });
      g.circle(35, 15.5, 2.8, L); if (t.blink) g.rect(35, 15, 3, 1, D); else { g.rect(34, 14, 3, 3, '#f7e08a'); g.rect(34, 15, 3, 1, '#1b120c'); }
    } },
  },
];
