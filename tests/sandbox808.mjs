// The 808 beat maker at phone size: the styles play, steps, slides, mutes and dials change what is heard, your own beat is never touched,
// and the result opens in the Studio. Run with `node tests/sandbox808.mjs`; SHOTS=dir also saves pictures.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`, failures = [], errors = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const c = await browser.newContext({ viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.SHOTS ? 2 : 1 }), p = await c.newPage();
await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
p.on('pageerror', e => errors.push(e.message));
const boot = async () => { await p.waitForFunction(() => window.cadenceCore && window.cadence808 && !document.querySelector('#load')); };
const shot = (n, o) => process.env.SHOTS ? p.screenshot({ path: join(process.env.SHOTS, n + '.png'), ...o }) : 0;
const song = () => p.evaluate(() => { const s = cadenceCore.song(); return JSON.parse(JSON.stringify({ num: s.num, bpm: s.bpm, fs: s.fs, sw16: s.sw16, swing: s.swing, rows: s.drumRows, hits: s.hits, bass: s.lanes.bass, keys: s.lanes.piano, k808: s.k808, fx: s.fx, label: s.label })); });
const playing = v => p.waitForFunction(v => cadenceCore.playing() === v, v, { timeout: 15000 });
const slide = (id, v) => p.$eval('#sd_' + id, (e, v) => { e.value = v; e.oninput(); e.onchange(); }, v);
// what sits behind More: open it, tap, close it again
const press = async q => { if (await p.isVisible(q)) return p.click(q); await p.click('.more8 summary'); await p.click(q); if (await p.isVisible(q)) await p.click('.more8 summary'); };
try {
  await p.goto(url); await boot();
  // a beat of my own, to see that it survives
  await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.waitForSelector('#studio', { state: 'visible' }); await p.waitForTimeout(400); const own = await p.evaluate(() => JSON.stringify(S.hits) + S.bpm);
  await p.click('#homeBtn'); await p.click('#home [data-go="sandbox808"]'); await p.click('[data-tab="make"]'); await p.waitForSelector('#sandbox808 .sbstep');

  const bad = await p.evaluate(() => { const bad = [], L = CadenceSoundLib; for (const b of cadence808.BEATS) for (const mv of [0, 1]) { const s = cadence808.song(b, mv), n = b.num * 4, end = b.num * 2;
    for (const k in b.d) if (b.d[k].split('|').length != 2 || b.d[k].split('|').some(x => x.length != n)) bad.push(b.id + ' ' + k);
    if (s.hits.some(h => !L.DR[h.k] || h.t >= end) || ['bass', 'piano'].some(k => !L.I[s.lanes[k].inst] || s.lanes[k].notes.some(x => x.t + x.d > end + .01 || !(x.d > 0)))) bad.push(b.id + ' sounds');
    s.lanes.bass.notes.forEach((x, i, a) => { if (a[i + 1] && x.t + x.d > a[i + 1].t + .001 || x.p < 24 || x.p > 55) bad.push(b.id + ' bass ' + i); });
  }
    for (const st of ['kay', 'ukg', 'mem', 'dnb', 'sad', 'ram', 'jaz', 'dis']) { const a = cadence808.BEATS.filter(b => b.st == st); if (a.length != 4 || !a.some(b => b.num == 5)) bad.push(st); } return bad; });
  check(!bad.length, 'four beats in each style, one of them in 5/4, every part fits its bars' + (bad.length ? ': ' + bad.join(', ') : ''));

  for (const [w, h] of [[412, 740], [360, 640], [320, 568]]) { await p.setViewportSize({ width: w, height: h });
    const r = await p.evaluate(() => { const b = [...document.querySelectorAll('.sbstep')].map(e => e.getBoundingClientRect()), d = document.querySelector('.sbdock').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, w: Math.min(...b.map(x => x.width)), dock: d.bottom <= innerHeight + 1 && d.top > 0 }; });
    check(r.over <= 0 && r.w >= 27 && r.dock, `${w} wide: nothing runs off the side, steps are ${Math.round(r.w)} px, and Play stays in reach`); }
  await p.setViewportSize({ width: 412, height: 740 });

  // both styles play, and are heard
  const loud = () => p.evaluate(async () => { const a = ctx.createAnalyser(); a.fftSize = 2048; lim.connect(a); const x = new Float32Array(2048); let m = 0; for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 20)); a.getFloatTimeDomainData(x); for (const v of x) m = Math.max(m, Math.abs(v)); } a.disconnect(); return m; });
  await p.click('#sbPlay'); await playing(true); const l1 = await loud(); await shot('kaytranada-style');
  const lit = await p.waitForFunction(() => document.querySelector('.sbstep.now')).then(() => true, () => false);
  check(l1 > .1 && lit && (await song()).fs == 'bounce', 'the Kaytranada-style beat is heard and its steps light up in time');
  await p.click('[data-st="ukg"]'); await p.waitForSelector('[data-st="ukg"][aria-checked=true]'); const l2 = await loud(), g = await song();
  check(l2 > .1 && await p.evaluate(() => cadenceCore.playing()) && g.fs == 'garage' && g.bpm >= 130 && g.bpm <= 138, 'switching to UK garage keeps playing, at a garage tempo'); await shot('uk-garage');
  check(own === await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('cadence.v1')).hits) + JSON.parse(localStorage.getItem('cadence.v1')).bpm), 'the beat I had in the Studio is still the one that is saved');
  await p.click('#sbPlay'); await playing(false);

  // swing: sixteenths late, kick on the grid
  const w = await p.evaluate(() => { const m = { spb: 4, swing: .64, sw16: 2 }, e = [0, .25, .5, .75, 1, 1.25].map(t => warp(t, m)); return { e, back: e.map(x => unwarp(x, m)), old: [.25, .5].map(t => warp(t, { spb: 4, swing: .64 })), kick: kickStraight('kick'), hat: kickStraight('hat') }; });
  check(same(w.e.map(x => +x.toFixed(3)), [0, .32, .5, .82, 1, 1.32]) && same(w.back.map(x => +x.toFixed(3)), [0, .25, .5, .75, 1, 1.25]) && w.kick && !w.hat && +w.old[1].toFixed(2) == .64, 'swing pushes every second sixteenth late, leaves the kick alone, and older beats swing as before');

  // drum steps
  const RIM = await p.evaluate(() => cadenceBeats808.STYLES.ukg.kit.rim); await p.click('[data-pad="rim"]'); const rim = async () => (await song()).hits.filter(h => h.k == RIM).map(h => [h.t, h.v]).sort((a, b) => a[0] - b[0]), r0 = await rim();
  await p.click('[data-v="X"]'); await p.click('[data-step="2"]'); check(same((await rim())[0], [.5, 108]), 'a tap on an empty step puts a hard rim there');
  await p.click('[data-step="2"]'); check(same(await rim(), r0), 'a second tap takes it out');
  await p.click('#sbBar [data-v="1"]'); await p.click('[data-step="0"]'); check((await rim()).some(x => x[0] == 4), 'Bar 2 edits the second bar');
  await p.click('#sbUndo'); check(same(await rim(), r0), 'Undo takes one change back'); await p.click('#sbBar [data-v="0"]');

  // the bass: a note, a longer one, a slide
  await p.click('[data-pad="bass"]'); await p.click('#sbClear'); await p.click('[data-p="31"]'); await p.click('#sbLen [data-v="4"]'); await p.click('[data-step="0"]');
  await p.click('[data-p="43"]'); await p.click('#sbSlide'); await p.click('[data-step="2"]'); const bs = (await song()).bass.notes; await shot('bass');
  check(bs.length == 2 && bs[0].p == 31 && bs[0].d == .5 && bs[1].p == 43 && bs[1].lg == 1 && bs[1].t == .5, 'a sliding note cuts the one before it short: ' + JSON.stringify(bs));
  // and the slide is real: the pitch passes between the two notes
  const hz = await p.evaluate(async () => { const O = [], C = ctx.createOscillator.bind(ctx); ctx.createOscillator = () => { const o = C(), f = o.frequency, a = f.setValueAtTime.bind(f), b = f.exponentialRampToValueAtTime.bind(f); f.setValueAtTime = (v, t) => (O.push(['at', Math.round(v)]), a(v, t)); f.exponentialRampToValueAtTime = (v, t) => (O.push(['to', Math.round(v)]), b(v, t)); return o; };
    const t = ctx.currentTime + 2; startVoice('slide808', 33, t, 90, master); startVoice('slide808', 45, t + .5, 90, master, 1)(t + .6); delete ctx.createOscillator; return O; });
  check(same(hz.slice(-2), [['at', 55], ['to', 110]]) && hz[0][1] > 55, 'a slide starts on the last note\'s pitch and a plain note drops from above: ' + JSON.stringify(hz));

  // dials, mute, sound
  await p.click('#sbMore summary'); await slide('decay', 2); await slide('ls', -.05); await slide('pump', .9); await slide('swing', .7); let s = await song();
  check(s.k808.decay == 2 && s.swing == .7 && s.fx.piano.sc == .9 && s.hits.filter(h => h.k == 'snare_dry').every(h => h.o == -.05) && s.hits.filter(h => h.k == 'f_kick_dust').every(h => !h.o), 'Boom, Pump, Swing and the snare\'s lean all reach the beat, and the kick stays put');
  await p.click('#sbUndo'); check((await song()).swing != .7, 'Undo takes back one dial'); await p.selectOption('#sbSnd', 'growl808'); await p.click('[data-pad="clap"]'); await p.click('#sbMute'); s = await song();
  check(s.bass.inst == 'growl808' && !s.rows.includes('f_clap'), 'the growling 808 is picked and the clap is muted');
  check(await p.evaluate(() => FXN.drums.dirt.curve && FXN.drums.dirt.curve.length > 100 && !FXN.piano.dirt.curve) && s.fx.drums.dirt > .05 && s.hits.some(h => /^f_grit/.test(h.k)), 'the drums run through dirt, the keys do not, and there is grit under the beat');
  check(await p.evaluate(() => { const n = clean({ ...JSON.parse(JSON.stringify(cadenceCore.song())), fx: { drums: { dirt: 3 }, bass: { dirt: .4 } } }); return n.fx.drums.dirt == 1 && n.fx.bass.dirt == .4; }), 'a saved song keeps its dirt');
  const b0 = (await song()).bpm; await p.click('#sbUp'); check((await song()).bpm == b0 + 2, 'plus speeds it up');

  // it is all still there after leaving and after a reload
  const mineNow = await song(); await p.click('.k8top [data-go=home]'); await p.waitForSelector('#home', { state: 'visible' });
  check(own === await p.evaluate(() => JSON.stringify(S.hits) + S.bpm), 'Home gives me my own beat back');
  await p.reload(); await boot(); await p.click('#home [data-go="sandbox808"]'); await p.click('[data-tab="make"]'); await p.waitForSelector('#sandbox808 .sbstep'); const back = await song();
  check(same(back.hits, mineNow.hits) && same(back.bass, mineNow.bass) && back.bpm == b0 + 2 && same(back.rows, mineNow.rows), 'the changed beat is kept after a reload, mutes and all');

  // mixing, starting over
  for (const st of ['kay', 'mem', 'dnb', 'sad', 'ram', 'jaz', 'dis', 'ukg']) { if (!(await p.$(`[data-st="${st}"][aria-checked=true]`))) { await p.click(`[data-st="${st}"]`); await p.waitForSelector(`[data-st="${st}"][aria-checked=true]`); }
    for (const b of await p.$$eval('[data-b]', e => e.map(x => x.dataset.b))) { if (!(await p.$(`[data-b="${b}"].on`))) { await p.click(`[data-b="${b}"]`); await p.waitForSelector(`[data-b="${b}"].on`); }
      const r = []; for (let i = 0; i < 6; i++) { await p.click('#sbMix'); r.push(await p.evaluate(() => { const s = cadenceCore.song(), K = cadenceBeats808.STYLES[document.querySelector('[data-st][aria-checked=true]').dataset.st].kit, seen = new Set(), end = s.num * 2; return s.hits.every(h => { const k = h.k + h.t, ok = h.t < end && !seen.has(k); seen.add(k); return ok; }) && s.hits.some(h => (h.k == K.clap || h.k == K.snare || /clap|slap|snare/.test(h.k)) && h.v > 100) && s.hits.some(h => h.k == K.kick || /kick|punch|_hard/.test(h.k)); })); }
      if (r.includes(false)) check(false, 'mixes of ' + b); } }
  check(true, 'mixed six times each, every beat keeps a kick and a backbeat and never doubles a hit');
  await p.evaluate(() => { document.querySelector('#sbMore').open = true; }); await p.click('#sbReset'); await p.waitForFunction(() => /Back to how/.test(document.querySelector('#sbMsg').textContent)); check(await p.evaluate(() => JSON.stringify(cadenceCore.song().hits) == JSON.stringify(cadence808.song(cadence808.BEATS.find(b => b.id == 'u4')).hits)), 'Start this beat over brings the first version back');

  // the chords can move on: two bars become eight, over the drums as they are
  const hit0 = (await song()).hits; await press('#sbMove'); const mv = await p.evaluate(() => { const s = cadenceCore.song(), N = s.sec.map(x => JSON.stringify(x.notes.piano)); return [s.order.join(''), new Set(N).size, s.sec.every(x => JSON.stringify(x.hits) == JSON.stringify(s.hits)), s.songPlay]; });
  check(same(mv, ['ABCD', 4, true, true]) && same((await song()).hits, hit0), 'Chords move turns two bars into four different pairs over the same drums'); await press('#sbMove'); check(await p.evaluate(() => !cadenceCore.song().songPlay), 'and off again');

  // into the Studio, playing
  await p.click('[data-pad="ohh"]'); await p.click('#sbMute'); await p.click('#sbPlay'); await playing(true); await p.evaluate(() => { cadenceCore.song().lanes.bass.notes[1].lg = 1; }); await press('#sbOpen'); await p.waitForSelector('#studio', { state: 'visible' }); const o = await song();
  check(await p.evaluate(() => cadenceCore.playing() && !cadenceCore.lent()) && o.num == 5 && o.sw16 == 2 && /bass|808/.test(o.bass.inst) && !o.hits.some(h => h.k == 'lf_ohh'), 'Open in Studio carries on playing there, without the muted hat');
  check(await p.isVisible('#sw16') && (await p.textContent('#sw16 .on')).includes('not the kick'), 'the Drums tab shows what the swing moves');
  await p.waitForTimeout(400); check(await p.evaluate(() => { const s = cadenceCore.tidy(S); return s.sw16 == 2 && s.fs == 'garage' && s.lanes.bass.notes.some(n => n.lg); }), 'and a share link or a save keeps the swing, the feel and the slides'); await shot('studio');
  { const q = await p.context().newPage(); q.on('pageerror', e => errors.push(e.message)); await p.waitForTimeout(900); await q.goto(url); await q.waitForFunction(() => window.cadenceCore && !document.querySelector('#load')); check(await q.evaluate(() => S.fx.drums.dirt > .05 && FXN.drums.dirt.curve.length > 100) && !errors.length, 'and Cadence opens on it again with its dirt on' + errors.join('; ')); await q.close(); }
  await p.click('#play'); await p.click('#undo'); check(own === await p.evaluate(() => JSON.stringify(S.hits) + S.bpm), 'Undo in the Studio brings back the beat I had before');
  check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : ''));
} finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
