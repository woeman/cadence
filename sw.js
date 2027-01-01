// Cadence offline. The app's own files come from the network first, so a new version shows straight away, and from the
// cache when there is no signal. Sounds, art and fonts come from the cache first, so a song you have played before plays anywhere.
const SHELL = 'cadence-shell-1', MEDIA = 'cadence-media-1';
const FILES = ['./', 'css/app.css', 'sounds.js', 'samples808.js', 'songfile.js',
  'js/core.js', 'js/audio.js', 'js/play.js', 'js/grid.js', 'js/views.js', 'js/chords.js', 'js/arranger.js', 'js/trackfx.js', 'js/picker.js', 'js/livekeys.js', 'js/sampler.js', 'js/setup.js', 'js/video.js', 'js/aisongs.js', 'js/library.js', 'js/songs.js', 'js/export.js', 'js/songmode.js', 'js/home.js', 'js/groove.js', 'js/licks.js', 'js/boot.js',
  'lessons.js', 'tribute.js', 'worked.js', 'remix.js', 'prompt.js', 'playalonglist.js', 'playalong.js', 'humtrack.js', 'hum.js', 'challengelist.js', 'challenges.js', 'packs.js', 'diary.js', 'diary/index.json', 'diary/bots.json', 'art/labels/diary.svg', 'beats808.js', 'sandbox808.js', 'perform808.js', 'flip808.js', 'kit808.js', 'packs/dub.json', 'packs/flamenco.json', 'packs/brushes.json', 'packs/kitchen.json', 'art/labels/packs-dub.svg', 'art/labels/packs-flamenco.svg', 'art/labels/packs-brushes.svg', 'art/labels/packs-kitchen.svg', 'library.json', 'songs/ai/index.json',
  'manifest.webmanifest', 'vendor/lame.min.js', 'icons/icon-192.png', 'icons/icon-32.png', 'art/title.webp', 'art/splash/striker-spark-540.webp', 'art/textures/worn-paper-dark.webp'];
const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, STALE = 3 * 864e5;
const here = new URL('./', self.location).href;
const isMedia = u => FONTS.test(u) || (u.startsWith(here) && /^(s|art|icons)\//.test(u.slice(here.length)));
const boxOf = u => isMedia(u) ? MEDIA : SHELL;

self.addEventListener('install', e => e.waitUntil((async () => {
  await Promise.all(FILES.map(f => { const u = new URL(f, here).href; return get(u).catch(() => {}); }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('cadence-') && k !== SHELL && k !== MEDIA) await caches.delete(k);
  await self.clients.claim();
})()));

async function get(u) { // fetch, and keep a good answer
  const r = await fetch(u, { cache: 'no-cache', credentials: 'omit', mode: FONTS.test(u) ? 'cors' : 'same-origin' });
  if (r.status === 200) { const copy = r.clone(); try { await (await caches.open(boxOf(u))).put(u, copy); } catch (e) { /* no room: play on without keeping it */ } }
  return r;
}
// Whichever answers first: the network, or the kept copy once the network fails or has taken too long.
const soonest = (net, kept, ms) => Promise.race([net.then(r => r.ok ? r : kept, () => kept), new Promise(res => setTimeout(() => res(kept), ms))]);
// The app is many files that belong to one version. A page that opened from its kept copy gets the kept scripts and styles too,
// and one that came fresh from the network gives its scripts longer to arrive, so old and new files don't end up side by side.
const pages = new Map(); // page id: true when it opened from the kept copy
async function openPage(id) {
  const net = get(here), kept = await caches.match(here);
  if (!kept) return net;
  const r = await soonest(net, kept, 4000); // a weak signal should not hold the app up
  pages.set(id, r === kept); if (pages.size > 20) pages.delete(pages.keys().next().value);
  return r;
}
async function appFile(u, id) {
  const net = get(u), kept = await caches.match(u);
  if (!kept) return net;
  if (pages.has(id) && /\.(js|css)$/.test(u)) {
    if (!pages.get(id)) return soonest(net, kept, 20000);
    net.catch(() => {}); return kept;
  }
  return soonest(net, kept, 4000);
}
async function media(u, e) {
  const kept = await caches.match(u);
  if (!kept) return get(u);
  const age = Date.now() - Date.parse(kept.headers.get('date') || 0);
  if (!(age < STALE)) e.waitUntil(get(u).catch(() => {}));
  return kept;
}
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || q.headers.has('range')) return;
  let u = q.url.split('#')[0];
  if (!u.startsWith(here) && !FONTS.test(u)) return; // the song library and GitHub always go straight out
  if (q.mode === 'navigate') {
    const p = new URL(u).pathname; if (p !== new URL(here).pathname && !p.endsWith('/index.html')) return;
    e.respondWith(openPage(e.resultingClientId)); return;
  }
  e.respondWith(isMedia(u) ? media(u, e) : appFile(u, e.clientId));
});
// the page tells us what it loaded before we were running, so the first visit is enough to work offline
self.addEventListener('message', e => {
  if (!e.data || !Array.isArray(e.data.keep)) return;
  const list = e.data.keep.filter(u => typeof u === 'string' && (u.startsWith(here) || FONTS.test(u)));
  // three at a time, so a slow connection still has room for what the page itself is asking for
  e.waitUntil(Promise.all([0, 1, 2].map(async () => { for (let u; (u = list.shift());) if (!(await caches.match(u))) await get(u).catch(() => {}); })));
});
