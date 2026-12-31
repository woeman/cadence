// Playing on a slower phone: notes stay on time while the page is busy, edits are heard at once, and nothing piles up.
// Run with `node tests/phone-playback.mjs`; set CHROME_PATH to use a specific Chrome.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const failures = [], errors = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const c = await browser.newContext({ viewport: { width: 360, height: 700 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p);
p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(8000);
await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="newbeat"]')); await p.click('#nbGo'); await p.waitForSelector('#studio', { state: 'visible' });

await p.evaluate(() => {
  // what the scheduler lays down: [id, song time in seconds, seconds of warning it had]
  window.LOG = []; for (const f of ['playNote', 'playDrum']) { const go = window[f]; window[f] = (...a) => { if (AHD_) { const w = a[f == 'playNote' ? 2 : 1]; LOG.push([a[f == 'playNote' ? 1 : 0], w - t0, w - ctx.currentTime, w]); } return go(...a); }; }
  window.jam = ms => { const e = performance.now() + ms; while (performance.now() < e); }; window.wait = ms => new Promise(r => setTimeout(r, ms));
  window.open_ = async o => { if (playing) stop(); await wait(50); S = songify(Object.assign(blank(4, 4, 120), { click: false }, o)); setBus(); changed(); tab = 'drums'; tabs(); sync(); await ready(); await wait(100); LOG.length = 0; };
  window.eighths = Array.from({ length: 16 }, (_, i) => ({ t: i / 2, k: 'chh', v: 80 }));
  // hits that will sound, or have: laid down and not taken back. A source taken back leaves AHD
  window.ahead = () => AHD.map(x => x[1]).filter(w => w > ctx.currentTime).sort((a, b) => a - b);
});
let r = await p.evaluate(async () => { await open_({ hits: eighths }); start(); await wait(300); LOG.length = 0; for (let i = 0; i < 4; i++) { jam(380); await wait(120); } stop(); return [LOG.length, Math.min(...LOG.map(x => x[2]))]; });
check(r[0] > 4 && r[1] >= 0, `a page busy for a third of a second at a time drops or delays no notes (least warning ${Math.round(r[1] * 1000)} ms)`);
r = await p.evaluate(async () => { await open_({ hits: eighths }); start(); await wait(300); LOG.length = 0; setBpm(200); const n = ctx.currentTime; jam(300); await wait(200); const t = [...new Set(LOG.map(x => +x[3].toFixed(3)))].sort((a, b) => a - b); stop(); return [t[0] - n, ...t.slice(1).map((x, i) => x - t[i])].map(x => Math.round(x * 1000)); });
check(r.length > 3 && Math.max(...r) < 160, 'a tempo change with a slow redraw after it skips no notes (ms between them: ' + r + ')');
r = await p.evaluate(async () => { await open_({ hits: eighths }); start(); await wait(330); const was = ahead()[0]; let at; retime(() => { jam(320); at = ctx.currentTime; }); const next = ahead()[0]; stop(); return [was, at, next]; });
check(r[0] < r[1] && r[2] > r[0] + .2, 'a slow undo or section change does not play the notes that sounded meanwhile twice');
r = await p.evaluate(async () => { await open_({ hits: eighths }); start(1); const a = t0, n0 = ctx.currentTime; retime(() => { S.bpm = 90; }); const b = t0; stop(); return [a, b, n0]; });
check(r[0] === r[1] && r[1] > r[2] + .9, 'a tempo change in the count-in leaves the count-in where it was');
r = await p.evaluate(async () => { await open_({ hits: eighths }); start(); await wait(400); const n = Math.ceil((ctx.currentTime + .28 - t0) / .5 * 2) / 2, w = t0 + n * .5 - 0, slot = Math.round((n % 8) * 4) / 4;
  const h = { t: slot + .25, k: 'chh', v: 80 }, wh = w + .125; S.hits = S.hits.concat(h); changed(); await wait(60); const got = ahead().some(x => Math.abs(x - wh) < .002); S.hits = S.hits.filter(x => x !== h); changed(); await wait(170); const gone = !ahead().some(x => Math.abs(x - wh) < .002); const all = ahead(), dbl = all.some((x, i) => i && x - all[i - 1] < .01); stop(); return [got, gone, dbl]; });
