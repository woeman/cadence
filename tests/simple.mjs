// Is Cadence simple for someone who has never seen it? On phone screens: the title page fits, a sound is two taps away,
// every screen can still be reached, the Studio shows all its tabs, and the extras start folded and stay how you left them.
// Run with `node tests/simple.mjs`; SHOTS=dir also saves pictures.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`, failures = [], errors = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const open = async (width, height) => {
  const c = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message)); p.setDefaultTimeout(10000);
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && window.cadenceKit808 && !document.querySelector('#load'));
  await p.evaluate(() => { window.HEARD = 0; const y = cadenceCore.youDrum; cadenceCore.youDrum = (k, ...a) => { if (drumBuf(k, a[0])) HEARD++; return y(k, ...a); }; for (const k of ['playDrum', 'playNote']) { const f = window[k]; window[k] = function (...a) { HEARD++; return f.apply(this, a); }; } });
  return p;
};
const shot = (p, n) => process.env.SHOTS ? p.screenshot({ path: join(process.env.SHOTS, n + '.png') }) : 0;
try {
  for (const [w, h] of [[412, 740], [390, 664], [360, 640]]) {
    const p = await open(w, h);
    let r = await p.evaluate(() => ({ low: Math.max(...[...document.querySelectorAll('#home button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect().bottom)), over: document.documentElement.scrollWidth - innerWidth, n: [...document.querySelectorAll('#home button')].filter(b => b.offsetParent).length }));
    check(r.low <= h && r.over <= 0 && r.n <= 9, `${w} by ${h}: the whole title page is on one screen, ${r.n} things to tap (lowest at ${Math.round(r.low)})`); await shot(p, 'title-' + w);
    await p.tap('#mainGo'); await p.waitForSelector('#studio', { state: 'visible' });
    r = await p.evaluate(() => { const b = [...document.querySelectorAll('#tabs button')].map(x => x.getBoundingClientRect()); return { in: b.every(x => x.left >= 0 && x.right <= innerWidth && x.height >= 44), clip: [...document.querySelectorAll('#tabs button')].filter(x => x.scrollWidth > x.clientWidth + 1).length, sec: !document.querySelector('#secbar').hidden }; });
    check(r.in && !r.clip, `${w} by ${h}: all seven Studio tabs are in view, none cut off`); check(!r.sec, 'with one section, the section strip stays out of the way'); await shot(p, 'studio-' + w);
    if (w == 412) {
      const g = await p.locator('#g canvas').first().boundingBox(); await p.touchscreen.tap(g.x + 60, g.y + 20);
      check(await p.evaluate(() => HEARD > 0 && cadenceCore.song().hits.length == 1), 'from opening the app, two taps make a sound: Start a beat, then a square');
      await p.tap('#homeBtn'); check((await p.textContent('#mainTxt')) == 'Carry on', 'coming back offers Carry on');
      // every screen is still there: each menu, each row in it, and the way back
      const seen = new Set(); for (const hub of ['makers', 'listen', 'learn', 'extras']) {
        const rows = await p.$$eval(`#${hub} [data-go]`, b => b.map(x => x.dataset.go));
        for (const go of rows.filter(x => !['demo', 'songs', 'library'].includes(x))) {
          await p.tap(`#home [data-go="${hub}"]`); await p.tap(`#${hub} [data-go="${go}"]`); await p.waitForSelector('#' + go, { state: 'visible' }); seen.add(go);
          const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) check(false, `${go} is wider than the phone by ${over}`);
          await p.tap('#hup'); if (!await p.isVisible('#' + hub)) check(false, `the back button on ${go} does not go back to ${hub}`); await p.tap('.hback[data-go=home]'); } }
      const lost = await p.evaluate(s => VIEWS.filter(v => !s.includes(v)), [...seen]);
      check(lost.sort().join() == 'aiprompt,aisong,extras,home,humtune,learn,library,listen,makers,sandbox808,studio'.split(',').filter(x => !seen.has(x)).join(), `${seen.size} screens open from the four menus and each leads back`);
      await p.tap('#home [data-go="makers"]'); await p.tap('#homeHum'); check(await p.isVisible('#humtune'), 'Hum a tune opens from Make'); await p.tap('.hback[data-go=home]');
      await p.tap('#home [data-go="songs"]'); check(await p.isVisible('#songSave') && await p.evaluate(() => { const r = document.querySelector('#songSave').getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight - 90; }), 'Saved songs lands on the songs, opened and in view');
      // folds: shut to start with, and they stay how you left them
      check(!await p.isVisible('#bnc'), 'saving as audio is folded away in Setup'); await p.tap('[data-fold=export] summary'); check(await p.isVisible('#bnc'), 'and one tap away');
      await p.tap('#tabs [data-t="drums"]'); check(!await p.isVisible('#gsw') && !await p.isVisible('#k_pitch'), 'swing and the 808 kick are folded away under the drums'); await p.tap('[data-fold=k808] summary'); await p.waitForTimeout(100);
      await p.tap('#tabs [data-t="piano"]'); await p.tap('#tabs [data-t="drums"]'); check(await p.isVisible('#k_pitch') && !await p.isVisible('#gsw'), 'a fold you opened is still open when you come back');
      await p.tap('#tabs [data-t="song"]'); check(await p.isVisible('#secAdd'), 'the section strip shows on the Song tab'); await p.tap('#secAdd'); await p.tap('#tabs [data-t="drums"]'); check(await p.isVisible('#secbar'), 'and everywhere once there are two sections');
    }
    await p.context().close();
    const q = await open(w, h); await q.tap('#home [data-go="sandbox808"]'); await q.waitForSelector('.k8pad'); await q.waitForTimeout(800); const b = await q.locator('.k8pad').last().boundingBox();
    check(b.y + b.height <= h, 'the drum pads are in view without scrolling'); await q.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await q.waitForTimeout(60);
    check(await q.evaluate(() => HEARD > 0), `${w} by ${h}: Play drums, then a pad, makes a sound in two taps`); await q.context().close();
  }
} catch (e) { failures.push(String(e)); console.log('FAIL ' + e.message); }
if (errors.length) { failures.push('page errors'); console.log('FAIL page errors: ' + errors.join('; ')); }
await browser.close(); server.close();
console.log(failures.length ? `\n${failures.length} failed` : '\nAll good'); process.exit(failures.length ? 1 : 0);
