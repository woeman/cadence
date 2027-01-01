// Studio checks at phone size: the grid comes first, sounds go from the mic to the beat, notes edit by touch, work is kept safe, and Cadence opens offline.
// Run with `node tests/studio.mjs`; set CHROME_PATH to use a specific Chrome.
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
const phone = { viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true };
async function open(o = {}) {
  const c = await browser.newContext({ ...phone, ...o }), p = await c.newPage();
  await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  return [p, c];
}
const sections = {
  async layout() {
    for (const [w, h] of [[412, 740], [360, 700]]) {
      const [p, c] = await open({ viewport: { width: w, height: h } });
      await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.waitForSelector('#studio', { state: 'visible' });
      const box = () => p.evaluate(() => { const r = q => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); }, g = r('.gridbox'), k = r('#kb'), d = r('.dock .strike'), t = r('#play'); return { top: g.top, bottom: g.bottom, kb: k && k.bottom, dock: d.top, end: d.bottom, wide: document.documentElement.scrollWidth, play: t.top > innerHeight - 120, clash: r('.dock .tempo').right > t.left }; });
      const d = await box();
      check(d.top < h * .4 && d.bottom < d.dock, `${w}x${h}: the whole drum grid shows as soon as the Studio opens`);
      check(d.play && d.end <= h && !d.clash && d.wide <= w, `${w}x${h}: play sits at the bottom, under your thumb, and nothing runs off the side`);
      await p.click('#tabs [data-t="lead"]');
      const l = await box();
      check(l.top < h * .5 && l.kb <= l.dock + 4, `${w}x${h}: the piano roll and the live keys are on screen together`);
      await c.close();
    }
    const [p, c] = await open();
    await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]'));
    check(!(await p.isVisible('#dv')), 'the Settings drawer starts shut');
    await p.click('#trkBtn');
    check(await p.isVisible('#dv') && await p.isVisible('#clrTrack'), 'Settings opens the volume, kit and Clear track');
    await p.click('#tabs [data-t="bass"]');
    check(await p.isVisible('#vol'), 'the drawer stays open on the next track');
    await p.reload(); await p.click('#mainGo'); await p.click('#tabs [data-t="bass"]');
    check(await p.isVisible('#vol'), 'and after a reload');
    await c.close();
  },
  async undonote() {
    for (const [w, h] of [[412, 740], [360, 700]]) {
      const [p, c] = await open({ viewport: { width: w, height: h } });
      const swap = async () => { await p.evaluate(async () => { S = demo(); await replaceBeat(() => { S = demo(); S.bpm = 99; }); go('studio'); }); await p.waitForTimeout(500); };
      const see = () => p.evaluate(() => { const t = document.querySelector('#undoT'), r = t.getBoundingClientRect(), d = document.querySelector('.dock .strike').getBoundingClientRect(), x = t.querySelector('.tx').getBoundingClientRect(); return { shown: getComputedStyle(t).visibility == 'visible', over: r.bottom > d.top && r.top < d.bottom, x: Math.min(x.width, x.height), inside: r.left >= 0 && r.right <= innerWidth && x.right <= r.right }; });
      await swap(); const a = await see();
      check(a.shown && !a.over && a.inside && a.x >= 44, `${w}x${h}: the Undo note sits above the play bar, with an X big enough for a thumb ` + JSON.stringify(a));
      await p.tap('#undoT .tx'); await p.waitForTimeout(500);
      check(!(await see()).shown && await p.evaluate(() => S.bpm) === 99, `${w}x${h}: its X puts it away, off the play bar, and keeps the new beat`);
      await swap(); await p.tap('#undoT .btn'); await p.waitForTimeout(500);
      check(!(await see()).shown && await p.evaluate(() => S.bpm) !== 99, `${w}x${h}: it comes back for the next swap, and Undo still works`);
      if (w == 412) { await swap(); await p.waitForTimeout(6200); check(!(await see()).shown, 'left alone it goes by itself after a few seconds, and is not left lying on the play bar'); }
      await c.close();
    }
  },
  async editing() {
    const [p, c] = await open(), cdp = await c.newCDPSession(p);
    // a real finger: press, move in small steps, lift
    const finger = async (from, to, hold = 0) => {
      const at = (x, y) => [{ x, y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(...from) });
      if (hold) await p.waitForTimeout(hold);
      for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(from[0] + (to[0] - from[0]) * i / 8, from[1] + (to[1] - from[1]) * i / 8) }); await p.waitForTimeout(16); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(60);
    };
    const lane = k => p.evaluate(k => cadenceCore.song().lanes[k].notes.map(n => [+n.t.toFixed(3), +n.d.toFixed(3), n.p]).sort((a, b) => a[0] - b[0] || a[2] - b[2]), k);
    const hits = () => p.evaluate(() => cadenceCore.song().hits.map(h => [h.t, h.k]).sort());
    await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="newbeat"]')); await p.click('#nbGo'); await p.waitForSelector('#studio', { state: 'visible' });
    await p.click('#tabs [data-t="piano"]');
    const cell = (col, row) => p.evaluate(([col, row]) => { const r = document.querySelector('.inner canvas').getBoundingClientRect(), s = document.querySelector('.scroll').getBoundingClientRect(); const top = Math.ceil((s.top - r.top) / 26); return [r.left + col * 34 + 12, r.top + (top + row) * 26 + 13]; }, [col, row]);
    const tap = async (col, row) => p.touchscreen.tap(...await cell(col, row));
    await tap(1, 2); const one = await lane('piano');
    check(one.length === 1 && one[0][0] === .5 && one[0][1] === 1, 'a tap adds a note of the chosen length');
    await finger(await cell(1, 2), await cell(3, 4)); const moved = await lane('piano');
    check(same(moved, [[1.5, 1, one[0][2] - 2]]), 'dragging a note moves it in time and pitch: ' + JSON.stringify(moved));
    const [ex, ey] = await cell(3, 4);
    await finger([ex - 12 + 68 - 5, ey], [ex - 12 + 68 - 5 + 68, ey]); const long = await lane('piano');
    check(same(long, [[1.5, 2, one[0][2] - 2]]), 'dragging its right end stretches it: ' + JSON.stringify(long));
    await p.click('#undo'); check(same(await lane('piano'), moved), 'Undo takes back the stretch alone');
    await p.click('#undo'); check(same(await lane('piano'), one), 'Undo again takes back the move');
    await p.click('#redo'); await p.click('#redo'); check(same(await lane('piano'), long) && await p.getAttribute('#redo', 'aria-disabled') === 'true', 'Redo brings both back');
    await p.click('#undo'); await tap(0, 1); check(await p.getAttribute('#redo', 'aria-disabled') === 'true', 'a new edit clears Redo');
    const before = await lane('piano'), sl = await p.evaluate(() => document.querySelector('.scroll').scrollLeft);
    await finger(await cell(7, 6), await cell(3, 6));
    check(same(await lane('piano'), before) && await p.evaluate(() => document.querySelector('.scroll').scrollLeft) > sl + 60, 'swiping an empty part of the grid still scrolls it');
    await p.evaluate(() => { document.querySelector('.scroll').scrollLeft = 0; });
    // hold and drag a box round both notes, then move them together
    await finger(await cell(0, 0), await cell(6, 5), 520);
    check((await p.textContent('#selbar')).includes('2 notes selected'), 'holding and dragging draws a box and selects what is inside');
    await finger(await cell(0, 1), await cell(1, 1)); const both = await lane('piano');
    check(same(both.map(n => n[0]), before.map(n => n[0] + .5)), 'dragging one selected note moves them all');
    // copy bar 1 to bar 2, whole
    await p.click('#selB [data-b="0"]'); await p.click('#selCopy'); await p.click('#selP [data-b="1"]');
    const two = await lane('piano');
    check(same(two, [...both, ...both.map(n => [n[0] + 4, n[1], n[2]])]), 'copying bar 1 to bar 2 makes bar 2 match');
    await p.click('#selP [data-b="1"]'); check(same(await lane('piano'), two), 'pasting twice does not pile notes up');
    await p.evaluate(() => document.querySelector('#secAdd').click()); await p.click('#selB [data-b="all"]'); await p.click('#selDel');
    check((await lane('piano')).length === 0, 'All and Delete empty the new section');
    await p.click('#selP [data-b="0"]'); check(same(await lane('piano'), both), 'a copied bar pastes into another section');
    await p.click('#selDone'); check(await p.isVisible('#len') && !(await p.isVisible('#selbar')), 'Done goes back to adding notes');
    // drums: tap still toggles, swiping scrolls, Select moves
    await p.click('#tabs [data-t="drums"]'); await p.waitForTimeout(100);
    const dc = (col, row) => p.evaluate(([c, r]) => { const b = document.querySelector('.inner canvas').getBoundingClientRect(); return [b.left + c * 34 + 17, b.top + r * 40 + 20]; }, [col, row]);
    await p.touchscreen.tap(...await dc(0, 3)); const h1 = await hits();
    await finger(await dc(0, 3), await dc(2, 3)); check(same(await hits(), h1), 'without Select, swiping across a drum hit leaves it alone');
    await p.evaluate(() => { document.querySelector('.scroll').scrollLeft = 0; });
    await p.click('#selBtn'); await p.waitForTimeout(100);
    await finger(await dc(0, 3), await dc(2, 2)); const h2 = await hits();
    check(h1.length === 1 && same(h2, [[1, 'snare']]), 'with Select on, a hit drags to another step and row: ' + JSON.stringify(h2));
    check(await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#selbar button:not(#selB *):not(#selP *)')].every(b => b.getBoundingClientRect().right <= innerWidth); }), 'the Select bar fits the phone');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/select.png' });
    await c.close();
    // a mouse: click adds, drag moves, click removes
    const [m, mc] = await open({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });
    await m.click('#home [data-go="makers"]').then(() => m.click('#makers [data-go="newbeat"]')); await m.click('#nbGo'); await m.click('#tabs [data-t="lead"]');
    const at = await m.evaluate(() => { const r = document.querySelector('.scroll').getBoundingClientRect(), k = document.querySelector('.inner canvas').getBoundingClientRect(); return [r.left + 2 * 34 + 8, k.top + (Math.ceil((r.top - k.top) / 26) + 2) * 26 + 13]; });
    const notes = () => m.evaluate(() => cadenceCore.song().lanes.lead.notes.map(n => [n.t, n.d]));
    await m.mouse.move(...at); await m.mouse.down(); await m.mouse.move(at[0] + 34 * 3, at[1], { steps: 4 }); await m.mouse.up();
    check(same(await notes(), [[1, 2]]), 'mouse: dragging a new note stretches it as before');
    await m.mouse.move(...at); await m.mouse.down(); await m.mouse.move(at[0] + 34, at[1], { steps: 4 }); await m.mouse.up();
    check(same(await notes(), [[1.5, 2]]), 'mouse: dragging a note moves it');
    await m.keyboard.press('Control+z'); check(same(await notes(), [[1, 2]]), 'Ctrl+Z undoes');
    await m.mouse.click(...at); check((await notes()).length === 0, 'mouse: clicking a note removes it');
    await mc.close();
  },
  async safety() {
    const [p, c] = await open({ permissions: ['microphone'], acceptDownloads: true });
    await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]'));
    // a full phone: every save fails until there is room again
    await p.evaluate(() => { window._set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
    await p.click('#tup'); await p.waitForSelector('#savewarn');
    check((await p.textContent('#savewarn')).includes('not being saved') && await p.isVisible('#savewarn [data-bak]'), 'a failed save shows a warning with a Back up button');
    await p.evaluate(() => { Storage.prototype.setItem = window._set; });
    await p.click('#tup'); await p.waitForSelector('#savewarn', { state: 'detached' });
    check(true, 'the warning goes once saving works again');
    // record a sound, use it in the beat, save a song, back up
    await p.click('#tabs [data-t="sampler"]'); await p.click('#recBtn'); await p.waitForTimeout(900); await p.click('#recBtn');
    await p.waitForFunction(() => !document.querySelector('#len').textContent.startsWith('0.00') && document.querySelector('#len').textContent);
    await p.fill('#sname', 'Spoon'); await p.click('#asDrum');
    await p.evaluate(() => { const s = cadenceCore.song(), k = s.drumRows.find(x => /^u\d/.test(x)); s.hits.push({ t: 0, k, v: 90 }); });
    await p.click('#tabs [data-t="setup"]'); await p.fill('#songName', 'Kitchen'); await p.click('#songSave');
    await p.evaluate(() => { localStorage.setItem('cadence.ghkey', 'secret-one'); localStorage.setItem('cadence.libadmin', 'secret-two'); });
    await p.click('#homeBtn');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#home [data-go="extras"]').then(() => p.click('#extras [data-bak]'))]);
    const text = await readFile(await dl.path(), 'utf8'), B = JSON.parse(text), file = { name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(text) };
    check(/^cadence-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && B.sounds.length === 1 && B.sounds[0].name === 'Spoon' && JSON.parse(B.keep['cadence.songs'])[0].name === 'Kitchen', 'one tap backs up the songs and the recorded sound');
    check(!/secret-one|secret-two/.test(text), 'keys are left out of the backup');
    check((await p.textContent('#extras .bakWhen')).startsWith('Last backup'), 'the title page says when you last backed up');
    await c.close();
    // a new phone that already has its own u1: nothing is replaced, and the song still finds its sound
    const [n, nc] = await open();
    await n.evaluate(async () => { const db = await new Promise(r => { const q = indexedDB.open('cadence', 1); q.onsuccess = () => r(q.result); }); await new Promise(r => { const t = db.transaction('samples', 'readwrite'); t.oncomplete = r; t.objectStore('samples').put({ id: 'u1', name: 'Mine', root: 60, sr: 44100, ch: [new Float32Array(500).fill(.2)], cuts: null }); }); });
    await n.reload(); await n.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
    const back = async () => { await Promise.all([n.waitForNavigation(), n.setInputFiles('#extras [data-restore]', file)]); await n.waitForFunction(() => window.cadenceCore && !document.querySelector('#load')); await n.waitForTimeout(400); };
    await back();
    const st = await n.evaluate(async () => { const s = cadenceCore.song(), k = s.drumRows.find(x => /^u\d/.test(x)), db = await new Promise(r => { const q = indexedDB.open('cadence', 1); q.onsuccess = () => r(q.result); }), all = await new Promise(r => { const q = db.transaction('samples').objectStore('samples').getAll(); q.onsuccess = () => r(q.result); });
      return { k, hit: s.hits.some(h => h.k === k), names: all.map(x => x.id + x.name).sort(), len: (all.find(x => x.name === 'Spoon') || { ch: [[]] }).ch[0].length, songs: JSON.parse(localStorage.getItem('cadence.songs')).map(x => x.name), note: document.querySelector('#note').textContent }; });
    check(st.k === 'u2' && st.hit && st.names.join() === 'u1Mine,u2Spoon' && st.len > 1000, 'restoring adds the sound under a free id and the beat still plays it: ' + st.names);
    check(st.songs.join() === 'Kitchen' && st.note.startsWith('Restored 1 song and 1 sound'), 'restoring brings the song back and says so: ' + st.note);
    await back();
    check((await n.textContent('#note')).startsWith('Everything in that backup is already here') && await n.evaluate(() => JSON.parse(localStorage.getItem('cadence.songs')).length) === 1, 'restoring twice adds nothing twice');
    await n.setInputFiles('#extras [data-restore]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
    await n.waitForFunction(() => /not a Cadence backup/.test(document.querySelector('#note').textContent));
    check(true, 'another file is turned away');
    await nc.close();
  },
  // from the mic to the beat, with a stand-in microphone that plays the hits it is given: [seconds, kind, loudness]
  async mic() {
    const mic = p => p.evaluate(() => {
      window._sess = []; let type = 'auto';
      Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { get type() { return type; }, set type(v) { type = v; _sess.push(v); } } });
      navigator.mediaDevices.getUserMedia = async () => {
        _sess.push('mic ' + type); await new Promise(r => setTimeout(r, 30));
        const { ctx } = cadenceCore, out = ctx.createMediaStreamDestination(), sr = ctx.sampleRate, b = ctx.createBuffer(1, sr * 8, sr), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() - .5) * .002;
        for (const [at, kind, v] of window._hits) for (let i = 0, n = sr * (kind === 'sing' ? .7 : .12); i < n; i++) {
          const s = i / sr, e = kind === 'sing' ? Math.min(1, s / .01, (.7 - s) / .02) : Math.exp(-s * 40);
          d[Math.floor(at * sr) + i] += v * e * (kind === 'hiss' ? Math.random() * 2 - 1 : Math.sin(2 * Math.PI * (kind === 'sing' ? 220 : 90) * s));
        }
        const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(); window._mic = out.stream; return out.stream;
      };
    });
    const got = p => p.waitForFunction(() => /^Got it/.test(document.querySelector('#recState').textContent), null, { timeout: 12000 });
    const song = p => p.evaluate(() => { const s = cadenceCore.song(); return { rows: s.drumRows.filter(k => /^u\d/.test(k)), hits: s.hits.filter(h => /^u\d/.test(h.k)).map(h => [h.t, h.k, h.v]).sort((a, b) => a[0] - b[0]), bpm: s.bpm, bars: s.bars, inst: s.lanes.lead.inst }; });
    const [p, c] = await open();
    await mic(p);
    await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="newbeat"]')); await p.click('#nbGo');
    // one sound: Record on the Drums tab, and it stops by itself
    await p.evaluate(() => { window._hits = [[.5, 'thud', .5]]; });
    await p.click('#micGo'); await got(p);
    const one = await p.evaluate(() => ({ len: parseFloat(document.querySelector('#len').textContent), off: _mic.getTracks().every(t => t.readyState === 'ended'), sess: _sess.join() }));
    check(one.len > .04 && one.len < .3 && one.off, `one tap on the Drums tab records a sound, stops by itself and trims it to ${one.len} s`);
    check(/play-and-record,mic play-and-record,(playback|auto)$/.test(one.sess), 'the iPhone audio session opens for the mic and goes back after: ' + one.sess);
    check(!(await p.isVisible('#asBeat')), 'Keep my rhythm stays away for a single hit');
    await p.fill('#sname', 'Spoon'); await p.click('#asDrum'); await p.waitForTimeout(500);
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/mic-pad.png' });
    const fit = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(); return r('.pad').top >= 0 && r('#jg').bottom <= r('.dock .strike').top && document.documentElement.scrollWidth <= innerWidth; });
    check(fit, 'the pad and its squares are on screen above the play button');
    const sq = await p.evaluate(() => { const b = document.querySelector('#jg canvas').getBoundingClientRect(); return [b.left + 34 * 2 + 17, b.top + 20]; });
    await p.touchscreen.tap(...sq);
    let s = await song(p); check(s.rows.length === 1 && s.hits.length === 1 && s.hits[0][0] === 1, 'tapping a square puts the sound on that step: ' + JSON.stringify(s.hits));
    await p.touchscreen.tap(...sq); await p.touchscreen.tap(...(await p.evaluate(() => { const b = document.querySelector('.pad').getBoundingClientRect(); return [b.left + 40, b.top + 40]; })));
    s = await song(p); check(s.hits.length === 0, 'with the beat stopped, the pad only plays the sound');
    // with the beat playing, a pad press lands on the nearest step
    await p.click('#play');
    const want = await p.evaluate(() => new Promise(done => {
      const h = document.querySelector('#jg .head'), pad = document.querySelector('.pad'), cw = 34; let n = 0; const at = [];
      const x = () => parseFloat(h.style.transform.slice(11)); let was = -1;
      const f = () => { const s = Math.floor(x() / cw); if (s !== was && s % 4 === 0 && s >= 0 && n < 3) { n++; at.push(s / 2); pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 })); } was = s; n < 3 ? requestAnimationFrame(f) : done(at.sort((a, b) => a - b)); }; f(); }));
    await p.waitForTimeout(400); s = await song(p);
    check(same(s.hits.map(h => h[0]), want), `pad presses while it plays land on the beat: ${s.hits.map(h => h[0])} (pressed at ${want})`);
    await p.click('#play'); await p.click('#undo'); s = await song(p);
    check(s.hits.length === 0 && s.rows.length === 1, 'one Undo takes back the whole go and keeps the pad');
    // too quiet, and leaving half way
    await p.evaluate(() => { window._hits = []; window.scrollTo(0, 0); });
    await p.click('#recBtn'); await p.waitForTimeout(500); await p.click('#recBtn');
    await p.waitForFunction(() => /too quiet/.test(document.querySelector('#recState').textContent)); check(!(await p.isVisible('#got')), 'a silent recording says so and offers nothing to add');
    await p.click('#recBtn'); await p.waitForTimeout(300); await p.click('#tabs [data-t="setup"]'); await p.waitForTimeout(200);
    check(await p.evaluate(() => _mic.getTracks().every(t => t.readyState === 'ended')), 'leaving the Sampler turns the mic off');
    await c.close();
    // a beatboxed rhythm into an empty beat: boom, tss, boom, tss at 120 bpm
    const [q, qc] = await open(); await mic(q);
    await q.click('#home [data-go="makers"]').then(() => q.click('#makers [data-go="newbeat"]')); await q.click('#nbGo'); await q.click('#tabs [data-t="sampler"]');
    await q.evaluate(() => { window._hits = [[.4, 'thud', .6], [.9, 'hiss', .3], [1.4, 'thud', .6], [1.65, 'thud', .5], [1.9, 'hiss', .3]]; });
    await q.click('#recBtn'); await got(q);
    check(await q.isVisible('#asBeat') && (await q.textContent('#asBeatN')).startsWith('5 hits'), 'five hits offer Keep my rhythm: ' + await q.textContent('#asBeatN'));
    if (process.env.SHOTS) await q.screenshot({ path: process.env.SHOTS + '/mic-got.png' });
    await q.click('#asBeat'); await q.waitForTimeout(500); let r = await song(q);
    const gaps = r.hits.map(h => h[0] / r.hits[1][0]), low = r.hits[0][1];
    check(same(gaps, [0, 1, 2, 2.5, 3]) && r.rows.length === 2 && same(r.hits.map(h => h[1] === low), [true, false, true, true, false]), `the rhythm lands on the grid with the booms and the hisses on their own pads (${r.bpm} bpm, ${JSON.stringify(r.hits)})`);
    check(Math.abs(r.bpm - 120) <= 3, 'an empty beat takes on the speed you tapped: ' + r.bpm);
    if (process.env.SHOTS) await q.screenshot({ path: process.env.SHOTS + '/mic-rhythm.png' });
    await q.click('#undo'); r = await song(q); check(!r.hits.length && !r.rows.length, 'Undo takes the rhythm back');
    // a sung note plays across the keys
    await q.evaluate(() => { window._hits = [[.4, 'sing', .4]]; window.scrollTo(0, 0); });
    await q.click('#recBtn'); await q.waitForTimeout(300); await got(q); await q.fill('#sname', 'Aah'); await q.click('#asNotes');
    check(await q.isVisible('#kb') && /^u\d/.test((await song(q)).inst) && (await q.textContent('#undoT')).startsWith('Aah now plays the Lead, tuned from A3'), 'a sung A opens on the Lead keys, in tune: ' + await q.textContent('#undoT span'));
    await qc.close();
  },
  async background() {
    // a hidden page as Cadence sees it; the lock screen's buttons are caught here so the test can press them
    const [p, c] = await open();
    await p.addInitScript(() => {
      window._ms = {}; const set = MediaSession.prototype.setActionHandler; MediaSession.prototype.setActionHandler = function (k, f) { _ms[k] = f; return set.call(this, k, f); };
      window._car = []; const A = window.Audio; window.Audio = function (u) { const a = new A(u); _car.push(a); return a; };
      window._hide = h => { Object.defineProperty(document, 'hidden', { configurable: true, value: h }); document.dispatchEvent(new Event('visibilitychange')); };
      // when each sound is due, and which were taken back
      window._due = []; for (const C of [AudioBufferSourceNode, OscillatorNode]) { const go = C.prototype.start; C.prototype.start = function (w, ...a) { _due.push([this, w, this.context.currentTime]); return go.call(this, w, ...a); }; }
      window._cut = new Set(); const d = AudioNode.prototype.disconnect; AudioNode.prototype.disconnect = function (...a) { _cut.add(this); return d.apply(this, a); };
    });
    await p.reload(); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
    const playing = () => p.evaluate(() => document.querySelector('#play').getAttribute('aria-label') === 'Stop');
    const loop = () => p.evaluate(() => { const a = _car.findLast(a => a.loop); return a && a.src ? { on: !a.paused, secs: a.duration, state: navigator.mediaSession.playbackState, title: (navigator.mediaSession.metadata || {}).title } : null; });
    await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.click('#play'); await p.waitForFunction(() => { const a = _car.findLast(a => a.loop); return a && a.duration && !a.paused; });
    const on = await loop();
    check(on.secs >= 5 && on.state === 'playing' && on.title, 'playing gives the phone a media player to show: ' + JSON.stringify(on));
    await p.evaluate(() => _hide(true)); await p.waitForTimeout(1500);
    const far = await p.evaluate(() => { const now = cadenceCore.ctx.currentTime; return Math.max(..._due.map(x => x[1])) - now; });
    check(await playing() && far > .6, `the beat plays on when Cadence is hidden, with notes ready ${far.toFixed(2)} s ahead`);
    // the lock screen's Pause: notes not yet heard are taken back, and Play carries on from there
    const cut = await p.evaluate(() => { const now = cadenceCore.ctx.currentTime, next = _due.filter(x => x[1] > now + .02); _ms.pause(); return [next.length, next.filter(x => _cut.has(x[0])).length]; });
    const off = await loop();
    check(!(await playing()) && cut[0] > 0 && cut[0] === cut[1] && off && !off.on && off.state === 'paused', `Pause on the lock screen goes quiet at once and keeps the player there: ${cut}`);
    await p.evaluate(() => _ms.play()); await p.waitForFunction(() => { const a = _car.findLast(a => a.loop); return !a.paused; });
    check(await playing() && (await loop()).state === 'playing', 'Play on the lock screen brings it back');
    await p.evaluate(() => _car.findLast(a => a.loop).pause()); await p.waitForFunction(() => document.querySelector('#play').getAttribute('aria-label') === 'Play');
    check(true, 'a call, or another app taking the sound, pauses the beat');
    await p.evaluate(() => _car.findLast(a => a.loop).play()); await p.waitForFunction(() => document.querySelector('#play').getAttribute('aria-label') === 'Stop');
    check(true, 'and it carries on when the phone hands the sound back');
    // coming back and changing the tempo straight away must not play the notes laid down ahead twice
    const twice = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 300)); _hide(false); const now = cadenceCore.ctx.currentTime, old = _due.filter(x => x[1] > now + .02); document.querySelector('.tempo button').click(); return [old.length, old.filter(x => !_cut.has(x[0])).length]; });
    check(await playing() && twice[0] > 0 && twice[1] === 0, 'back in Cadence, a new tempo replaces the notes laid down ahead: ' + twice);
    await p.click('#play'); check(!(await playing()) && !(await loop()), 'Stop in the app takes the player off the lock screen');
    await p.click('#homeBtn'); await p.click('#home [data-go="learn"]').then(() => p.click('#learn [data-go="practice"]')); await p.click('#pGo');
    await p.evaluate(() => _hide(true)); await p.waitForTimeout(400);
    check((await p.textContent('#pGo')) === 'Stop' && (await loop()).title === 'Practice click', 'the practice click plays on too');
    await p.evaluate(() => _ms.stop()); check((await p.textContent('#pGo')) === 'Start' && !(await loop()), 'and stops from the lock screen');
    await c.close();
  },
  async challenge() {
    const [p, c] = await open(), W = 412;
    const day = await p.evaluate(() => cadenceChallenge.today()), text = q => p.textContent(q);
    // open a chosen brief as if it were today's, whatever the real date is
    const pick = id => p.evaluate(i => { const C = cadenceChallenge, n = C.LIST.findIndex(x => x.id == i), t = C.today(), L = C.LIST.length, at = (((t - C.DAY1) % L) + L) % L, was = C.LIST[at]; C.LIST[at] = C.LIST[n]; C.LIST[n] = was; }, id);
    await pick('one-stick-six-hits'); await p.evaluate(() => { cadenceChallenge.show('home'); });
    check((await text('#chalToday')).includes('One stick'), 'the title page names today\'s challenge');
    await p.evaluate(() => { const f = window.fetch, J = x => Promise.resolve(new Response(JSON.stringify(x))); window.fetch = (u, o) => String(u).endsWith('workers.dev/songs') ? J({ songs: [{ id: 'a1', title: 'One stick, six hits', by: 'Sam', likes: 2 }, { id: 'a2', title: 'Something else', by: 'Jo' }] }) : f(u, o); });
    await p.click('#home [data-go="learn"]').then(() => p.click('#learn [data-go="challenge"]')); await p.waitForSelector('#chTakes .row2');
    check((await p.$$('#chTakes .row2')).length === 1 && (await text('#chTakes')).includes('Sam'), 'songs others shared under the same name show below it');
    const card = await p.evaluate(() => ({ t: document.querySelector('.chcard h3').textContent, n: document.querySelectorAll('.chcard li').length, wide: document.documentElement.scrollWidth, ok: document.querySelectorAll('.chcard .ok').length }));
    check(card.t === 'One stick, six hits' && card.n >= 3 && !card.ok && card.wide <= W, 'the Challenge screen shows the brief and its rules');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/challenge.png' });
    await p.click('[data-chgo]'); await p.waitForSelector('#chSheet');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/checklist.png' });
    await p.click('#chShut');
    const grid = await p.evaluate(() => document.querySelector('.gridbox').getBoundingClientRect().top);
    check(await p.isVisible('#chalBtn') && !(await p.$('#chSheet')) && grid < 740 * .4, 'the Studio opens in the right meter with the count in the top bar, and the grid stays put');
    const put = a => p.evaluate(a => { const S = cadenceCore.song(); S.hits.length = 0; S.hits.push(...a.map(([t, k, v]) => ({ t, k, v: v || 70 }))); }, a);
    const { ANSWERS } = await import('./challenge-answers.mjs');
    await put(ANSWERS['one-stick-six-hits'].hits.slice(0, 1)); await p.waitForTimeout(700);
    const part = await text('#chalBtn'); await put(ANSWERS['one-stick-six-hits'].hits); await p.waitForTimeout(700);
    const full = await text('#chalBtn'), early = await p.evaluate(d => !!JSON.parse(localStorage.getItem('cadence.challenge') || '{"done":{}}').done[d], day);
    check(/^\d of \d$/.test(part) && part !== full && full[0] === full.slice(-1) && !early, `the count moves as you build (${part}, then ${full}), and it is not done until it has played through`);
    await p.click('#play'); await p.waitForFunction(d => JSON.parse(localStorage.getItem('cadence.challenge') || '{"done":{}}').done[d] === 1, day, { timeout: 12000 }); await p.click('#play');
    await p.waitForTimeout(600);
    check((await text('#chalBtn')) === 'Challenge' && !!(await p.$('#chalBtn use[href="#i-check"]')) && await p.evaluate(() => !!JSON.parse(localStorage.getItem('cadence.badges'))['challenge-1']), 'one full play finishes it and earns the badge');
    await p.click('#chalBtn');
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/done.png' });
    check(await p.isVisible('#chShare'), 'a finished challenge offers to share it'); await p.keyboard.press('Escape');
    check(!(await p.$('#chSheet')), 'Escape closes the checklist');
    await p.waitForTimeout(400); await p.reload(); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load')); await pick('one-stick-six-hits'); await p.click('#mainGo'); await p.waitForTimeout(700);
    check(await p.isVisible('#chalBtn'), 'the beat still knows its challenge after a reload');
    await p.click('#homeBtn'); await p.click('#home [data-go="learn"]').then(() => p.click('#learn [data-go="challenge"]'));
    if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/screen-done.png' });
    await p.click('.hback[data-go=home]'); await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.waitForTimeout(700);
    check(!(await p.isVisible('#chalBtn')), 'another beat has no challenge chip');
    // every brief opens: the Studio keeps its meter, groups, grid and sounds, and nothing is already done for you
    const bad = await p.evaluate(async () => { const C = cadenceChallenge, out = [], t = C.today(), L = C.LIST.length, at = (((t - C.DAY1) % L) + L) % L, real = C.LIST[at], wait = ms => new Promise(r => setTimeout(r, ms));
      for (const b of C.LIST.slice()) { C.LIST[at] = b; cadenceCore.song().chal = undefined; cadenceCore.go('challenge'); C.show('challenge'); document.querySelector('[data-chgo]').click(); for (let i = 0; i < 40 && !document.querySelector('#chSheet'); i++) await wait(10);
        const S = cadenceCore.song(), sh = document.querySelector('#chSheet');
        if (!sh || S.num != b.num || S.den != b.den || S.bpm != b.bpm || S.bars != b.bars || S.spb != (b.spb || 2) || (b.group && b.group.join() != S.group.join()) || (b.rows && b.rows.join() != S.drumRows.join()) || Object.keys(b.inst || {}).some(k => S.lanes[k].inst != b.inst[k])) out.push(b.id);
        if (sh) document.querySelector('#chShut').click(); if (document.documentElement.scrollWidth > innerWidth) out.push(b.id + ' runs wide'); }
      C.LIST[at] = real; return out; });
    check(!bad.length, 'every challenge opens in the Studio as written' + (bad.length ? ': ' + bad.join(', ') : ''));
    await c.close();
  },
  async packs() {
    const [p, c] = await open();
    await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="packs"]')); await p.waitForSelector('#packs [data-beat]');
    const files = await p.evaluate(async () => {
      const L = CadenceSoundLib, core = cadenceCore, all = await cadencePacks.load(), bad = [];
      for (const x of all) {
        const K = L.KITS.find(k => k.id === x.kit), own = Object.keys(L.DR).filter(k => L.DR[k][3] === x.kit);
        if (!K || own.length < 9 || [...K.rows, ...Object.values(K.map)].some(k => !L.DR[k])) bad.push(x.id + ' kit');
        for (const u of own.flatMap(core.drumFiles)) if (!(await fetch(u, { method: 'HEAD' })).ok) bad.push(u);
        for (const b of x.beats) {
          const end = b.bars * b.num, ns = Object.values(b.lanes).flatMap(l => l.notes);
          if (!b.tag || !b.why || !b.hits.length || [...ns, ...b.hits].some(n => !(n.t >= 0 && n.t < end))) bad.push(b.title);
          if (b.hits.some(h => !core.hasDrum(h.k)) || Object.values(b.lanes).some(l => !core.hasInst(l.inst))) bad.push(b.title + ' sounds');
          if (new Set(b.hits.filter(h => own.includes(h.k)).map(h => h.k)).size < 3) bad.push(b.title + ' hardly uses its kit');
        }
        if (!x.beats.some(b => ![2, 3, 4].includes(b.num) )) bad.push(x.id + ' has no odd meter');
      }
      return { bad, n: all.length, beats: all.reduce((a, x) => a + x.beats.length, 0) };
    });
    check(files.n === 4 && files.beats === 16 && !files.bad.length, 'four sound packs, sixteen beats: every sound file is there and every hit and note fits its beat' + (files.bad.length ? ': ' + files.bad.join(', ') : ''));
    for (const id of ['dub', 'flamenco', 'brushes', 'kitchen']) {
      await p.click(`#packs [data-pack="${id}"]`);
      check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id}: the pack fits the width of the phone`);
    }
    await p.click('#packs [data-snd="kt_pan"]');
    await p.click('#packs [data-beat="0"]'); await p.waitForFunction(() => cadenceCore.playing());
    check(await p.evaluate(() => { const s = cadenceCore.song(); return s.label === 'Washing Up in Seven' && s.num === 7 && s.den === 8 && !document.querySelector('#studio').hidden && s.drumRows.every(k => cadenceCore.drumBuf(k, 90)); }), 'a starter beat opens in the Studio with its sounds loaded, already playing');
    await p.click('#play'); await p.click('#homeBtn'); await p.click('#home [data-go="makers"]').then(() => p.click('#makers [data-go="packs"]')); await p.waitForSelector('#packs [data-pack="kitchen"].on');
    await p.click('#packs [data-pack="flamenco"]'); await p.selectOption('#packMeter', '12/8'); await p.click('#packNew'); await p.waitForSelector('#studio', { state: 'visible' });
    check(await p.evaluate(() => { const s = cadenceCore.song(); return s.num === 12 && s.den === 8 && !s.hits.length && s.drumRows[0] === 'fl_claras'; }), 'an empty beat starts with the pack\'s kit, in the meter you picked');
    await c.close();
  },
  async offline() { // last: it switches the server off
    const sw = await readFile(join(root, 'sw.js'), 'utf8'), html = await readFile(join(root, 'index.html'), 'utf8');
    const lost = [...html.matchAll(/<(?:script src|link rel="stylesheet" href)="([^":]+)"/g)].map(m => m[1]).filter(f => !sw.includes(`'${f}'`));
    check(!lost.length, 'every script and stylesheet index.html loads is in the FILES list of sw.js' + (lost.length ? ', but not ' + lost.join(', ') : ''));
    const [p, c] = await open();
    await p.evaluate(() => { window._wl = []; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { _wl.push('on'); return { addEventListener() {}, release: async () => { _wl.push('off'); } }; } } }); });
    await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.click('#play'); await p.waitForFunction(() => _wl.join() === 'on'); await p.click('#play'); await p.waitForFunction(() => _wl.join() === 'on,off');
    check(true, 'the screen stays on while music plays and may sleep again after');
    await p.waitForFunction(async () => { if (!navigator.serviceWorker.controller) return false; const u = [...new Set(performance.getEntriesByType('resource').map(x => x.name).filter(x => x.startsWith(location.origin)))]; for (const x of u) if (!(await caches.match(x))) return false; return u.length > 20; }, null, { timeout: 30000, polling: 300 });
    server.closeAllConnections(); await new Promise(r => { server.close(r); server.closeAllConnections(); });
    const gone = await p.evaluate(() => fetch('nothing-here.txt').then(() => false, () => true));
    await p.reload(); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'), null, { timeout: 15000 });
    await p.click('#mainGo'); await p.click('#play'); await p.waitForTimeout(500);
    check(gone && (await p.getAttribute('#play', 'aria-label')) === 'Stop' && (await p.textContent('#meterTxt')) === '5/4', 'with the server switched off, Cadence opens, loads its sounds and plays');
    await p.click('#homeBtn'); await p.click('#home [data-go="learn"]').then(() => p.click('#learn [data-go="styles"]'));
    check(await p.isVisible('#styles'), 'lessons open offline too');
    await c.close();
  },
};
const only = process.argv[2];
try { for (const k in sections) if (!only || only === k) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
