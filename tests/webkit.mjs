// Safari's engine: walks every screen in WebKit at iPhone width, plays and saves on them, and checks the things iPhones do differently.
// Run with `node tests/webkit.mjs`. It is not part of `npm test`, because it needs a WebKit:
//  - Playwright's, when it is installed (`npx playwright-core install webkit`, as .github/workflows/webkit.yml does), as an iPhone 13
//  - otherwise WebKitGTK's MiniBrowser through WebKitWebDriver (Debian and Ubuntu: webkit2gtk-driver, xvfb, pulseaudio), at the same width
// WEBKIT_DRIVER=playwright, webdriver or chrome picks one; chrome runs the same checks in Chrome, to compare. WEBKIT_SHOTS=dir keeps a picture of each screen.
import * as pw from 'playwright-core';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PHONE = { width: 390, height: 664 }; // what an iPhone 13 leaves a page in Safari
const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.md': 'text/plain', '.webmanifest': 'application/manifest+json' };
// runs before the app, so nothing that goes wrong while it loads is missed; the folds start open
const EARLY = `<script>window.__err=[];try{if(!localStorage.getItem('cadence.folds'))localStorage.setItem('cadence.folds','{"all":1}')}catch(e){}{const f=window.fetch;window.fetch=(u,...a)=>/^https:/.test(u)?Promise.reject(new TypeError('no outside network in this test')):f(u,...a)}addEventListener('error',e=>{if(e.message)__err.push(e.message+' @'+String(e.filename).split('/').pop()+':'+e.lineno)},true);addEventListener('unhandledrejection',e=>__err.push('unhandled rejection: '+(e.reason&&e.reason.name?e.reason.name+' '+e.reason.message:e.reason)));</script>`;
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  if (path == '/phone') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(`<!DOCTYPE html><body style="margin:0;background:#000"><iframe style="border:0;width:${PHONE.width}px;height:${PHONE.height}px" allow="clipboard-write;microphone;autoplay"></iframe>`); return; }
  try {
    let body = await readFile(join(root, path)); if (path == '/index.html') body = String(body).replace('<head>', '<head>' + EARLY).replace(/<link[^>]*fonts\.googleapis[^>]*>/g, '');
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const home = `http://127.0.0.1:${server.address().port}/`;
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- two ways to drive it, one small interface: open(url), ev(fn, arg), click(selector), shot(file), close()
async function viaPlaywright(name) {
  const chrome = name == 'chrome', b = await (chrome ? pw.chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }) : pw.webkit.launch());
  const c = await b.newContext(chrome ? { viewport: PHONE, hasTouch: true, isMobile: true } : pw.devices['iPhone 13']), p = await c.newPage(); p.setDefaultTimeout(8000);
  return { name: name + ' ' + b.version(), open: u => p.goto(u), ev: (f, a) => p.evaluate(f, a), click: q => p.click(q), shot: f => p.screenshot({ path: f }), close: () => b.close() };
}
async function viaWebDriver() {
  const kids = [], dir = await mkdtemp(join(tmpdir(), 'cadence-wk-')), run = (cmd, args, env) => { const k = spawn(cmd, args, { stdio: 'ignore', detached: true, env: { ...process.env, ...env } }); k.on('error', () => {}); kids.push(k); return k; };
  const close = async () => { if (id) await call('DELETE', '').catch(() => {}); for (const k of kids) try { process.kill(-k.pid); } catch {} await rm(dir, { recursive: true, force: true }); };
  // a sound card that goes nowhere, so audio runs in real time
  run('pulseaudio', ['-n', '--exit-idle-time=-1', '--use-pid-file=no', '-L', `module-native-protocol-unix socket=${dir}/pulse auth-anonymous=1`, '-L', 'module-null-sink'], { XDG_RUNTIME_DIR: dir, HOME: dir });
  const port = 20000 + Math.floor(Math.random() * 20000), at = `http://127.0.0.1:${port}/session`; let id = '';
  run('xvfb-run', ['-a', '-s', '-screen 0 900x1100x24', 'WebKitWebDriver', '--port=' + port], { PULSE_SERVER: `unix:${dir}/pulse`, HOME: dir, ...(process.getuid() ? {} : { WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1' }) }); // as root there is no sandbox; it only ever opens the server above
  const call = async (m, p, b) => { const r = await fetch(at + (id && '/' + id) + p, { method: m, body: b && JSON.stringify(b) }), j = await r.json(); if (!r.ok) throw new Error(j.value.error + ': ' + j.value.message); return j.value; };
  for (let i = 0; ; i++) try { await fetch(at.replace('/session', '/status')); break; } catch (e) { if (i > 60) { await close(); throw e; } await wait(200); }
  const lib = ['/usr/lib/x86_64-linux-gnu', '/usr/lib/aarch64-linux-gnu', '/usr/libexec', '/usr/lib64'].flatMap(d => [d + '/webkit2gtk-4.1/MiniBrowser', d + '/webkitgtk-6.0/MiniBrowser']).find(existsSync);
  let s; try { s = await call('POST', '', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: lib, args: ['--automation'] } } } }); } catch (e) { await close(); throw e; }
  id = s.sessionId; await call('POST', '/timeouts', { script: 40000 });
  const ev = async (f, a) => { const r = await call('POST', '/execute/async', { script: `const done=arguments[arguments.length-1];Promise.resolve().then(()=>(${f})(arguments[0])).then(v=>done({v:v===undefined?null:v}),e=>done({e:String(e&&e.message||e)}))`, args: [a === undefined ? null : a] }); if (r.e) throw new Error(r.e); return r.v; };
  // MiniBrowser's toolbar won't go as narrow as a phone, so the app runs in a frame that is
  await call('POST', '/window/rect', { width: 460, height: 760 }); await call('POST', '/url', { url: home + 'phone' }); await call('POST', '/frame', { id: 0 });
  return { name: 'WebKitGTK ' + s.capabilities.browserVersion, ev, open: async u => { await ev(u => { location.href = u; }, u); await wait(500); }, close,
    click: async q => { await ev(q => document.querySelector(q).scrollIntoView({ block: 'center' }), q); const e = Object.values(await call('POST', '/element', { using: 'css selector', value: q }))[0]; await call('POST', `/element/${e}/click`, {}); },
    shot: async f => writeFile(f, Buffer.from(await call('GET', '/screenshot'), 'base64')) };
}
const want = process.env.WEBKIT_DRIVER || (existsSync(pw.webkit.executablePath()) ? 'playwright' : 'webdriver');
const D = await (want == 'webdriver' ? viaWebDriver() : viaPlaywright(want));

