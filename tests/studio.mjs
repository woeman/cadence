// Studio checks at phone size: the grid comes first, notes edit by touch, work is kept safe, and Cadence opens offline.
// Run with `node tests/studio.mjs`; set CHROME_PATH to use a specific Chrome.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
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
const phone = { viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true };
async function open(o = {}) {
  const c = await browser.newContext({ ...phone, ...o }), p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
  return [p, c];
}
const sections = {
  async layout() {
    for (const [w, h] of [[412, 740], [360, 700]]) {
      const [p, c] = await open({ viewport: { width: w, height: h } });
      await p.click('[data-go="demo"]'); await p.waitForSelector('#studio', { state: 'visible' });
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
    await p.click('[data-go="demo"]');
    check(!(await p.isVisible('#dv')), 'the Settings drawer starts shut');
    await p.click('#trkBtn');
    check(await p.isVisible('#dv') && await p.isVisible('#clrTrack'), 'Settings opens the volume, kit and Clear track');
    await p.click('#tabs [data-t="bass"]');
    check(await p.isVisible('#vol'), 'the drawer stays open on the next track');
    await p.reload(); await p.click('#mainGo'); await p.click('#tabs [data-t="bass"]');
    check(await p.isVisible('#vol'), 'and after a reload');
    await c.close();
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
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    await p.click('[data-go="newbeat"]'); await p.click('#nbGo'); await p.waitForSelector('#studio', { state: 'visible' });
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
    await p.click('#secAdd'); await p.click('#selB [data-b="all"]'); await p.click('#selDel');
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
    await m.click('[data-go="newbeat"]'); await m.click('#nbGo'); await m.click('#tabs [data-t="lead"]');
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
    await p.click('[data-go="demo"]');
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
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#home [data-bak]')]);
    const text = await readFile(await dl.path(), 'utf8'), B = JSON.parse(text), file = { name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(text) };
    check(/^cadence-backup-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && B.sounds.length === 1 && B.sounds[0].name === 'Spoon' && JSON.parse(B.keep['cadence.songs'])[0].name === 'Kitchen', 'one tap backs up the songs and the recorded sound');
    check(!/secret-one|secret-two/.test(text), 'keys are left out of the backup');
    check((await p.textContent('#home .bakWhen')).startsWith('Last backup'), 'the title page says when you last backed up');
    await c.close();
    // a new phone that already has its own u1: nothing is replaced, and the song still finds its sound
    const [n, nc] = await open();
    await n.evaluate(async () => { const db = await new Promise(r => { const q = indexedDB.open('cadence', 1); q.onsuccess = () => r(q.result); }); await new Promise(r => { const t = db.transaction('samples', 'readwrite'); t.oncomplete = r; t.objectStore('samples').put({ id: 'u1', name: 'Mine', root: 60, sr: 44100, ch: [new Float32Array(500).fill(.2)], cuts: null }); }); });
    await n.reload(); await n.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'));
    const back = async () => { await Promise.all([n.waitForNavigation(), n.setInputFiles('#home [data-restore]', file)]); await n.waitForFunction(() => window.cadenceCore && !document.querySelector('#load')); await n.waitForTimeout(400); };
    await back();
    const st = await n.evaluate(async () => { const s = cadenceCore.song(), k = s.drumRows.find(x => /^u\d/.test(x)), db = await new Promise(r => { const q = indexedDB.open('cadence', 1); q.onsuccess = () => r(q.result); }), all = await new Promise(r => { const q = db.transaction('samples').objectStore('samples').getAll(); q.onsuccess = () => r(q.result); });
      return { k, hit: s.hits.some(h => h.k === k), names: all.map(x => x.id + x.name).sort(), len: (all.find(x => x.name === 'Spoon') || { ch: [[]] }).ch[0].length, songs: JSON.parse(localStorage.getItem('cadence.songs')).map(x => x.name), note: document.querySelector('#note').textContent }; });
    check(st.k === 'u2' && st.hit && st.names.join() === 'u1Mine,u2Spoon' && st.len > 1000, 'restoring adds the sound under a free id and the beat still plays it: ' + st.names);
    check(st.songs.join() === 'Kitchen' && st.note.startsWith('Restored 1 song and 1 sound'), 'restoring brings the song back and says so: ' + st.note);
    await back();
    check((await n.textContent('#note')).startsWith('Everything in that backup is already here') && await n.evaluate(() => JSON.parse(localStorage.getItem('cadence.songs')).length) === 1, 'restoring twice adds nothing twice');
    await n.setInputFiles('#home [data-restore]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
    await n.waitForFunction(() => /not a Cadence backup/.test(document.querySelector('#note').textContent));
    check(true, 'another file is turned away');
    await nc.close();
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
    await p.click('[data-go="demo"]'); await p.click('#play'); await p.waitForFunction(() => { const a = _car.findLast(a => a.loop); return a && a.duration && !a.paused; });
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
    await p.click('#homeBtn'); await p.click('[data-go="practice"]'); await p.click('#pGo');
    await p.evaluate(() => _hide(true)); await p.waitForTimeout(400);
    check((await p.textContent('#pGo')) === 'Stop' && (await loop()).title === 'Practice click', 'the practice click plays on too');
    await p.evaluate(() => _ms.stop()); check((await p.textContent('#pGo')) === 'Start' && !(await loop()), 'and stops from the lock screen');
    await c.close();
  },
  async offline() { // last: it switches the server off
    const [p, c] = await open();
    await p.evaluate(() => { window._wl = []; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { _wl.push('on'); return { addEventListener() {}, release: async () => { _wl.push('off'); } }; } } }); });
    await p.click('[data-go="demo"]'); await p.click('#play'); await p.waitForFunction(() => _wl.join() === 'on'); await p.click('#play'); await p.waitForFunction(() => _wl.join() === 'on,off');
    check(true, 'the screen stays on while music plays and may sleep again after');
    await p.waitForFunction(async () => { if (!navigator.serviceWorker.controller) return false; const u = [...new Set(performance.getEntriesByType('resource').map(x => x.name).filter(x => x.startsWith(location.origin)))]; for (const x of u) if (!(await caches.match(x))) return false; return u.length > 20; }, null, { timeout: 30000, polling: 300 });
    server.closeAllConnections(); await new Promise(r => { server.close(r); server.closeAllConnections(); });
    const gone = await p.evaluate(() => fetch('nothing-here.txt').then(() => false, () => true));
    await p.reload(); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load'), null, { timeout: 15000 });
    await p.click('#mainGo'); await p.click('#play'); await p.waitForTimeout(500);
    check(gone && (await p.getAttribute('#play', 'aria-label')) === 'Stop' && (await p.textContent('#meterTxt')) === '5/4', 'with the server switched off, Cadence opens, loads its sounds and plays');
    await p.click('#homeBtn'); await p.click('#home [data-go="styles"]');
    check(await p.isVisible('#styles'), 'lessons open offline too');
    await c.close();
  },
};
const only = process.argv[2];
try { for (const k in sections) if (!only || only === k) await sections[k](); check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : '')); }
finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
