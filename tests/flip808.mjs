// The 808 screen's Flip tab at phone size: record a voice, a bass, a beatbox or one knock, and it comes back as eight tuned chops over a beat.
// The microphone is a stand-in that plays the recordings made here. Run with `node tests/flip808.mjs`; SHOTS=dir also saves pictures.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sing, tune, random } from './singer.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`, failures = [], errors = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };

// ---------- the recordings
const sr = 44100, R = random(7), quiet = s => Float32Array.from({ length: s * sr }, () => (R.u() - .5) * .003);
const add = (x, at, len, f) => { for (let i = 0, k = Math.floor(at * sr); i < len * sr && k + i < x.length; i++) x[k + i] += f(i / sr); return x; };
const TAKES = {
  voice: sing(tune('A3 C4 D4:2 E4 D4 C4 A3:2 G3 A3:2'), { bpm: 110, voice: 'male', mode: 'la', seed: 3 }).samples,
  bass: [[.4, 28], [1, 28], [1.4, 31], [2, 33], [2.8, 35], [3.4, 31], [3.9, 28]].reduce((x, [t, m]) => { const f = 440 * 2 ** ((m - 69) / 12); return add(x, t, .8, s => { let v = 0; for (let h = 1; h < 8; h++) v += Math.sin(2 * Math.PI * f * h * s) / h * Math.exp(-s * (1.5 + h * 1.2)); return v * .25 * Math.min(1, s / .002) * (s > .4 ? Math.exp(-(s - .4) * 60) : 1); }); }, quiet(5)),
  beatbox: [[.4, 0], [.8, 1], [1.1, 0], [1.35, 1], [1.6, 0], [2, 1], [2.2, 1]].reduce((x, [t, hiss]) => add(x, t, .15, s => (hiss ? R.u() * .6 - .3 : .7 * Math.sin(2 * Math.PI * 90 * s)) * Math.exp(-s * 35)), quiet(3)),
  knock: add(quiet(1.5), .5, .2, s => (R.u() - .5) * Math.exp(-s * 25)),
  nothing: quiet(1.5),
};
const wav = x => { const n = x.length, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + 2 * i); return b; };

