// Hum a tune, on a phone-sized screen: a synthetic singer (tests/singer.mjs) sings into a stand-in microphone, in time with the
// count-in, and the notes have to land in the piano roll. Run with `node tests/hum.mjs`; set CHROME_PATH to use a specific Chrome.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sing, tune, truth } from './singer.mjs';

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
  args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const phone = { viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true };
async function open(o = {}) {
  const c = await browser.newContext({ ...phone, serviceWorkers: 'block', ...o }), p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); p.setDefaultTimeout(12000); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  return [p, c];
}
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png`, fullPage: n.endsWith('-all') }); };
// the stand-in microphone is silent until sang() gives it a voice; `late` is how far behind the count-in the singer comes in
const mic = p => p.evaluate(() => {
  window._sess = []; let type = 'auto'; Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { get type() { return type; }, set type(v) { type = v; _sess.push(v); } } });
  navigator.mediaDevices.getUserMedia = async () => { _sess.push('mic ' + type); if (window._no) throw new Error('blocked'); if (window._slow) await new Promise(r => setTimeout(r, window._slow)); window._mic = cadenceCore.ctx.createMediaStreamDestination(); return _mic.stream; };
});
const voice = (p, rec) => p.evaluate(async ([b64, sr, lead]) => {
  const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), x = new Float32Array(raw.buffer), { ctx } = cadenceCore, b = ctx.createBuffer(1, x.length, sr); b.copyToChannel(x, 0);
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(_mic); s.start(Math.max(ctx.currentTime, cadenceHum.beatOne() - lead));
}, [Buffer.from(rec.samples.buffer).toString('base64'), rec.sr, rec.start]);
const sang = async (p, rec) => { await p.click('#hmGo'); await p.waitForFunction(() => cadenceHum.state() === 'sing'); await voice(p, rec); };
const done = p => p.waitForFunction(() => cadenceHum.state() !== 'sing' && cadenceHum.state() !== 'work', null, { timeout: 40000 });
const lane = (p, k) => p.evaluate(k => { const s = cadenceCore.song(); return { n: s.lanes[k].notes.map(n => [n.t, n.p, n.d]).sort((a, b) => a[0] - b[0]), num: s.num, den: s.den, group: s.group, bpm: s.bpm, bars: s.bars }; }, k);
// notes on the right step and the right pitch, whatever octave the track put them in
const right = (want, got) => { const up = got.length ? 12 * Math.round((got[0][1] - want[0].p) / 12) : 0; return want.filter(w => got.some(g => Math.abs(g[0] - w.t) < .01 && g[1] === w.p + up)).length; };
const wide = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const FIVE = tune('D4:2 E4 F#4 F#4 | A4:3 G4:2 | F#4 E4 D4 B3 B3 | D4:3 -:2'), SEVEN = tune('A3:2 C4:2 D4:3 | E4 E4 D4:2 C4:3 | G3:2 B3:2 D4:2 D4 | A3:4 -:3');
const attempt = async (name, f) => { try { await f(); } catch (e) { check(false, `${name}: ${e.message.split('\n').slice(0, 3).join(' ')}`); } };

await Promise.all([
  // 5/4 from the title page into an empty beat, sung a little late
  attempt('five four', async () => {
    const [p, c] = await open(); await mic(p); await p.click('#homeHum');
    await p.click('#hmMeter [data-n="5"]'); check(/^5\/4 at 100 bpm/.test(await p.textContent('.hmrec b')) && await wide(p), 'an empty beat lets you pick the meter to sing in, and it fits the phone'); await shot(p, 'hum-setup');
    for (let i = 0; i < 10; i++) await p.click('#hmUp');
    await p.click('#hmBars [data-v="4"]'); const rec = sing(FIVE, { bpm: 140, seed: 7, late: .07, bar: 5 });
    await sang(p, rec); await p.waitForTimeout(700); check(/^(Listen|Get ready)/.test(await p.textContent('#hmBig')), 'a bar of counting in comes first'); await shot(p, 'hum-count');
    await p.waitForFunction(() => /Bar 3/.test(document.querySelector('#hmBig').textContent)); check(await p.evaluate(() => document.querySelectorAll('#hmLit .on').length === 1 && document.querySelectorAll('#hmLit span').length === 2), 'one light per beat, grouped 3+2'); await shot(p, 'hum-sing');
    await done(p); await p.waitForSelector('#hmKeep'); check(await wide(p), 'the notes page fits the phone'); await shot(p, 'hum-result-all');
    check(await p.evaluate(() => _mic.stream.getTracks().every(t => t.readyState === 'ended')) && /play-and-record,mic play-and-record,(playback|auto)$/.test(await p.evaluate(() => _sess.join())), 'the mic is off again, and the iPhone audio session went there and back');
    await p.click('#hmKeep'); const s = await lane(p, 'lead'), ok = right(FIVE, s.n);
    check(s.num === 5 && s.den === 4 && s.bpm === 140 && s.bars === 4 && same(s.group, [3, 2]), `the beat is now 5/4 at 140 bpm, four bars: ${s.num}/${s.den} ${s.bpm} ${s.bars}`);
    check(ok === FIVE.length && s.n.length === FIVE.length, `5/4 sung in time: ${ok} of ${FIVE.length} notes on the right step and pitch, ${s.n.length} written`);
    check(await p.isVisible('#kb') && await p.isVisible('.inner canvas') && await p.getAttribute('#tabs [data-t="lead"]', 'aria-selected') === 'true', 'the tune opens in the Lead piano roll'); await shot(p, 'hum-roll');
    await p.click('#undoT .btn'); const u = await lane(p, 'lead'); check(!u.n.length && u.num === 4, 'one Undo takes it all back'); await c.close();
  }),
  // 7/8 with no count-in, onto a track of a beat that is already there
  attempt('seven eight', async () => {
    const [p, c] = await open(); await mic(p);
    await p.evaluate(() => { const s = cadenceCore.blank(7, 8, 210); s.hits.push({ t: 0, k: 'kick', v: 90 }); s.lanes.bass.notes.push({ t: 0, d: 2, p: 40, v: 90 }); return cadenceCore.openBeat(s, 'bass'); });
    await p.click('#trkBtn'); await p.click('#humTrk'); await p.click('#hmMode [data-v="free"]'); check(!(await p.isVisible('#hmMeter')), "a beat with something in it keeps its own meter");
    await sang(p, sing(SEVEN, { bpm: 222, seed: 11, mode: 'da', voice: 'male', bar: 7 })); await done(p); await p.waitForSelector('#hmKeep');
    check(await p.isVisible('#hmAdd'), 'a track with notes asks whether to replace them'); await p.click('#hmAdd [data-v="add"]'); await p.click('#hmKeep');
    const s = await lane(p, 'bass'), got = s.n.filter(n => !(n[0] === 0 && n[1] === 40)), ok = right(SEVEN, got);
    check(ok >= SEVEN.length - 1 && got.length <= SEVEN.length + 1 && s.n.length === got.length + 1, `7/8 sung freely: ${ok} of ${SEVEN.length} notes right, next to the note that was there (${JSON.stringify(s.n)})`);
    check(s.bpm === 210 && s.num === 7 && s.bars === 4, 'the beat keeps its speed and grows to fit the tune: ' + s.bars + ' bars'); check(s.n.every(n => n[1] >= 28 && n[1] <= 55), 'the tune sits inside the bass range'); await c.close();
  }),
  // over your own beat, then the tidy-up buttons
  attempt('tidy', async () => {
    const [p, c] = await open(); await mic(p); await p.evaluate(() => { const s = cadenceCore.blank(4, 4, 120); s.hits.push({ t: 0, k: 'kick', v: 90 }); return cadenceCore.openBeat(s, 'lead'); });
    await p.click('#humNew'); await p.click('#hmBars [data-v="2"]'); await p.click('#hmBack [data-v="beat"]');
    const line = tune('C4 D4 E4 F4 | G4 A4 G4:2'); await sang(p, sing(line, { bpm: 120, seed: 3 })); await p.waitForFunction(() => /Bar 1/.test(document.querySelector('#hmBig').textContent));
    check(await p.evaluate(() => cadenceCore.playing()), 'My beat plays while you sing'); await done(p); await p.waitForSelector('#hmKeep'); check(!(await p.evaluate(() => cadenceCore.playing())), 'and stops when you are done');
    const peek = () => p.evaluate(() => document.querySelector('#hmSay').textContent);
    check(/^7 notes/.test(await peek()), 'it says what it heard: ' + await peek()); check(await p.isDisabled('#hmL'), 'a tune at the very start cannot go earlier'); await p.click('#hmR'); check(await p.isEnabled('#hmL'), 'a step later, it can');
    await p.click('#hmPlay'); await p.waitForFunction(() => document.querySelector('#hmPlay').textContent === 'Stop'); await p.click('#hmVoice'); check(await p.textContent('#hmPlay') === 'Hear the notes' && await p.textContent('#hmVoice') === 'Stop', 'hearing your voice stops the notes'); await p.click('#hmVoice');
    await p.click('#hmKey [data-v="key"]'); check(await p.isDisabled('#hmOd'), 'an octave that would leave the track is greyed out'); await p.click('#hmOu'); await p.click('#hmKeep'); const s = await lane(p, 'lead');
    check(s.n[0][0] === .5 && s.n[0][1] === 72, 'Later and Octave up carry over to the grid: ' + JSON.stringify(s.n[0])); check(right(line.map(n => ({ ...n, t: n.t + .5 })), s.n) === line.length, 'every note of the scale is there');
    check(await p.evaluate(() => cadenceCore.song().key && cadenceCore.song().key.r) === 0, 'keeping to the key lights that key on the grid'); await c.close();
  }),
  // the ways it goes wrong
  attempt('trouble', async () => {
    const [p, c] = await open({ viewport: { width: 360, height: 640 } }); await mic(p); await p.click('#homeHum'); check(await wide(p), 'it fits a 360 px phone');
    await p.evaluate(() => { window._no = 1; }); await p.click('#hmGo'); await p.waitForFunction(() => /not available/.test(document.querySelector('#hmMsg').textContent)); check(await p.isEnabled('#hmGo'), 'a blocked microphone says so and lets you try again');
    await p.evaluate(() => { window._no = 0; }); await p.click('#hmMode [data-v="free"]'); await p.click('#hmGo'); await p.waitForFunction(() => cadenceHum.state() === 'sing'); await p.waitForTimeout(600); await p.click('#hmStop'); await done(p);
    check(/too quiet/.test(await p.textContent('#hmMsg')), 'silence says it was too quiet');
    // leaving while the phone is still asking, and in the middle of a take
    await p.evaluate(() => { window._slow = 500; }); await p.click('#hmGo'); await p.click('#humtune [data-go="home"]'); await p.waitForTimeout(800); check(await p.evaluate(() => _mic.stream.getTracks().every(t => t.readyState === 'ended') && !window.cadenceMicOn && cadenceHum.state() === 'setup'), 'leaving while the phone asks lets the mic go');
    await p.evaluate(() => { window._slow = 0; }); await p.click('#homeHum'); await p.click('#hmGo'); await p.waitForFunction(() => cadenceHum.state() === 'sing'); await p.goBack(); await p.waitForTimeout(200);
    check(await p.isVisible('#home') && await p.evaluate(() => _mic.stream.getTracks().every(t => t.readyState === 'ended') && !window.cadenceMicOn), 'going back in the middle of a take turns the mic off'); await c.close();
  }),
]);
await browser.close(); server.close();
check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
console.log(failures.length ? `${failures.length} check(s) failed` : 'all good'); process.exit(failures.length ? 1 : 0);
