// The places you can tap on the Earth: every country (from js/data/countries.js) and the sea areas below.
// A spot at sea belongs to the area with the nearest point in the same ocean, so adding a sea area is one line.
// The first point is where its dot and name go. `scene` picks the 3D place in js/world/land.js.
import { loadCountries } from './countries.js';

const SEA_AREAS = {
  pacific: [
    ['northpacific', 'North Pacific', 'ocean', [[38, -165], [38, 165], [48, -145]]],
    ['tropicalpacific', 'Tropical Pacific', 'reef', [[4, -160], [8, 150], [4, -120], [12, 172], [12, 114]]],
    ['southpacific', 'South Pacific', 'ocean', [[-34, -130], [-36, -95], [-38, -165]]],
    ['coralsea', 'Great Barrier Reef', 'reef', [[-17, 152], [-22, 160]]],
  ],
  atlantic: [
    ['northatlantic', 'North Atlantic', 'ocean', [[40, -42], [27, -48], [55, -25], [57, 5], [58, 20], [60, -85]]],
    ['caribbean', 'Caribbean Sea', 'reef', [[15, -73], [25, -89], [22, -68]]],
    ['mediterranean', 'Mediterranean Sea', 'reef', [[35, 19], [39, 6], [43, 34]]],
    ['southatlantic', 'South Atlantic', 'ocean', [[-20, -14], [2, -25], [-40, -30]]],
  ],
  indian: [['indian', 'Indian Ocean', 'reef', [[-12, 75], [8, 65], [-35, 80]]]],
  arctic: [['arctic', 'Arctic Ocean', 'icesea', [[83, 10]]]],
  southern: [['southern', 'Southern Ocean', 'icesea', [[-60, 20]]]],
  caspian: [['caspian', 'Caspian Sea', 'ocean', [[42, 50.5]]]],
};
const D2R = Math.PI / 180;
export const unit = (lat, lon) => [Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R), Math.cos(lat * D2R) * Math.cos(lon * D2R)];
export const SEAS = Object.entries(SEA_AREAS).flatMap(([part, list]) => list.map(([id, name, scene, at]) => ({ id, key: id, name, scene, sea: true, part, lat: at[0][0], lon: at[0][1], size: 900, points: at.map(p => unit(...p)) })));
SEAS.forEach((a, i) => { a.index = 1001 + i; }); // countries are 1-255

// Rough but good enough: which ocean is at a spot that is known to be sea.
const PANAMA = [[-105, 20], [-95, 16.5], [-90, 14], [-85.5, 11.5], [-82, 8.6], [-79.5, 9], [-77, 7.5]]; // the Pacific is south-west of this line
function oceanAt(lat, lon) {
  if (lat > 66) return 'arctic';
  if (lat < -55) return 'southern';
  if (lat > 36 && lat < 47.5 && lon > 46 && lon < 55) return 'caspian';
  if (lat > 30 && lon > -6 && lon < 45) return lat < 47 && !(lat > 43 && lon < 0) ? 'mediterranean' : 'atlantic';
  if (lon >= 20 && lon <= 147) return lat > 30 || lon > 120 && lat > -10 || lon > 104 && lat > -6 || lon > 99 && lat > 5 ? 'pacific' : 'indian';
  if (lon >= -100 && lon <= -77 && lat > 0 && lat < 20) { const i = Math.max(1, PANAMA.findIndex(p => p[0] >= lon)), [x0, y0] = PANAMA[i - 1], [x1, y1] = PANAMA[i]; return lat < y0 + (y1 - y0) * (lon - x0) / (x1 - x0) ? 'pacific' : 'atlantic'; }
  return (lat >= 0 && lon >= -100 && lon <= 20) || (lat < 0 && lon >= -70 && lon <= 20) ? 'atlantic' : 'pacific';
}
const seaOf = ocean => (ocean === 'mediterranean' ? 'atlantic' : ocean);
function seaAt(lat, lon) {
  const ocean = oceanAt(lat, lon), p = unit(lat, lon);
  if (ocean === 'mediterranean') return SEAS.find(a => a.id === 'mediterranean');
  let best = null, top = -2;
  for (const a of SEAS) if (a.part === ocean && a.id !== 'mediterranean') for (const q of a.points) { const d = p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; if (d > top) { top = d; best = a; } }
  return best;
}

// ---------- the world ----------
export const AREAS = [...SEAS]; // the countries join once the map is loaded
export const findArea = id => id && AREAS.find(a => a.id === id || a.key === id.toUpperCase());
// Names of countries by code, also before (or without) the map: "KE" -> "Kenya".
const regions = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
export const areaName = key => findArea(key)?.name || (regions && /^[A-Z]{2}$/.test(key) ? regions.of(key) : key);
export const isCountry = key => /^[A-Z]{2}$/.test(key);
// A country's flag ("KE" -> the flag of Kenya) as an emoji, drawn by the flag font in assets/fonts/. Seas have none.
export const flag = code => (isCountry(code || '') ? `<span class="flag" aria-hidden="true">${String.fromCodePoint(...[...code].map(c => 0x1f1a5 + c.charCodeAt(0)))}</span>` : '');

// The name inside a sentence: "in Kenya", but "in the Philippines" and "in the Caribbean Sea".
export const withThe = name => (/^(Philippines|Netherlands|Maldives|Bahamas|Seychelles|Gambia|United |Central African|Republic of|DR Congo|Isle of)/.test(name) || / (Islands|Republic|Territory)$/.test(name) || AREAS.some(a => a.sea && a.name === name) ? `the ${name}` : name);

// Loads the map and returns what the Earth needs to build itself from it.
export async function loadWorld() {
  const c = await loadCountries();
  for (const a of c.list) a.key = a.code;
  AREAS.unshift(...c.list);
  return {
    pixels: c.wide, W: c.W, H: c.H,
    landAt: (lat, lon) => { const a = c.solid(lat, lon); return a ? { land: a.part, id: a.index, ocean: null } : { land: null, id: 0, ocean: seaOf(oceanAt(lat, lon)) }; },
    seaIndex: (lat, lon) => seaAt(lat, lon)?.index || 0,
    areaAt: (lat, lon) => c.near(lat, lon) || seaAt(lat, lon),
  };
}