// ---------- checks
const failures = [], check = (ok, msg, saw) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg + (ok || saw === undefined ? '' : ': ' + JSON.stringify(saw))); if (!ok) failures.push(msg); };
const shots = process.env.WEBKIT_SHOTS; if (shots) await mkdir(shots, { recursive: true });
const { ev } = D, shot = n => shots && D.shot(join(shots, n + '.png'));
const clean = async where => { const e = await ev(() => window.__err.splice(0)); check(!e.length, 'no errors: ' + where, e); };
const until = async (f, a, ms = 8000) => { const t = Date.now(); for (;;) { const r = await ev(f, a); if (r || Date.now() - t > ms) return r; await wait(100); } };
const press = q => ev(q => document.querySelector(q).click(), q); // a click from a script, so not a tap in Safari's eyes
// the loudest it gets after the last limiter in a little over a second
const loud = () => ev(async () => { const a = ctx.createAnalyser(), d = new Float32Array(2048); a.fftSize = 2048; lim.connect(a); let m = 0; for (let i = 0; i < 40 && m < .05; i++) { await new Promise(r => setTimeout(r, 50)); a.getFloatTimeDomainData(d); for (const v of d) m = Math.max(m, Math.abs(v)); } lim.disconnect(a); return m; });
const fresh = async (hash = '') => { await D.open(home + '?' + Date.now() + hash); await until(() => !!window.cadenceCore && !document.querySelector('#load')); await ev(() => { window.__dl = []; const o = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) __dl.push(this.download); else o.call(this); }; }); };
let ok = true;
try {
  console.log('in ' + D.name); await fresh();
  await D.click('#home [data-go="listen"]').then(() => D.click('#listen [data-go="demo"]')); check(await until(() => ctx.state == 'running', 0, 3000), 'the first tap turns the sound on'); const tapped = Date.now();

  // every screen: nothing wider than the phone, and no box that makes Safari zoom in when it is tapped
  const wide = [], tiny = new Set(), look = async n => {
    await wait(120); const r = await ev(() => ({ over: document.documentElement.scrollWidth - innerWidth, tiny: [...document.querySelectorAll('input,select')].filter(e => !/range|file|checkbox|radio/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16).map(e => e.id || e.className) }));
    if (r.over > 0) wide.push(n + ' by ' + r.over); r.tiny.forEach(x => tiny.add(x)); await shot(n); };
  for (const v of ['home', 'newbeat', 'makers', 'groove', 'tribute', 'remix', 'aisong', 'aiprompt', 'aisongs', 'library', 'practice', 'challenge', 'packs', 'sandbox808', 'playalong', 'styles', 'solo', 'ear', 'guide']) { await ev(v => go(v), v); await look(v); await clean(v); }
  await ev(() => go('studio'));
  for (const t of ['drums', 'piano', 'bass', 'lead', 'song', 'sampler', 'setup']) { await ev(t => { tab = t; tabs(); view(); scrollTo(0, 0); }, t); await look(t); if (await ev(() => !!document.querySelector('#trkBtn'))) { await press('#trkBtn'); await look(t + '-settings'); await press('#trkBtn'); } await clean('the ' + t + ' tab'); }
  await ev(() => { tab = 'piano'; tabs(); view(); }); await press('.thead .snd'); await look('sounds'); check(await ev(() => document.querySelectorAll('.snds button').length > 3), 'the sound sheet opens'); await press('#shDone');
  check(!wide.length, 'no screen is wider than the phone', wide); check(!tiny.size, 'no field is small enough to make Safari zoom in', [...tiny]);
  check(await ev(() => [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /touch-callout/.test(r.conditionText || '') && /textarea[^}]*16px/.test(r.cssText)); } catch { return false; } })), 'nor a text box, on an iPhone');

  // playback, long enough after the last tap that Safari no longer counts it (five seconds): sounds that load slowly end up here
  await wait(Math.max(0, 6000 - (Date.now() - tapped))); await ev(() => { tab = 'drums'; tabs(); sync(); playGo(); }); await until(() => playing);
  check(await loud() > .05, 'Play is heard'); const p0 = await ev(() => pos()); await wait(300); check(await ev(() => pos()) != p0, 'and the playhead moves');
  check(await until(() => !!CAR && !CAR.paused, 0, 1500), 'the silent loop behind the lock screen controls plays, even when the sounds took a while to load');
  await ev(() => CAR.pause()); check(await until(() => !playing && !!PAUSED, 0, 1500), 'a call pauses the beat'); await ev(() => { CAR.play(); }); check(await until(() => playing, 0, 1500), 'and it plays on after'); await press('#play');
  await ev(() => ctx.suspend()); await until(() => ctx.state != 'running'); await D.click('#click'); check(await until(() => ctx.state == 'running', 0, 2000), 'after a call that left the sound off, any tap brings it back');
  await ev(() => go('practice')); await press('#pGo'); check(await loud() > .05, 'Meter practice clicks'); await press('#pGo');
  await ev(() => go('playalong')); await press('[data-pa]'); await until(() => Object.keys(BUF).length > 20); await wait(500); await press('#paListen'); check(await loud() > .02, 'a play-along lesson plays'); await press('#paListen'); await clean('playing');

  // saving as audio and video, with the counting click on as every new beat has it
  await ev(() => { S = songify(blank(4, 4, 300)); S.bars = 1; S.sec[0].bars = 1; S.hits = [{ t: 0, k: 'kick', v: 100 }, { t: 1, k: 'snare', v: 100 }]; stash(); tab = 'setup'; go('studio'); tabs(); sync(); }); await until(() => isReady());
  await ev(() => { const r = ctx.resume; window.__r = () => { delete ctx.resume; ctx.resume(); }; ctx.suspend(); ctx.resume = () => new Promise(() => {}); }); await press('#bnc');
  check(await until(() => /using its sound/.test(document.querySelector('#bmsg').textContent) && !saving, 0, 5000), 'saving during a call says why it can\'t, and can be tried again'); await ev(() => __r()); await until(() => ctx.state == 'running');
  await press('#bLoops [data-n="1"]');
  for (const f of ['wav', 'mp3', 'small', 'video']) {
    await ev(f => { bLast = null; document.querySelector(`#bFmt [data-f="${f}"]`).click(); }, f); if (!await ev(() => !document.querySelector('#bnc').disabled)) { check(f == 'video', f + ' can be saved here'); console.log('     (this WebKit cannot record video)'); continue; }
    await D.click('#bnc'); await wait(200); await until(() => !saving && !bouncing, 0, 12000);
    const r = await ev(async f => { const o = { say: document.querySelector('#bmsg').textContent }; if (!bLast) return o; o.fn = bLast.fn; o.size = bLast.blob.size; if (f == 'video') return o; const b = await ctx.decodeAudioData(await bLast.blob.arrayBuffer()); o.secs = b.duration; o.peak = peak(b); return o; }, f);
    if (f == 'video') { check(r.size > 4000 || /could not record the video|Nothing was recorded/.test(r.say), 'Video gives a file with a picture in it, or says it could not', r); if (!r.size) console.log('     (this WebKit\'s recorder gave an empty video)'); }
    else check(r.secs > 1.9 && r.secs < 3 && r.peak > .1, `${f} comes out the right length, with sound in it`, r);
  }
  await clean('saving files');

  // Perform on the 808 screen: the effects run, let go in time, and a jam saves
  await ev(() => go('sandbox808')); await until(() => !!document.querySelector('#k8Perf')); await press('#k8Perf'); check(await until(() => playing && cadencePerform808.state().plugged, 0, 15000), 'Perform opens and the beat starts'); check(await loud() > .02, 'and is heard through the effects');
  const fx = (k, t, v = .5) => ev(([k, t, v]) => { const e = document.querySelector(`[data-fx="${k}"]`), r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent(t, { pointerId: 9, clientX: r.left + r.width * v, bubbles: true })); }, [k, t, v]);
  await press('#k8Jam'); await wait(700); for (const k of ['stutter', 'filter', 'drop']) { await fx(k, 'pointerdown', .2); await wait(400); await fx(k, 'pointerup', .2); check(await until(k => !cadencePerform808.state().held.includes(k), k, 2500), k + ' lets go'); }
  await fx('tape', 'pointerdown'); await wait(1900); check(await loud() < .02, 'the tape stops'); await fx('tape', 'pointerup'); await wait(600); await press('#k8Jam'); check(await until(() => !!document.querySelector('.k8jam'), 0, 5000), 'the jam is kept');
  await press('[data-j="audio"]'); check(await until(() => !!cadencePerform808.state().made, 0, 15000), 'and saves as audio'); const jm = await ev(async () => { const s = cadencePerform808.state(), b = await ctx.decodeAudioData(await s.made.blob.arrayBuffer()); return { secs: b.duration, want: s.last.secs, peak: peak(b), fn: s.made.fn }; }); check(Math.abs(jm.secs - jm.want) < .2 && jm.peak > .2, 'the right length, with sound in it', jm);
  if (await ev(() => !document.querySelector('[data-j="video"]').hidden)) { await press('[data-j="video"]'); await wait(300); await until(() => !cadencePerform808.state().making, 0, 25000); const v = await ev(() => ({ fn: cadencePerform808.state().made.fn, size: cadencePerform808.state().made.blob.size, say: document.querySelector('#k8Msg').textContent })); check(/\.(mp4|webm)$/.test(v.fn) && v.size > 4000 || /didn't work here/.test(v.say), 'Save video gives a file, or says it could not', v); console.log('     ' + JSON.stringify(v)); }
  await ev(() => go('home')); await wait(300); check(await ev(() => !cadencePerform808.state().plugged && !playing), 'leaving takes the effects out'); await clean('Perform'); await ev(() => go('studio'));

  // the Sampler: a file, then the mic (a made-up one, so no question comes up), kept over a reload
  await ev(async () => { tab = 'sampler'; tabs(); view(); const L = new Float32Array(22050); for (let i = 4000; i < 9000; i++) L[i] = Math.sin(i * .06) * .7; const t = new DataTransfer(), i = document.querySelector('#file'); t.items.add(new File([wavOf(L, L, 44100)], 'tin can.wav', { type: 'audio/wav' })); i.files = t.files; i.dispatchEvent(new Event('change')); });
  check(await until(() => !!raw && document.querySelector('#sname').value == 'tin can'), 'the Sampler opens a sound file');
  await ev(() => { const d = ctx.createMediaStreamDestination(), o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0; o.connect(g); g.connect(d); o.start(); g.gain.setValueAtTime(.6, ctx.currentTime + 1); g.gain.setValueAtTime(0, ctx.currentTime + 1.4); Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => d.stream } }); raw = null; });
  await D.click('#recBtn'); check(await until(() => !!raw && !micOn(), 0, 9500), 'the mic records, stops by itself and the sound can be read', await ev(() => document.querySelector('#msg').textContent));
  await ev(() => { document.querySelector('#asDrum').click(); return new Promise(r => setTimeout(r, 400)); }); await clean('the Sampler');
  await ev(() => { go('sandbox808'); document.querySelector('[data-tab="flip"]').click(); }); await until(() => !!document.querySelector('#f8File')); await ev(() => { const L = new Float32Array(66150); for (const a of [4000, 20000, 40000]) for (let i = 0; i < 9000; i++) L[a + i] = Math.sin(i * a * 2e-6) * .7 * Math.exp(-i / 3000); const t = new DataTransfer(), i = document.querySelector('#f8File'); t.items.add(new File([wavOf(L, L, 44100)], 'pan.wav', { type: 'audio/wav' })); i.files = t.files; i.dispatchEvent(new Event('change')); });
  check(await until(() => playing && document.querySelectorAll('.f8pad').length == 8), 'Flip chops a recording over a beat'); check(await loud() > .05, 'and it is heard'); check(await ev(() => document.documentElement.scrollWidth <= innerWidth), 'and fits the phone'); await shot('flip'); await ev(() => go('studio')); await clean('Flip');

  // the clipboard, saved songs, a backup, a reload, a share link and a restore
  await ev(() => { tab = 'setup'; tabs(); view(); }); await D.click('#share'); check(await until(() => /#p=1\./.test(document.querySelector('#pat').value)), 'Copy share link makes a packed link'); const link = await ev(() => document.querySelector('#pat').value.split('#')[1]);
  await press('#songSave'); await press('[data-bak]'); check(await until(() => __dl.some(x => /^cadence-backup/.test(x))), 'a backup saves'); const bak = await ev(() => JSON.stringify({ app: 'cadence-backup', v: 1, made: 1, keep: { 'cadence.songs': JSON.stringify([{ id: 'sold1', name: 'Old one', saved: 1, S: demo() }]) }, sounds: bakSounds().map(x => ({ ...x, name: 'From the backup' })) }));
  await ev(() => saveNow()); await clean('saving and sharing'); await fresh('#' + link);
  check(await ev(() => songs().length) == 1 && await until(() => Object.keys(USER).length == 1), 'the song and the sound are there after a reload');
  await until(() => document.querySelector('#ask.on')?.getBoundingClientRect().bottom <= innerHeight); await D.click('#askYes'); // once it has slid up
  check(await until(() => view_ == 'studio' && S.bpm == 300), 'a share link opens');
  await ev(b => { restore(new File([b], 'b.json')); }, bak); await wait(1500); await until(() => !!window.cadenceCore && !document.querySelector('#load'));
  check(await until(() => songs().some(x => x.name == 'Old one') && Object.values(USER).some(u => u.name == 'From the backup')), 'a backup comes back'); await clean('restoring');
} catch (e) { ok = false; console.log('FAIL stopped: ' + e.message); }
await D.close(); server.close();
if (!ok || failures.length) { console.log(`\n${failures.length + !ok} failed`); process.exit(1); }
console.log('\nall good'); process.exit(0);
