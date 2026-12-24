// The time and date anywhere on the Earth. timeIn(area) works them out, createClock() shows them on the home page.
// The time zone rules (summer time too) come from the browser; this file only knows which zone each country uses.
import { PixelGrid } from './pixel.js';
import { flag, areaName } from './areas.js';
import { esc } from './ui.js';

// Zone names by part of the world. Countries with several times use the capital's.
const ZONES = Object.entries({
  Africa: 'DZ:Algiers TN:Tunis LY:Tripoli EG:Cairo MA:Casablanca EH:El_Aaiun MR:Nouakchott ML:Bamako NE:Niamey TD:Ndjamena SD:Khartoum ER:Asmera DJ:Djibouti SO:Mogadishu SN:Dakar GM:Banjul GW:Bissau GN:Conakry SL:Freetown LR:Monrovia CI:Abidjan BF:Ouagadougou GH:Accra TG:Lome BJ:Porto-Novo NG:Lagos CF:Bangui SS:Juba ET:Addis_Ababa KE:Nairobi TZ:Dar_es_Salaam UG:Kampala RW:Kigali BI:Bujumbura MW:Blantyre ZM:Lusaka ZW:Harare MZ:Maputo BW:Gaborone NA:Windhoek ZA:Johannesburg SZ:Mbabane LS:Maseru AO:Luanda CM:Douala GA:Libreville CG:Brazzaville GQ:Malabo ST:Sao_Tome CD:Kinshasa',
  Indian: 'MG:Antananarivo KM:Comoro MU:Mauritius SC:Mahe IO:Chagos TF:Kerguelen HM:Kerguelen MV:Maldives',
  Atlantic: 'CV:Cape_Verde SH:St_Helena IS:Reykjavik FO:Faeroe BM:Bermuda FK:Stanley GS:South_Georgia',
  Europe: 'FR:Paris AD:Andorra MC:Monaco IT:Rome VA:Vatican SM:San_Marino MT:Malta DE:Berlin NL:Amsterdam BE:Brussels LU:Luxembourg GB:London IE:Dublin IM:Isle_of_Man GG:Guernsey JE:Jersey PL:Warsaw CZ:Prague SK:Bratislava HU:Budapest SI:Ljubljana HR:Zagreb BA:Sarajevo RS:Belgrade XK:Belgrade ME:Podgorica AL:Tirane MK:Skopje GR:Athens BG:Sofia RO:Bucharest MD:Chisinau BY:Minsk LT:Vilnius LV:Riga EE:Tallinn DK:Copenhagen CH:Zurich LI:Vaduz AT:Vienna NO:Oslo SE:Stockholm FI:Helsinki AX:Mariehamn TR:Istanbul ES:Madrid PT:Lisbon UA:Kiev RU:Moscow',
  Asia: 'SA:Riyadh YE:Aden OM:Muscat AE:Dubai QA:Qatar BH:Bahrain KW:Kuwait IQ:Baghdad JO:Amman IL:Jerusalem PS:Gaza SY:Damascus IR:Tehran TM:Ashgabat UZ:Tashkent AF:Kabul PK:Karachi CY:Nicosia LB:Beirut IN:Calcutta BD:Dhaka KP:Pyongyang KR:Seoul JP:Tokyo GE:Tbilisi AM:Yerevan AZ:Baku TJ:Dushanbe KG:Bishkek NP:Katmandu BT:Thimphu KZ:Almaty HK:Hong_Kong MO:Macau TW:Taipei LK:Colombo MM:Rangoon TH:Bangkok LA:Vientiane VN:Saigon KH:Phnom_Penh MY:Kuala_Lumpur SG:Singapore BN:Brunei PH:Manila TL:Dili MN:Ulaanbaatar CN:Shanghai ID:Jakarta',
  America: 'PM:Miquelon GT:Guatemala BZ:Belize HN:Tegucigalpa SV:El_Salvador NI:Managua CR:Costa_Rica PA:Panama CU:Havana JM:Jamaica HT:Port-au-Prince DO:Santo_Domingo PR:Puerto_Rico BS:Nassau TC:Grand_Turk KY:Cayman VI:St_Thomas VG:Tortola AI:Anguilla SX:Lower_Princes MF:Marigot BL:St_Barthelemy KN:St_Kitts AG:Antigua MS:Montserrat DM:Dominica LC:St_Lucia VC:St_Vincent BB:Barbados GD:Grenada TT:Port_of_Spain AW:Aruba CW:Curacao CO:Bogota VE:Caracas GY:Guyana SR:Paramaribo GF:Cayenne PE:Lima BO:La_Paz PY:Asuncion AR:Buenos_Aires UY:Montevideo CA:Toronto GL:Godthab US:New_York MX:Mexico_City BR:Sao_Paulo EC:Guayaquil CL:Santiago',
  Australia: 'AU:Sydney',
  Pacific: 'SB:Guadalcanal VU:Efate NC:Noumea FJ:Fiji WS:Apia AS:Pago_Pago TO:Tongatapu WF:Wallis NU:Niue CK:Rarotonga PN:Pitcairn TV:Funafuti NR:Nauru MH:Kwajalein PW:Palau GU:Guam MP:Saipan NF:Norfolk NZ:Auckland PG:Port_Moresby PF:Tahiti KI:Tarawa FM:Ponape',
}).reduce((all, [part, list]) => { for (const c of list.split(' ')) all[c.slice(0, 2)] = `${part}/${c.slice(3)}`; return all; }, {});
// Countries with more than one time: whose time this is, and where that city is (for day or night).
const CAPITAL = {
  US: ['Washington, D.C.', 39, -77], CA: ['Ottawa', 45, -76], MX: ['Mexico City', 19, -99], BR: ['Brasília', -16, -48], CL: ['Santiago', -33, -71], EC: ['Quito', 0, -78], GL: ['Nuuk', 64, -52],
  RU: ['Moscow', 56, 38], ES: ['Madrid', 40, -4], PT: ['Lisbon', 39, -9], MN: ['Ulaanbaatar', 48, 107], ID: ['Jakarta', -6, 107], CD: ['Kinshasa', -4, 15], AU: ['Canberra', -35, 149],
  NZ: ['Wellington', -41, 175], PG: ['Port Moresby', -9, 147], PF: ['Tahiti', -18, -150], KI: ['Tarawa', 1, 173], FM: ['Palikir', 7, 158],
};

