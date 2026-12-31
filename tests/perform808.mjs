// Perform on the 808 screen: the stutter, tape stop, filter and drop measured on known sounds, then the screen itself, the recorder and both files.
// Run with `node tests/perform808.mjs`; SHOTS=dir also saves pictures.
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
const url = `http://127.0.0.1:${server.address().port}/`, failures = [], errors = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const c = await browser.newContext({ viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.SHOTS ? 2 : 1, acceptDownloads: true }), p = await c.newPage();
p.on('pageerror', e => errors.push(e.message));
const shot = n => process.env.SHOTS ? p.screenshot({ path: join(process.env.SHOTS, n + '.png') }) : 0;
const fxb = k => p.locator(`[data-fx="${k}"]`);
const at = async (k, v, type, id = 1) => { const b = await fxb(k).boundingBox(); await fxb(k).dispatchEvent(type, { button: 0, pointerId: id, clientX: b.x + b.width * v, clientY: b.y + 9 }); };
const hold = async (k, ms, v = .5) => { await at(k, v, 'pointerdown'); await p.waitForTimeout(ms); await at(k, v, 'pointerup'); };
try {
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && window.cadencePerform808 && !document.querySelector('#load'));

  // the sound itself, on signals where every sample is known
  const D = await p.evaluate(async () => {
    const sr = 48000, run = async (sig, msgs, secs = 3) => { // msgs: [seconds, message]
      const o = new OfflineAudioContext(2, sr * secs, sr), u = URL.createObjectURL(new Blob([`(${cadencePerform808.dsp})()`], { type: 'text/javascript' })); await o.audioWorklet.addModule(u); const n = new AudioWorkletNode(o, 'cadence-perform', { outputChannelCount: [2] });
      const b = o.createBuffer(2, sr * secs, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = sig(i, c); } const s = o.createBufferSource(); s.buffer = b; s.connect(n); n.connect(o.destination); s.start();
      for (const [t, m] of msgs) o.suspend(t).then(async () => { n.port.postMessage(m); await new Promise(r => setTimeout(r, 60)); o.resume(); }); const r = await o.startRendering(); return [b, r].map(x => [x.getChannelData(0), x.getChannelData(1)]); };
    const R = {}, sum = (d, a, b) => { let s = 0; for (let i = a; i < b; i++) s += d[i] * d[i]; return Math.sqrt(s / (b - a)); };
    const ramp = i => i / (sr * 4); { const [a, r] = await run((i, c) => c ? -ramp(i) : ramp(i), []); R.through = a[0].every((x, i) => x === r[0][i]) && a[1].every((x, i) => x === r[1][i]); }
    { const g = 24000, L = 6000, [a, r] = await run(ramp, [[.6, { k: 'stutter', g, L, max: 48512 }], [1.5, { k: 'off', w: 'stutter', at: 90000 }]]); let bad = 0; for (let i = 36000 + 200; i < 90000; i++) { const q = (i - g) % L; if (q > 150 && Math.abs(r[0][i] - a[0][g + q]) > 1e-6) bad++; } let back = 0; for (let i = 90150; i < 144000; i++) if (r[0][i] !== a[0][i]) back++; R.stutter = [bad, back]; }
    { const [, r] = await run(i => Math.sin(i * 2 * Math.PI * 110 / sr), [[.6, { k: 'stutter', g: 24000, L: 6011, max: 48512 }]]); let j = 0; for (let i = 1; i < r[0].length; i++) j = Math.max(j, Math.abs(r[0][i] - r[0][i - 1])); R.click = j / (2 * Math.PI * 110 / sr); }
    { const [a, r] = await run(i => Math.sin(i * 2 * Math.PI * 440 / sr), [[.99, { k: 'tape', at: 48000, dur: 24000 }], [1.7, { k: 'off', w: 'tape', at: 96000 }]]); const z = (x, y) => { let n = 0; for (let i = x + 1; i < y; i++) if (r[0][i - 1] < 0 && r[0][i] >= 0) n++; return n / (y - x) * sr; }; R.tape = [z(48000, 50400), z(58000, 62000), z(66000, 70000), sum(r[0], 73000, 95900)]; let back = 0; for (let i = 96150; i < 144000; i++) if (r[0][i] !== a[0][i]) back++; R.back = back; }
    const mix = i => .4 * Math.sin(i * 2 * Math.PI * 60 / sr), top = i => .4 * Math.sin(i * 2 * Math.PI * 5000 / sr); for (const [n, x] of [['dark', -1], ['thin', 1]]) { const f = [[.5, { k: 'filter', x }], [1.5, { k: 'filter', x: 0 }]], lo = await run(mix, f), hi = await run(top, f); R[n] = [sum(lo[1][0], 48000, 70000), sum(hi[1][0], 48000, 70000), sum(lo[1][0], 110000, 140000), sum(hi[1][0], 110000, 140000)]; }
    return R; });
  check(D.through, 'with nothing held, every sample goes through untouched');
  check(!D.stutter[0] && !D.stutter[1], 'the stutter repeats the slice exactly, on its grid, and lands back in time: ' + D.stutter); check(D.click < 3, 'and joins without a click: ' + D.click.toFixed(2));
  check(D.tape[0] > 380 && D.tape[1] < 280 && D.tape[2] < 90 && D.tape[3] < .001 && !D.back, 'the tape slows from pitch to nothing, then comes straight back in time: ' + D.tape.map(x => x.toFixed(3)) + ' ' + D.back);
  check(D.dark[0] > .2 && D.dark[1] < .001 && D.thin[0] < .001 && D.thin[1] > .2 && [2, 3].every(i => Math.abs(D.dark[i] - .283) < .01 && Math.abs(D.thin[i] - .283) < .01), 'the filter goes dark to the left, thin to the right, and opens again: ' + JSON.stringify([D.dark, D.thin].map(a => a.map(x => +x.toFixed(4)))));

  // the screen
  await p.click('#home [data-go="sandbox808"]'); await p.waitForSelector('.k8pad'); check(await p.evaluate(() => !cadencePerform808.state().plugged), 'the effects are not in the way until Perform is open');
  await p.click('#k8Perf'); await p.waitForFunction(() => cadenceCore.playing() && cadencePerform808.state().plugged, null, { timeout: 20000 }); check(await p.$$eval('[data-fx]', e => e.length) == 4 && !(await p.isVisible('.k8how')) && !(await p.isVisible('#k8Rec')) && await p.isVisible('#k8Jam'), 'Perform shows four buttons and Record, and starts the beat');
  for (const [w, h] of [[412, 740], [360, 640], [320, 568]]) { await p.setViewportSize({ width: w, height: h }); const r = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-fx]')].map(e => e.getBoundingClientRect()), y = document.querySelector('.sbdock').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, w: Math.min(...b.map(x => x.width)), h: Math.min(...b.map(x => x.height)), seen: y.bottom <= innerHeight && Math.max(...b.map(x => x.bottom)) <= y.top, by: y.top - Math.max(...b.map(x => x.bottom)) }; }); check(r.over <= 0 && r.w >= 130 && r.h >= 62 && (h < 600 || r.seen), `${w} by ${h}: buttons at least ${Math.round(r.w)} by ${Math.round(r.h)}, clear of Play by (${Math.round(r.by)})`); if (w == 360) await shot('perform-360'); }
  await p.setViewportSize({ width: 412, height: 740 });
  // what comes out, measured before the speakers
  await p.evaluate(() => { const a = window.__an = ctx.createAnalyser(); a.fftSize = 8192; a.smoothingTimeConstant = 0; lim.connect(a); const v = window.__in = ctx.createAnalyser(); v.fftSize = 2048; FXN.drums.duck.connect(v); window.__rms = (n = a) => { const d = new Float32Array(n.fftSize); n.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length); }; window.__hi = () => { const d = new Float32Array(a.frequencyBinCount); a.getFloatFrequencyData(d); const k = Math.round(5000 / (ctx.sampleRate / a.fftSize)); return Math.max(...d.slice(k, k * 2)); }; });
  const peak = (ms, f) => p.evaluate(async ([ms, f]) => { let m = -999; const e = performance.now() + ms; while (performance.now() < e) { m = Math.max(m, f == 'drums' ? __rms(__in) : f == 'hi' ? __hi() : __rms()); await new Promise(r => setTimeout(r, 15)); } return m; }, [ms, f]);
  await p.waitForTimeout(400); const drums = await peak(1200, 'drums'), hi = await peak(1200, 'hi');
  await at('drop', .5, 'pointerdown'); await p.waitForTimeout(700); const gone = await peak(900, 'drums'), rest = await peak(1500, 'all'); await shot('perform-drop'); await at('drop', .5, 'pointerup'); await p.waitForFunction(() => !cadencePerform808.state().held.length); const again = await peak(1200, 'drums');
  check(drums > .01 && gone < drums * .02 && rest > .003 && again > drums * .4, 'Drop takes the drums out, leaves the chords, and brings the drums back: ' + [drums, gone, rest, again].map(x => x.toFixed(4)));
  await at('filter', 0, 'pointerdown'); await p.waitForTimeout(400); const dark = await peak(900, 'hi'); await at('stutter', .6, 'pointerdown', 2); await p.waitForTimeout(150); check(await p.evaluate(() => cadencePerform808.state().held.length) == 2, 'two at once'); await shot('perform-two'); await at('stutter', .6, 'pointerup', 2); await at('filter', 0, 'pointerup'); await p.waitForTimeout(600); const open = await peak(1200, 'hi');
  check(dark < hi - 25 && open > hi - 12, 'Filter to the left takes the top off, and letting go opens it: ' + [hi, dark, open].map(Math.round));
  await at('tape', .5, 'pointerdown'); await p.waitForTimeout(1700); const still = await peak(200, 'all'); await at('tape', .5, 'pointerup'); await p.waitForTimeout(700); const run = await peak(1200, 'all'); check(still < run * .05 && run > .02, 'Tape stop comes to silence, then the beat is back: ' + [still, run].map(x => x.toFixed(4)));
  const times = await p.evaluate(async () => { const el = k => document.querySelector(`[data-fx="${k}"]`), ev = (k, t) => el(k).dispatchEvent(new PointerEvent(t, { pointerId: 5, clientX: el(k).getBoundingClientRect().left + 200, bubbles: true })), out = [], post = AudioWorkletNode.prototype, got = []; const P0 = MessagePort.prototype.postMessage; MessagePort.prototype.postMessage = function (m) { if (m && m.k) got.push(m); return P0.apply(this, arguments); };
    for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, 90 + i * 137)); for (const k of ['stutter', 'tape']) { ev(k, 'pointerdown'); await new Promise(r => setTimeout(r, 60)); ev(k, 'pointerup'); } await new Promise(r => setTimeout(r, 1500)); } MessagePort.prototype.postMessage = P0;
    const b = f => (f / ctx.sampleRate + .006 - t0) / spBeat(), off = (x, q) => Math.abs(x / q - Math.round(x / q)) * q * spBeat(); for (const m of got) { if (m.k == 'stutter') out.push(off(b(m.g), Math.round(m.L / ctx.sampleRate / spBeat() * 8) / 8)); if (m.k == 'off') out.push(off(b(m.at), m.w == 'tape' ? .5 : .25)); } return [out.length, Math.max(...out)]; });
  check(times[0] == 18 && times[1] < .0005, 'whenever you press, slices start and everything returns on the beat: worst ' + (times[1] * 1000).toFixed(2) + ' ms');

  // record a jam, then both files
  await p.click('#k8Jam'); await p.waitForTimeout(900); await hold('stutter', 500, .7); await p.waitForTimeout(300); await hold('filter', 500, .1); await hold('drop', 400); await p.waitForTimeout(500); check(/^0:0[1-9]$/.test(await p.$eval('#k8Jam span', e => e.textContent)), 'the button counts the seconds'); await shot('perform-recording'); await p.click('#k8Jam'); await p.waitForSelector('.k8jam'); await shot('perform-jam');
  const J = await p.evaluate(() => { const l = cadencePerform808.state().last; let pk = 0, z = 0, m = 0; for (let i = 0; i < l.pcm.length; i += 2) { const a = Math.abs(l.pcm[i]); pk = Math.max(pk, a); if (a == 0) { z++; m = Math.max(m, z); } else z = 0; } let head = 0; for (let i = 0; i < l.sr * .1; i++) head = Math.max(head, Math.abs(l.pcm[i * 2])); return { secs: l.secs, pk: pk / 32768, gap: m / l.sr, head: head / 32768, log: l.log.map(x => x[1]), playing: cadenceCore.playing() }; });
  check(J.secs > 3 && J.secs < 9 && J.pk > .3 && J.pk < 1 && J.gap < .3 && J.head > .05 && ['stutter', 'filter', 'drop'].every(k => J.log.includes(k)) && !J.playing, 'the jam is kept, starts on the beat and has no holes: ' + JSON.stringify(J));
  const get = async k => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click(`[data-j="${k}"]`)]); return [d.suggestedFilename(), await readFile(await d.path())]; };
  const [an, ab] = await get('audio'); const A = await p.evaluate(async b => { const x = await ctx.decodeAudioData(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer); return x.duration; }, ab.toString('base64')); check(/^cadence-jam-.+\.mp3$/.test(an) && Math.abs(A - J.secs) < .15, `Save audio gives ${an}, ${A.toFixed(1)} s`);
  await p.waitForFunction(() => !cadencePerform808.state().making); const v = get('video'); await p.waitForSelector('.k8film'); await p.waitForTimeout(1500); await shot('perform-video'); const [vn, vb] = await v;
  const V = await p.evaluate(async ([b, t]) => { const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: t })), e = document.createElement('video'); e.muted = true; e.src = u; await new Promise((r, j) => { e.onloadeddata = r; e.onerror = j; }); let s = 0; try { const x = await ctx.decodeAudioData(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer), d = x.getChannelData(0); s = Math.sqrt(d.reduce((a, q) => a + q * q, 0) / d.length); s = [s, x.duration]; } catch (q) { s = String(q); } return [e.videoWidth, e.videoHeight, s]; }, [vb.toString('base64'), vn.endsWith('mp4') ? 'video/mp4' : 'video/webm']);
  check(/\.(mp4|webm)$/.test(vn) && V[0] == 720 && V[1] == 1280 && V[2][0] > .01 && Math.abs(V[2][1] - J.secs) < .8, `Save video gives ${vn}, ${Math.round(vb.length / 1024)} KB, upright, with its sound: ` + JSON.stringify(V));
  if (process.env.SHOTS) { const { writeFile } = await import('node:fs/promises'); await writeFile(join(process.env.SHOTS, an), ab); await writeFile(join(process.env.SHOTS, vn), vb); }

  // leaving puts everything back
  await p.waitForFunction(() => !cadencePerform808.state().making); await p.click('#k8Perf'); check(await p.$$eval('.k8pad', e => e.length) >= 4 && await p.evaluate(() => !cadencePerform808.state().plugged && !!cadencePerform808.state().last), 'the pads are back, and the jam waits'); await p.click('#k8Perf'); check(await p.isVisible('.k8jam'), 'come back and it is still there'); await p.click('[data-j="again"]'); await p.waitForFunction(() => cadenceCore.playing()); check(await p.$$eval('[data-fx]', e => e.length) == 4, 'Jam again starts over');
  await p.click('#k8Jam'); await p.waitForTimeout(1600); await p.click('.k8g [data-st="ukg"]'); await p.waitForFunction(() => cadenceCore.song().fs == 'garage'); check(await p.evaluate(() => cadencePerform808.state().rec && cadenceCore.playing()) && await p.$$eval('[data-fx]', e => e.length) == 4, 'changing style keeps the jam rolling'); await at('drop', .5, 'pointerdown');
  await p.click('.k8top [data-go="home"]'); check(await p.waitForFunction(() => { const s = cadencePerform808.state(); return !s.rec && !s.plugged && !s.held.length && s.last && !cadenceCore.playing(); }, null, { timeout: 5000 }).then(() => 1, () => 0), 'going home mid-jam keeps it and lets go of everything');
  await p.click('#home [data-go="listen"]'); await p.click('#listen [data-go="demo"]'); await p.waitForSelector('#studio', { state: 'visible' }); await p.click('#play'); await p.waitForTimeout(1200); check(await peak(1500, 'drums') > .003 && await peak(800, 'all') > .01, 'and the Studio sounds as it did');
} catch (e) { failures.push(e.message); console.log('FAIL ' + e.stack); }
check(!errors.length, 'no errors on the page' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close(); server.close(); console.log(failures.length ? `${failures.length} failed` : 'all good'); process.exit(failures.length ? 1 : 0);
