// Checks the play-along lessons. `node tests/playalong.mjs data [file]` checks only the lesson data, without a browser
// (file: one lesson on its own, as an object literal). With no argument it also plays them in Chrome at phone size.
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('..', import.meta.url)), failures = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };

// ---------- the data
const box = { window: {} }; box.globalThis = box; vm.createContext(box);
vm.runInContext(await readFile(join(root, 'playalonglist.js'), 'utf8'), box);
const src = await readFile(join(root, 'sounds.js'), 'utf8'), play = await readFile(join(root, 'js/play.js'), 'utf8');
const drums = new Set([...src.slice(src.indexOf('const DR=')).matchAll(/^ "(\w+)":\[/gm)].map(m => m[1])), insts = new Set([...src.slice(src.indexOf('const I=')).matchAll(/^ (\w+):\{n:/gm)].map(m => m[1]));
const feels = new Set([...play.slice(play.indexOf('const FEELS'), play.indexOf('const JIT')).matchAll(/(?:^ |\{)(\w+):\{/gm)].map(m => m[1]));
const RANGE = { piano: [43, 84], bass: [28, 55], lead: [53, 88] };
function problems(L) {
  const bad = [], need = (ok, m) => { if (!ok) bad.push(m); }, bar = L.num * L.spb;
  for (const k of ['id', 'name', 'blurb', 'about', 'feel']) need(typeof L[k] == 'string' && L[k], 'no ' + k);
  need(L.num >= 2 && L.num <= 15 && [4, 8].includes(L.den) && L.group.reduce((a, b) => a + b, 0) == L.num, 'meter');
  need([1, 2, 3, 4].includes(L.spb) && L.swing >= .5 && L.swing <= .75 && L.bpm >= 60 && L.bpm <= 300 && [1, 2, 4].includes(L.bars), 'grid');
  need(!L.count || L.count.length == L.num, 'count needs one name a beat'); need(feels.has(L.feel), 'feel ' + L.feel);
  need(L.blurb.length <= 60, 'blurb over 60 characters'); need(L.about.length <= 260, 'about over 260 characters');
  const lanes = [], ks = [];
  for (const [id, p] of Object.entries(L.parts)) {
    need(p.n && p.n.length <= 12, id + ': pad name over 12 characters');
    if (p.k) { need(drums.has(p.k), id + ': no drum ' + p.k); need(!ks.includes(p.k), id + ': drum used twice'); ks.push(p.k); const b = p.p.split('|'); need(b.every(s => s.length == bar && /^[Xxog.]+$/.test(s)) && L.bars % b.length == 0, id + ': every bar needs ' + bar + ' characters of X x o g .'); need(/[Xxog]/.test(p.p), id + ': empty'); }
    else { need(insts.has(p.i), id + ': no instrument ' + p.i); need(RANGE[p.ln] && !lanes.includes(p.ln), id + ': one part a lane'); lanes.push(p.ln);
      const seen = new Set(); for (const [s, ps, d, v] of p.ev) { need(Number.isInteger(s) && s >= 0 && s < bar * L.bars && d > 0 && s + d <= bar * L.bars && v >= 1 && v <= 127, `${id}: note at ${s}`); need(!seen.has(s), `${id}: two notes at ${s}, use a chord`); seen.add(s); for (const q of [].concat(ps)) need(RANGE[p.ln] && q >= RANGE[p.ln][0] && q <= RANGE[p.ln][1], `${id}: pitch ${q}`); } }
  }
  need(L.steps.length >= 3 && L.steps.length <= 7, '3 to 7 steps');
  const used = new Set(), count = id => { const p = L.parts[id]; return p.k ? [...Array(L.bars)].reduce((a, _, b) => a + p.p.split('|')[b % p.p.split('|').length].replace(/\./g, '').length, 0) : p.ev.length; };
  L.steps.forEach((s, i) => { const at = `step ${i + 1}: `; need(s.t && s.t.length <= 34, at + 'title over 34 characters'); need(s.say && s.say.length <= 260, at + 'say over 260 characters');
    need(s.play.length >= 1 && s.play.length <= 3, at + '1 to 3 parts to play'); need(s.pace >= .5 && s.pace <= 1, at + 'pace');
    for (const id of [...s.play, ...s.band]) { need(L.parts[id], at + 'no part ' + id); used.add(id); } need(!s.play.some(id => s.band.includes(id)), at + 'a part is in both play and band');
    // two thumbs: nothing faster than about seven taps a second on one pad
    for (const id of s.play) if (L.parts[id] && L.parts[id].k) { const st = L.parts[id].p.replace(/\|/g, ''); need(!/[Xxog]{3}/.test(st + st.slice(0, 2)) || L.bpm * s.pace * L.spb / 60 <= 7, at + id + ' is too fast to tap'); }
    need(s.play.reduce((a, id) => a + (L.parts[id] ? count(id) : 0), 0) >= 2, at + 'too little to play'); });
  const z = L.steps[L.steps.length - 1]; need(z.pace == 1, 'the last step runs at full speed'); need(new Set([...z.play, ...z.band]).size == Object.keys(L.parts).length, 'the last step has every part'); need(used.size == Object.keys(L.parts).length, 'unused part');
  const words = [L.name, L.blurb, L.about, ...L.steps.flatMap(s => [s.t, s.say])].join(' '); need(!/—|–/.test(words), 'no dashes in the text'); need(!/<|>/.test(words), 'no markup in the text');
  return bad;
}
if (process.argv[3]) { const L = vm.runInNewContext('(' + (await readFile(process.argv[3], 'utf8')).trim().replace(/[,;]\s*$/, '') + ')'); const b = problems(L); check(!b.length, `${L.id} is sound${b.length ? ': ' + b.join('; ') : ''}`); process.exit(failures.length ? 1 : 0); }
const LIST = box.cadencePlayalongList;
for (const L of LIST) { const b = problems(L); check(!b.length, `${L.name}: the data is sound${b.length ? ': ' + b.join('; ') : ''}`); }
check(new Set(LIST.map(L => L.id)).size == LIST.length, 'every lesson has its own id');
if (process.argv[2] == 'data') process.exit(failures.length ? 1 : 0);

// ---------- in the app
const { chromium } = await import('playwright-core');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (q, r) => { let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html'; try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' }); await page.waitForFunction(() => window.cadencePlayalong);
  await page.click('#home [data-go="learn"]').then(() => page.click('#learn [data-go="playalong"]'));
  check((await page.$$eval('#playalong [data-pa]', b => b.length)) === LIST.length, 'the list shows every play-along lesson');
  // a player who taps every note `late` seconds after it sounds, checked against the clock on every frame
  const robot = (late, pg = page) => pg.evaluate(late => new Promise(res => {
    const A = window.cadencePlayalong, s0 = A.state(), L = A.LIST.find(l => document.querySelector('#playalong h2').textContent === l.name), T = A.len(L), rows = A.rowsOf(L, L.steps[s0.step]);
    const todo = []; for (let k = 0; k < s0.loops; k++) rows.forEach((r, i) => r.n.forEach(n => todo.push([L.num + k * T + n.w + late * s0.bpm / 60, i]))); todo.sort((a, b) => a[0] - b[0]);
    const pads = document.querySelectorAll('#paPads button'), iv = setInterval(() => { const s = A.state(); if (s.res) { clearInterval(iv); return res(s.res); } if (!s.mode) return; while (todo.length && todo[0][0] <= s.pos) pads[todo.shift()[1]].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }, 4);
  }), late);
  const first = LIST[0];
  await page.click(`[data-pa="${first.id}"]`);
  for (const w of [390, 360, 320]) { await page.setViewportSize({ width: w, height: w == 390 ? 844 : 640 }); for (const L of LIST) { const wide = await page.evaluate(id => { const A = window.cadencePlayalong, out = []; const L = A.LIST.find(l => l.id == id); L.steps.forEach((_, i) => { A.open(id, i); if (document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('#playalong button,#paWhere,#paStrip')].some(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1; })) out.push(i + 1); }); return out; }, L.id); if (wide.length) check(false, `${L.name} fits ${w} px: steps ${wide}`); } }
  await page.setViewportSize({ width: 390, height: 844 }); check(!failures.some(f => / fits /.test(f)), 'every step of every lesson fits phones from 320 px');
  await page.evaluate(id => window.cadencePlayalong.open(id, 0), first.id);
  await page.click('#paListen'); await page.waitForTimeout(900);
  check(await page.evaluate(() => window.cadenceLessons.playing() && window.cadencePlayalong.state().mode === 'listen') && (await page.textContent('#paListen')) === 'Stop', 'Listen plays the part with the band');
  await page.click('#paListen'); check(!(await page.evaluate(() => window.cadenceLessons.playing())), 'and stops');
  await page.click('#paTurn'); let r = await robot(0);
  check(r.ok && r.score > .95 && r.extra === 0 && r.lag === 0, `tapping in time passes the step (${r.hits} of ${r.all}, ${r.extra} extra)`);
  check((await page.isVisible('#paOn')) && !(await page.evaluate(() => window.cadenceLessons.playing())), 'the turn ends by itself and offers the next step');
  await page.click('#paTurn'); r = await robot(.2);
  check(!r.ok && Math.abs(r.lag - .2) < .05, `taps that are all 200 ms late are spotted as a speaker's lag (${r.lag})`);
  await page.click('#paLag'); await page.click('#paTurn'); r = await robot(.2);
  check(r.ok, `after Fit to my speaker the same taps pass (${r.hits} of ${r.all})`); await page.evaluate(() => { window.cadencePlayalong.saved().lag = 0; });
  await page.click('#paTurn'); await page.waitForFunction(() => window.cadencePlayalong.state().res, null, { timeout: 60000 });
  check(!(await page.evaluate(() => window.cadencePlayalong.state().res.ok)) && (await page.textContent('#paRes')).includes('No taps'), 'not tapping does not pass');
  // every lesson can be finished: the last step, at full speed
  // (three at a time, each in a page of its own)
  const runs = [], queue = LIST.slice();
  await Promise.all([0, 1, 2].map(async () => { const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), pg = await c.newPage(); pg.on('pageerror', e => errors.push(e.message)); await pg.goto(page.url(), { waitUntil: 'load' }); await pg.waitForFunction(() => window.cadencePlayalong); await pg.click('#home [data-go="learn"]').then(() => pg.click('#learn [data-go="playalong"]'));
    let L; while ((L = queue.shift())) { await pg.evaluate(([id, i]) => window.cadencePlayalong.open(id, i), [L.id, L.steps.length - 1]); await pg.waitForTimeout(500); await pg.click('#paTurn'); const r = await robot(0, pg); runs.push([L, r, await pg.evaluate(id => JSON.parse(localStorage.getItem('cadence.playalong')).best[id], L.id)]); }
    await c.close(); }));
  for (const [L, r, best] of runs) { check(r.ok && r.score > .93, `${L.name}: the whole groove can be played at full speed (${r.hits} of ${r.all}, ${r.extra} extra)`); if (!best) check(false, `${L.name}: a finished lesson is remembered`); }
  await page.evaluate(ids => { for (const id of ids) window.cadencePlayalong.saved().best[id] = 2; }, LIST.map(L => L.id));
  await page.click('#paAll'); check((await page.$$('#playalong .pa-lit')).length === LIST.length, 'finished lessons show their matches in the list');
  for (const L of LIST) { const lost = await page.evaluate(async id => { const A = window.cadencePlayalong, C = window.cadenceCore, L = A.LIST.find(l => l.id === id), want = Object.keys(L.parts).reduce((a, k) => a + A.eventsOf(L, k).length, 0); await C.openBeat(A.toStudio(L), 'drums'); const s = C.song(); return want - s.hits.length - Object.values(s.lanes).reduce((a, l) => a + l.notes.length, 0); }, L.id); if (lost) check(false, `${L.name} opens whole in the Studio (${lost} notes missing)`); }
  check(await page.isVisible('#studio'), 'Open in the Studio works for every lesson');
  check(!errors.length, 'no errors' + (errors.length ? ': ' + errors.join('; ') : ''));
} finally { await browser.close(); server.close(); }
console.log(failures.length ? `\n${failures.length} failed` : '\nAll play-along checks passed'); process.exit(failures.length ? 1 : 0);