const MIN = 60000, hour12 = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 !== false; // 3 PM or 15:00, as on the visitor's device
const formats = {};
function offsetOf(zone, now) { // minutes ahead of world time (UTC)
  const f = formats[zone] ||= new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
  const p = Object.fromEntries(f.formatToParts(now).map(x => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(now / MIN) * MIN) / MIN);
}
// How high the sun is, in degrees (below 0 = night). Good to about a degree, so polar day and night are right too.
function sunHeight(lat, lon, now) {
  const r = Math.PI / 180, day = (now - Date.UTC(now.getUTCFullYear(), 0, 1)) / 864e5, tilt = -23.44 * Math.cos(2 * Math.PI / 365 * (day + 10)) * r;
  const turn = ((now.getUTCHours() + now.getUTCMinutes() / 60 - 12) * 15 + lon) * r;
  return Math.asin(Math.sin(lat * r) * Math.sin(tilt) + Math.cos(lat * r) * Math.cos(tilt) * Math.cos(turn)) / r;
}

// area: a country or sea from areas.js, or null for the visitor's own time (never their location: that would need asking).
export function timeIn(area, now = new Date()) {
  const mine = -now.getTimezoneOffset(), zone = area && !area.sea && ZONES[area.code], cap = area && CAPITAL[area.code];
  const none = area?.code === 'AQ', offset = !area || none ? mine : area.sea ? Math.round(area.lon / 15) * 60 : zone ? offsetOf(zone, now) : Math.round(area.lon / 15) * 60;
  const there = new Date(+now + offset * MIN), get = (k, v) => (formats[k] ||= new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', [k]: v })).format(there), h = there.getUTCHours(), m = there.getUTCMinutes();
  const gap = Math.abs(offset - mine), gh = Math.floor(gap / 60), gm = gap % 60, far = [gh && `${gh} hour${gh === 1 ? '' : 's'}`, gm && `${gm} min`].filter(Boolean).join(' ');
  return {
    h, m, none, about: !!area && !none && !zone, // about: a sea has no clock of its own, so it goes by the sun
    time: none ? '--:--' : `${hour12 ? h % 12 || 12 : String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, half: hour12 && !none ? (h < 12 ? 'AM' : 'PM') : '',
    weekday: get('weekday', 'long'), day: get('day', 'numeric'), month: get('month', 'long'), year: get('year', 'numeric'),
    sun: area ? sunHeight(cap?.[1] ?? area.lat, cap?.[2] ?? area.lon, now) : 75 * Math.sin((h + m / 60 - 6) / 12 * Math.PI),
    note: !area ? '' : none ? 'Each base keeps its own time' : `${cap ? `${cap[0]} · ` : ''}${gap ? `${far} ${offset > mine ? 'ahead of' : 'behind'} you` : 'Same time as you'}`,
  };
}
// Where the visitor's clock is set: "Malaysia". It comes from the time zone of their device, so nobody has to share their location.
const home = (() => {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '', find = same => Object.keys(ZONES).find(c => same(ZONES[c]));
  const plain = z => { try { return new Intl.DateTimeFormat('en', { timeZone: z }).resolvedOptions().timeZone; } catch { return ''; } };
  const code = zone.includes('/') && !zone.startsWith('Etc/') ? find(z => z === zone) || find(z => plain(z) === zone) : null; // some places have two names, like Calcutta and Kolkata
  return { code, name: code ? areaName(code) : zone.includes('/') && !zone.startsWith('Etc/') ? zone.split('/').pop().replace(/_/g, ' ') : '' }; // a zone that is not in the table: its city
})();
// One short piece for labels: "☀️ 3:42 PM".
export const shortTime = area => { const t = timeIn(area); return t.none ? '' : `${t.sun > -1 ? '☀️' : '🌙'} ${t.about ? 'about ' : ''}${t.time}${t.half ? ` ${t.half}` : ''}`; };
export const longTime = area => { const t = timeIn(area), s = shortTime(area); return `${s ? `${s} · ` : ''}${t.weekday} ${t.day} ${t.month}`; };

// ---------- the picture on the clock ----------
function drawSky(cv, t) { // a little window: the sun and moon cross it, and the colours follow the real height of the sun
  const w = 112, h = 40, g = new PixelGrid(w, h), at = t.h + t.m / 60, light = t.sun > 8 ? 'day' : t.sun > -7 ? 'low' : 'night';
  const sky = { day: ['#4fa8e4', '#79c1ee', '#a9dbf4', '#d3eef8'], low: ['#4b4a8c', '#a85f94', '#ee8a6c', '#fbc777'], night: ['#0a1530', '#101f45', '#182d5c', '#234075'] }[light];
  sky.forEach((c, i) => g.rect(0, i * 9, w, 10, c));
  if (light !== 'day') for (let i = 0; i < (light === 'night' ? 26 : 7); i++) g.set((i * 41 + 7) % w, (i * 17 + 3) % 24, i % 3 ? '#cfe0f7' : '#ffffff');
  const up = t.sun > -1, p = up ? Math.min(0.95, Math.max(0.05, (at - 5) / 14)) : ((at + 6) % 24) / 12, x = 8 + p * (w - 16), y = up ? Math.max(9, 30 - Math.max(0, t.sun) * 0.45) : 24 - Math.sin(Math.min(1, p) * Math.PI) * 14;
  if (light === 'day') for (const [cx, cy] of [[22, 11], [84, 17]]) { g.rect(cx, cy, 15, 3, '#ffffff'); g.rect(cx + 3, cy - 2, 7, 2, '#ffffff'); }
  if (up) { g.circle(x, y, 7.5, light === 'low' ? '#ffd08a' : '#fff0ae'); g.circle(x, y, 5.6, light === 'low' ? '#ff9d4a' : '#ffd43f'); } else { g.circle(x, y, 6, '#fdf3cf'); g.circle(x + 3, y - 2, 5, sky[1]); }
  const [far, near] = { day: ['#8ccb8d', '#5daa52'], low: ['#7d5f7e', '#4f4a63'], night: ['#1d3f55', '#15303f'] }[light];
  g.ellipse(26, 42, 34, 10, far); g.ellipse(86, 43, 40, 13, far); g.ellipse(56, 45, 74, 10, near);
  const s = g.toCanvas(); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(s, 0, 0);
}
// el: an empty element. show(area) switches to a country or sea; show(null) goes back to your own time.
export function createClock(el) {
  let area = null, last = '';
  function render() {
    const t = timeIn(area), key = `${area?.id}|${t.time}${t.half}|${t.day}`;
    if (key === last) return;
    last = key;
    el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="ck-name">${area ? flag(area.code) + esc(area.name) : `${flag(home.code)}Your time${home.name ? ` · ${esc(home.name)}` : ''}`}</div>
      <div class="ck-time">${t.about ? '<small>about</small>' : ''}${t.time.replace(':', '<i>:</i>')}${t.half ? `<small>${t.half}</small>` : ''}</div>
      <div class="ck-date">${t.weekday} ${t.day} ${t.month} ${t.year}</div><div class="ck-note">${esc(t.note)}</div>`;
    drawSky(el.firstChild, t);
  }
  render();
  setInterval(render, 1000);
  return { show(to) { if (to !== area) { area = to; render(); } } };
}
