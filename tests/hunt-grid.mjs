// Bugs found by playing with the drum grid and the piano rolls: one short check each, at phone size.
// Run with `node tests/hunt-grid.mjs`; set CHROME_PATH to use a specific Chrome.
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
await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="newbeat"]')); await p.click('#nbGo'); await p.waitForSelector('#studio', { state: 'visible' });

// a clean 4/4 beat on one tab, with some notes or hits already in it
const beat = (t, items = [], o = {}) => p.evaluate(([t, items, o]) => { selMode(false); S = Object.assign(blank(4, 4, 100), o); if (t == 'drums' || t == 'sampler') S.hits = items; else S.lanes[t].notes = items; stash(); hist.length = histSong.length = 0; tab = t; tabs(); sync(); changed(); }, [t, items, o]);
// a point on the grid: beats across, rows down from the first row in sight
const at = (t, row) => p.evaluate(([t, row]) => { const g = grids[0], R = g.c.getBoundingClientRect(), top = Math.ceil(Math.max(0, g.sc.getBoundingClientRect().top - R.top) / g.rh); return [R.left + t * S.spb * g.cw, R.top + (top + row + .5) * g.rh]; }, [t, row]);
const tap = async (t, row) => { await p.touchscreen.tap(...await at(t, row)); await p.waitForTimeout(40); };
const finger = async (from, to, hold = 0) => {
  const go = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  await go('touchStart', [{ x: from[0], y: from[1], id: 1 }]); if (hold) await p.waitForTimeout(hold);
  for (let i = 1; i <= 6; i++) { await go('touchMove', [{ x: from[0] + (to[0] - from[0]) * i / 6, y: from[1] + (to[1] - from[1]) * i / 6, id: 1 }]); await p.waitForTimeout(16); }
  await go('touchEnd', []); await p.waitForTimeout(60);
};
const slide = (q, v) => p.evaluate(([q, v]) => { const r = document.querySelector(q); r.value = v; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); }, [q, v]);
const lane = k => p.evaluate(k => S.lanes[k].notes.map(n => [n.t, n.d, n.p]), k), hits = () => p.evaluate(() => S.hits.map(h => [h.t, h.k]));
const press = q => p.evaluate(q => document.querySelector(q).click(), q);

