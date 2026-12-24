// Land animals: pixel sprites (drawn from shapes) + field-guide facts.
import { PixelGrid, shade } from '../parts/pixel.js';

const TAU = Math.PI * 2;

// ---------- sprite helpers ----------
function leg(g, hx, hy, fy, swing, r, col, foot, sockY, sockCol) {
  const r1 = r * 0.82;
  const ex = hx + swing, ey = fy + 0.5 - r1;
  g.capsule(hx, hy, ex, ey, r, col, r1);
  if (sockY != null) g.capsule(hx, hy, ex, ey, r, sockCol, r1, { on: col, minY: Math.floor(sockY) });
  if (foot) g.capsule(hx, hy, ex, ey, r, foot, r1, { on: [col, sockCol].filter(Boolean), minY: Math.floor(fy) - 1 });
}

// Draws the near (true) or far (false) pair of legs of a four-legged walker.
function legs(g, t, c, near) {
  const pairs = near ? [[c.bx, 0], [c.fx, Math.PI]] : [[c.bx + 2, Math.PI], [c.fx + 2, 0]];
  for (const [x, off] of pairs) {
    const th = t.th + off;
    const s = t.moving ? Math.sin(th) * (c.amp ?? 3) : 0;
    const lift = t.moving ? Math.max(0, Math.cos(th)) * (c.lift ?? 1.5) : 0;
    leg(g, x, near ? c.hy + 1 : c.hy, c.fy - lift, s, near ? c.r : c.r * 0.9,
      near ? c.col : c.farCol, c.foot, c.sockY, near ? c.sockCol : c.farSock ?? c.sockCol);
  }
}

function eye(g, x, y, t, col = '#1b120c', lid) {
  if (t.blink) g.rect(x - (lid ? 0 : 0), y, 2, 1, lid || shade(col, 0.3));
  else g.rect(x, y, 1, 1, col);
}