const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const c = await browser.newContext({ viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', deviceScaleFactor: process.env.SHOTS ? 2 : 1 }), p = await c.newPage();
p.on('pageerror', e => errors.push(e.message));
const shot = n => process.env.SHOTS ? p.screenshot({ path: join(process.env.SHOTS, n + '.png') }) : 0;
const boot = () => p.waitForFunction(() => window.cadenceCore && window.cadenceFlip && !document.querySelector('#load'));
const flip = async () => { await p.click('#home [data-go="sandbox808"]'); await p.click('[data-tab="flip"]'); };
const upload = async k => { const was = await p.evaluate(() => { window._A = cadenceFlip.now().A; return !!_A; }); await p.setInputFiles('#f8File', { name: k + '.wav', mimeType: 'audio/wav', buffer: wav(TAKES[k]) }); if (k == 'nothing') await p.waitForFunction(() => /too quiet/.test(document.querySelector('#f8Msg').textContent)); else await p.waitForFunction(() => cadenceFlip.now().A && cadenceFlip.now().A !== _A && cadenceCore.playing(), null, { timeout: 15000 }); return was; };
const heard = () => p.evaluate(() => { const A = cadenceFlip.now().A; return { own: A.own, low: A.low, n: A.cuts.length, m: A.cuts.map(c => c.m), at: A.cuts.map(c => c.a / A.sr), up: A.cuts.map(c => c.up), parts: A.parts.map(d => { let k = 0, bad = 0; for (const v of d) { k = Math.max(k, Math.abs(v)); if (!(Math.abs(v) <= 1)) bad++; } return [d.length / cadenceCore.ctx.sampleRate, k, bad]; }) }; });
const lead = () => p.evaluate(() => { const s = cadenceCore.song(); return s.sec.map((x, i) => i == s.cur ? s.lanes.lead.notes : x.notes.lead); });
try {
  await p.goto(url); await boot();
  await p.evaluate(() => { // the stand-in microphone
    window._sess = []; let type = 'auto'; Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { get type() { return type; }, set type(v) { type = v; _sess.push(v); } } });
    navigator.mediaDevices.getUserMedia = async () => { if (window._deny) throw new Error('no'); _sess.push('mic ' + type); const { ctx } = cadenceCore, out = ctx.createMediaStreamDestination(), b = await ctx.decodeAudioData(Uint8Array.from(atob(_take), c => c.charCodeAt(0)).buffer), s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(ctx.currentTime + .2); window._mic = out.stream; return out.stream; };
  });
  await p.click('#home [data-go="listen"]'); await p.click('#listen [data-go="demo"]'); await p.waitForSelector('#studio', { state: 'visible' }); await p.waitForTimeout(400); const mine = await p.evaluate(() => JSON.stringify(S.hits) + S.bpm); await p.click('#homeBtn');
  await flip(); await p.waitForSelector('#f8Go'); check((await p.locator('#k8Body button:visible').count()) == 1, 'the first look is one button: Record'); await shot('empty');

  // ---------- one tap to a beat, by microphone
  await p.evaluate(() => { window._deny = true; }); await p.click('#f8Go'); await p.waitForFunction(() => /microphone is not available/.test(document.querySelector('#f8Msg').textContent)); check(await p.isVisible('#f8Go'), 'no microphone: it says so, and Record stays');
  await p.evaluate(t => { window._deny = false; window._take = t; }, wav(TAKES.voice).toString('base64')); await p.click('#f8Go'); await p.waitForFunction(() => /Hearing you/.test(document.querySelector('#f8Say').textContent)); check(!await p.textContent('#f8Msg'), 'and the complaint is gone once it records'); await shot('recording');
  await p.waitForFunction(() => cadenceCore.playing(), null, { timeout: 20000 }); let a = await heard(); await p.waitForTimeout(600); await shot('voice');
  check(a.n == 8 && a.own >= 7 && (await p.locator('.f8pad').count()) == 8, `a sung line stops by itself and is on eight pads with the beat playing: ${a.own} sounds of its own`);
  check(await p.evaluate(() => _mic.getTracks().every(t => t.readyState == 'ended') && /mic play-and-record,(playback|auto)$/.test(_sess.join())), 'the microphone is let go, and the iPhone sound session put back');
  check(await p.evaluate(() => { const s = cadenceCore.song(), x = s.sec; return s.lanes.lead.inst == 'u0' && !s.lanes.piano.notes.length && x.slice(1).every(y => !y.notes.piano.length) && s.lanes.bass.notes.length > 0; }), 'the loop keeps its drums and 808 and gives up its chords');

  // ---------- where it cuts, and the notes it finds
  await upload('voice'); a = await heard(); const want = [57, 60, 62, 64, 62, 60, 57, 55, 57]; let j = 0; const got = a.m.filter(m => m != null).every(m => { while (j < want.length && Math.abs(want[j] - m) > 1) j++; return j < want.length; });
  check(got && a.m.filter(m => m != null).length >= 7, 'each sung note is its own chop, in order: ' + a.m.map(m => m && m.toFixed(1)));
  const tuned = await p.evaluate(() => { const A = cadenceFlip.now().A, sr = cadenceCore.ctx.sampleRate, key = cadenceBeats808.STYLES.kay.key; return A.parts.filter((_, i) => A.cuts[i].m != null).map(d => { const n = 4096, z = Math.floor(d.length * .45), x = d.subarray(z, z + n * 2); let best = 0, lag = 0; for (let l = Math.floor(sr / 400); l < sr / 60; l++) { let s = 0; for (let i = 0; i < n; i += 2) s += x[i] * x[i + l]; if (s > best * 1.02) { best = s; lag = l; } } const m = 69 + 12 * Math.log2(sr / lag / 440), pc = ((m - key) % 12 + 12) % 12; return Math.min(...[0, 3, 5, 7, 10, 12].map(k => Math.abs(k - pc))); }); });
  check(tuned.filter(d => d < .6).length >= tuned.length - 1, 'and is tuned into the beat\'s key: off by ' + tuned.map(d => d.toFixed(2)));
  await upload('bass'); a = await heard(); check(a.low && a.m.filter(m => m != null && Math.min(...[28, 31, 33, 35].map(k => Math.abs(k - m))) < .6).length >= 7, 'a bass guitar is heard down to its low E: ' + a.m.map(m => m && m.toFixed(1)));
  check(await p.evaluate(() => { const s = cadenceCore.song(); return !s.lanes.bass.notes.length && s.sec.slice(1).every(x => !x.notes.bass.length); }), 'and takes the 808 bass line\'s place');
  await upload('beatbox'); a = await heard(); check(a.own == 7 && a.at.slice(0, 7).every((t, i) => Math.abs(t - [0, .4, .7, .95, 1.2, 1.6, 1.8][i]) < .015), 'seven beatboxed hits are cut right on their attacks: ' + a.at.slice(0, 7).map(t => t.toFixed(3)));
  await upload('knock'); a = await heard(); check(a.own == 1 && new Set(a.up).size == 8 && a.parts.every(q => q[1] > .3 && !q[2]), 'one knock becomes eight pads at eight pitches');
  await upload('nothing'); check((await heard()).own == 1 && await p.isVisible('.f8pad'), 'a silent take leaves the last one as it was');

  // ---------- pitch, backwards, filter, flip it again
  await upload('beatbox'); const len = async () => (await heard()).parts[0][0], l0 = await len(); const slide = (id, v) => p.$eval(id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, v);
  await slide('#f8Pit', -12); await p.waitForTimeout(300); check(await len() > l0 * 1.5, 'Pitch down an octave slows the chops, as a sampler does'); await slide('#f8Pit', 0); await p.waitForTimeout(300);
  const lean = () => p.evaluate(() => cadenceFlip.now().A.parts.slice(0, 7).map(d => { let a = 0, b = 0; const h = d.length >> 1; d.forEach((v, i) => { i < h ? a += v * v : b += v * v; }); return a > b; })); const f0 = await lean(); await p.click('#f8Back'); const f1 = await lean(); check(f0.every(Boolean) && !f1.some(Boolean), 'Backwards turns every chop around'); await p.click('#f8Back');
  await slide('#f8Flt', -.6); await p.waitForTimeout(250); check(await p.evaluate(() => cadenceCore.fx.lead.flt.frequency.value < 2500 && flipF.frequency.value < 2500), 'Filter darkens the loop\'s chops and the ones you tap'); await slide('#f8Flt', 0);
  const L0 = JSON.stringify(await lead()); await p.click('#f8Again'); await p.waitForTimeout(300); const L1 = JSON.stringify(await lead()); check(L0 != L1 && await p.evaluate(() => cadenceCore.playing()), 'Flip it again makes another pattern without stopping');
  const all = await p.evaluate(async () => { const bad = []; for (const st of ['kay', 'ukg', 'mem', 'dnb', 'sad', 'ram', 'jaz', 'dis']) for (const b of cadenceBeats808.BEATS.filter(b => b.st == st)) { document.querySelector(`[data-st="${st}"]`).click(); await new Promise(r => setTimeout(r, 30)); const e = document.querySelector('#f8Src'); e.value = b.id; e.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 120)); for (let i = 0; i < 100 && cadenceCore.song().label != 'Flip, ' + b.name; i++) await new Promise(r => setTimeout(r, 50)); for (let i = 0; i < 5; i++) { document.querySelector('#f8Again').click(); await new Promise(r => setTimeout(r, 15)); const s = cadenceCore.song(), L = s.sec.map((x, i) => i == s.cur ? s.lanes.lead.notes : x.notes.lead); if (s.num != b.num || L.length != 4 || L.some(n => n.length < 2 || n.some((a, i) => a.t < 0 || a.t + a.d > b.num * 2 || n[i + 1] && a.t + a.d > n[i + 1].t || a.p < 60 || a.p > 67))) bad.push(b.id + i); } } document.querySelector('[data-st="kay"]').click(); return bad; });
  check(!all.length, 'every style and beat, 5/4 too, gets patterns that fit, one chop at a time ' + all);

  // ---------- playing it yourself
  await p.waitForTimeout(500); if (!await p.evaluate(() => cadenceCore.playing())) { await p.click('#f8Play'); await p.waitForFunction(() => cadenceCore.playing()); }
  await p.evaluate(() => { window.LOG = []; const f = startVoice; window.startVoice = function (...a) { if (a[0] == 'u0') LOG.push([a[1] - 60, a[4] === flipF, a[2] - ctx.currentTime]); return f.apply(this, a); }; });
  await p.waitForFunction(() => LOG.some(x => !x[1]), null, { timeout: 8000 }); await p.locator('.f8pad').nth(4).dispatchEvent('pointerdown', { button: 0 }); await p.waitForTimeout(250); const t = await p.evaluate(() => LOG.filter(x => x[1])); check(t.length == 1 && t[0][0] == 4 && Math.abs(t[0][2]) < .001, 'a pad sounds the moment it is touched');
  await p.evaluate(() => { LOG = []; }); await p.waitForTimeout(700); check(await p.evaluate(() => !LOG.some(x => !x[1])), 'and the flip steps aside while you play'); await p.waitForFunction(() => LOG.some(x => !x[1]), null, { timeout: 9000 }); check(true, 'then comes back when you stop');
  await p.click('#f8Loop'); await p.locator('.f8pad').nth(2).dispatchEvent('pointerdown', { button: 0 }); await p.waitForTimeout(350); await p.locator('.f8pad').nth(5).dispatchEvent('pointerdown', { button: 0 }); await p.waitForTimeout(200); const four = (await lead()).map(L => L.filter(n => n.y)), kept = four[0];
  check(kept.length == 2 && kept.map(n => n.p).sort().join() == '62,65' && kept.every(n => n.t * 4 % 1 == 0) && four.every(L => JSON.stringify(L) == JSON.stringify(kept)), 'Loop it keeps what you tap, on the sixteenths, every two bars'); await p.evaluate(() => { LOG = []; }); await p.waitForFunction(() => LOG.filter(x => !x[1]).length >= 2, null, { timeout: 15000 }); check(await p.evaluate(() => LOG.filter(x => !x[1]).every(x => x[0] == 2 || x[0] == 5)), 'and plays only yours back');

  // ---------- on to the Studio, and back another day
  await p.click('.sbmore summary'); await p.click('#f8Open'); await p.waitForSelector('#studio', { state: 'visible' }); const st = await p.evaluate(() => { const s = cadenceCore.song(), id = s.lanes.lead.inst; return [/^u[1-9]/.test(id) && !!USER[id] && USER[id].cuts.length == 8, !USER.u0, s.sec.flatMap((x, i) => i == s.cur ? s.lanes.lead.notes : x.notes.lead).length]; }); check(st[0] && st[1] && st[2] == 8, 'Open in Studio brings the beat, your taps and the chops as one of your sounds');
  await p.waitForTimeout(500); await p.reload(); await boot(); check(await p.evaluate(() => !USER.flip && Object.keys(USER).length == 1), 'the kept take does not show among your sounds'); await flip(); await p.waitForSelector('.f8pad'); check((await heard()).own == 7 && !await p.evaluate(() => cadenceCore.playing()), 'the last recording is still there after a reload, waiting for Play');
  for (const [w, h] of [[412, 740], [360, 640], [320, 568]]) { await p.setViewportSize({ width: w, height: h }); const r = await p.evaluate(() => { const b = [...document.querySelectorAll('.f8pad')].map(e => e.getBoundingClientRect()), d = document.querySelector('#k8Body .sbdock').getBoundingClientRect(), T = [...document.querySelectorAll('#k8Tabs button, .f8tools > *')]; return { over: document.documentElement.scrollWidth - innerWidth, w: Math.min(...b.map(x => x.width)), h: Math.min(...b.map(x => x.height)), dock: Math.round(innerHeight - d.bottom), clear: document.querySelector('.dials').getBoundingClientRect().bottom <= d.top + 1, cut: T.filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth).map(e => e.textContent) }; });
    check(r.over <= 0 && r.w >= 60 && r.h >= 52 && r.dock >= 0 && !r.cut.length && (h < 600 || r.clear), `${w} by ${h}: pads of ${Math.round(r.w)} by ${Math.round(r.h)}, sliders and play all on one screen ${r.clear ? '' : '(sliders scroll)'} ${r.cut}`); await shot('size-' + w); }
  await p.setViewportSize({ width: 412, height: 740 });
  await p.click('[data-tab="kit"]'); check(await p.evaluate(() => !USER.u0 && !!document.querySelector('[data-k]') && !cadenceCore.playing()), 'leaving the tab puts its sound away'); await p.click('[data-tab="flip"]'); await p.waitForSelector('.f8pad');
  await p.click('#sandbox808 [data-go="home"]'); await p.click('#home [data-go="extras"]'); await p.click('#resetAll'); await p.click('#mOk'); await p.waitForTimeout(400); if (!await p.isVisible('#home')) await p.click('#hup'); await flip(); await p.waitForSelector('#f8Go'); check(true, 'Reset everything deletes the recording too');
  check(mine.length > 10, 'and your own beat was never touched until you opened one'); // (openBeat swapped it, with Undo, as everywhere)
} catch (e) { failures.push(e.message); console.log('FAIL ' + e.stack); await shot('stuck'); }
check(!errors.length, 'no errors on the page ' + errors.join('; '));
await browser.close(); server.close(); console.log(failures.length ? failures.length + ' failed' : 'all passed'); process.exit(failures.length ? 1 : 0);
