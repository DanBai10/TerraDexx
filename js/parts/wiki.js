// Fetches a real photo and a short live summary from Wikipedia (CORS-enabled API).
import { PHOTO, ARTIST } from '../data/media.js';

const mem = new Map();
const KEY = 'terradex:wiki:v1:';

export async function wikiInfo(title) {
  if (mem.has(title)) return mem.get(title);
  try {
    const saved = JSON.parse(localStorage.getItem(KEY + title) || 'null');
    if (saved && Date.now() - saved.at < 7 * 864e5) { mem.set(title, saved); return saved; }
  } catch { /* ignore broken cache */ }
  const url = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', origin: '*', redirects: '1',
    prop: 'pageimages|extracts|info', piprop: 'thumbnail|name', pithumbsize: '1000',
    exintro: '1', explaintext: '1', exsentences: '3', inprop: 'url', titles: title,
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error('Wikipedia request failed: ' + res.status);
  const data = await res.json();
  const page = Object.values(data.query?.pages || {})[0];
  if (!page || page.missing !== undefined) throw new Error('Page not found: ' + title);
  const info = {
    at: Date.now(),
    image: page.thumbnail?.source || null,
    file: page.pageimage || null,
    extract: page.extract || '',
    url: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
  };
  mem.set(title, info);
  try { localStorage.setItem(KEY + title, JSON.stringify(info)); } catch { /* storage full */ }
  return info;
}

// Pictures, playable video versions and credits for files on Wikimedia Commons, in one request (kept for a week).
const noTrack = url => (url || '').replace(/[?&]utm_[^#]*/, '');
const plainText = html => new DOMParser().parseFromString(html || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
export async function commonsFiles(names) {
  const key = `terradex:commons:v2:${names.join('|')}`;
  try { const saved = JSON.parse(localStorage.getItem(key) || 'null'); if (saved && Date.now() - saved.at < 7 * 864e5) return saved.files; } catch { /* ignore broken cache */ }
  const res = await fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', origin: '*', titles: names.map(n => `File:${n}`).join('|'),
    prop: 'videoinfo', viprop: 'url|size|mime|derivatives|extmetadata', viurlwidth: '500', viextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
  }));
  if (!res.ok) throw new Error('Commons request failed: ' + res.status);
  const files = {};
  for (const p of Object.values((await res.json()).query?.pages || {})) {
    const v = p.videoinfo?.[0];
    if (!v) continue;
    const m = v.extmetadata || {}, video = !v.mime.startsWith('image/');
    files[p.title.replace(/^File:/, '')] = {
      video, thumb: noTrack(v.thumburl), page: v.descriptionurl, seconds: v.duration || 0,
      big: v.width > 1280 ? noTrack(v.thumburl).replace(/\/500px-/, '/1280px-') : noTrack(v.url),
      // small versions first (480p is plenty here): WebM, then the QuickTime one for older iPhones, and the original file last
      sources: video ? [...(v.derivatives || []).filter(d => d.transcodekey && d.height <= 480 && d.type?.startsWith('video/')).sort((a, b) => b.type.startsWith('video/webm') - a.type.startsWith('video/webm') || b.height - a.height).slice(0, 4), { src: v.url, type: v.mime.replace('application/ogg', 'video/ogg') }].map(d => ({ src: noTrack(d.src), type: d.type })) : [],
      artist: plainText(m.Artist?.value).slice(0, 80) || 'see link', licence: m.LicenseShortName?.value || 'see link', licenceUrl: m.LicenseUrl?.value || '',
    };
  }
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), files })); } catch { /* storage full */ }
  return files;
}

// The photo under the pixels: the fixed one from media.js, or Wikipedia's lead photo if an animal has none there (or it is gone).
export async function mainPhoto(a) {
  const name = PHOTO[a.id];
  const f = name && (await commonsFiles([name]).catch(() => ({})))[name];
  if (f) return { src: f.big, thumb: f.thumb, page: f.page, credit: `${ARTIST[a.id] || f.artist}, ${f.licence}` };
  const w = await wikiInfo(a.wiki);
  if (!w.image) throw new Error('No photo for ' + a.id);
  return { src: w.image, thumb: w.image, page: `https://en.wikipedia.org/wiki/File:${encodeURIComponent(w.file)}`, credit: 'see link for author & licence' };
}
