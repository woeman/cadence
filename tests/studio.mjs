// Studio checks at phone size: the grid comes first, notes edit by touch, work is kept safe, and Cadence opens offline.
// Run with `node tests/studio.mjs`; set CHROME_PATH to use a specific Chrome.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
const failures = [], errors = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const phone = { viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true };
async function open(o = {}) {
  const c = await browser.newContext({ ...phone, ...o }), p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  return [p, c];
}
const sections = {
  async layout() {
    for (const [w, h] of [[412, 740], [360, 700]]) {
      const [p, c] = await open({ viewport: { width: w, height: h } });
      await p.click('[data-go="demo"]'); await p.waitForSelector('#studio', { state: 'visible' });
      const box = () => p.evaluate(() => { const r = q => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); }, g = r('.gridbox'), k = r('#kb'), d = r('.dock .strike'), t = r('#play'); return { top: g.top, bottom: g.bottom, kb: k && k.bottom, dock: d.top, end: d.bottom, wide: document.documentElement.scrollWidth, play: t.top > innerHeight - 120, clash: r('.dock .tempo').right > t.left }; });
      const d = await box();
      check(d.top < h * .4 && d.bottom < d.dock, `${w}x${h}: the whole drum grid shows as soon as the Studio opens`);
      check(d.play && d.end <= h && !d.clash && d.wide <= w, `${w}x${h}: play sits at the bottom, under your thumb, and nothing runs off the side`);
      await p.click('#tabs [data-t="lead"]');
      const l = await box();
      check(l.top < h * .5 && l.kb <= l.dock + 4, `${w}x${h}: the piano roll and the live keys are on screen together`);
      await c.close();
    }
    const [p, c] = await open();
    await p.click('[data-go="demo"]');
    check(!(await p.isVisible('#dv')), 'the Settings drawer starts shut');
    await p.click('#trkBtn');
    check(await p.isVisible('#dv') && await p.isVisible('#clrTrack'), 'Settings opens the volume, kit and Clear track');
    await p.click('#tabs [data-t="bass"]');
    check(await p.isVisible('#vol'), 'the drawer stays open on the next track');
    await p.reload(); await p.click('#mainGo'); await p.click('#tabs [data-t="bass"]');
    check(await p.isVisible('#vol'), 'and after a reload');
    await c.close();
  },
  async editing() {
    const [p, c] = await open(), cdp = await c.newCDPSession(p);
    // a real finger: press, move in small steps, lift
    const finger = async (from, to, hold = 0) => {
      const at = (x, y) => [{ x, y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(...from) });
      if (hold) await p.waitForTimeout(hold);
      for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(from[0] + (to[0] - from[0]) * i / 8, from[1] + (to[1] - from[1]) * i / 8) }); await p.waitForTimeout(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(60);
    };
    const lane = k => p.evaluate(k => cadenceCore.song().lanes[k].notes.map(n => [+n.t.toFixed(3), +n.d.toFixed(3), n.p]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), k);
    const hits = () => p.evaluate(() => cadenceCore.song().hits.map(h => [h.t, h.k]).sort());
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    await p.click('[data-go="newbeat"]'); await p.click('#nbGo'); await p.waitForSelector('#studio', { state: 'visible' });
    await p.click('#tabs [data-t="piano"]');
    const cell = (col, row) => p.evaluate(([col, row]) => { const r = document.querySelector('.inner canvas').getBoundingClientRect(), s = document.querySelector('.scroll').getBoundingClientRect(); const top = Math.ceil((s.top - r.top) / 26); return [r.left + col * 34 + 12, r.top + (top + row) * 26 + 13]; }, [col, row]);
    const tap = async (col, row) => p.touchscreen.tap(...await cell(col, row));
    await tap(1, 2); const one = await lane('piano');
    check(one.length === 1 && one[0][0] === .5 && one[0][1] === 1, 'a tap adds a note of the chosen length');
    await finger(await cell(1, 2), await cell(3, 4)); const moved = await lane('piano');
    check(same(moved, [[1.5, 1, one[0][2] - 2]]), 'dragging a note moves it in time and pitch: ' + JSON.stringify(moved));
    const [ex, ey] = await cell(3, 4);
    await finger([ex - 12 + 68 - 5, ey], [ex - 12 + 68 - 5 + 68, ey]); const long = await lane('piano');
    check(same(long, [[1.5, 2, one[0][2] - 2]]), 'dragging its right end stretches it: ' + JSON.stringify(long));
    await p.click('#undo'); check(same(await lane('piano'), moved), 'Undo takes back the stretch alone');
    await p.click('#undo'); check(same(await lane('piano'), one), 'Undo again takes back the move');
    await p.click('#redo'); await p.click('#redo'); check(same(await lane('piano'), long) && await p.getAttribute('#redo', 'aria-disabled') === 'true', 'Redo brings both back');
    await p.click('#undo'); await tap(0, 1); check(await p.getAttribute('#redo', 'aria-disabled') === 'true', 'a new edit clears Redo');
    const before = await lane('piano'), sl = await p.evaluate(() => document.querySelector('.scroll').scrollLeft);
    await finger(await cell(7, 6), await cell(3, 6));
    check(same(await lane('piano'), before) && await p.evaluate(() => document.querySelector('.scroll').scrollLeft) > sl + 60, 'swiping an empty part of the grid still scrolls it');
    await p.evaluate(() => { document.querySelector('.scroll').scrollLeft = 0; });
    // hold and drag a box round both notes, then move them together
    await finger(await cell(0, 0), await cell(6, 5), 520);
    check((await p.textContent('#selbar')).includes('2 notes selected'), 'holding and dragging draws a box and selects what is inside');
    await finger(await cell(0, 1), await cell(1, 1)); const both = await lane('piano');
    check(same(both.map(n => n[0]), before.map(n => n[0] + .5)), 'dragging one selected note moves them all');
    // copy bar 1 to bar 2, whole
    await p.click('#selB [data-b="0"]'); await p.click('#selCopy'); await p.click('#selP [data-b="1"]');
    const two = await lane('piano');
    check(same(two, [...both, ...both.map(n => [n[0] + 4, n[1], n[2]])]), 'copying bar 1 to bar 2 makes bar 2 match');
    await p.click('#selP [data-b="1"]'); check(same(await lane('piano'), two), 'pasting twice does not pile notes up');
    await p.click('#secAdd'); await p.click('#selB [data-b="all"]'); await p.click('#selDel');
    check((await lane('piano')).length === 0, 'All and Delete empty the new section');
    await p.click('#selP [data-b="0"]'); check(same(await lane('piano'), both), 'a copied bar pastes into another section');
    await p.click('#selDone'); check(await p.isVisible('#len') && !(await p.isVisible('#selbar')), 'Done goes back to adding notes');
    // drums: tap still toggles, swiping scrolls, Select moves
    await p.click('#tabs [data-t="drums"]'); await p.waitForTimeout(100);
    const dc = (col, row) => p.evaluate(([c, r]) => { const b = document.querySelector('.inner canvas').getBoundingClientRect(); return [b.left + c * 34 + 17, b.top + r * 40 + 20]; }, [col, row]);
    await p.touchscreen.tap(...await dc(0, 3)); const h1 = await hits();
    await finger(await dc(0, 3), await dc(2, 3)); check(same(await hits(), h1), 'without Select, swiping across a drum hit leaves it alone');
    await p.evaluate(() => { document.querySelector('.scroll').scrollLeft = 0; });
    await p.click('#selBtn'); await p.waitForTimeout(100);
    await finger(await dc(0, 3), await dc(2, 2)); const h2 = await hits();
    check(h1.length === 1 && same(h2, [[1, 'snare']]), 'with Select on, a hit drags to another step and row: ' + JSON.stringify(h2));
    check(await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#selbar button:not(#selB *):not(#selP *)')].every(b => b.getBoundingClientRect().right <= innerWidth); }), 'the Select bar fits the phone');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/select.png' });
    await c.close();
    // a mouse: click adds, drag moves, click removes
    const [m, mc] = await open({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });
    await m.click('[data-go="newbeat"]'); await m.click('#nbGo'); await m.click('#tabs [data-t="lead"]');
    const at = await m.evaluate(() => { const r = document.querySelector('.scroll').getBoundingClientRect(), k = document.querySelector('.inner canvas').getBoundingClientRect(); return [r.left + 2 * 34 + 8, k.top + (Math.ceil((r.top - k.top) / 26) + 2) * 26 + 13]; });
    const notes = () => m.evaluate(() => cadenceCore.song().lanes.lead.notes.map(n => [n.t, n.d]));
    await m.mouse.move(...at); await m.mouse.down(); await m.mouse.move(at[0] + 34 * 3, at[1], { steps: 4 }); await m.mouse.up();
    check(same(await notes(), [[1, 2]]), 'mouse: dragging a new note stretches it as before');
    await m.mouse.move(...at); await m.mouse.down(); await m.mouse.move(at[0] + 34, at[1], { steps: 4 }); await m.mouse.up();
    check(same(await notes(), [[1.5, 2]]), 'mouse: dragging a note moves it');
    await m.keyboard.press('Control+z'); check(same(await notes(), [[1, 2]]), 'Ctrl+Z undoes');
    await m.mouse.click(...at); check((await notes()).length === 0, 'mouse: clicking a note removes it');
    await mc.close();
  },
};
const only = process.argv[2];
try { for (const k in sections) if (!only || only === k) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
