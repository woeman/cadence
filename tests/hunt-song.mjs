// Song mode, setup and scheduler checks at phone size: nothing plays twice or goes missing, Undo takes back one thing at a time, and streaks count days.
// Run with `node tests/hunt-song.mjs`; set CHROME_PATH to use a specific Chrome.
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
const url = `http://127.0.0.1:${server.address().port}/`;
const failures = [], errors = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--autoplay-policy=no-user-gesture-required'],
});
// a page on the Studio with a log of every note and hit the scheduler lays down, less the ones taken back before they sounded
async function open(o = {}, before) {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', ...o }), p = await c.newPage();
  await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
  p.on('pageerror', e => errors.push(e.message));
  if (before) await before(p);
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.waitForSelector('#studio', { state: 'visible' });
  await p.evaluate(() => {
    let made = []; const log = []; window._cut = new Set();
    for (const C of [AudioBufferSourceNode, OscillatorNode]) { const go = C.prototype.start; C.prototype.start = function (...a) { made.push(this); return go.apply(this, a); }; }
    const d = AudioNode.prototype.disconnect; AudioNode.prototype.disconnect = function (...a) { _cut.add(this); return d.apply(this, a); };
    const spy = (f, name) => (...a) => { made = []; f(...a); log.push([name(a), a[name.at], made]); };
    const n = a => a[1], h = a => a[0]; n.at = 2; h.at = 1;
    playNote = spy(playNote, n); playDrum = spy(playDrum, h);
    window._heard = () => log.filter(x => !x[2].some(s => _cut.has(s))).map(x => [x[0], x[1]]);
    window._load = async o => { if (playing) stop(); S = clean(o); setBus(); hist.length = 0; changed(); sync(); await ready(); log.length = 0; };
  });
  return [p, c];
}
const notes = (...a) => a.map(([t, p, d = .4]) => ({ t, p, d, v: 90 }));
const beat = (o = {}) => ({ v: 1, bpm: 240, num: 4, den: 4, spb: 2, swing: .5, bars: 1, click: false, hits: [], drumRows: ['chh', 'snare', 'kick'], lanes: { piano: { inst: 'piano', vol: .8, notes: notes([0, 60], [1, 61], [2, 62], [3, 63]) }, bass: { inst: 'bass', vol: .8, notes: [] }, lead: { inst: 'sax', vol: .8, notes: [] } }, ...o });
const song = (o = {}) => { const A = beat(); return { ...A, sec: [{ id: 'A', bars: 1, notes: {}, hits: [] }, { id: 'B', bars: 1, notes: { piano: notes([0, 70], [2, 72]) }, hits: [] }], cur: 0, order: ['A', 'B'], songPlay: true, ...o }; };
const load = (p, s) => p.evaluate(s => _load(s), s), tab = (p, t) => p.evaluate(t => { scrollTo(0, 0); document.querySelector(`#tabs [data-t="${t}"]`).click(); }, t);
const tap = async (p, q) => { const at = await p.evaluate(q => { const e = document.querySelector(q); if (!e.closest('.dock')) e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q); await p.waitForTimeout(60); await p.touchscreen.tap(...at); await p.waitForTimeout(60); };

const sections = {
  async scheduler() {
    const [p, c] = await open();
    await load(p, song({ bpm: 200 })); await p.click('#play');
    for (let i = 0; i < 8; i++) { await p.waitForTimeout(110); await p.click('#tup'); }
    const twice = await p.evaluate(() => { const h = _heard(); return h.filter((x, i) => h.some((y, j) => j > i && x[0] === y[0] && Math.abs(x[1] - y[1]) < .1)).length; });
    check(twice === 0, `changing the tempo while playing never plays a note twice: ${twice}`);
    await p.click('#play');
    // a late snare in a loose, slow beat leans more than a quarter of a second
    await load(p, beat({ bpm: 60, feel: 1, fs: 'dilla', lanes: {}, hits: [[0, 'kick'], [.5, 'snare', .12], [1, 'snare'], [1.5, 'snare', .12]].map(([t, k, o]) => ({ t, k, v: 90, o })) }));
    await p.click('#play'); await p.waitForTimeout(2100); const slow = (await p.evaluate(() => _heard())).filter(x => x[0] === 'snare').length;
    check(slow === 3, `a slow, loose beat keeps every hit: ${slow} of 3 snares`);
    await p.click('#play');
    // back from another app or the lock screen, the notes laid down ahead while away stay as they are
    await load(p, song()); await p.click('#play'); await p.waitForTimeout(300);
    const hide = h => p.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, value: h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await hide(true); await p.waitForTimeout(500); await hide(false); await p.waitForTimeout(1500);
    const back = await p.evaluate(() => { const h = _heard(); return [h.length, h.filter((x, i) => h.some((y, j) => j > i && x[0] === y[0] && Math.abs(x[1] - y[1]) < .1)).length]; });
    check(back[0] > 5 && back[1] === 0, `coming back to Cadence never plays a note twice: ${back}`);
    await p.click('#play');
    // four bars held on an organ
    await load(p, beat({ bpm: 60, bars: 4, lanes: { piano: { inst: 'jazzorg', vol: 1, notes: notes([0, 60, 16], [0, 64, 16]) } } }));
    await p.evaluate(() => { const a = ctx.createAnalyser(); a.fftSize = 8192; bus.piano.connect(a); window._loud = () => { const d = new Float32Array(8192); a.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, x) => s + x * x, 0) / 8192); }; });
    await p.click('#play'); await p.waitForTimeout(900); const on = await p.evaluate(() => _loud());
    await p.click('#play'); await p.waitForTimeout(900); const off = await p.evaluate(() => _loud());
    check(on > .01 && off < on / 50, `Stop lets go of a long note: ${on.toFixed(3)} then ${off.toFixed(4)}`);
    await c.close();
  },
  async automation() {
    const [p, c] = await open(), cdp = await c.newCDPSession(p), auto = () => p.evaluate(() => S.auto && S.auto[0].pts.length);
    await load(p, song({ auto: [{ k: 'piano', x: 'vol', pts: [[0, 0]] }] })); await tab(p, 'song');
    await p.click('#play'); await p.waitForTimeout(400);
    const quiet = await p.evaluate(() => bus.piano.gain.value); await tap(p, '[data-rmauto]'); await p.waitForTimeout(150);
    const back = await p.evaluate(() => bus.piano.gain.value);
    check(quiet < .05 && Math.abs(back - .8) < .01, `taking a volume lane away while playing gives the track its volume back: ${back.toFixed(2)}`);
    await p.click('#play');
    await load(p, song({ order: [...'ABABABABAB'], bars: 2, auto: [{ k: 'piano', x: 'vol', pts: [[0, 1]] }] })); await tab(p, 'song');
    const [x, y] = await p.evaluate(() => { const e = document.querySelector('.alane'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + 200, r.top + 28]; });
    const touch = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [{ x: at, y, id: 1 }] : [] });
    await touch('touchStart', x); for (let i = 1; i <= 8; i++) { await touch('touchMove', x - i * 15); await p.waitForTimeout(16); } await touch('touchEnd'); await p.waitForTimeout(150);
    const swiped = [await auto(), await p.evaluate(() => document.querySelector('#arr').scrollLeft > 60)];
    await p.touchscreen.tap(x, y); await p.waitForTimeout(60);
    check(same(swiped, [1, true]) && await auto() === 2, `swiping a lane scrolls the song without adding a point, and a tap adds one: ${swiped}`);
    await c.close();
  },
  async form() {
    const [p, c] = await open(), sec = () => p.evaluate(() => S.sec.map(x => x.id + ':' + x.name));
    await load(p, song({ bars: 12 })); await tab(p, 'song'); const inSong = await p.$eval('[data-bars="A"]', e => e.selectedOptions[0].textContent);
    await tab(p, 'setup'); const inSetup = await p.$eval('#bars', e => e.value);
    check(inSong === '12 bars' && inSetup === '12', `a 12 bar section says so: ${inSong}, ${inSetup}`);
    await load(p, song()); await tab(p, 'song');
    await tap(p, '[data-nm="A"]'); await p.keyboard.type('Verse'); await p.waitForTimeout(700); await tap(p, '[data-nm="B"]'); await p.waitForTimeout(200); await p.keyboard.type('Bridge'); await tap(p, '[data-ed="B"]');
    const said = await p.evaluate(() => [S.sec[S.cur].id, document.querySelector('#form').textContent, document.querySelector('#secbar .secs').textContent, document.querySelectorAll('#form [data-rm] svg').length, document.querySelectorAll('#secAdd svg').length]);
    check(same(await sec(), ['A:Verse', 'B:Bridge']) && same(said, ['B', 'AVerseBBridge', 'AVerseBBridge', 2, 1]), `naming one section, then another, then tapping Edit all work: ${await sec()} ${said}`);
    await load(p, song({ order: Array(32).fill('A') })); await tab(p, 'song'); await tap(p, '#secCopy'); const full = await p.textContent('#sgmsg');
    check(full.includes('not in the song yet'), `a new section says when the form has no room for it: ${full}`);
    // a track with nothing written yet can still be told to sit out, and its block is as long as its section
    await load(p, song({ bars: 16 })); await tab(p, 'song'); const wide = await p.evaluate(() => [...document.querySelectorAll('[data-clip="0"]')].map(b => b.offsetWidth));
    await tap(p, '[data-clip="1"][data-tr="b"]'); const out = await p.evaluate(() => S.omute[1]);
    check(out === 'b' && new Set(wide).size === 1, `an empty block on the arrangement takes a tap and shows its full length: ${out || '-'}, ${wide}`);
    await load(p, song({ sec: [...'ABCDEFGH'].map(id => ({ id, bars: 1, notes: {}, hits: [] })) }));
    await p.evaluate(() => { document.querySelector('#secbar .secs').scrollLeft = 150; }); await tap(p, '#secbar [data-sec="E"]');
    const strip = await p.evaluate(() => { const s = document.querySelector('#secbar .secs'), r = s.getBoundingClientRect(), b = s.querySelector('.on').getBoundingClientRect(); return [S.sec[S.cur].id, s.scrollLeft > 0 && b.left >= r.left && b.right <= r.right]; });
    check(same(strip, ['E', true]), `the section strip stays put when you pick a section further along: ${strip}`);
    await c.close();
  },
  async undo() {
    const [p, c] = await open(), now = () => p.evaluate(() => [S.bpm, S.omute[0], S.den, S.group.join('+'), S.spb]);
    await load(p, song()); await tab(p, 'song'); await tap(p, '[data-clip="0"]');
    for (let i = 0; i < 3; i++) await tap(p, '#tdn');
    await tap(p, '#undo'); const one = await now(); await tap(p, '#undo'); const two = await now();
    check(same(one.slice(0, 2), [240, 'd']) && same(two.slice(0, 2), [240, '']), `Undo takes back a run of tempo taps, and only then the edit before it: ${one[0]} ${one[1]}, ${two[0]} ${two[1] || '-'}`);
    await tap(p, '#redo'); await tap(p, '#redo'); check((await now())[0] === 234, 'Redo brings the tempo back');
    await tab(p, 'setup'); await p.selectOption('#den', '8'); await p.fill('#grp', '1+3'); await tap(p, '#spb [data-v="4"]');
    const steps = [await now()]; for (let i = 0; i < 3; i++) { await tap(p, '#undo'); steps.push(await now()); }
    check(same(steps.map(s => s.slice(2).join(' ')), ['8 1+3 4', '8 1+3 2', '8 2+2 2', '4 2+2 2']), 'Undo takes back the grid, the grouping and the beat note one at a time: ' + steps.map(s => s.slice(2).join(' ')).join(', '));
    await c.close();
  },
  async streak() {
    // two evenings in New York either side of the 25 hour day when the clocks go back, then on past midnight
    const [p, c] = await open({ timezoneId: 'America/New_York' }, async p => {
      await p.clock.setFixedTime(new Date('2026-11-02T04:45:00Z')); // Sunday 1 November, 11:45 pm
      await p.addInitScript(() => localStorage.setItem('cadence.stats', JSON.stringify({ days: ['Fri Oct 30 2026', 'Sat Oct 31 2026'], sessions: 2, loops: 5, streak: 2, last: Date.parse('2026-11-01T01:00:00Z') })));
    });
    const st = () => p.evaluate(() => [ST.streak, ST.days.length, ST.sessions]);
    await p.click('#play'); await p.waitForTimeout(200); const sun = await st();
    check(same(sun.slice(0, 2), [3, 3]), 'a streak lives through the day the clocks go back: ' + sun);
    check(sun[2] === 3, 'playing again the next day is a new session: ' + sun[2]);
    await p.clock.setFixedTime(new Date('2026-11-02T05:10:00Z')); await p.waitForTimeout(300); const mon = await st();
    check(same(mon, [4, 4, 3]), 'playing on past midnight counts the new day too, in the same session: ' + mon);
    await p.click('#play'); await p.clock.setFixedTime(new Date('2026-11-20T17:00:00Z')); await p.click('#play'); await p.waitForTimeout(200);
    check(await p.evaluate(() => !!GOT.comeback), 'coming back after a week away earns the Comeback badge');
    await p.click('#play');
    await c.close();
  },
  async reload() {
    const [p, c] = await open(), left = () => p.evaluate(() => S.lanes.piano.notes.map(n => n.t));
    await load(p, beat({ bars: 2, lanes: { piano: { inst: 'piano', vol: 1, notes: notes([0, 60], [5, 62]) } }, hits: [{ t: 6, k: 'kick', v: 90 }] })); await tab(p, 'setup');
    await p.selectOption('#bars', '1'); await p.waitForTimeout(400); await p.reload(); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
    await p.click('#mainGo'); const heard = await p.evaluate(() => events().filter(e => e.f !== 'c').length); await tab(p, 'setup'); await p.selectOption('#bars', '2');
    check(heard === 1 && same(await left(), [0, 5]) && await p.evaluate(() => S.hits.length) === 1, `a beat made shorter gets its other bars back after a reload too: ${await left()}`);
    await c.close();
  },
};
const only = process.argv[2];
try { for (const k in sections) if (!only || only === k) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