// ---------- the animals ----------
export const LAND = [
  {
    id: 'lion',
    name: 'Lion',
    sci: 'Panthera leo',
    status: 'Vulnerable', statusCode: 'VU',
    wiki: 'Lion',
    accent: '#d39a52',
    tagline: 'The social big cat of the savanna',
    heightM: 1.2, heightLabel: 'about 1.2 m at the shoulder',
    stats: {
      weight: '120–250 kg', length: '1.4–2.1 m (head & body)', speed: 'up to 80 km/h', lifespan: '10–14 years (wild)',
      diet: 'Carnivore',
    },
    bars: { speed: 80, weight: 190, lifespan: 14 },
    eats: 'Zebras, wildebeest, buffalo and antelope, usually hunted as a team.',
    habitat: 'Grasslands and savannas of sub-Saharan Africa, plus one small population in the Gir Forest of India.',
    about: 'Lions are the only cats that live in groups. A pride is made of related females, their cubs and a few adult males. Males grow a thick mane that makes them look bigger and protects the neck in fights.',
    facts: [
      'A lion’s roar can be heard up to 8 km away.',
      'Lions rest or sleep for up to 20 hours a day.',
      'Lionesses do most of the hunting for the pride.',
    ],
    gait: 'walk', speed: 0.22,
    sprite: {
      w: 64, h: 42,
      draw(g, t) {
        const C = '#d39a52', L = '#efcb93', D = shade(C, -0.24), M = '#7b3f17', M2 = '#9c5420';
        const b = t.bob;
        g.path([[17, 21], [10, 25], [6, 22 + t.tail]], 1.2, 1, C);
        g.circle(5.5, 21.5 + t.tail, 2.3, M);
        const lc = { bx: 20, fx: 40, hy: 25, fy: 40, r: 3.2, col: C, farCol: D, foot: L };
        legs(g, t, lc, false);
        g.ellipse(31, 22, 16, 8, C);
        g.ellipse(31, 27, 12, 3.4, L, { on: C });
        g.ellipse(28, 16, 11, 2.5, shade(C, 0.12), { on: C });
        legs(g, t, lc, true);
        g.circle(45, 15 + b, 10, M);
        g.circle(46, 15 + b, 8.2, M2);
        g.circle(46, 7.5 + b, 2.2, C);
        g.ellipse(49.5, 16 + b, 5.5, 6, C);
        g.ellipse(53.5, 19.5 + b, 3.6, 2.8, L);
        g.rect(55, 16 + b, 2, 2, '#4a2617');
        g.rect(53, 22 + b, 2, 1, '#8a5a3a');
        eye(g, 51, 14 + b, t, '#1b120c', D);
      },
    },
  },
  {
    id: 'elephant',
    name: 'African Elephant',
    sci: 'Loxodonta africana',
    status: 'Endangered', statusCode: 'EN',
    wiki: 'African bush elephant',
    accent: '#9a948f',
    tagline: 'The largest animal walking on land',
    heightM: 3.2, heightLabel: 'about 3.2 m at the shoulder (males)',
    stats: {
      weight: 'up to ~6,000 kg', length: '6–7.5 m (trunk to tail)', speed: 'up to 40 km/h', lifespan: '60–70 years',
      diet: 'Herbivore',
    },
    bars: { speed: 40, weight: 6000, lifespan: 70 },
    eats: 'Grass, leaves, bark, roots and fruit — up to 150 kg of food a day.',
    habitat: 'Savannas, grasslands and woodlands across sub-Saharan Africa.',
    about: 'African bush elephants live in close family herds led by the oldest female, the matriarch. Their trunk is a nose, a hand, a straw and a trumpet all in one.',
    facts: [
      'An elephant pregnancy lasts about 22 months — longer than any other mammal.',
      'Their huge ears work like radiators, letting heat escape to keep them cool.',
      'They talk with low rumbles that other elephants can feel through the ground kilometres away.',
    ],
    gait: 'walk', speed: 0.12,
    sprite: {
      w: 74, h: 56,
      draw(g, t) {
        const G = '#9a948f', D = shade(G, -0.2), Lt = shade(G, 0.16), P = '#d2a39b', T = '#f3ead3', N = '#d8d0c0';
        const b = t.bob, tr = t.moving ? Math.round(Math.sin(t.th) * 1.5) : t.tail;
        g.path([[13, 24], [10, 32], [10, 37]], 0.9, 0.8, G);
        g.ellipse(10, 38, 1.4, 2, '#4b4744');
        const lc = { bx: 20, fx: 43, hy: 32, fy: 54, r: 5, col: G, farCol: D, foot: N, amp: 2.5, lift: 1.2 };
        legs(g, t, lc, false);
        g.ellipse(33, 27, 21, 14, G);
        g.ellipse(33, 35, 18, 5, shade(G, -0.08), { on: G });
        g.ellipse(29, 17, 14, 3.5, Lt, { on: G });
        legs(g, t, lc, true);
        g.circle(55, 20 + b, 10, G);
        g.path([[61, 23 + b], [64.5, 33 + b], [65 + tr, 42 + b], [63 + tr, 47 + b]], 3.4, 1.8, G);
        g.circle(64.5 + tr, 47.5 + b, 1.6, G);
        g.path([[59, 29 + b], [63, 33 + b], [67, 33 + b]], 1.1, 0.8, T);
        g.ellipse(48, 23 + b, 8, 12, D);
        g.ellipse(48, 23 + b, 7, 11, shade(G, 0.06));
        g.ellipse(48.6, 23 + b, 5.2, 8.6, P);
        eye(g, 58, 16 + b, t, '#231d1a', D);
      },
    },
  },
  {
    id: 'giraffe',
    name: 'Giraffe',
    sci: 'Giraffa camelopardalis',
    status: 'Vulnerable', statusCode: 'VU',
    wiki: 'Giraffe',
    accent: '#e9b45c',
    tagline: 'The tallest animal on Earth',
    heightM: 5.2, heightLabel: '4.3–5.7 m tall',
    stats: {
      weight: '800–1,200 kg', length: 'up to 5.7 m tall', speed: 'up to 60 km/h', lifespan: 'about 25 years (wild)',
      diet: 'Herbivore',
    },
    bars: { speed: 60, weight: 1000, lifespan: 25 },
    eats: 'Leaves and shoots, especially from thorny acacia trees, using a tongue about 45 cm long.',
    habitat: 'Open woodlands and savannas of Africa.',
    about: 'With legs and a neck each nearly 2 m long, giraffes can browse leaves no other animal can reach. Their dark tongue is tough enough to wrap around thorny branches.',
    facts: [
      'A giraffe neck has just 7 bones — the same number as yours.',
      'No two giraffes have the same spot pattern.',
      'Giraffes often sleep only a few minutes at a time.',
    ],
    gait: 'walk', speed: 0.16,
    sprite: {
      w: 58, h: 76,
      draw(g, t) {
        const Y = '#e9b45c', S = '#93552a', L = '#f6dfb1', D = shade(Y, -0.2), K = '#3b2414';
        const b = t.bob;
        g.path([[9, 40], [6, 48], [6, 54]], 0.8, 0.7, Y);
        g.ellipse(6, 56, 1.3, 2.2, K);
        const lc = { bx: 13, fx: 30, hy: 44, fy: 74, r: 2.7, col: Y, farCol: D, foot: K, amp: 3.5 };
        legs(g, t, lc, false);
        g.ellipse(21, 41, 13, 8, Y);
        g.ellipse(28, 38, 8, 7.5, Y);
        legs(g, t, lc, true);
        g.capsule(30, 37, 42, 12 + b, 5, Y, 3.2);
        g.capsule(26.5, 33, 39.5, 10 + b, 0.9, S);
        g.ellipse(45, 9 + b, 5.5, 3.6, Y);
        g.ellipse(50, 10.5 + b, 3, 2.6, L);
        g.capsule(43, 5 + b, 42, 2 + b, 0.8, Y); g.circle(42, 1.6 + b, 1, K);
        g.capsule(45.5, 5 + b, 46, 2 + b, 0.8, Y); g.circle(46, 1.6 + b, 1, K);
        g.ellipse(40.5, 6.5 + b, 2.2, 1.1, Y);
        // patchy coat
        const spots = [[11, 37], [16, 35], [21, 34], [26, 34], [31, 34], [14, 41], [19, 40], [24, 39], [29, 39],
          [33, 38], [17, 45], [22, 44], [27, 43], [32, 42], [13, 47], [31, 46]];
        for (const [x, y] of spots) g.ellipse(x, y, 2, 1.6, S, { on: Y });
        for (let i = 0; i < 6; i++) {
          const k = 0.12 + i * 0.14, x = 30 + 12 * k, y = 37 + (12 + b - 37) * k;
          g.ellipse(x + (i % 2 ? 1 : -1), y, 1.6, 1.4, S, { on: Y });
        }
        g.rect(52, 10 + b, 1, 1, S);
        eye(g, 47, 8 + b, t, K, D);
      },
    },
  },
  {
    id: 'zebra',
    name: 'Plains Zebra',
    sci: 'Equus quagga',
    status: 'Near Threatened', statusCode: 'NT',
    wiki: 'Plains zebra',
    accent: '#3a3a40',
    tagline: 'Every stripe pattern is one of a kind',
    heightM: 1.3, heightLabel: '1.1–1.5 m at the shoulder',
    stats: {
      weight: '175–385 kg', length: '2–2.5 m (head & body)', speed: 'up to 65 km/h', lifespan: 'about 20 years (wild)',
      diet: 'Herbivore',
    },
    bars: { speed: 65, weight: 280, lifespan: 20 },
    eats: 'Mostly tough grasses, and some leaves and herbs.',
    habitat: 'Grasslands and savanna woodlands of eastern and southern Africa.',
    about: 'Plains zebras live in small family groups that join together into huge herds. Each year many of them migrate with wildebeest in search of fresh grass and water.',
    facts: [
      'No two zebras have exactly the same stripes.',
      'Scientists have found that stripes help keep biting flies away.',
      'Under the fur, a zebra’s skin is dark.',
    ],
    gait: 'walk', speed: 0.26,
    sprite: {
      w: 62, h: 46,
      draw(g, t) {
        const W = '#f2efe8', B = '#1e1e21', D = shade(W, -0.2);
        const b = t.bob;
        g.path([[12, 20], [9, 28], [9, 32]], 0.9, 0.8, W);
        g.ellipse(9, 33.5, 1.3, 2, B);
        const lc = { bx: 17, fx: 37, hy: 25, fy: 44, r: 3, col: W, farCol: D, foot: B, amp: 3.2 };
        legs(g, t, lc, false);
        g.ellipse(27, 21, 15, 8, W);
        legs(g, t, lc, true);
        g.capsule(37, 19, 45, 11 + b, 5, W, 3.6);
        g.ellipse(48, 10 + b, 4.5, 3.8, W);
        g.capsule(49, 11 + b, 55, 16 + b, 3, W, 2.4);
        g.poly([[45, 7 + b], [46, 1.5 + b], [48.5, 6 + b]], W);
        g.capsule(34, 14, 44, 6 + b, 1.3, B);
        g.map((x, y, c) => {
          if (c !== W && c !== D) return;
          if (x >= 50 && y >= 13 + b) return; // muzzle stays plain
          if (y > 29) return (y % 3 === 0) ? B : undefined; // legs
          if (x > 38) return ((x + y * 1.1) % 4 < 1.4) ? B : undefined; // neck & head
          if (y > 26 && x > 19 && x < 35) return; // pale belly
          if (x < 19) return ((x * 0.6 + y) % 4 < 1.5) ? B : undefined; // rump
          return ((x + y * 0.35) % 4 < 1.6) ? B : undefined; // body
        });
        g.ellipse(55, 16 + b, 2.2, 2, '#3a3436');
        g.rect(50, 9 + b, 1, 1, W);
        eye(g, 50, 9 + b, t, '#111', '#555');
      },
    },
  },
  {
    id: 'fox',
    name: 'Red Fox',
    sci: 'Vulpes vulpes',
    status: 'Least Concern', statusCode: 'LC',
    wiki: 'Red fox',
    accent: '#e0662a',
    tagline: 'The clever wild dog found almost everywhere',
    heightM: 0.4, heightLabel: 'about 40 cm at the shoulder',
    stats: {
      weight: '3–8 kg (typical)', length: '45–90 cm + a 30–55 cm tail', speed: 'up to 50 km/h', lifespan: '2–5 years (wild)',
      diet: 'Omnivore',
    },
    bars: { speed: 50, weight: 6, lifespan: 5 },
    eats: 'Mice, voles, rabbits, birds, insects, berries and fruit — and sometimes our leftovers.',
    habitat: 'Forests, farms, grasslands, deserts and cities across the Northern Hemisphere, and Australia.',
    about: 'The red fox is the most widespread wild carnivore on Earth. It hunts alone, listening for tiny animals moving under grass or snow, then leaps high and pounces.',
    facts: [
      'Foxes can hear small rodents moving underneath snow.',
      'They wrap their bushy tail around themselves like a blanket in the cold.',
      'A fox’s fluffy tail is called a “brush”.',
    ],
    gait: 'walk', speed: 0.34,
    sprite: {
      w: 54, h: 34,
      draw(g, t) {
        const O = '#e0662a', Wt = '#f6ede1', K = '#2a1c16', D = shade(O, -0.24);
        const b = t.bob, tl = t.tail;
        g.path([[15, 16], [9, 18 + tl * 0.5], [4, 21 + tl]], 2.5, 3.6, O);
        g.circle(3, 22 + tl, 2.6, Wt);
        const lc = { bx: 15, fx: 29, hy: 19, fy: 32, r: 2, col: O, farCol: D, sockY: 25, sockCol: K, farSock: shade(K, 0.15), amp: 2.6 };
        legs(g, t, lc, false);
        g.ellipse(22.5, 17, 11, 5.5, O);
        g.ellipse(31, 20, 4, 3.5, Wt, { on: O });
        legs(g, t, lc, true);
        g.poly([[32, 9 + b], [33, 2 + b], [37, 7 + b]], O);
        g.poly([[36, 8 + b], [39, 2 + b], [41, 8 + b]], O);
        g.rect(33, 2 + b, 1, 2, K); g.rect(39, 2 + b, 1, 2, K);
        g.circle(36, 12 + b, 5, O);
        g.poly([[38, 9.5 + b], [46.5, 13.5 + b], [45, 15.5 + b], [38, 16 + b]], O);
        g.poly([[32, 14 + b], [38, 16.5 + b], [45, 15.5 + b], [37, 18.5 + b]], Wt);
        g.rect(45, 13 + b, 2, 2, K);
        eye(g, 39, 11 + b, t, K, D);
      },
    },
  },
  {
    id: 'panda',
    name: 'Giant Panda',
    sci: 'Ailuropoda melanoleuca',
    status: 'Vulnerable', statusCode: 'VU',
    wiki: 'Giant panda',
    accent: '#2c2c33',
    tagline: 'A bear that eats bamboo all day',
    heightM: 0.75, heightLabel: '60–90 cm at the shoulder',
    stats: {
      weight: '70–125 kg', length: '1.2–1.9 m', speed: 'slow walker, can trot briefly', lifespan: 'about 20 years (wild)',
      diet: 'Herbivore (mostly bamboo)',
    },
    bars: { speed: 30, weight: 100, lifespan: 20 },
    eats: 'Bamboo makes up about 99% of its diet — 12 to 38 kg every day.',
    habitat: 'Cool, misty bamboo forests in the mountains of central China.',
    about: 'Giant pandas are bears with a meat-eater’s gut but a plant-eater’s menu. Because bamboo has little energy, they eat for most of the day and move slowly to save energy.',
    facts: [
      'Pandas can spend up to 14 hours a day eating.',
      'A special wrist bone works like a thumb to grip bamboo.',
      'A newborn cub weighs only 100–200 g — about 1/900 of its mother.',
    ],
    gait: 'walk', speed: 0.1,
    sprite: {
      w: 58, h: 42,
      draw(g, t) {
        const Wt = '#f3f1ea', K = '#1f1f24', Kd = '#3a3a42';
        const b = t.bob;
        g.circle(11, 20, 2.2, Wt);
        const lc = { bx: 17, fx: 37, hy: 26, fy: 40, r: 3.8, col: K, farCol: Kd, amp: 2.2, lift: 1.2 };
        legs(g, t, lc, false);
        g.ellipse(27, 23, 16, 10, Wt);
        g.capsule(36, 13, 36, 33, 4.3, K, 4.3, { on: Wt });
        legs(g, t, lc, true);
        g.circle(40, 8 + b, 3, K);
        g.circle(48, 7.5 + b, 3, K);
        g.circle(45, 15 + b, 8.5, Wt);
        g.ellipse(51, 18 + b, 3.8, 3, '#e7e3d8');
        g.ellipse(53.5, 16.8 + b, 1.6, 1.2, K);
        g.ellipse(48, 14 + b, 2.4, 3, K);
        if (!t.blink) g.rect(48, 13 + b, 1, 1, '#ffffff');
        g.rect(52, 20 + b, 1, 1, K);
      },
    },
  },
  {
    id: 'kangaroo', ground: 'sand',
    name: 'Red Kangaroo',
    sci: 'Osphranter rufus',
    status: 'Least Concern', statusCode: 'LC',
    wiki: 'Red kangaroo',
    accent: '#c4653c',
    tagline: 'The biggest marsupial — and a champion hopper',
    heightM: 1.5, heightLabel: 'up to 1.8 m tall when standing (males)',
    stats: {
      weight: '18–90 kg', length: 'up to 1.6 m + a 1 m tail', speed: 'up to 56 km/h', lifespan: 'up to ~20 years',
      diet: 'Herbivore',
    },
    bars: { speed: 56, weight: 55, lifespan: 20 },
    eats: 'Grasses and other green plants. It can go a long time without drinking.',
    habitat: 'Deserts, dry grasslands and open plains of mainland Australia.',
    about: 'Red kangaroos travel by hopping on their huge back feet, using the long tail for balance. Hopping is so efficient that going faster costs them hardly any extra energy.',
    facts: [
      'A single hop can cover about 8 m.',
      'A newborn joey is only about 2 cm long — the size of a jellybean.',
      'When moving slowly, kangaroos use their tail like a fifth leg.',
    ],
    gait: 'hop', speed: 0.42,
    sprite: {
      w: 54, h: 58,
      draw(g, t) {
        const R = '#c4653c', L = '#edcaa8', D = shade(R, -0.22), K = '#3a2218';
        const h = t.hop;
        const lerp = (a, c) => a + (c - a) * h;
        g.path([[17, 42], [9, 49], [3, lerp(55, 50)]], 3, 1.5, R);
        // far foot
        g.capsule(lerp(23, 19), lerp(54, 52), lerp(36, 29), 55.5, 1.8, D, 1.5);
        g.ellipse(22, 41, 9, 8, R);
        g.ellipse(24.5, 45, 6, 6, R);
        g.capsule(27, 47, lerp(21, 17), lerp(53, 51), 3, R, 2);
        g.capsule(lerp(21, 17), lerp(53, 51), lerp(35, 27), lerp(55, 55.5), 2, R, 1.6);
        g.ellipse(25, 35, 8, 9, R);
        g.ellipse(29, 26, 6, 8, R);
        g.ellipse(30, 32, 3.5, 7.5, L, { on: R });
        g.capsule(32, 27, lerp(36, 37), lerp(34, 31), 1.5, D, 1.2);
        g.capsule(29, 22, 32, 15, 4, R, 3.4);
        g.ellipse(30.5, 5.5, 1.9, 4.6, D);
        g.ellipse(33, 5, 1.9, 4.6, R);
        g.ellipse(33, 5.5, 0.8, 3, L);
        g.ellipse(34, 13, 5, 4.3, R);
        g.capsule(35, 14, 42, 16, 3.2, R, 2.4);
        g.rect(42, 14, 2, 2, K);
        eye(g, 37, 12, t, K, D);
      },
    },
  },
  {
    id: 'wolf',
    name: 'Gray Wolf',
    sci: 'Canis lupus',
    status: 'Least Concern', statusCode: 'LC',
    wiki: 'Wolf',
    accent: '#6f6b66',
    tagline: 'The family hunter and ancestor of dogs',
    heightM: 0.8, heightLabel: '60–90 cm at the shoulder',
    stats: {
      weight: '30–80 kg', length: '1–1.6 m (head & body)', speed: 'up to 60 km/h', lifespan: '6–8 years (wild)',
      diet: 'Carnivore',
    },
    bars: { speed: 60, weight: 45, lifespan: 8 },
    eats: 'Deer, elk, moose, bison and smaller animals like beavers and hares.',
    habitat: 'Forests, tundra, mountains and grasslands of North America, Europe and Asia.',
    about: 'A wolf pack is usually a family: a mother and father and their pups from the last few years. They hunt together and can travel tens of kilometres in a day.',
    facts: [
      'Wolf howls can carry for about 10 km.',
      'Every pet dog is descended from ancient wolves.',
      'Pups are born deaf and blind, and grow up in a den.',
    ],
    gait: 'walk', speed: 0.3,
    sprite: {
      w: 62, h: 42,
      draw(g, t) {
        const G = '#8f8a83', Lt = '#d6d0c4', Dk = '#57534f', D = shade(G, -0.22), K = '#1d1a18';
        const b = t.bob;
        g.path([[13, 17], [8, 24], [6, 31 + t.tail]], 2.6, 1.8, G);
        g.circle(6, 32 + t.tail, 1.8, Dk);
        const lc = { bx: 17, fx: 37, hy: 21, fy: 40, r: 2.7, col: G, farCol: D, foot: Lt, amp: 3.2 };
        legs(g, t, lc, false);
        g.ellipse(27, 18, 14, 6.5, G);
        g.ellipse(25, 13, 11, 3.5, Dk, { on: G });
        g.ellipse(28, 22.5, 10, 2.4, Lt, { on: G });
        legs(g, t, lc, true);
        g.capsule(37, 17, 43, 11 + b, 6, G, 4.5);
        g.ellipse(40, 19, 4, 4, Lt, { on: G });
        g.poly([[40.5, 7 + b], [42, 0.5 + b], [45, 5 + b]], G);
        g.poly([[44, 6 + b], [46, 0.5 + b], [48.5, 6 + b]], G);
        g.rect(42, 3 + b, 1, 2, Dk); g.rect(46, 3 + b, 1, 2, Dk);
        g.ellipse(45, 10 + b, 5.2, 4.6, G);
        g.capsule(47, 11.5 + b, 54, 13 + b, 2.8, G, 2.2);
        g.capsule(47, 13.8 + b, 53, 14.4 + b, 1.4, Lt, 1.1, { on: G });
        g.rect(54, 11 + b, 2, 2, K);
        if (t.blink) g.rect(47, 9 + b, 2, 1, Dk); else g.rect(48, 9 + b, 1, 1, '#e3a72b');
      },
    },
  },
  {
    id: 'jaguar',
    name: 'Jaguar',
    sci: 'Panthera onca',
    status: 'Near Threatened', statusCode: 'NT',
    wiki: 'Jaguar',
    accent: '#d9a04a',
    tagline: 'The biggest cat in the Americas, and a strong swimmer',
    heightM: 0.7, heightLabel: '57–81 cm at the shoulder',
    stats: {
      weight: '36–158 kg', length: '1.1–1.85 m (head & body)', speed: 'fast, but only for short sprints', lifespan: '12–15 years (wild)',
      diet: 'Carnivore',
    },
    bars: { speed: 70, weight: 80, lifespan: 15 },
    eats: 'Capybaras, peccaries, deer, caimans, turtles and fish.',
    habitat: 'Rainforests, swamps and dry woods from Mexico to Argentina. The Amazon rainforest is its biggest home.',
    about: 'Jaguars are the third largest cats in the world, after tigers and lions. They live alone, love water and often hunt along rivers. Their bite is strong enough to go through a turtle’s shell.',
    facts: [
      'A jaguar’s spots are called rosettes, and many have small dots inside. A leopard’s usually don’t.',
      'Unlike most cats, jaguars love water and swim very well.',
      'Some jaguars look all black, but their spots are still there if you look closely.',
    ],
    gait: 'walk', speed: 0.24,
    sprite: {
      w: 62, h: 38,
      draw(g, t) {
        const C = '#d9a04a', L = '#f3dcae', D = shade(C, -0.24), K = '#33241a';
        const b = t.bob;
        g.path([[15, 17], [8, 21], [5, 28 + t.tail]], 1.9, 1.5, C);
        g.circle(5, 29 + t.tail, 1.7, K);
        const lc = { bx: 18, fx: 38, hy: 21, fy: 36, r: 3.1, col: C, farCol: D, foot: L };
        legs(g, t, lc, false);
        g.ellipse(29, 18, 16, 7, C);
        g.ellipse(29, 23, 12, 2.8, L, { on: C });
        legs(g, t, lc, true);
        g.capsule(40, 16, 46, 12 + b, 5.5, C, 5);
        for (const [x, y] of [[17, 15], [21, 19], [23, 14], [27, 18], [29, 13], [33, 17], [35, 13], [38, 19], [40, 14], [19, 25], [39, 25], [26, 22], [33, 22]]) {
          g.ellipse(x, y, 1.6, 1.3, K, { on: C }); g.set(x, y, D);
        }
        g.circle(45, 5.5 + b, 2, C); g.circle(49, 5 + b, 2, C); g.set(49, 5 + b, K);
        g.ellipse(49, 11 + b, 6, 5.4, C);
        g.ellipse(53.5, 13.5 + b, 3.4, 2.7, L);
        g.rect(55, 11 + b, 2, 2, '#8a4a3c');
        g.rect(53, 15 + b, 2, 1, '#7a5a3a');
        g.set(46, 9 + b, K); g.set(48, 7 + b, K); g.set(45, 13 + b, K);
        eye(g, 51, 10 + b, t, '#1b120c', D);
      },
    },
  },
  {
    id: 'sloth',
    name: 'Brown-throated Sloth',
    sci: 'Bradypus variegatus',
    status: 'Least Concern', statusCode: 'LC',
    wiki: 'Brown-throated sloth',
    accent: '#a08c6e',
    tagline: 'The sleepy tree-hugger that does everything slowly',
    heightM: 0.6, heightLabel: '42–80 cm long',
    stats: {
      weight: '2.3–6.3 kg', length: '42–80 cm', speed: 'very slow, well under 1 km/h', lifespan: '30–40 years (wild)',
      diet: 'Herbivore',
    },
    bars: { speed: 0.3, weight: 4, lifespan: 35 },
    eats: 'Leaves, plus some flowers and fruit from the treetops.',
    habitat: 'Forests of Central and South America, from Honduras to Brazil.',
    about: 'This three-toed sloth spends nearly its whole life in the trees, hanging from long, curved claws. Leaves give it very little energy, so it saves energy by moving slowly and sleeping 15 to 18 hours a day.',
    facts: [
      'Tiny green algae grow in its fur, which helps it hide among the leaves.',
      'It has extra neck bones, so it can turn its head much further than you can.',
      'Sloths are good swimmers, even though they are slow on the ground.',
    ],
    gait: 'walk', speed: 0.03,
    sprite: {
      w: 50, h: 34,
      draw(g, t) {
        const C = '#a08c6e', L = '#dccaa6', D = shade(C, -0.22), K = '#4a392b', A = '#8f9a6a';
        const b = t.bob;
        const lc = { bx: 13, fx: 29, hy: 19, fy: 32, r: 3.2, col: C, farCol: D, foot: '#efe4c8', amp: 2 };
        legs(g, t, lc, false);
        g.ellipse(21, 16, 14, 8, C);
        g.ellipse(17, 11, 8, 2.5, A, { on: C });
        for (let i = 0; i < 7; i++) g.capsule(10 + i * 4, 14 + (i % 2) * 3, 9 + i * 4, 18 + (i % 2) * 3, 0.6, D, 0.5, { on: C });
        legs(g, t, lc, true);
        g.circle(37, 12 + b, 8, C);
        g.ellipse(39.5, 12.5 + b, 6, 5.8, L);
        g.capsule(37, 12 + b, 40, 10.6 + b, 1.3, K, 1.3); g.capsule(43, 11 + b, 44.5, 12 + b, 1, K, 1);
        if (!t.blink) { g.set(40, 10 + b, '#ffffff'); g.set(44, 11 + b, '#ffffff'); }
        g.rect(42, 13 + b, 2, 2, '#2b1f18');
        g.rect(39, 16 + b, 5, 1, K); g.set(38, 15 + b, K);
      },
    },
  },
  {
    id: 'llama',
    name: 'Llama',
    sci: 'Lama glama',
    status: 'Farm animal (not rated)', statusCode: 'DOM',
    wiki: 'Llama',
    accent: '#d8c7ab',
    tagline: 'The woolly helper of the Andes mountains',
    heightM: 1.1, heightLabel: '1.7–1.8 m tall at the top of the head',
    stats: {
      weight: '130–200 kg', length: '1.7–1.8 m tall', speed: 'steady walker, can run if needed', lifespan: '15–25 years',
      diet: 'Herbivore',
    },
    bars: { speed: 45, weight: 155, lifespan: 20 },
    eats: 'Grass, shrubs and other mountain plants. Its three-part stomach gets the most out of tough food.',
    habitat: 'High grasslands of the Andes mountains, where people have kept llamas for thousands of years.',
    about: 'Llamas are relatives of camels, but without a hump. People in the Andes raised them from wild guanacos to carry loads and give wool. There are no wild llamas: every one belongs to a herd that people look after.',
    facts: [
      'An annoyed llama may spit, mostly at other llamas.',
      'If its load is too heavy, a llama may just sit down and refuse to move.',
      'Llamas hum to talk to each other. A mother hums to her baby, called a cria.',
    ],
    gait: 'walk', speed: 0.26,
    sprite: {
      w: 48, h: 56,
      draw(g, t) {
        const C = '#efe4d0', B = '#b98a5e', D = shade(C, -0.16), K = '#3a2c22';
        const b = t.bob;
        g.ellipse(7, 27 + t.tail, 3, 3.6, B);
        const lc = { bx: 13, fx: 29, hy: 34, fy: 54, r: 2.7, col: C, farCol: D, foot: '#4a3c33', amp: 3 };
        legs(g, t, lc, false);
        g.ellipse(21, 30, 14, 8.5, C);
        g.ellipse(14, 26, 8, 6, B, { on: C });
        g.ellipse(25, 24, 3.4, 2, B, { on: C });
        legs(g, t, lc, true);
        g.capsule(31, 28, 35, 13 + b, 5, C, 3.8);
        g.poly([[33, 8 + b], [32, 1 + b], [35, 5 + b]], B);
        g.poly([[36, 8 + b], [36.5, 1 + b], [38.5, 6 + b]], C);
        g.ellipse(37, 11 + b, 5, 4, C);
        g.ellipse(42, 12.5 + b, 3, 2.4, D);
        g.rect(43, 11 + b, 2, 1, K); g.rect(41, 14 + b, 3, 1, '#8a6a50');
        eye(g, 38, 10 + b, t, K, B);
      },
    },
  },
  {
    id: 'gorilla',
    name: 'Western Gorilla',
    sci: 'Gorilla gorilla',
    status: 'Critically Endangered', statusCode: 'CR',
    wiki: 'Western gorilla',
    accent: '#4a4a52',
    tagline: 'The gentle giant of the rainforest',
    heightM: 1.67, heightLabel: 'up to 1.76 m tall when standing (males)',
    stats: {
      weight: '58–191 kg', length: '1.5–1.76 m tall', speed: 'up to 40 km/h (short sprint)', lifespan: 'up to 40 years (wild)',
      diet: 'Herbivore (mostly)',
    },
    bars: { speed: 40, weight: 150, lifespan: 38 },
    eats: 'Fruit, leaves, stems and roots, with some ants and termites.',
    habitat: 'Rainforests and swamps of west-central Africa, in and around the Congo Basin.',
    about: 'Gorillas live in family groups led by a big male called a silverback, named after the silver hair on his back. They walk on their feet and knuckles, and spend much of the day eating and resting.',
    facts: [
      'Every gorilla has its own nose print, a bit like your fingerprint.',
      'Gorillas build a fresh nest of leaves to sleep in every night.',
      'A male beats his chest to show others how big he is.',
    ],
    gait: 'walk', speed: 0.16,
    sprite: {
      w: 52, h: 46,
      draw(g, t) {
        const C = '#45454d', S = '#8d8f99', D = shade(C, -0.25), F = '#2b2a30', M = '#5b5860';
        const b = t.bob, w = t.moving ? Math.round(Math.sin(t.th) * 2.4) : 0;
        g.capsule(15, 31, 17 - w, 42, 4, D, 3); g.capsule(35, 20, 37 + w, 41, 4, D, 3);
        g.capsule(16, 28, 32, 18, 9, C, 10);
        g.ellipse(15, 21, 9, 5, S, { on: C });
        g.capsule(12, 31, 12 + w, 41, 4.6, C, 3.4); g.ellipse(14 + w, 43, 4.4, 1.8, F);
        g.capsule(32, 20, 35 - w, 32, 5.2, C, 4.4); g.capsule(35 - w, 32, 35 - w, 42, 4.2, C, 3.2); g.ellipse(36.5 - w, 43, 3.4, 1.8, F);
        g.ellipse(39, 5.5 + b, 5, 4, C);
        g.circle(40, 11 + b, 7, C);
        g.ellipse(43, 12 + b, 4.6, 5, F);
        g.ellipse(45, 15 + b, 3.6, 2.8, M);
        g.rect(41, 8 + b, 6, 1, C);
        g.rect(46, 13 + b, 2, 1, F); g.rect(44, 17 + b, 4, 1, F);
        if (!t.blink) { g.set(43, 10 + b, '#e0b070'); g.set(46, 10 + b, '#e0b070'); }
      },
    },
  },
  {
    id: 'lemur',
    name: 'Ring-tailed Lemur',
    sci: 'Lemur catta',
    status: 'Endangered', statusCode: 'EN',
    wiki: 'Ring-tailed lemur',
    accent: '#a5a3a0',
    tagline: 'The sun-loving lemur with a striped tail',
    heightM: 0.4, heightLabel: '39–46 cm long, plus a 56–63 cm tail',
    stats: {
      weight: '2–3 kg', length: '39–46 cm + a longer tail', speed: 'quick climber and jumper', lifespan: '15–20 years (wild)',
      diet: 'Omnivore (mostly fruit and leaves)',
    },
    bars: { speed: 25, weight: 2.3, lifespan: 18 },
    eats: 'Fruit and leaves, with flowers, bark and a few insects. Tamarind is a favourite.',
    habitat: 'Dry forests and spiny scrub in the south of Madagascar, and nowhere else in the wild.',
    about: 'Ring-tailed lemurs live in groups called troops, and the females are in charge. They spend more time on the ground than other lemurs, with their striped tails held up high so everyone can stay together.',
    facts: [
      'They sit with arms open to warm their bellies in the morning sun.',
      'Males have “stink fights”: they rub scent on their tails and wave them at each other.',
      'All wild lemurs live only on Madagascar and nearby islands.',
    ],
    gait: 'walk', speed: 0.28,
    sprite: {
      w: 46, h: 48,
      draw(g, t) {
        const C = '#a5a3a0', W = '#f3f0ea', K = '#26262a', D = shade(C, -0.2);
        const b = t.bob, tail = [[12, 30], [6, 25], [4, 17 + t.tail], [7, 9 + t.tail], [12, 4 + t.tail]];
        for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
          const [x0, y0] = tail[i], [x1, y1] = tail[i + 1], a = k / 3, c = (k + 1) / 3;
          g.capsule(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * c, y0 + (y1 - y0) * c, 2, (i * 3 + k) % 2 ? K : W, 2);
        }
        const lc = { bx: 14, fx: 26, hy: 34, fy: 46, r: 2.2, col: C, farCol: D, foot: K, amp: 2.6 };
        legs(g, t, lc, false);
        g.ellipse(20, 31, 10.5, 5.5, C);
        g.ellipse(21, 34.5, 8, 2, W, { on: C });
        legs(g, t, lc, true);
        g.capsule(28, 29, 32, 24 + b, 3.6, C, 3.4);
        g.ellipse(30.5, 15.5 + b, 1.8, 2.6, W); g.ellipse(35.5, 15 + b, 1.8, 2.6, W);
        g.circle(33.5, 21 + b, 5.6, W);
        g.ellipse(33, 17 + b, 4, 1.8, D, { on: W });
        g.circle(35, 20.5 + b, 2.2, K);
        g.capsule(37, 23 + b, 41, 24 + b, 1.8, K, 1.3);
        if (!t.blink) g.rect(35, 20 + b, 1, 1, '#f09a2c');
      },
    },
  },
  {
    id: 'orangutan',
    name: 'Bornean Orangutan',
    sci: 'Pongo pygmaeus',
    status: 'Critically Endangered', statusCode: 'CR',
    wiki: 'Bornean orangutan',
    accent: '#c4622d',
    tagline: 'The clever red ape of the treetops',
    heightM: 1.3, heightLabel: '1.2–1.7 m tall (males)',
    stats: {
      weight: '30–100 kg', length: '1.2–1.7 m (males)', speed: 'slow and careful climber', lifespan: '35–45 years (wild)',
      diet: 'Omnivore (mostly fruit)',
    },
    bars: { speed: 6, weight: 60, lifespan: 40 },
    eats: 'Mostly fruit, plus leaves, bark, flowers, insects and sometimes eggs.',
    habitat: 'Rainforests of Borneo, the island shared by Indonesia, Malaysia and Brunei.',
    about: 'Orangutans are the largest animals that live mostly in trees. Their arms can be 1.5 m long. A young one stays with its mother for years to learn which foods to eat and how to build a nest. Cutting down forests is the biggest danger to them.',
    facts: [
      'The name means “person of the forest” in Malay.',
      'They use big leaves as umbrellas when it rains.',
      'Some adult males grow wide cheek pads that make their faces look bigger.',
    ],
    gait: 'walk', speed: 0.12,
    sprite: {
      w: 50, h: 46,
      draw(g, t) {
        const C = '#c4622d', L = '#df8444', D = shade(C, -0.24), F = '#6b4a42', M = '#a07a68';
        const b = t.bob, w = t.moving ? Math.round(Math.sin(t.th) * 2.2) : 0;
        g.capsule(14, 32, 16 - w, 42, 3.4, D, 2.6); g.capsule(32, 22, 37 + w, 41, 3, D, 2.4);
        g.capsule(15, 30, 29, 20, 8.5, C, 8.5);
        for (let i = 0; i < 6; i++) g.capsule(10 + i * 4, 27 - i * 1.6, 9 + i * 4, 34 - i * 1.4, 0.7, i % 2 ? L : D, 0.6, { on: C });
        g.capsule(12, 32, 12 + w, 41, 4, C, 3); g.ellipse(14 + w, 43, 4, 1.7, F);
        g.capsule(29, 21, 33 - w, 32, 4, C, 3.4); g.capsule(33 - w, 32, 34 - w, 42, 3.4, L, 2.6); g.ellipse(35.5 - w, 43, 3.2, 1.7, F);
        g.circle(37, 11 + b, 7.4, C);
        g.ellipse(39.5, 12 + b, 6, 6.6, F);
        g.ellipse(42, 15 + b, 3.8, 3.2, M);
        g.capsule(38, 19 + b, 42, 20 + b, 1.8, L, 1.2);
        g.rect(43, 13 + b, 1, 1, F); g.rect(41, 16 + b, 4, 1, '#54382f');
        if (!t.blink) { g.set(39, 10 + b, '#1b120c'); g.set(43, 10 + b, '#1b120c'); }
      },
    },
  },
  {
    id: 'penguin', ground: 'ice',
    name: 'Emperor Penguin',
    sci: 'Aptenodytes forsteri',
    status: 'Endangered', statusCode: 'EN',
    wiki: 'Emperor penguin',
    group: 'Bird',
    accent: '#39414f',
    tagline: 'The tallest penguin, and a champion diver',
    heightM: 1.1, heightLabel: 'about 1.1 m tall',
    stats: {
      weight: '22–45 kg', length: '1.1–1.2 m', speed: 'swims 6–9 km/h', lifespan: 'about 20 years (wild)',
      diet: 'Carnivore',
    },
    bars: { speed: 9, weight: 32, lifespan: 20 },
    eats: 'Fish, krill and squid caught under the sea ice.',
    habitat: 'The sea ice and cold waters around Antarctica.',
    about: 'Emperor penguins raise their chicks in the coldest place on Earth. The father balances the egg on his feet for about two months without eating, while the mother is away feeding at sea. Hundreds of penguins huddle and take turns in the warm middle. Melting sea ice is their biggest danger.',
    facts: [
      'They can dive more than 500 m deep.',
      'One dive can last over 20 minutes.',
      'Penguins are birds that cannot fly. Their wings work as flippers.',
    ],
    gait: 'walk', speed: 0.08,
    sprite: {
      w: 32, h: 48,
      draw(g, t) {
        const K = '#2c3340', G = '#5c6878', W = '#f7f6f0', Y = '#f6c344', O = '#ef8f3a';
        const b = t.bob, w = t.moving ? Math.round(Math.sin(t.th) * 1.6) : 0;
        g.ellipse(14 - w, 45, 4, 1.4, '#3a3230'); g.ellipse(19 + w, 45, 4, 1.4, '#3a3230');
        g.poly([[8, 40], [4, 45], [11, 44]], K);
        g.ellipse(15, 29, 9.5, 15, G);
        g.ellipse(19, 30, 6.6, 13.6, W, { on: G });
        g.ellipse(20, 19, 4.6, 3, '#fbe08a', { on: W });
        g.circle(17, 9 + b, 6.4, K);
        g.capsule(16, 12 + b, 15, 18, 5.4, K, 5.6, { maxY: 17 });
        g.ellipse(16.5, 12.5 + b, 2.3, 3.2, Y);
        g.capsule(22, 8.5 + b, 28, 10 + b, 1.3, K, 0.7); g.rect(23, 10 + b, 4, 1, O);
        g.capsule(11, 20, 8 - w, 34, 2.4, K, 1.5);
        if (t.blink) g.rect(19, 7 + b, 2, 1, G); else g.set(20, 7 + b, '#ffffff');
      },
    },
  },
  {
    id: 'tiger',
    name: 'Tiger',
    sci: 'Panthera tigris',
    status: 'Endangered', statusCode: 'EN',
    wiki: 'Tiger',
    accent: '#ee8c2e',
    tagline: 'The striped cat that loves to swim',
    heightM: 0.95, heightLabel: '80–110 cm at the shoulder',
    stats: {
      weight: '75–300 kg', length: 'about 1.4–2.8 m, plus the tail', speed: 'about 56 km/h in a short sprint', lifespan: '10–15 years (wild)',
      diet: 'Carnivore',
    },
    bars: { speed: 56, weight: 190, lifespan: 13 },
    eats: 'Mostly deer and wild pigs, sometimes wild cattle and smaller animals.',
    habitat: 'Forests, swamps and tall grass in parts of Asia, from the hot jungles of Malaysia to the snowy forests of Russia.',
    about: 'Tigers are among the largest cats in the world. Their stripes help them hide in tall grass and between trees. Tigers need big, quiet forests, and people have cut down many of them. Some tigers are also caught by poachers. Rangers now look after tigers, and in some places their numbers are growing.',
    facts: [
      'Every tiger has its own stripes, like a fingerprint.',
      'Tigers like water and are strong swimmers.',
      'There is a white spot on the back of each ear.',
    ],
    gait: 'walk', speed: 0.2,
    sprite: {
      w: 66, h: 42,
      draw(g, t) {
        const O = '#ee8c2e', D = shade(O, -0.24), W = '#fbf3e2', K = '#2b1a12', b = t.bob;
        g.path([[17, 21], [10, 26], [5, 23], [4, 17 + t.tail]], 1.6, 1.5, O);
        for (const [x, y] of [[13, 24], [8, 25], [5, 21]]) g.rect(x, y - 1, 1, 4, K, { on: O });
        g.circle(4, 16 + t.tail, 1.6, K);
        const lc = { bx: 20, fx: 41, hy: 25, fy: 40, r: 3.3, col: O, farCol: D, foot: W };
        legs(g, t, lc, false);
        g.ellipse(31, 21, 17, 7.8, O); g.ellipse(40, 20, 8, 7.4, O);
        g.ellipse(31, 27, 13, 3, W, { on: O });
        legs(g, t, lc, true);
        for (const [x, y, n] of [[17, 15, 8], [21, 13, 10], [25, 13, 9], [29, 13, 11], [33, 13, 9], [37, 13, 10], [41, 13, 8]]) g.path([[x, y], [x + 1, y + n * 0.5], [x - 0.5, y + n]], 0.9, 0.5, K, { on: O });
        for (const [x, y] of [[19, 31], [20, 35], [40, 31], [41, 35]]) g.rect(x - 2, y, 4, 1, K, { on: O });
        g.circle(46, 7.5 + b, 2.4, K); g.circle(53, 7 + b, 2, K); g.circle(46.3, 8 + b, 1.2, W);
        g.circle(50, 14.5 + b, 7.6, O);
        g.ellipse(47, 18 + b, 3.4, 3.2, W, { on: O });
        g.ellipse(56, 18.5 + b, 3.6, 2.9, W);
        g.ellipse(52.5, 11 + b, 2, 1.2, W, { on: O });
        g.rect(48, 7 + b, 1, 3, K, { on: O }); g.rect(50, 7 + b, 1, 3, K, { on: O }); g.rect(43, 13 + b, 3, 1, K, { on: O }); g.rect(43, 16 + b, 3, 1, K, { on: O });
        g.rect(57, 16 + b, 2, 1, '#e08a86'); g.rect(56, 20 + b, 2, 1, '#8a5a3a');
        eye(g, 53, 13 + b, t, '#1b120c', D);
      },
    },
  },
  {
    id: 'polarbear', ground: 'ice',
    name: 'Polar Bear',
    sci: 'Ursus maritimus',
    status: 'Vulnerable', statusCode: 'VU',
    wiki: 'Polar bear',
    accent: '#8fb3c9',
    tagline: 'The white giant of the Arctic ice',
    heightM: 1.45, heightLabel: '1.3–1.6 m at the shoulder',
    stats: {
      weight: '150–800 kg', length: '1.8–2.5 m', speed: 'about 40 km/h in a short run', lifespan: 'often 15–18 years, some reach 30',
      diet: 'Carnivore',
    },
    bars: { speed: 40, weight: 450, lifespan: 17 },
    eats: 'Mostly seals, above all ringed seals.',
    habitat: 'Sea ice, islands and coasts around the Arctic Ocean.',
    about: 'Polar bears are among the largest bears in the world. A big male can weigh as much as ten people. They walk far over the frozen sea to look for seals. Mothers dig a den in the snow, where they usually have two cubs. Polar bears need the sea ice to find food, and it is melting as the Earth gets warmer.',
    facts: [
      'Its skin is black under the fur.',
      'The hairs are clear, not white. They only look white.',
      'It has fur under its paws, which helps it walk on ice.',
      'It swims very well and paddles with its big front paws.',
    ],
    gait: 'walk', speed: 0.13,
    sprite: {
      w: 68, h: 44,
      draw(g, t) {
        const W = '#f3efe2', D = shade(W, -0.16), S1 = '#dcd6c4', K = '#26282c', b = t.bob;
        g.circle(10, 20, 2, W);
        const lc = { bx: 19, fx: 40, hy: 27, fy: 42, r: 4.6, col: W, farCol: D, foot: S1, amp: 2.6 };
        legs(g, t, lc, false);
        g.ellipse(28, 21, 19, 10.5, W); g.ellipse(39, 20, 9, 8.6, W);
        g.ellipse(28, 29, 14, 2.8, S1, { on: W });
        legs(g, t, lc, true);
        g.capsule(42, 18, 52, 13 + b, 6, W, 4.6);
        g.circle(50, 7.5 + b, 1.9, W); g.circle(50, 7.8 + b, 0.9, '#b9b2a2');
        g.circle(54, 12 + b, 5, W); g.capsule(56, 13.5 + b, 62, 15 + b, 3, W, 2.2);
        g.rect(63, 13 + b, 2, 2, K); g.rect(59, 17 + b, 4, 1, '#8b8577');
        eye(g, 57, 11 + b, t, K, D);
      },
    },
  },
];

// ---------- frames ----------
const cache = new Map();

// Returns a canvas for one animation frame. i: 0–7, moving: walking/hopping.
export function frame(animal, { moving = false, i = 0, blink = false } = {}) {
  const key = `${animal.id}:${moving ? 'm' : 'i'}${i % 8}${blink ? 'b' : ''}`;
  let cv = cache.get(key);
  if (cv) return cv;
  const p = (i % 8) / 8;
  const th = p * TAU;
  const t = {
    moving,
    th,
    bob: moving && animal.gait === 'walk' ? (Math.sin(th * 2) > 0.4 ? 1 : 0) : 0,
    tail: Math.round(Math.sin(th + 1) * (moving ? 1 : 1.2)),
    hop: moving ? Math.sin(p * Math.PI) : 0,
    blink,
  };
  const g = new PixelGrid(animal.sprite.w, animal.sprite.h);
  animal.sprite.draw(g, t);
  g.outline(0.5);
  cv = g.toCanvas();
  cv.bounds = g.bounds();
  cache.set(key, cv);
  return cv;
}
