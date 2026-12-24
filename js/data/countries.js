// The country map: every country and territory in the world, read from one free map file (Natural Earth, public domain).
// It becomes a picture in memory with one number per spot (its country), so "which country is here?" is a quick look-up,
// and the Earth gets its real coastlines and borders from it. Borders follow the map file.
const W = 2880, H = 1440, PER = 8; // 8 spots per degree. Row 0 is the south pole, column 0 is 180° west.
const FILE = new URL('../../assets/map/countries-50m.json', import.meta.url).href;

// Each country: ISO code + number in the map file, grouped by continent and by the 3D scene you land in (LOOKS in land.js).
const TABLE = {
  africa: {
    desert: 'DZ012 TN788 LY434 EG818 MA504 EH732 MR478 ML466 NE562 TD148 SD729 ER232 DJ262 SO706',
    savanna: 'SN686 GM270 GW624 GN324 SL694 LR430 CI384 BF854 GH288 TG768 BJ204 NG566 CF140 SS728 ET231 KE404 TZ834 UG800 RW646 BI108 MW454 ZM894 ZW716 MZ508 BW072 NA516 ZA710 SZ748 LS426 AO024 CV132',
    jungle: 'CM120 GA266 CG178 CD180 GQ226 ST678 MG450',
    beach: 'KM174 MU480 SC690 SH654 IO086',
    steppe: 'TF260',
  },
  europe: {
    forest: 'FR250 ES724 PT620 AD020 MC492 IT380 VA336 SM674 MT470 DE276 NL528 BE056 LU442 GB826 IE372 IM833 GG831 JE832 PL616 CZ203 SK703 HU348 SI705 HR191 BA070 RS688 XK000 ME499 AL008 MK807 GR300 BG100 RO642 MD498 UA804 BY112 LT440 LV428 EE233 DK208',
    mountain: 'CH756 LI438 AT040',
    boreal: 'NO578 SE752 FI246 AX248 IS352 FO234 RU643',
  },
  asia: {
    desert: 'SA682 YE887 OM512 AE784 QA634 BH048 KW414 IQ368 JO400 IL376 PS275 SY760 IR364 TM795 UZ860 AF004 PK586',
    forest: 'TR792 CY196 LB422 IN356 BD050 KP408 KR410 JP392',
    mountain: 'GE268 AM051 AZ031 TJ762 KG417 NP524 BT064',
    steppe: 'KZ398 MN496',
    bamboo: 'CN156 HK344 MO446 TW158',
    jungle: 'LK144 MM104 TH764 LA418 VN704 KH116 MY458 SG702 ID360 BN096 PH608 TL626',
    beach: 'MV462',
  },
  namerica: {
    boreal: 'CA124 PM666',
    ice: 'GL304',
    forest: 'US840 BM060',
    jungle: 'MX484 GT320 BZ084 HN340 SV222 NI558 CR188 PA591',
    beach: 'CU192 JM388 HT332 DO214 PR630 BS044 TC796 KY136 VI850 VG092 AI660 SX534 MF663 BL652 KN659 AG028 MS500 DM212 LC662 VC670 BB052 GD308 TT780 AW533 CW531',
  },
  samerica: {
    jungle: 'CO170 VE862 GY328 SR740 GF000 BR076',
    mountain: 'EC218 PE604 BO068 CL152',
    savanna: 'PY600',
    steppe: 'AR032 UY858 FK238',
    ice: 'GS239',
  },
  australia: {
    outback: 'AU036',
    mountain: 'NZ554',
    jungle: 'PG598 SB090 VU548',
    beach: 'NC540 FJ242 WS882 AS016 TO776 WF876 NU570 CK184 PF258 PN612 KI296 TV798 NR520 MH584 FM583 PW585 GU316 MP580 NF574',
  },
  antarctica: { ice: 'AQ010 HM334' },
};
// The map file shortens or leaves out some names.
const NAMES = {
  XK: 'Kosovo', GF: 'French Guiana', CD: 'DR Congo', CG: 'Republic of the Congo', CF: 'Central African Republic', SS: 'South Sudan', GQ: 'Equatorial Guinea', CI: 'Ivory Coast',
  ST: 'São Tomé and Príncipe', EH: 'Western Sahara', SZ: 'Eswatini', CV: 'Cape Verde', TF: 'French Southern Lands', IO: 'British Indian Ocean Territory', FO: 'Faroe Islands', AX: 'Åland Islands',
  BA: 'Bosnia and Herzegovina', MK: 'North Macedonia', CZ: 'Czechia', VA: 'Vatican City', MO: 'Macau', US: 'United States', PM: 'Saint Pierre and Miquelon', BL: 'Saint Barthélemy', MF: 'Saint Martin',
  DO: 'Dominican Republic', TC: 'Turks and Caicos', KY: 'Cayman Islands', VI: 'US Virgin Islands', VG: 'British Virgin Islands', KN: 'Saint Kitts and Nevis', AG: 'Antigua and Barbuda', VC: 'Saint Vincent and the Grenadines',
  FK: 'Falkland Islands', GS: 'South Georgia', PF: 'French Polynesia', CK: 'Cook Islands', PN: 'Pitcairn Islands', MP: 'Northern Mariana Islands', MH: 'Marshall Islands', WF: 'Wallis and Futuna', SB: 'Solomon Islands',
  HM: 'Heard and McDonald Islands', SH: 'Saint Helena', TV: 'Tuvalu',
};
// Shapes with no number of their own in the file.
const EXTRA = { Kosovo: 'XK', Somaliland: 'SO', 'N. Cyprus': 'CY', 'Indian Ocean Ter.': 'AU' };
const EXTRA_NAME = { TV: [-8.5, 179.2] }; // too small for the file: a dot at this spot

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const wrap = x => ((x % W) + W) % W;
const cell = (lat, lon) => Math.max(0, Math.min(H - 1, Math.floor((lat + 90) * PER))) * W + wrap(Math.floor((lon + 180) * PER));