await beat('drums', [{ t: .25, k: 'chh', v: 90 }]); await tap(.35, 0);
check(same(await hits(), []), 'tapping a hit that sits between the steps removes it');
await beat('lead', [{ t: 1.13, d: .7, p: 77, v: 80 }]); await p.touchscreen.tap(...await p.evaluate(() => { const g = grids[0], R = g.c.getBoundingClientRect(); return [R.left + 1.3 * 68, R.top + 11.5 * 26]; }));
check(same(await lane('lead'), []), 'tapping a freely recorded note removes it');
await beat('piano'); await tap(.2, 4);
check((await lane('piano')).length === 1 && !(await p.$('.empty')), 'the "Nothing here yet" hint goes once there is a note');
await beat('piano', [], { num: 7, den: 8, group: [2, 2, 3], bars: 1 }); await press('#len [data-n="8"]'); await p.evaluate(() => { grids[0].sc.scrollLeft = 999; }); await tap(6.1, 4); await press('#len [data-n="2"]');
check((await lane('piano')).map(n => n[0] + n[1]).join() === '7', 'a long note added near the end stops at the end of the bar');
await beat('bass', [{ t: 0, d: 1, p: 40, v: 80 }], { why: 'It walks.' }); await press('#clrTrack');
check(!(await p.$('#why')), 'Clear track takes the bass line\'s "Why it works" note with it');
await beat('bass', [{ t: 0, d: 1, p: 40, v: 80 }]); await press('#clrTrack'); await p.waitForSelector('#undoT.on'); await tap(1.2, 3);
await press('#undoT button'); check(same((await lane('bass')).map(n => n[2]), [40]), 'the Undo note brings the track back even after another edit');
await beat('bass', [{ t: 0, d: 1, p: 40, v: 80 }]); await press('#clrTrack'); await p.waitForSelector('#undoT.on'); await press('#undo');
check(!(await p.$('#undoT.on')), 'the Undo note goes once Undo has already taken it back');
await beat('bass', [{ t: 0, d: 1, p: 40, v: 80 }]); await press('#clrTrack'); await p.waitForSelector('#undoT.on'); await press('#undoT button');
check((await lane('bass')).length === 1 && !(await p.$('#undoT.on')), 'and on its own it still brings the track back');
await beat('drums', [{ t: 0, k: 'chh', v: 90 }]); await tap(.2, 1); await p.click('#selBtn'); await p.click('#selB [data-b="0"]'); await p.click('#undo');
check(await p.isEnabled('#selCopy') && await p.evaluate(() => selItems().length) === 1, 'a picked bar stays selected after Undo');
await beat('drums'); await tap(.2, 0); await slide('#gsw', .6); await slide('#dv', .4); await slide('#k_pitch', 60);
const dials = () => p.evaluate(() => [S.swing, S.drumVol ?? 1, S.k808.pitch, S.hits.length]), dv = [await dials()]; for (let i = 0; i < 3; i++) { await press('#undo'); dv.push(await dials()); }
check(same(dv, [[.6, .4, 60, 1], [.6, .4, 46, 1], [.6, 1, 46, 1], [.5, 1, 46, 1]]), 'Undo takes back the 808, volume and swing one at a time and leaves the hit: ' + JSON.stringify(dv));
await beat('bass', [{ t: 0, d: 1, p: 40, v: 80 }]); await slide('#vol', .2); await press('#undo');
check(await p.evaluate(() => S.lanes.bass.vol) === .9 && (await lane('bass')).length === 1, 'and a track\'s volume the same');
await p.evaluate(() => { USER.u1 = { name: 'Spoon', root: 60, buf: ctx.createBuffer(1, 4000, 44100) }; FRESH.push('u1'); });
await beat('sampler', [], { drumRows: ['chh', 'u1'] }); await p.evaluate(() => document.querySelector('#jg').scrollIntoView({ block: 'center' }));
const sq = await at(.2, 0); await finger(sq, sq, 520); await p.evaluate(() => { S.hits = []; grids[0].redraw(); }); await tap(1.2, 0);
check(same(await hits(), [[1, 'u1']]), 'the Sampler\'s squares still work after holding a finger on them');
await beat('piano', [{ t: 0, d: 1, p: 75, v: 80 }, { t: 1, d: 1, p: 65, v: 80 }]); await p.click('#selBtn'); await p.click('#selB [data-b="0"]'); await press('#oct'); await p.evaluate(() => { grids[0].sc.scrollTop = 0; }); await p.waitForTimeout(40);
await finger(await at(1.2, 2), await at(2.2, 2));
check(same(await lane('piano'), [[0, 1, 87], [2, 1, 77]]), 'a sideways drag after an octave shift keeps the pitch: ' + JSON.stringify(await lane('piano')));
await beat('piano'); await p.evaluate(() => { CT.on = true; }); await tap(1.2, 2); const chord = (await lane('piano')).length; await tap(1.2, 2); await press('#undo'); await p.evaluate(() => { CT.on = false; });
check(chord === 4 && (await lane('piano')).length === 0, 'one Undo takes back a chord tapped twice');
const alt = await p.evaluate(() => CHORDS.filter(x => x[2]).map(x => [x[0], voiceIt(x[2], 'rlB')]).filter(([, v]) => v[v.length - 1] - v[0] > 12).map(x => x[0]));
check(!alt.length, 'every Rootless B voicing sits within an octave ' + alt);
await beat('bass', [0, 1, 2, 3].map(t => ({ t, d: .5, p: 40, v: 80, o: .12 })), { bars: 1, bpm: 50, feel: 1, fs: 'dilla', click: false });
const heard = await p.evaluate(() => { const real = playNote; let n = 0, now = ctx.currentTime; playNote = () => { n++; }; Object.defineProperty(ctx, 'currentTime', { configurable: true, get: () => now });
  try { playing = true; t0 = cursor = now + .08; const end = t0 + plen() * spBeat(); while (cursor < end - .01) { tick_(); now += .02; } } finally { playing = false; delete ctx.currentTime; playNote = real; } return n; });
check(heard === 4, 'a loose, slow bass line plays all four notes: ' + heard);
await beat('drums', [{ t: 28, k: 'chh', v: 90 }], { bars: 8 }); await p.click('#selBtn'); await p.click('#selB [data-b="7"]');
check(await p.evaluate(() => { const b = document.querySelector('#selB .on').getBoundingClientRect(), s = document.querySelector('#selB').getBoundingClientRect(); return b.left < s.right && b.right > s.left + 10; }), 'the bar you pick stays in sight in the list');
await beat('piano', [], { num: 11, den: 8, group: [3, 3, 3, 2], spb: 4, bars: 8 });
const big = await p.evaluate(() => { const g = grids[0].c; return [g.width * g.height, g.getBoundingClientRect().width]; });
check(big[0] <= 16777216 && big[1] === 11 * 4 * 8 * 24, 'a long grid stays within the canvas size iPhones can draw: ' + big);
await beat('piano'); await p.click('#trkBtn');
check(await p.evaluate(() => [...document.querySelectorAll('#chance button')].every(b => b.scrollWidth <= b.clientWidth && b.getBoundingClientRect().right <= innerWidth) && document.querySelector('#chance').scrollWidth <= document.querySelector('#chance').clientWidth + 1), 'the Chance buttons show in full at 360 wide');
// CHECKS

check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close(); server.close();
console.log(failures.length ? `\n${failures.length} failed` : '\nAll good.');
process.exit(failures.length ? 1 : 0);
