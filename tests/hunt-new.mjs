// Bugs found in sound packs, the daily challenge and play-along lessons: one short check each, at phone size.
// Run with `node tests/hunt-new.mjs`; set CHROME_PATH to use a specific Chrome.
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
await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(8000);
const home = `http://127.0.0.1:${server.address().port}/`, open = async (q = p) => { await q.goto(home); await q.waitForFunction(() => window.cadencePacks && !document.querySelector('#load')); };
await open();
const go = v => p.evaluate(v => window.cadenceCore.go(v), v), label = () => p.evaluate(() => S.label || ''), press = q => p.evaluate(q => document.querySelector(q).click(), q);
const packs = async id => { await go('packs'); await p.waitForSelector('[data-beat]'); if (id) await press(`[data-pack="${id}"]`); };
// sound files wait at this gate (or fail) while it is shut, like a weak signal
let gate = null, open_ = null; const shut = () => { gate = new Promise(r => { open_ = r; }); }, lift = how => { gate = how ? Promise.resolve(how) : null; open_(how); }; // sounds load a few at a time, so a failure lasts for those still queued
await p.route('**/s/**', async r => { const how = gate && await gate; await (how === 'fail' ? r.abort() : r.continue()).catch(() => {}); });

// ---------- sound packs
const silent = [], lost = [];
for (const id of await p.evaluate(() => cadencePacks.IDS)) { await packs(id); const n = await p.$$eval('[data-beat]', b => b.length);
  for (let i = 0; i < n; i++) { await packs(id); await press(`[data-beat="${i}"]`); const ok = await p.waitForFunction(() => playing, null, { timeout: 4000 }).then(() => true, () => false); if (!ok) silent.push(id + ' ' + i);
    if (!await p.evaluate(() => { saveNow(); return JSON.parse(localStorage.getItem('cadence.v1')).v === 1; })) lost.push(id + ' ' + i); } }
check(!silent.length, 'every starter beat opens and plays ' + silent); check(!lost.length, 'every starter beat is still there after a reload ' + lost);
await p.waitForTimeout(400);
check(await p.evaluate(() => { const a = document.querySelector('#note').getBoundingClientRect(), b = document.querySelector('#undoT').getBoundingClientRect(); return a.bottom <= b.top + 1; }), 'the note about the beat sits above the Undo note, not under it');
// a fresh page, so no sound is loaded yet
await open(); await p.evaluate(() => { S = blank(4, 4, 100); S.label = 'Mine'; });
await packs('dub'); shut(); await press('[data-beat="0"]'); await p.waitForTimeout(60); await go('home'); lift(); await p.waitForTimeout(900);
check(await label() === 'Mine' && await p.evaluate(() => view_ === 'home' && !playing), 'leaving while a pack beat loads leaves you where you went');
await packs('flamenco'); shut(); await press('[data-beat="0"]'); await p.waitForTimeout(60); await press('[data-pack="kitchen"]'); lift(); await p.waitForTimeout(900);
check(await label() === 'Mine' && await p.isVisible('#packs'), 'so does switching to another pack while a beat loads');
await open(); await packs('brushes'); shut(); await press('[data-beat="1"]'); await p.waitForTimeout(60); lift('fail'); await p.waitForTimeout(500);
check(await p.isVisible('#packs') && (await p.textContent('#packMsg')).includes('couldn\'t be loaded'), 'a beat whose sounds can\'t be fetched says so instead of playing silence');
gate = null; await p.evaluate(() => { S.drumMute = true; setBus(); }); await packs('kitchen');
const drumGain = () => p.evaluate(() => bus.drums.gain.value); const inPack = await drumGain(); await go('home');
check(inPack === 1 && await drumGain() === 0, 'a pack\'s sounds are heard while the Studio\'s drums are muted, and the mute is back after');

// ---------- the daily challenge
await open();
await p.evaluate(() => { const d = cadenceChallenge.today(); localStorage.setItem('cadence.challenge', JSON.stringify({ done: { [d]: 1 } })); }); await open();
await p.evaluate(() => { S = blank(5, 4, 144); S.chal = cadenceChallenge.today(); S.lanes.lead.notes = [{ t: 0, d: 1, p: 65, v: 80 }]; stash(); });
await go('challenge'); await press('[data-chgo]'); await p.waitForTimeout(80);
check(await p.evaluate(() => S.lanes.lead.notes.length) === 1, 'Carry on keeps a finished challenge that has a tune and no drums');
await p.waitForFunction(() => !document.querySelector('#chalBtn').hidden); await press('#chalBtn'); await p.evaluate(() => history.back()); await p.waitForTimeout(150);
check(await p.isVisible('#studio') && !(await p.$('#chSheet')), 'the phone\'s Back button closes the checklist and stays in the Studio');
await press('#chalBtn'); await p.evaluate(() => { S = blank(4, 4, 100); }); await p.waitForTimeout(650);
check(!(await p.$('#chSheet')), 'the checklist goes when its beat is no longer open');
// the clock passes midnight with the app open
const tomorrow = () => p.evaluate(() => { const D = Date, off = 864e5; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; });
await go('home'); const was = await p.textContent('#chalToday'); await tomorrow(); await p.waitForTimeout(650);
check(await p.textContent('#chalToday') !== was, 'the title page moves on to the new challenge at midnight');
await open(); await go('challenge'); const d0 = await p.getAttribute('[data-chgo]', 'data-chgo'); await tomorrow(); await p.waitForTimeout(650);
check(+await p.getAttribute('[data-chgo]', 'data-chgo') === +d0 + 1, 'and so does an open Challenge screen');
await p.evaluate(() => localStorage.setItem('cadence.challenge', '{"done":[1,1,1]}')); await open(); await go('challenge');
check(!(await p.textContent('.chweek')).includes('done so far'), 'a damaged challenge record starts over instead of counting days nobody did');