// Fills one shape. Every line crossing a row switches the row on or off, so holes and the date line need no special care.
function fill(out, rings, id) {
  let lo = H, hi = -1;
  const rows = new Map(), flip = (r, x) => { if (!rows.has(r)) rows.set(r, []); rows.get(r).push(x); };
  rings.forEach(ring => {
    const pts = [[ring[0][0], ring[0][1]]];
    for (let i = 1; i < ring.length; i++) { let x = ring[i][0]; const p = pts[i - 1][0]; while (x - p > 180) x -= 360; while (p - x > 180) x += 360; pts.push([x, ring[i][1]]); }
    const a = pts[0], b = pts.at(-1);
    if (Math.abs(a[0] - b[0]) > 180) pts.push([b[0], -90], [a[0], -90], a); // goes around the pole: Antarctica
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (y0 === y1) continue;
      const v0 = (y0 + 90) * PER - 0.5, v1 = (y1 + 90) * PER - 0.5, from = Math.ceil(Math.min(v0, v1)), to = Math.max(v0, v1);
      for (let r = Math.max(0, from); r < to && r < H; r++) flip(r, (x0 + (x1 - x0) * (r - v0) / (v1 - v0) + 180) * PER - 0.5);
      lo = Math.min(lo, Math.max(0, from)); hi = Math.max(hi, Math.min(H - 1, Math.floor(to)));
    }
  });
  let n = 0;
  const on = new Uint8Array(W);
  for (let r = lo; r <= hi; r++) {
    const xs = rows.get(r);
    if (!xs) continue;
    xs.sort((p, q) => p - q);
    if (xs.length === 2) { for (let c = Math.ceil(xs[0]); c < xs[1]; c++) { out[r * W + wrap(c)] = id; n++; } continue; }
    on.fill(0);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let c = Math.ceil(xs[k]); c < xs[k + 1]; c++) on[wrap(c)] ^= 1;
    for (let c = 0; c < W; c++) if (on[c]) { out[r * W + c] = id; n++; }
  }
  return n;
}

