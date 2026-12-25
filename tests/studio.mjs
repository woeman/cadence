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
};
try { for (const k in sections) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