// ---------- play-along lessons
await p.evaluate(() => localStorage.setItem('cadence.playalong', JSON.stringify({ step: { takefive: 'x', bossa: -2 }, best: { son: 'x' }, lag: 99 }))); await open(); await go('playalong');
await press('[data-pa="takefive"]'); await p.waitForTimeout(50);
check(!!(await p.$('#paTurn')) && await p.evaluate(() => cadencePlayalong.saved().lag <= .5), 'a damaged lesson record still lets the lesson open'); await p.evaluate(() => { cadencePlayalong.saved().lag = 0; });
await p.evaluate(() => { S.drumMute = true; setBus(); cadencePlayalong.open('takefive', 0); }); const g0 = await drumGain(); await press('#paTurn'); await p.waitForTimeout(100); await press('#paTurn'); const g1 = await drumGain(); await go('home');
check(g0 === 1 && g1 === 1 && await drumGain() === 0, 'the pads are heard before and after a turn while the Studio\'s drums are muted: ' + [g0, g1]);
// a turn whose clock the test holds. Everything is worked out from ctx.currentTime, so set it and look
await go('playalong'); await p.evaluate(() => { cadencePlayalong.open('takefive', 0); const c = window.cadenceCore.ctx; window.at = c.currentTime; window.lagNow = 0;
  Object.defineProperty(c, 'currentTime', { configurable: true, get: () => window.at }); Object.defineProperty(c, 'outputLatency', { configurable: true, get: () => window.lagNow }); });
await press('#paTurn'); await p.waitForFunction(() => cadenceLessons.player.pos() !== -1);
const seam = await p.evaluate(() => { const A = cadencePlayalong, s = A.state(), L = A.LIST[0], end = L.num + s.loops * A.len(L); window.at += (end + .05 - s.pos) * 60 / s.bpm; A.tap(0); return document.querySelector('#paSay').textContent; });
check(seam === '', 'tapping the next downbeat as the turn ends is not an extra tap: ' + seam);
await press('#paTurn'); await p.waitForTimeout(80); if (await p.evaluate(() => cadencePlayalong.state().mode) !== 'turn') await press('#paTurn'); await p.waitForFunction(() => cadenceLessons.player.pos() !== -1);
await p.evaluate(() => { const A = cadencePlayalong, s = A.state(), L = A.LIST[0]; window.lagNow = .4; window.at += (L.num + s.loops * A.len(L) - s.pos) * 60 / s.bpm + .2; }); await p.waitForTimeout(120);
const early = await p.evaluate(() => cadencePlayalong.state().mode); await p.evaluate(() => { window.at += .5; }); await p.waitForTimeout(120);
check(early === 'turn' && await p.evaluate(() => !!cadencePlayalong.state().res), 'with a slow speaker the turn waits until you have heard the end');
await p.evaluate(() => { delete window.cadenceCore.ctx.currentTime; delete window.cadenceCore.ctx.outputLatency; });
const back = await p.evaluate(() => { const A = cadencePlayalong, L = A.LIST[0], rows = A.rowsOf(L, L.steps[0]), T = A.len(L), taps = [], bpm = 118; A.saved().lag = .25;
  for (let k = 0; k < 4; k++) for (const n of rows[0].n) taps.push({ r: 0, b: L.num + k * T + n.w - .25 * bpm / 60, bpm }); const r = A.lagOf(taps, rows, T, 4, L.num); A.saved().lag = 0; return r; });
check(Math.abs(back + .25) < .03, 'back on the phone\'s own speaker, a lag fitted to a wireless one is spotted and can be undone: ' + back);
await open(); await go('playalong'); shut(); await press('[data-pa="son"]'); await press('#paTurn'); await p.waitForTimeout(500);
check((await p.textContent('#paWhere')).includes('Loading'), 'a turn waiting for its sounds says it is loading, not "Count in"');
lift('fail'); await p.waitForTimeout(400); check((await p.textContent('#note').catch(() => '')).includes('couldn\'t be loaded'), 'and says when the sounds can\'t be fetched');

gate = null; await open(); await p.evaluate(async () => { const s = blank(4, 4, 100); s.chal = 1; s.hits = [{ t: 0, k: s.drumRows[0], v: 90 }]; location.hash = '#p=' + await packPat(s); });
await p.waitForSelector('#askYes'); await p.click('#askYes'); await p.waitForSelector('#studio', { state: 'visible' });
check(await p.evaluate(() => S.hits.length === 1 && !S.chal), 'opening a friend\'s challenge beat from a link does not tick the challenge off for you');

check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close(); server.close();
console.log(failures.length ? `\n${failures.length} failed` : '\nAll good.');
process.exit(failures.length ? 1 : 0);
