// Smoke test: serves the repo, opens Cadence in headless Chrome at phone size
// and checks the main screens work. Run with `npm test`.
// Set CHROME_PATH to use a specific Chrome; otherwise Playwright's "chrome" channel is used.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const failures = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['microphone'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => { if (!r.url().includes('fonts.g')) errors.push('request failed: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.querySelector('#load') || document.querySelector('#load').classList.contains('off'), null, { timeout: 30000 });
  check(!(await page.$('#load')), 'all instrument sounds load');

  const tabs = await page.$$eval('#tabs button', bs => bs.map(b => b.dataset.t));
  check(['drums', 'piano', 'bass', 'lead', 'song', 'sampler', 'setup'].every(t => tabs.includes(t)), 'all seven tabs are there');

  // Play for a moment and make sure the clock moves
  await page.click('#play');
  await page.waitForTimeout(1200);
  check(await page.evaluate(() => document.querySelector('#playIco').innerHTML.includes('rect')), 'Play starts playback');
  await page.click('#play');

  // Piano rolls: every key label must be exactly as tall as its grid row
  for (const t of ['piano', 'bass', 'lead']) {
    await page.click(`#tabs button[data-t="${t}"]`);
    const m = await page.evaluate(() => {
      const keys = [...document.querySelectorAll('.keys button')];
      const rh = parseFloat(keys[0].style.height);
      const canvas = document.querySelector('.inner canvas').getBoundingClientRect().height;
      return { n: keys.length, rh, bad: keys.filter(k => Math.abs(k.getBoundingClientRect().height - rh) > 0.5).length, canvas };
    });
    check(m.bad === 0 && Math.abs(m.n * m.rh - m.canvas) < 1, `${t} roll: ${m.n} key labels line up with the grid rows`);
  }

  // Live keys on the Lead roll: count in, play along in 5/4 swing, notes snap to the grid, Undo takes the take back
  await page.click('#tabs button[data-t="lead"]');
  const live = await page.evaluate(async () => {
    const notes = () => JSON.parse(localStorage.getItem('cadence.v1') || '{}').lanes?.lead.notes || [];
    const before = notes().length;
    const bpm = +document.querySelector('#bpm').value, num = +document.querySelector('#meterTxt').textContent.split('/')[0], sb = 60 / bpm;
    document.querySelector('#kb').scrollIntoView();
    const fire = (p, type) => {
      const b = document.querySelector(`#kb [data-p="${p}"]`), r = b.getBoundingClientRect();
      b.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.bottom - 10 }));
    };
    document.querySelector('#lrec').click();
    const beat1 = performance.now() + (0.12 + num * sb) * 1000;
    // [heard beat, pitch, beats held]; 1.62 is the swung "and" of beat 2 in the demo's swing
    const presses = [[0, 63, 0.95], [1, 66, 0.55], [1.62, 68, 0.3], [2, 70, 1.95]];
    await new Promise(done => { let left = presses.length;
      for (const [beat, p, hold] of presses) setTimeout(() => { fire(p, 'pointerdown'); setTimeout(() => { fire(p, 'pointerup'); if (!--left) done(); }, hold * sb * 1000); }, beat1 - performance.now() + beat * sb * 1000); });
    await new Promise(r => setTimeout(r, 500));
    document.querySelector('#play').click();
    await new Promise(r => setTimeout(r, 400));
    const got = notes().slice(before).map(n => [n.t, n.d, n.p]).sort((a, b) => a[0] - b[0]);
    document.querySelector('#undo').click();
    await new Promise(r => setTimeout(r, 400));
    return { got, after: notes().length, before };
  });
  check(JSON.stringify(live.got) === JSON.stringify([[0, 1, 63], [1, 0.5, 66], [1.5, 0.5, 68], [2, 2, 70]]), 'live keys record onto the 5/4 swing grid: ' + JSON.stringify(live.got));
  check(live.after === live.before, 'Undo takes back the whole recorded take');

  // Sampler: the empty-list note must not cover the Record button
  await page.click('#tabs button[data-t="sampler"]');
  const overlap = await page.evaluate(() => {
    const a = document.querySelector('.recbtn').getBoundingClientRect();
    const li = document.querySelector('#ulist li');
    const b = li.getBoundingClientRect();
    return !(b.bottom <= a.top || b.top >= a.bottom || b.right <= a.left || b.left >= a.right);
  });
  check(!overlap, 'Sampler empty note does not cover the Record button');

  // Record from the (fake) microphone and add it as a drum pad
  await page.click('.recbtn');
  await page.waitForTimeout(1500);
  await page.click('.recbtn');
  await page.waitForTimeout(1500);
  await page.click('text=Add as drum pad');
  await page.waitForTimeout(500);
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}').drumRows || []);
  check(rows.some(r => /^u\d+$/.test(r)), 'mic recording becomes a drum pad');

  // Setup tab: switch to 7/8 and the meter chip follows
  await page.click('#tabs button[data-t="setup"]');
  await page.selectOption('#num', '7');
  await page.selectOption('#den', '8');
  await page.waitForTimeout(200);
  check((await page.textContent('#meterTxt')) === '7/8', 'meter changes to 7/8');


  // Song mode: add a section B, empty its drums, chain A A B A and play the whole form
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  await page.click('#secAdd');
  await page.click('#tabs button[data-t="drums"]');
  await page.click('#clr');
  await page.click('#tabs button[data-t="song"]');
  await page.click('#aaba');
  await page.fill('[data-nm="B"]', 'Bridge');
  await page.dispatchEvent('[data-nm="B"]', 'change');
  await page.waitForTimeout(400);
  let st = await saved();
  const secA = st.sec.find(x => x.id === 'A'), secB = st.sec.find(x => x.id === 'B');
  check(st.order.join(' ') === 'A A B A', 'song form is A A B A');
  check(secA.hits.length > 0 && secB.hits.length === 0 && st.sec[st.cur].id === 'B', 'clearing B leaves A\'s drums alone');
  check((await page.textContent('#secbar [data-sec="B"]')).includes('Bridge'), 'section name shows on the strip');
  await page.click('#pmode button[data-m="1"]');
  await page.click('#play');
  await page.waitForTimeout(800);
  check(await page.evaluate(() => document.querySelector('#form li[data-oi="0"]').classList.contains('now')), 'Play song starts on the first section of the form');
  await page.click('#play');
  await page.click('#secbar [data-sec="A"]');
  check(await page.evaluate(() => document.querySelector('#secbar [data-sec="A"]').getAttribute('aria-pressed') === 'true'), 'tapping A on the strip switches to editing A');

  // Copy pattern and load it back: sections and form come through
  await page.click('#tabs button[data-t="setup"]');
  await page.click('#copy');
  await page.click('#load2');
  await page.waitForTimeout(400);
  st = await saved();
  check(st.sec.length === 2 && st.order.join(' ') === 'A A B A' && st.songPlay === true, 'a pasted pattern keeps its sections and form');

  // An old single-loop pattern (no sections) still opens, as section A
  const old = { ...st }; delete old.sec; delete old.order; delete old.cur; delete old.songPlay;
  const p2 = await ctx.newPage();
  p2.on('pageerror', e => errors.push('page error (old save): ' + e.message));
  await p2.goto(url);
  await p2.evaluate(o => localStorage.setItem('cadence.v1', JSON.stringify(o)), old);
  await p2.reload();
  await p2.waitForSelector('#secbar [data-sec]');
  check((await p2.$$eval('#secbar [data-sec]', b => b.map(x => x.dataset.sec).join(''))) === 'A', 'an old saved pattern opens as section A');
  await p2.close();

  check(errors.length === 0, 'no errors in the page' + (errors.length ? ':\n  ' + errors.join('\n  ') : ''));
} finally {
  await browser.close();
  server.close();
}
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