check(r[0] && r[1] && !r[2], 'a hit added or taken out while playing is heard on this pass, not the next: ' + r);
r = await p.evaluate(async () => { await open_({ hits: eighths, drumRows: ['chh'] }); start(); await wait(300); const n = EDITS; await ensure(drumFiles('st_snare')); return EDITS > n; });
check(r, 'a sound that arrives while playing joins the notes already laid down');
r = await p.evaluate(async () => { await open_({ bpm: 300, hits: eighths.flatMap(h => [h, { ...h, t: h.t + .25 }]), lanes: { ...blank(4, 4, 100).lanes, piano: { inst: 'piano', vol: .8, mute: false, notes: eighths.map(h => ({ t: h.t, d: .4, p: 60, v: 80 })) } } });
  start(); let most = 0; for (let i = 0; i < 50; i++) { await wait(100); most = Math.max(most, AHD.length + RING.length); } stop(); return [most, AHD.length, RING.length]; });
check(r[0] < 200 && !r[1] && !r[2], 'finished notes are let go, so their audio nodes are freed: ' + r);
r = await p.evaluate(async () => { await open_({ bpm: 60, fx: { bass: { sc: 1 } }, hits: [1, 2, 3].map(t => ({ t, k: 'kick', v: 100 })) }); start(); await wait(700); stop(); let low = 1; for (let i = 0; i < 30; i++) { await wait(20); low = Math.min(low, FXN.bass.duck.gain.value); } return low; });
check(r > .95, 'after Stop the pump does not dip for a kick that never came: ' + r);

// with a clock of our own, two passes of heavy songs: the notes laid down must be exactly those of the plain way, which looks at every note of the song on every tick
r = await p.evaluate(() => { stop(); let clock = 10; Object.defineProperty(ctx, 'currentTime', { get: () => clock, configurable: true }); const out = [], made = { n: 0, t: 0 }, ev = events;
  let L = []; playNote = (i, p, w, d, v) => L.push(['n', i, p, w.toFixed(5), d.toFixed(5), v].join()); playDrum = (k, w, v) => L.push(['d', k, w.toFixed(5), v].join()); clickAt = (w, a) => L.push(['c', w.toFixed(5), a].join()); duck = fxApply = checkAwards = () => {};
  const go = full => { L = []; events = full ? () => ev() : (a, b) => { const x = ev(a, b); made.n += x.length; made.t++; return x; }; clock = 10; start(); clearInterval(timer); const T = Math.min(200, plen() * spBeat() * 2.1); playUntil = t0 + T; for (; clock < 10 + T; clock += .05) tick(); stop(); playUntil = Infinity; return L.sort().join('\n'); };
  const W = (id, o) => Object.assign(dup(cadenceWorked.make(id).S), { songPlay: true }, o);
  for (const [n, s] of [['long form', W('sf54', { bpm: 320, feel: .8, fs: 'dilla', click: true, poly: { st_kick: 3, st_chh: 7 }, order: [...'ABCDEFGABCDEFGABCDEFGABCDEFGABCD'] })], ['one section', W('oj98', { songPlay: false, feel: 1, fs: 'jazzfunk', click: true })], ['on the grid', W('fe158', { feel: 0 })],
    ['chance and sit-outs', (() => { const s = W('hb78'); for (const x of s.sec) x.hits.forEach((h, i) => { if (i % 3 == 0) h.c = .5; }); s.omute = s.order.map((_, i) => ['', 'd', 'pb', 'l'][i % 4]); s.lanes.piano.mute = true; return s; })()]]) {
    S = songify(s); const a = go(true); made.n = made.t = 0; const b = go(false), c = L.length; out.push([n, a === b, c, ev().length, Math.round(made.n / made.t)]); }
  delete ctx.currentTime; return out; });
for (const [n, ok, c, all, per] of r) check(ok && c > 100 && per < all, `${n}: the same ${c} notes at the same times, looking at ${per} of ${all} a tick`);
check(!errors.length, 'no page errors' + errors.map(e => '; ' + e).join(''));
await browser.close(); server.close();
if (failures.length) { console.log('\n' + failures.length + ' failed'); process.exit(1); }
console.log('\nAll checks passed');
