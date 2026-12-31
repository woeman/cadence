// Checks for bugs found by hand in the lessons, ear training, tributes and title page, at phone size.
// Run with `node tests/hunt-lessons.mjs`; set CHROME_PATH to use a specific Chrome.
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
  if (slow && path.endsWith('.mp3')) await new Promise(r => setTimeout(r, slow));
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
const phone = { viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' };
let slow = 0; // milliseconds each sound file takes, to stand in for a poor connection
async function open(o = {}, init) {
  const c = await browser.newContext({ ...phone, ...o }), p = await c.newPage();
  await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
  p.setDefaultTimeout(8000); if (init) await c.addInitScript(init);
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  return [p, c];
}
const back = p => p.tap('.hback[data-go=home]');
const away = p => p.evaluate(() => { for (const v of [true, false]) { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } });
const beat = p => p.evaluate(() => { const s = cadenceCore.song(); return `${s.num}/${s.hits.length}/${s.lanes.bass.notes.length}`; });
const sections = {
  async mic() {
    // the phone's permission question takes a moment to answer
    let [p, c] = await open({}, () => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window._st = []; navigator.mediaDevices.getUserMedia = async o => { await new Promise(r => setTimeout(r, 400)); const s = await g(o); _st.push(s); return s; }; });
    const live = () => p.evaluate(() => _st.filter(s => s.getTracks().some(t => t.readyState === 'live')).length), asked = n => p.waitForFunction(n => _st.length === n, n);
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="solo"]')); await p.tap('#soMic'); await back(p); await asked(1); await p.waitForTimeout(100);
    check(await live() === 0 && !(await p.evaluate(() => window.cadenceMicOn)), 'a mic allowed after you have left soloing is let go');
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="ear"]')); await p.tap('#eaD [data-d="sing"]'); await p.tap('#eaGo'); await p.tap('#eaD [data-d="note"]'); await asked(2); await p.waitForTimeout(100);
    check(await live() === 0 && (await p.textContent('#eaBig')) === 'Ready?', 'switching drill while the phone asks starts no round');
    await back(p); await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="solo"]')); await p.tap('#soMic'); await p.waitForFunction(() => document.querySelector('#soMic').classList.contains('on'));
    await away(p); check(await live() === 0 && (await p.getAttribute('#soMic', 'aria-pressed')) === 'false', 'leaving the app shuts the mic and its button goes out');
    await c.close();
    // the mic hears the phone's own speaker, and nobody sings
    [p, c] = await open({}, () => { navigator.mediaDevices.getUserMedia = async () => { const C = cadenceCore, d = C.ctx.createMediaStreamDestination(); C.master.connect(d); return d.stream; }; });
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="ear"]')); await p.tap('#eaD [data-d="sing"]'); await p.tap('#eaGo'); await p.waitForTimeout(3000);
    check((await p.textContent('#eaProg')).startsWith('Question 1 of 10 · 0 right'), 'the example note is not marked as your singing');
    await away(p); check(await p.isVisible('#eaGo') && (await p.textContent('#eaMsg')).includes('mic went off'), 'a singing round stops when you leave the app, and says so');
    await c.close();
  },
  async sound() {
    const [p, c] = await open();
    await p.evaluate(() => { const C = cadenceCore, a = C.ctx.createAnalyser(); a.fftSize = 8192; C.master.connect(a); window._rms = () => { const b = new Float32Array(8192); a.getFloatTimeDomainData(b); return Math.sqrt(b.reduce((s, x) => s + x * x, 0) / 8192); }; });
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="styles"]')); await p.tap('[data-lsn="dnb"]'); for (let i = 0; i < 5; i++) await p.tap('#stNext');
    await p.waitForFunction(() => document.querySelector('#stWhere').textContent.startsWith('Bar 2'));
    await p.goBack(); await p.waitForTimeout(900); await back(p); const left = await p.evaluate(() => _rms());
    check(left < .02, 'a lesson falls silent when you leave it: ' + left.toFixed(4));
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="ear"]')); await p.tap('#eaD [data-d="int"]'); await p.tap('#eaGo'); await p.waitForTimeout(100); await back(p); await p.waitForTimeout(1000); const two = await p.evaluate(() => _rms());
    check(two < .02, 'the second note of an interval does not play after you leave: ' + two.toFixed(4));
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="solo"]')); await p.tap('#soL [data-l="rock"]'); await p.tap('#soPlay'); await p.waitForFunction(() => document.querySelector('#soLights .on'));
    const [still, drag] = await p.evaluate(async () => { let n = 0; const o = cadenceCore.playDrum, s = document.querySelector('#soBpm'); cadenceCore.playDrum = (...a) => { n++; return o(...a); };
      const run = async d => { n = 0; for (let i = 0; i < 90; i++) { if (d) { s.value = 124 + i % 2; s.dispatchEvent(new Event('input')); } await new Promise(r => setTimeout(r, 16)); } return n; }; const r = [await run(false), await run(true)]; cadenceCore.playDrum = o; return r; });
    check(still > 0 && drag <= still + 5, `dragging the tempo plays each drum once: ${still} hits still, ${drag} dragging`);
    await c.close();
  },
  async solo() {
    const [p, c] = await open();
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="solo"]')); await p.tap('#soL [data-l="blues"]'); await p.tap('#soCR'); await p.fill('#soBpm', '105');
    await p.evaluate(() => { window._n = []; const o = cadenceCore.playNote; cadenceCore.playNote = (i, q, w, ...r) => { if (i === 'sax') _n.push([w, q]); return o(i, q, w, ...r); }; });
    const turn = t => p.waitForFunction(t => document.querySelector('#soTurn').textContent.startsWith(t), t, { polling: 'raf' });
    await p.tap('#soPlay'); await turn('Listen'); await turn('Your turn'); const heard = await p.evaluate(() => _n.splice(0).map(x => x[1]).join());
    await p.tap('#soKeep'); await turn('Listen'); await turn('Your turn'); const next = await p.evaluate(() => _n.splice(0).map(x => x[1]).join());
    check(heard === next, `Repeat this phrase repeats the one you heard: ${heard} then ${next}`);
    // copy it back with four wrong notes on top
    await p.evaluate(ps => { for (const q of [...ps.split(','), 57, 57, 57, 57]) document.querySelector(`#soPad [data-p="${q}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, next);
    await p.waitForFunction(() => /^\d of/.test(document.querySelector('#soScore').textContent));
    check(!(await p.textContent('#soFeed')).startsWith('Spot on') && (await p.textContent('#soScore')).startsWith('0 of'), 'an echo with extra notes is not called Spot on: ' + await p.textContent('#soFeed'));
    await c.close();
    const [q, d] = await open(); slow = 2500;
    await q.tap('#home [data-go="learn"]').then(() => q.tap('#learn [data-go="solo"]')); await q.tap('#soL [data-l="rock"]'); await q.tap('#soCR'); await q.tap('#soPlay'); await q.waitForTimeout(1500);
    check((await q.locator('#soLights .on').count()) === 0 && (await q.textContent('#soTurn')) === 'Press Play', 'the count waits for the sounds to load');
    slow = 0; await d.close();
  },
  async names() {
    const [p, c] = await open({ viewport: { width: 360, height: 700 } });
    const r = await p.evaluate(() => { const L = cadenceLessons, b = (id, k) => L.build(L.LESSONS.find(l => l.id === id), k), ch = (id, k) => b(id, k).ch.map(x => x.name).join(' ');
      return [ch('jazz', 11), ch('jazz', 1), ch('house', 1), ch('dnb', 3), b('jazz', 11).layers.at(-1).why.split(': ')[1], cadenceTribute.chordOf(4, 9, 'm9').name, cadenceTribute.chordOf(1, 5, 'maj9').name, ch('reggae', 1)]; });
    check(r.join('|') === 'C♯m7 F♯7 Bmaj7|E♭m7 A♭7 D♭maj7|C♯m9 F♯m9|E♭m9 C♭maj7|B to A♯, then E to D♯.|C♯m9|G♭maj9|D♭ G♭', 'chords and notes are spelled right in sharp and flat keys: ' + r.join('|'));
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="solo"]')); await p.tap('#soL [data-l="reggae"]'); await p.selectOption('#soKey', '11'); await p.tap('#soS [data-s="maj"]');
    const lit = await p.evaluate(() => [...new Set([...document.querySelectorAll('#soPad .sc')].map(b => b.textContent))].sort().join(' '));
    check(lit === 'A♯ B C♯ D♯ E F♯ G♯', 'the B major scale on the keys reads ' + lit); await back(p);
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="styles"]')); await p.tap('[data-lsn="jazz"]'); check((await p.textContent('#styles .hint')).includes(' in C.'), 'the jazz lesson says it is in C'); await back(p);
    // every drill: what sounds is what the right answer says
    await p.evaluate(() => { window._n = []; cadenceCore.playNote = (i, q) => _n.push(q); });
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="ear"]')); const wrong = [];
    for (const [d, lv] of [['note', '12'], ['int', 'all'], ['chord', 'all']]) { await p.tap(`#eaD [data-d="${d}"]`); await p.tap(`#eaLv [data-v="${lv}"]`);
      for (let i = 0; i < 12; i++) { await p.evaluate(() => { _n = []; document.querySelector('#eaGo').click(); }); const [n, a, t] = await p.evaluate(() => { const a = cadenceLessons.answer(); return [_n, a, document.querySelector(`#eaAns [data-a="${a}"]`).textContent]; });
        const iv = n.map(x => x - n[0]).join(), ok = d === 'note' ? ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][n[0] % 12] === t : d === 'int' ? ['', 'm2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', '8ve'][n[1] - n[0]] === t
          : { Major: '0,4,7', Minor: '0,3,7', Diminished: '0,3,6', Augmented: '0,4,8', Sus4: '0,5,7', 'Major 7': '0,4,7,11', 'Dominant 7': '0,4,7,10', 'Minor 7': '0,3,7,10', 'Half-diminished': '0,3,6,10' }[t] === iv;
        if (!ok) wrong.push([d, a, t, iv].join(' ')); } }
    check(!wrong.length, 'ear training plays what its right answer names' + (wrong.length ? ': ' + wrong.join('; ') : ''));
    check(await p.evaluate(() => [...document.querySelectorAll('#eaAns button')].every(b => b.scrollWidth <= b.clientWidth)), 'every chord name fits its button at 360 px');
    await c.close();
  },
  async home() {
    const [p, c] = await open();
    await p.tap('#home [data-go="listen"]').then(() => p.tap('#listen [data-go="demo"]')); const was = await beat(p);
    await p.evaluate(() => pickSound('bass')); await p.goBack(); await p.waitForTimeout(100);
    check(!(await p.locator('#sheet').count()) && await p.isVisible('#studio'), 'the phone\'s Back button closes the sound picker and stays in the Studio');
    await p.reload(); await p.waitForFunction(() => window.cadenceCore); await p.tap('#home [data-go="makers"]').then(() => p.tap('#makers [data-go="newbeat"]')); await p.tap('#nbGo');
    const g = await p.locator('#g canvas').boundingBox(); await p.touchscreen.tap(g.x + 20, g.y + 20); const mid = await beat(p); await p.tap('#undoT button');
    check(mid === '4/1/0' && (await beat(p)) === was, `Undo on the note brings the old beat back after a tap on the grid: ${was}, ${mid}, ${await beat(p)}`);
    await p.tap('#homeBtn'); await p.evaluate(() => document.querySelector('#delBeat').click());
    await p.evaluate(() => { cadenceCore.song().poly = { kick: 5 }; show('home'); });
    check((await p.textContent('#mainTxt')) === 'Carry on' && await p.isVisible('#delBeat'), 'a beat that is only a polyrhythm says Carry on and can be deleted');
    await p.tap('#home [data-go="learn"]').then(() => p.tap('#learn [data-go="practice"]')); await p.tap('#practice summary'); await p.fill('#pGrp', '2+2'); await p.locator('#pGrp').blur(); const said = await p.textContent('#pMsg');
    await p.tap('#pPresets [data-i="1"]'); const after = await p.textContent('#pMsg'); await p.selectOption('#pDen', '4');
    check(said.includes('add up to 5') && !after && !(await p.locator('#pPresets .on').count()), 'meter practice clears its message and lights only the preset you are on');
    await back(p); await p.tap('#home [data-go="makers"]').then(() => p.tap('#makers [data-go="tribute"]')); slow = 200; const had = await beat(p);
    await p.evaluate(() => { const l = cadenceCore.loadSong; cadenceCore.loadSong = (...a) => l(...a).finally(() => { window._in = 1; }); }); await p.tap('#trbGo'); await back(p); await p.waitForFunction(() => window._in); await p.waitForTimeout(150); slow = 0;
    check(await p.isVisible('#home') && (await beat(p)) === had, 'leaving the tribute maker while it loads keeps your beat');
    await c.close();
  },
};
const only = process.argv[2];
try { for (const k in sections) if (!only || only === k) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