export async function loadCountries() {
  const res = await fetch(FILE);
  if (!res.ok) throw new Error(`Map file: ${res.status}`);
  const topo = await res.json(), { scale: [kx, ky], translate: [tx, ty] } = topo.transform;
  const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * kx + tx, (y += dy) * ky + ty]); });
  const line = refs => refs.flatMap((r, i) => { const a = r < 0 ? [...arcs[~r]].reverse() : arcs[r]; return i ? a.slice(1) : a; });

  // the list of countries
  const list = [], byCode = {}, byNumber = {};
  for (const [part, scenes] of Object.entries(TABLE)) for (const [scene, codes] of Object.entries(scenes)) for (const c of codes.split(' ')) {
    const a = { code: c.slice(0, 2), name: NAMES[c.slice(0, 2)], part, scene, sea: false, index: list.length + 1, size: 0, shapes: [] };
    list.push(a); byCode[a.code] = a;
    if (c.slice(2) !== '000') byNumber[c.slice(2)] = a;
  }
  for (const g of topo.objects.countries.geometries) {
    const a = byNumber[g.id] || byCode[EXTRA[g.properties.name]];
    if (!a) continue; // disputed ice in the Himalayas: filled in from its neighbours below
    if (g.id) a.name ||= g.properties.name;
    for (const p of g.type === 'Polygon' ? [g.arcs] : g.arcs || []) {
      const rings = p.map(line), at = rings[0][0];
      (a.code === 'FR' && at[0] < -50 && at[0] > -55 && at[1] < 7 ? byCode.GF : a).shapes.push(rings); // French Guiana is far from the rest of France
    }
  }
  for (const [code, [lat, lon]] of Object.entries(EXTRA_NAME)) byCode[code].shapes.push([[[lon, lat], [lon + 0.1, lat], [lon + 0.1, lat + 0.1], [lon, lat + 0.1], [lon, lat]]]);

  // the picture: big countries first, so tiny ones inside them (Vatican City, Lesotho) stay visible
  const ids = new Uint8Array(W * H), order = [];
  for (const a of list) {
    let best = null;
    for (const s of a.shapes) {
      const xs = s[0].map(p => p[0]), ys = s[0].map(p => p[1]), big = (Math.max(...ys) - Math.min(...ys)) * (Math.max(...xs) - Math.min(...xs));
      order.push([big, s, a]); if (!best || big > best[0]) best = [big, s[0]];
    }
    a.main = best?.[1]; a.span = best?.[0] || 0;
  }
  order.sort((p, q) => q[0] - p[0]);
  for (const [, s, a] of order) {
    if (!fill(ids, s, a.index)) { const [x, y] = s[0][0]; ids[cell(y, x)] = a.index; }
  }
  for (const a of list) if (a.main && !ids.includes(a.index)) { const [x, y] = a.main[0]; ids[cell(y, x)] = a.index; } // tiny neighbours on one island
  const sum = list.map(() => 0);
  for (let r = 0; r < H; r++) { const k = Math.cos(((r + 0.5) / PER - 90) * Math.PI / 180); for (let c = 0; c < W; c++) { const v = ids[r * W + c]; if (v) sum[v - 1] += k; } }

  // where the dot and the name go: the middle of its biggest shape, or the closest spot that is really inside
  for (const a of list) {
    a.size = sum[a.index - 1] / PER / PER; // in square degrees at the equator
    a.id = slug(a.name);
    let x = 0, y = 0, z = 0;
    for (const [lon, lat] of a.main || [[0, 0]]) { const p = lat * Math.PI / 180, q = lon * Math.PI / 180; x += Math.cos(p) * Math.sin(q); y += Math.sin(p); z += Math.cos(p) * Math.cos(q); }
    let lat = Math.atan2(y, Math.hypot(x, z)) * 180 / Math.PI, lon = Math.atan2(x, z) * 180 / Math.PI;
    if (a.code === 'AQ') { lat = -79; lon = 25; }
    const inside = (la, lo) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].filter(([p, q]) => ids[cell(la + p * a.room, lo + q * a.room)] === a.index).length;
    a.room = Math.min(3, Math.sqrt(a.size) * 0.16);
    let top = inside(lat, lon) * 10;
    const far = Math.min(24, Math.sqrt(a.span)), at = [lat, lon];
    if (top < 50) for (let i = 1; i < 500; i++) { // a spiral outwards
      const d = far * Math.sqrt(i / 500), la = at[0] + Math.sin(i * 2.4) * d, lo = at[1] + Math.cos(i * 2.4) * d / Math.max(0.3, Math.cos(at[0] * Math.PI / 180)), s = inside(la, lo) * 10 - d / far * 9;
      if (la < 89 && la > -89 && s > top) { top = s; lat = la; lon = ((lo + 540) % 360) - 180; }
    }
    a.lat = lat; a.lon = lon;
    delete a.main; delete a.shapes; delete a.span; delete a.room;
  }

  // A wider copy, where every country also owns the first bit of sea around it: for beaches, small islands and fingers.
  const wide = ids.slice();
  let edge = [];
  for (let r = 1; r < H - 1; r++) for (let c = 0; c < W; c++) { const k = r * W + c; if (wide[k] && (!wide[k - W] || !wide[k + W] || !wide[r * W + wrap(c + 1)] || !wide[r * W + wrap(c - 1)])) edge.push(k); }
  for (let step = 0; step < 9; step++) {
    const next = [];
    for (const k of edge) { const r = (k / W) | 0, c = k % W; if (r < 1 || r > H - 2) continue; for (const n of [k - W, k + W, r * W + wrap(c + 1), r * W + wrap(c - 1)]) if (!wide[n]) { wide[n] = wide[k]; next.push(n); } }
    edge = next;
  }
  for (let la = 34; la < 37; la += 1 / PER) for (let lo = 75; lo < 79; lo += 1 / PER) { const k = cell(la, lo); ids[k] ||= wide[k]; }
  // The land the low-poly Earth is built from: small islands get a rounder, bigger shape, or its big triangles would miss them.
  const land = ids.slice();
  for (const a of list) if (a.size < 6) {
    const r = 0.85, k = 1 / Math.max(0.2, Math.cos(a.lat * Math.PI / 180));
    for (let y = -r; y <= r; y += 1 / PER) for (let x = -r; x <= r; x += 1 / PER / k) if (x * x + y * y < r * r) { const n = cell(a.lat + y, a.lon + x * k); if (!land[n]) land[n] = wide[n] = a.index; }
  }
  const at = (map, lat, lon) => list[map[cell(lat, lon)] - 1] || null;
  return {
    list, wide, W, H, byCode,
    solid: (lat, lon) => at(land, lat, lon),                       // is there land on the 3D Earth, and whose?
    near: (lat, lon) => at(wide, lat, lon),                        // the same, with the sea next to it
  };
}
