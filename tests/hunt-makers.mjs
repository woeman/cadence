// Checks for bugs found in the makers: groove, bass lick, remix, worked versions and the prompt builder.
// Run with `node tests/hunt-makers.mjs`; set CHROME_PATH to use a specific Chrome.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const failures = [], errors = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage();
await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
p.on('pageerror', e => errors.push(e.message));
await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));

{ // a chord struck again while the same chord still rang left two notes on top of each other in the piano roll
  const bad = await p.evaluate(() => { const out = { groove: 0, remix: 0 }, R = window.cadenceRemix;
    const over = S => S.sec.some(x => { const n = x.notes.piano.slice().sort((a, b) => a.p - b.p || a.t - b.t); return n.some((b, i) => i && n[i - 1].p == b.p && n[i - 1].t + n[i - 1].d > b.t + 1e-3); });
    let seed = 1; for (const [num, den] of [[2, 4], [4, 4], [5, 4], [7, 8], [11, 8]]) for (const style of ['funk', 'jazzfunk', 'latin', 'swing', 'soul', 'afro', 'neo']) for (let i = 0; i < 6; i++) if (over(window.cadenceGroove({ num, den, style, form: 'aaba', feel: i % 3, seed: seed++ }).S)) out.groove++;
    for (const t of R.TUNES) for (const s of [...t.styles, ...R.ODD]) for (const sd of [1, 2]) if (over(R.build(t.id, s, { seed: sd }).S)) out.remix++;
    return out; });
  check(!bad.groove && !bad.remix, `a chord stops where the same chord is struck again, in grooves and remixes (${JSON.stringify(bad)})`);
}

{ // two copies of a hit on one square: a tap cleared one and the square stayed lit
  const twice = await p.evaluate(() => window.cadenceWorked.LIST.flatMap(w => { const S = window.cadenceWorked.make(w.id).S; return S.sec.some(x => new Set(x.hits.map(h => h.k + h.t)).size < x.hits.length) || S.hits !== S.sec[0].hits ? [w.id] : []; }));
  check(!twice.length, 'worked versions put one hit on a square, so one tap clears it' + (twice.length ? ': ' + twice.join() : ''));
  const fast = await p.evaluate(() => cadenceWorked.LIST.filter(w => { const b = w.make().bpm; return !(b >= 30 && b <= 320); }).map(w => w.id));
  check(!fast.length, 'worked versions keep to tempos the app can play' + (fast.length ? ': ' + fast.join() : ''));
}

{ // "Mute my guitar" over a Wurlitzer, and "Mute my keys" over a muted guitar
  const bad = await p.evaluate(() => { const R = window.cadenceRemix, I = window.cadenceSounds.lib.I, out = new Set;
    for (const s of R.STYLES) for (let seed = 1; seed <= 25; seed++) { const S = R.build('ode', s.id, { seed, part: 'chords' }).S; if ((I[S.lanes.piano.inst].f == 'guitar') != (S.part == 'gtr')) out.add(s.id + ' ' + S.lanes.piano.inst + ' is my ' + S.part); }
    return [...out]; });
  check(!bad.length, 'practising the chords of a remix names the instrument this take uses' + (bad.length ? ': ' + bad.join(', ') : ''));
}

{ // the note named sounds the remix does not use
  const bad = await p.evaluate(() => { const R = window.cadenceRemix, C = window.cadenceCore, out = new Set;
    for (const s of R.STYLES) for (let seed = 1; seed <= 25; seed++) { const S = R.build('air', s.id, { seed }).S; for (const [k, x] of [['bass', s.bass], ['piano', s.harm]]) if (x && S.lanes[k].inst != x.snd[0] && !S.why.includes(C.instName(S.lanes[k].inst))) out.add(s.id + ' ' + S.lanes[k].inst);
      if (S.why.length >= 900 || !/Tap Spin again/.test(S.why)) out.add(s.id + ' note cut short'); if (/half speed/.test(S.why)) out.add(s.id + ' says half speed'); }
    return [...out]; });
  check(!bad.length, 'the note on a remix names the bass and chord sounds it really plays' + (bad.length ? ': ' + bad.join(', ') : ''));
}

