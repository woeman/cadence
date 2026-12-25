// Opening Cadence on a slow phone: what loads, in what order, and how much memory the sounds hold. Counts, not stopwatches.
// Run with `node tests/phone-loading.mjs`; set CHROME_PATH to use a specific Chrome.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
// hold: sound requests wait until let go; lose: sound files that fail
let hold = false, lose = null, held = [], most = 0, asked = [];
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  if (path.startsWith('/s/')) {
    asked.push(path);
    if (hold) await new Promise(r => held.push(r));
    if (lose && lose.test(path)) { res.writeHead(503); res.end(); return; }
  }
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`, letGo = () => { hold = false; for (const r of held.splice(0)) r(); };
const failures = [], errors = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
async function phone() {
  const c = await browser.newContext({ viewport: { width: 360, height: 700 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage();
  // sound files being fetched or decoded at once
  await p.addInitScript(() => { let live = 0; window._most = 0; const f = window.fetch; window.fetch = (u, ...a) => { if (!/\.mp3$/.test(u)) return f(u, ...a); live++; _most = Math.max(_most, live); return f(u, ...a).finally(() => live--); }; });
  p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(15000); return p;
}
const quiet = p => p.waitForFunction(() => !document.querySelector('#load') && !Object.keys(PEND).length);
const names = (await readdir(join(root, 'songs/ai'))).filter(f => f !== 'index.json'), texts = await Promise.all(names.map(f => readFile(join(root, 'songs/ai', f), 'utf8')));

try {
  // the font server never answers and no sound arrives: the title page still paints and works
  let p = await phone(); hold = true;
  await p.route(/fonts\.(googleapis|gstatic)\.com/, () => {});
  await p.goto(url, { waitUntil: 'commit' });
  const up = await p.waitForFunction(() => window.cadenceRender && performance.getEntriesByName('first-contentful-paint').length, null, { timeout: 8000 }).then(() => true, () => false);
  check(up, 'the title page shows while the font server hangs');
  if (up) await p.tap('#mainGo');
  check(up && await p.isVisible('#studio'), 'the title page can be tapped before any sound has arrived');
  // Play with a hit on the grid whose sound is still on its way
  await p.evaluate(() => { S.hits.push({ t: 0, k: 'snare', v: 90 }); changed(); view(); }); await p.tap('#play'); await p.waitForTimeout(300);
  check(await p.evaluate(() => !playing && document.querySelector('#play').getAttribute('aria-busy') === 'true' && /Loading sounds/.test(document.querySelector('#note').textContent)), 'Play says it is loading and waits for the sounds');
  letGo(); check(await p.waitForFunction(() => playing && isReady(), null, { timeout: 8000 }).then(() => true, () => false), 'and starts by itself once they are in');
  await p.context().close();

  p = await phone(); asked = []; await p.goto(url); await quiet(p);
  check(asked.length <= 6, `a first visit fetches only the drums on the first screen (${asked.length} sound files)`);
  await p.tap('#mainGo'); asked = []; await p.tap('#tabs [data-t="piano"]'); await p.waitForTimeout(150); await quiet(p);
  check(await p.evaluate(() => { for (let q = LANES.piano.lo; q <= LANES.piano.hi; q++) if (noteFiles('piano', q, 88, 88).some(u => !BUF[u])) return false; return true; }) && asked.every(f => f.startsWith('/s/piano/')), 'opening the Piano tab brings the piano, and only the piano');

  // a sound that cannot load is named, not left out in silence
  lose = /\/s\/dr\/snare/; await p.evaluate(() => { for (const u of Object.keys(BUF)) if (/dr\/snare/.test(u)) delete BUF[u]; S.hits = [{ t: 0, k: 'snare', v: 90 }]; changed(); }); await p.tap('#play');
  check(await p.waitForFunction(() => /could not load/.test(document.querySelector('#note').textContent), null, { timeout: 4000 }).then(() => true, () => false), 'Play says so when a sound could not load');
  lose = null; await p.evaluate(() => { if (playing) stop(); });

  // every recording a song could pick is in before it plays: go through 24 passes of each song, at its own Feel and the loosest, and count the picks that miss
  let missed = 0, over = [], n = 0;
  for (const text of texts) {
    const r = await p.evaluate(async text => {
      const load = await cadenceRender.load(text); if (load.errors.length) return { err: load.errors.join() };
      let bad = 0, picks = 0; const was = want; want = u => { if (!BUF[u]) bad++; };
      for (const feel of [S.feel, 1]) { S.feel = feel; await ready(); const ev = events(), F = FEELS[S.fs] || FEELS.straight;
        for (let k = 0; k < 24; k++) ev.forEach((e, i) => { if (e.f == 'c') return; const v0 = e.f == 'n' ? e.n.v : e.h.v, v = feelAmt() ? hum(F, feelAmt() * 2, e.r, e.t, e.o, e.rk, i, k, spBeat(), v0)[1] : v0; picks++;
          if (e.f == 'd') { if (!USER[e.h.k] && e.h.k != 'k808' && !drumBuf(e.h.k, v)) bad++; return; }
          const I = INST[e.inst] || INST.piano; if (USER[e.inst] || !I.s) return; let set = I.s; if (I.vl) for (const [s, lo] of I.vl) if (v >= lo) set = s;
          for (const d of [0, ...((I.fx && I.fx.lay) || []).map(x => x[0])]) { const R = notes(set); let q = R[0]; for (const x of R) if (Math.abs(x - e.n.p - d) < Math.abs(q - e.n.p - d)) q = x; if (!noteBuf(set, q, v)) bad++; } }); }
      want = was;
      snap(); await new Promise(r => setTimeout(r, 300)); await ready(); // what opening a song from the shelf leaves behind: one step of Undo
      return { bad, picks };
    }, text);
    if (r.err) { check(false, 'a song opens: ' + r.err); continue; }
    missed += r.bad; n += r.picks;
    over.push(await p.evaluate(() => { const size = u => BUF[u] ? BUF[u].length * BUF[u].numberOfChannels * 4 : 0, sum = a => a.reduce((x, u) => x + size(u), 0);
      const kept = new Set([...songFiles(), ...screenFiles(), ...(hist.length ? songFiles(JSON.parse(hist.at(-1))) : [])]); return [sum(Object.keys(BUF)), sum([...kept]), songFiles().every(u => BUF[u])]; }));
  }
  check(n > 10000 && !missed, `no note or hit in ${texts.length} songs picks a recording that has not loaded (${missed} of ${n} missed)`);
  most = await p.evaluate(() => _most); check(most <= 8, `at most eight sound files load at once (${most})`);
  const cap = await p.evaluate(() => typeof MEMCAP == 'number' ? MEMCAP : 128 * 1048576);
  check(over.every(([all, kept]) => all <= Math.max(cap, kept) + 1e6), `decoded sounds stay under ${cap >> 20} MB, or what the open song itself needs (at most ${Math.max(...over.map(x => x[0])) >> 20} MB held after ${over.length} songs)`);
  check(over.every(x => x[2]), 'and nothing the open song plays is ever dropped');
  check(await p.evaluate(async () => { for (let i = 0; i < 4 && hist.length; i++) document.querySelector('#undo').click(); await ready(); return isReady(); }), 'going several songs back with Undo brings their sounds back');

  // trying sounds in the picker loads the notes it plays, not the whole instrument
  await p.evaluate(() => { S = blank(4, 4, 100); changed(); tab = 'piano'; go('studio'); }); await p.waitForTimeout(150); await quiet(p);
  await p.evaluate(() => pickSound('piano')); asked = []; await p.evaluate(() => document.querySelector('#sheet [data-snd="salgrand"]').click());
  await p.waitForFunction(() => PREVIEWS.length, null, { timeout: 8000 }); await quiet(p);
  const tried = asked.length, whole = await p.evaluate(() => instFiles('salgrand').length);
  check(tried && tried < whole / 3, `trying the largest piano fetches ${tried} files, not all ${whole}`);
  check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : ''));
} finally { letGo(); await browser.close(); server.closeAllConnections(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
