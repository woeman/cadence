// Sampler, live keys and sound picker: bugs found by playing the app by hand, each kept fixed by a short check.
// Run with `node tests/hunt-sampler.mjs`; set CHROME_PATH to use a specific Chrome.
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
  args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
async function open(o = {}) {
  const c = await browser.newContext({ ...phone, serviceWorkers: 'block', ...o }), p = await c.newPage();
  await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  return [p, c];
}
// a WAV file holding tones: [seconds, hertz, length]
const wav = (tones, secs = 2, sr = 22050) => {
  const n = secs * sr, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (const [at, f, len] of tones) for (let i = 0; i < len * sr; i++) b.writeInt16LE(Math.round(19000 * Math.sin(2 * Math.PI * f * i / sr) * Math.min(1, i / 60, (len * sr - i) / 200)), 44 + 2 * (Math.floor(at * sr) + i));
  return b;
};
const up = async (p, name, buffer) => { await p.setInputFiles('#file', { name, mimeType: 'audio/wav', buffer }); await p.waitForFunction(n => document.querySelector('#recState').textContent.startsWith(n), name); };
const run = (p, code) => p.evaluate(c => eval(c), code); // the app's files share one scope, so a check can read it
const beat = async (p, tab, num = 4) => { await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="newbeat"]')); await p.evaluate(n => { document.querySelector('#nbNum').value = n; }, num); await p.click('#nbGo'); await p.click(`#tabs [data-t="${tab}"]`); };
const again = async p => { await p.reload(); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load')); await p.click('#mainGo'); await p.click('#tabs [data-t="sampler"]'); };
const sections = {
  async sounds() {
    const [p, c] = await open(); await beat(p, 'sampler');
    // a sound in use, removed and brought back
    await up(p, 'one.wav', wav([[.3, 200, .1]])); await p.click('#asDrum');
    await run(p, `S.hits.push({t:1,k:'u1',v:70});changed();addSong('Old',S);newSec(true);0`);
    await p.click('#ulist [data-del]');
    check(!(await p.isVisible('#jam .pad')) && await run(p, 'S.sec.every(x=>!x.hits.length)'), 'Remove takes the pad off the Sampler tab, and its hits out of every section');
    await p.click('#undo');
    check(await run(p, `!!USER.u1&&S.hits.length==1&&dname('u1')=='one'`) && await p.isVisible('#ulist [data-del="u1"]'), 'Undo brings the removed sound back, not just its row');
    await p.waitForTimeout(500); await again(p);
    check(await run(p, `dname('u1')`) === 'one', 'and it is still there after a reload');
    await p.click('#ulist [data-del]'); await p.waitForTimeout(500); await again(p);
    await up(p, 'two.wav', wav([[.3, 900, .1]])); await p.click('#asDrum');
    check(await run(p, `const o=songs()[0].S.drumRows;o.map(dname).pop()`) === 'Missing sample', 'a new sound does not take the place of a removed one in an old saved song');
    // pitch, trim and chops
    await p.click('#more summary'); await up(p, 'a.wav', wav([[.2, 220, 1]])); await p.click('#findP');
    const was = await p.textContent('#pmsg'); await up(p, 'b.wav', wav([[.2, 330, 1]]));
    check(/A3/.test(was) && await p.textContent('#pmsg') === '' && await p.inputValue('#root') === '60', 'a new sound does not keep the last one\'s pitch');
    await p.evaluate(() => scrollTo(0, 0));
    const cdp = await c.newCDPSession(p), r = await p.evaluate(() => { const r = document.querySelector('#wave').getBoundingClientRect(); return [r.left, r.top + 50, r.width]; }), touch = (type, ...at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at.map(x => ({ x, y: r[1], id: 1 })) });
    await touch('touchStart', r[0] + r[2] * .1); const l0 = parseFloat(await p.textContent('#len'));
    for (let i = 1; i < 7; i++) await touch('touchMove', r[0] + r[2] * (.1 + i * .05)); await touch('touchEnd');
    const l1 = parseFloat(await p.textContent('#len')); check(l0 - l1 > .5, `the edge of the wave follows your finger: ${l0} s to ${l1} s`);
    await p.selectOption('#lane', 'bass'); await p.click('#chopN [data-n="4"]'); await p.click('#chopKeys');
    check(/slice 1 on C2/.test(await p.textContent('#msg')) && await run(p, 'USER[S.lanes.bass.inst].root') === 36, 'chops on the Bass start on a key it has');
    // away before the file is read
    await p.evaluate(() => { const d = cadenceCore.ctx.decodeAudioData; cadenceCore.ctx.decodeAudioData = function (a, ok, no) { return new Promise(r => setTimeout(r, 200)).then(() => d.call(this, a)).then(b => { ok(b); return b; }, e => { no(e); }); }; });
    await p.setInputFiles('#file', { name: 'bad.mp4', mimeType: 'video/mp4', buffer: Buffer.from('not a video') });
    const n = errors.length; await p.click('#tabs [data-t="lead"]'); await p.waitForTimeout(500);
    check(errors.length === n, 'leaving while a file is read causes no error');
    // Back shuts the picker
    await p.click('#inst'); await p.goBack(); await p.waitForTimeout(150);
    check(!(await p.isVisible('#sheet')) && await p.isVisible('#studio'), 'Back closes the sound picker and stays in the Studio');
    await c.close();
  },
  async record() {
    const [p, c] = await open(); await beat(p, 'sampler');
    await p.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { const { ctx } = cadenceCore, o = ctx.createMediaStreamDestination(), s = ctx.createOscillator(); s.connect(o); s.start(ctx.currentTime + .4); s.stop(ctx.currentTime + .7); return o.stream; }; });
    await p.click('#recBtn'); await p.waitForFunction(() => document.querySelector('#recBtn').textContent === 'Stop'); await p.click('#recBtn');
    await p.waitForFunction(() => /^(Got it|That was|Nothing)/.test(document.querySelector('#recState').textContent), null, { timeout: 12000 });
    check(/^Got it/.test(await p.textContent('#recState')), 'a double tap on Record still records');
    await c.close();
  },
  async keys() {
    const [p, c] = await open(); await beat(p, 'lead', 11);
    await p.keyboard.down('a'); await p.evaluate(() => document.querySelector('#tabs [data-t="drums"]').click()); await p.keyboard.up('a');
    check(await run(p, 'REC.held.size') === 0, 'a key held while you switch tabs is let go');
    await run(p, 'REC.held.clear()'); await p.click('#tabs [data-t="lead"]');
    // Stop in an 11 beat count-in
    await p.evaluate(() => { window._osc = []; const s = OscillatorNode.prototype.start, d = AudioNode.prototype.disconnect; OscillatorNode.prototype.start = function (w) { _osc.push([this, w]); return s.call(this, w); }; AudioNode.prototype.disconnect = function (...a) { this._cut = true; return d.apply(this, a); }; });
    await p.click('#lrec'); await p.waitForTimeout(200);
    const left = await run(p, `stop();const w=_osc.filter(x=>x[1]>ctx.currentTime+.05);[w.length,w.filter(x=>!x[0]._cut).length]`);
    check(left[0] > 5 && left[1] === 0, 'Stop in the count-in takes back the clicks still to come: ' + left);
    // a note waiting for its place, then a change of section
    await run(p, `newSec(false);goSec('A');REC.count=false;S.bpm=60;recStart('lead')`);
    const pend = await run(p, `(async()=>{const at=x=>new Promise(r=>{const f=()=>playBeat(ctx.currentTime)>=x&&ctx.currentTime>t0?r():setTimeout(f,4);f()});await at(.8);keyOn(72,ctx.currentTime);keyOff(72);const n=REC.pend.length;goSec('B');await new Promise(r=>setTimeout(r,600));stash();stop();return[n,...S.sec.map(x=>x.notes.lead.length)]})()`);
    check(same(pend, [1, 1, 0]), 'a note played just before switching section stays in its own: ' + pend);
    // song play in 5/4, one bar each: a hair before B comes round
    const early = await run(p, `(async()=>{S.num=5;S.group=[3,2];S.bpm=200;S.bars=1;for(const x of S.sec){x.bars=1;x.notes.lead=[]}useSec(1);S.drumRows.push('snare');setPlayMode(true);recStart('lead');
      const press=async()=>{await new Promise(r=>{const f=()=>{const x=playBeat(ctx.currentTime);x>4.8&&x<4.97&&ctx.currentTime>t0?r():setTimeout(f,4)};f()});const t=ctx.currentTime;keyOn(72,t);padHit('snare',t);await new Promise(r=>setTimeout(r,120));keyOff(72);await new Promise(r=>setTimeout(r,600))};
      await press();recStop();const b=[S.lanes.lead.notes.map(n=>n.t),S.hits.map(h=>h.t)];goSec('A');recStart('lead');await press();stop();return[b,[S.lanes.lead.notes.map(n=>n.t),S.hits.map(h=>h.t)]]})()`);
    check(same(early, [[[0], [0]], [[], []]]), 'in song play, a press a hair early goes to the section it was meant for: ' + JSON.stringify(early));
    await c.close();
  },
};
const only = process.argv[2];
try { for (const k in sections) if (!only || only === k) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