{ // a remix still loading its sounds replaced whatever you had moved on to
  await p.route('**/s/**', async r => { await new Promise(f => setTimeout(f, 300)); r.continue().catch(() => {}); });
  await p.evaluate(() => { window.__opened = 0; const o = window.cadenceCore.openBeat; window.cadenceCore.openBeat = (...a) => { window.__opened++; return o(...a); }; const l = window.cadenceCore.loadSong; window.cadenceCore.loadSong = async (...a) => { const r = await l(...a); setTimeout(() => window.__loaded = (window.__loaded || 0) + 1, 50); return r; }; });
  await p.click('#home [data-go="makers"]'); await p.click('#makers [data-go="remix"]'); await p.click('#rmxTab [data-tab="own"]');
  await p.click('#remix [data-t="habanera"][data-s="dub"]'); await p.click('.hback[data-go=home]');
  await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="newbeat"]')); await p.click('#nbGo'); await p.waitForSelector('#studio', { state: 'visible' });
  await p.waitForFunction(() => window.__loaded == 1, null, { timeout: 20000 });
  check(await p.evaluate(() => !window.__opened && !window.cadenceCore.song().remix), 'leaving the Remix maker while a remix loads keeps the beat you went on to');
  await p.click('#homeBtn'); await p.click('#home [data-go="makers"]'); await p.click('#makers [data-go="remix"]'); await p.click('#rmxTab [data-tab="own"]');
  await p.click('#remix [data-t="ode"][data-s="bossa"]'); await p.click('#remix [data-t="ode"][data-s="afrobeat"]');
  await p.waitForFunction(() => window.__loaded == 3, null, { timeout: 20000 });
  check(await p.evaluate(() => window.__opened == 1 && window.cadenceCore.song().remix.style == 'afrobeat'), 'tapping two remixes in a row opens the last one, once');
  await p.unroute('**/s/**');
}

{ // "Brisk" in 7/8 asked the AI for 125 to 150 eighth notes a minute, which is ballad slow
  const t = await p.evaluate(() => { const P = window.cadencePrompt, at = (meter, tempo) => +P.idea(Object.assign({}, P.DEF, { meter, tempo })).match(/about (\d+)/)[1]; return ['slow', 'medium', 'brisk', 'fast'].map(x => [at('4/4', x), at('7/8', x)]); });
  check(t.every(([q, e]) => e > q * 1.6 && e <= 320), `the prompt's speeds are as fast in 7/8 as in 4/4 (${t.map(x => x.join(' and ')).join(', ')})`);
}

{ // "Why it works" pointed at a kick with the drums off, and at roots that are not there
  const bad = await p.evaluate(() => { const out = new Set; let seed = 1;
    for (const [num, den] of [[4, 4], [3, 4], [7, 8]]) for (const style of ['funk', 'rock', 'soul', 'reggae', 'latin', 'walk']) for (const drums of [true, false]) for (const bars of [1, 2]) for (let i = 0; i < 8; i++) {
      const g = window.cadenceLick({ num, den, style, drums, bars, changes: 'two', seed: seed++ }), sb = g.S.spb;
      if (!drums && /kick|rim/.test(g.why)) out.add(style + ' names drums that are off');
      if (/each chord starts on its root/.test(g.why) && g.harm.some((c, k) => { const n = g.notes.find(n => n.s >= c.t * sb - 1e-6 && n.role != 'ghost'); return !n || n.p % 12 != c.pc; })) out.add(style + ' names a root that is not played');
      if (den == 8 && /One note a beat/.test(g.why)) out.add('one note a beat in 7/8'); }
    return [...out]; });
  check(!bad.length, 'Why it works on a bass line only says what the line and band do' + (bad.length ? ': ' + bad.join(', ') : ''));
}

check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join('; ') : ''));
await browser.close(); server.close();
console.log(failures.length ? `\n${failures.length} failed` : '\nAll passed');
process.exit(failures.length ? 1 : 0);
