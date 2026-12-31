// Smoke test: serves the repo, opens Cadence in headless Chrome at phone size
// and checks the main screens work. Run with `npm test`.
// Set CHROME_PATH to use a specific Chrome; otherwise Playwright's "chrome" channel is used.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.md': 'text/markdown' };
const server = http.createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

const failures = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
// these checks use the tracks' Settings drawer and the folds all the time, so they start open here (tests/simple.mjs checks they start shut)
const newContext = browser.newContext.bind(browser);
browser.newContext = async o => { const c = await newContext({ serviceWorkers: 'block', ...o }); await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.drawer')) localStorage.setItem('cadence.drawer', '1'); if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); return c; };
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['microphone'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => { if (!r.url().includes('fonts.g')) errors.push('request failed: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });

  // the Sound button opens a sheet of families; tapping a sound uses it and plays it
  const pickSound = async (fam, id) => { await page.click('#inst'); await page.click(`#sheet [data-fam="${fam}"]`); await page.click(`#sheet [data-snd="${id}"]`); await page.click('#shDone'); };
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.querySelector('#load') || document.querySelector('#load').classList.contains('off'), null, { timeout: 30000 });
  check(!(await page.$('#load')), 'all instrument sounds load');

  // Title page first: one big button, and the studio stays out of the way until asked for
  check(await page.isVisible('#home') && !(await page.isVisible('#studio')), 'Cadence opens on the title page');
  check((await page.textContent('#mainTxt')) === 'Start a beat', 'a fresh start offers "Start a beat"');
  const home = await page.evaluate(() => ({
    tiles: [...document.querySelectorAll('#home .tile')].map(b => b.dataset.go),
    fit: [...document.querySelectorAll('#home button')].filter(b => !b.hidden).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height >= 44; }),
    wide: document.documentElement.scrollWidth <= innerWidth,
  }));
  check(home.tiles.join() === 'sandbox808,sampler,makers,listen,learn,songs', 'the title page is one big button and six choices: play drums, record, make, listen, learn and saved songs');
  check(home.fit && home.wide, 'every title page button fits the phone screen and is big enough to tap');
  await page.click('#home [data-go="listen"]').then(() => page.click('#listen [data-go="demo"]'));
  await page.waitForSelector('#studio', { state: 'visible' });
  check((await page.textContent('#meterTxt')) === '5/4' && !(await page.isVisible('#modal')), 'Jazz demo opens the 5/4 groove with no question on an empty beat');

  const tabs = await page.$$eval('#tabs button', bs => bs.map(b => b.dataset.t));
  check(['drums', 'piano', 'bass', 'lead', 'song', 'sampler', 'setup'].every(t => tabs.includes(t)), 'all seven tabs are there');

  // Play for a moment and make sure the clock moves
  await page.click('#play');
  await page.waitForTimeout(1200);
  check(await page.evaluate(() => document.querySelector('#playIco').innerHTML.includes('rect')), 'Play starts playback');
  await page.click('#play');

  // Piano rolls: every key label must be exactly as tall as its grid row
  for (const t of ['piano', 'bass', 'lead']) {
    await page.click(`#tabs button[data-t="${t}"]`);
    const m = await page.evaluate(() => {
      const keys = [...document.querySelectorAll('.keys button')];
      const rh = parseFloat(keys[0].style.height);
      const canvas = document.querySelector('.inner canvas').getBoundingClientRect().height;
      return { n: keys.length, rh, bad: keys.filter(k => Math.abs(k.getBoundingClientRect().height - rh) > 0.5).length, canvas };
    });
    check(m.bad === 0 && Math.abs(m.n * m.rh - m.canvas) < 1, `${t} roll: ${m.n} key labels line up with the grid rows`);
  }

  // Live keys on the Lead roll: count in, play along in 5/4 swing, notes snap to the grid, Undo takes the take back
  await page.click('#tabs button[data-t="lead"]');
  const live = await page.evaluate(async () => {
    const notes = () => JSON.parse(localStorage.getItem('cadence.v1') || '{}').lanes?.lead.notes || [];
    const before = notes().length;
    const bpm = +document.querySelector('#bpm').value, num = +document.querySelector('#meterTxt').textContent.split('/')[0], sb = 60 / bpm;
    document.querySelector('#kb').scrollIntoView();
    const fire = (p, type) => {
      const b = document.querySelector(`#kb [data-p="${p}"]`), r = b.getBoundingClientRect();
      b.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: r.left + r.width / 2, clientY: r.bottom - 10 }));
    };
    document.querySelector('#lrec').click();
    const beat1 = performance.now() + (0.12 + num * sb) * 1000;
    // [heard beat, pitch, beats held]; 1.62 is the swung "and" of beat 2 in the demo's swing
    const presses = [[0, 63, 0.95], [1, 66, 0.55], [1.62, 68, 0.3], [2, 70, 1.95]];
    await new Promise(done => { let left = presses.length;
      for (const [beat, p, hold] of presses) setTimeout(() => { fire(p, 'pointerdown'); setTimeout(() => { fire(p, 'pointerup'); if (!--left) done(); }, hold * sb * 1000); }, beat1 - performance.now() + beat * sb * 1000); });
    await new Promise(r => setTimeout(r, 500));
    document.querySelector('#play').click();
    await new Promise(r => setTimeout(r, 400));
    const got = notes().slice(before).map(n => [n.t, n.d, n.p]).sort((a, b) => a[0] - b[0]);
    document.querySelector('#undo').click();
    await new Promise(r => setTimeout(r, 400));
    return { got, after: notes().length, before };
  });
  check(JSON.stringify(live.got) === JSON.stringify([[0, 1, 63], [1, 0.5, 66], [1.5, 0.5, 68], [2, 2, 70]]), 'live keys record onto the 5/4 swing grid: ' + JSON.stringify(live.got));
  check(live.after === live.before, 'Undo takes back the whole recorded take');

  // Sampler: the empty-list note must not cover the Record button
  await page.click('#tabs button[data-t="sampler"]');
  const overlap = await page.evaluate(() => {
    const a = document.querySelector('.recbtn').getBoundingClientRect();
    const li = document.querySelector('#ulist li');
    const b = li.getBoundingClientRect();
    return !(b.bottom <= a.top || b.top >= a.bottom || b.right <= a.left || b.left >= a.right);
  });
  check(!overlap, 'Sampler empty note does not cover the Record button');

  // Record from the (fake) microphone and add it as a drum pad
  await page.click('.recbtn');
  await page.waitForTimeout(1500);
  await page.click('.recbtn');
  await page.waitForTimeout(1500);
  await page.click('#asDrum');
  await page.waitForTimeout(500);
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}').drumRows || []);
  check(rows.some(r => /^u\d+$/.test(r)), 'mic recording becomes a drum pad');

  // Setup tab: switch to 7/8 and the meter chip follows
  await page.click('#tabs button[data-t="setup"]');
  await page.selectOption('#num', '7');
  await page.selectOption('#den', '8');
  await page.waitForTimeout(200);
  check((await page.textContent('#meterTxt')) === '7/8', 'meter changes to 7/8');


  // Song mode: add a section B, empty its drums, chain A A B A and play the whole form
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  await page.evaluate(() => document.querySelector('#secAdd').click());
  await page.click('#tabs button[data-t="drums"]');
  await page.click('#clr');
  await page.click('#tabs button[data-t="song"]');
  await page.click('#aaba');
  await page.fill('[data-nm="B"]', 'Bridge');
  await page.dispatchEvent('[data-nm="B"]', 'change');
  await page.waitForTimeout(400);
  let st = await saved();
  const secA = st.sec.find(x => x.id === 'A'), secB = st.sec.find(x => x.id === 'B');
  check(st.order.join(' ') === 'A A B A', 'song form is A A B A');
  check(secA.hits.length > 0 && secB.hits.length === 0 && st.sec[st.cur].id === 'B', 'clearing B leaves A\'s drums alone');
  check((await page.textContent('#secbar [data-sec="B"]')).includes('Bridge'), 'section name shows on the strip');
  await page.click('#pmode button[data-m="1"]');
  await page.click('#play');
  await page.waitForTimeout(800);
  check(await page.evaluate(() => document.querySelector('#form li[data-oi="0"]').classList.contains('now')), 'Play song starts on the first section of the form');
  await page.click('#play');
  await page.click('#secbar [data-sec="A"]');
  check(await page.evaluate(() => document.querySelector('#secbar [data-sec="A"]').getAttribute('aria-pressed') === 'true'), 'tapping A on the strip switches to editing A');

  // Clear track: one obvious button at the top of each track, with a confirm, that wipes the track in every section
  // and puts its sound settings back. Cancel leaves it alone; Undo brings it back.
  const headFits = () => page.evaluate(() => {
    const b = document.querySelector('#clrTrack').getBoundingClientRect(), h = document.querySelector('.trackhead h2').getBoundingClientRect();
    return { inView: b.left >= 0 && b.right <= innerWidth, nearTitle: Math.abs(b.top - h.top) < 60, noSideScroll: document.documentElement.scrollWidth <= innerWidth, text: b.width > 0 && document.querySelector('#clrTrack').textContent.trim() };
  });
  await page.click('#tabs button[data-t="piano"]');
  let hf = await headFits();
  check(hf.inView && hf.nearTitle && hf.noSideScroll && hf.text === 'Clear track', 'Clear track sits by the Piano title and fits a 390 px phone');
  check((await page.textContent('#clr')).trim() === 'Clear notes in A only', 'with two sections, the smaller button says it clears only this section');
  await pickSound('mallets', 'vibes');
  await page.click('#mute');
  await page.click('#clrTrack');
  await page.waitForTimeout(400);
  check(!(await page.isVisible('#modal')) && (await page.textContent('#undoT span')).includes('piano track is clear'), 'Clear track clears straight away, with no question, and offers Undo');
  st = await saved();
  check(st.sec.every(x => x.notes.piano.length === 0) && st.lanes.piano.notes.length === 0, 'Clear track removes the piano notes in every section');
  check(st.lanes.piano.inst === 'piano' && st.lanes.piano.vol === 0.8 && st.lanes.piano.mute === false, 'Clear track puts the piano sound, volume and mute back');
  check(st.sec.every(x => x.notes.bass.length > 0) && st.sec.some(x => x.hits.length > 0), 'Clear track leaves the other tracks alone');
  await page.click('#undo');
  await page.waitForTimeout(400);
  st = await saved();
  check(st.sec.every(x => x.notes.piano.length > 0) && st.lanes.piano.inst === 'vibes', 'Undo brings the cleared piano track back');
  await page.click('#tabs button[data-t="drums"]');
  hf = await headFits();
  check(hf.inView && hf.nearTitle && hf.noSideScroll, 'Clear track sits by the Drums title on a phone');
  await page.click('#clrTrack');
  await page.waitForTimeout(400);
  st = await saved();
  check(st.sec.every(x => x.hits.length === 0) && st.drumRows.join() === 'chh,ohh,snare,kick,k808' && st.drumVol === 1, 'Clear track empties the drums in every section and resets the drum rows');
  await page.click('#undo');
  await page.waitForTimeout(400);

  // Copy pattern and load it back: sections and form come through
  await page.click('#tabs button[data-t="setup"]');
  await page.click('#copy');
  await page.click('#load2');
  await page.waitForTimeout(400);
  st = await saved();
  check(st.sec.length === 2 && st.order.join(' ') === 'A A B A' && st.songPlay === true, 'a pasted pattern keeps its sections and form');

  // An old single-loop pattern (no sections) still opens, as section A
  const old = { ...st }; delete old.sec; delete old.order; delete old.cur; delete old.songPlay;
  const p2 = await ctx.newPage();
  p2.on('pageerror', e => errors.push('page error (old save): ' + e.message));
  await p2.goto(url);
  await p2.evaluate(o => localStorage.setItem('cadence.v1', JSON.stringify(o)), old);
  await p2.reload();
  check((await p2.textContent('#mainTxt')) === 'Carry on', 'a saved beat offers "Carry on" on the title page');
  await p2.click('#mainGo');
  await p2.waitForSelector('#secbar [data-sec]', { state: 'attached' });
  check((await p2.$$eval('#secbar [data-sec]', b => b.map(x => x.dataset.sec).join(''))) === 'A', 'an old saved pattern opens as section A');
  await p2.close();

  // A beat made with the old anthem maker (its own guitar, voice and rock drum sounds) still opens and plays on built-in sounds
  const anth = JSON.parse(JSON.stringify(st));
  anth.lanes.piano.inst = 'dist'; anth.lanes.bass.inst = 'rbass'; anth.lanes.lead.inst = 'voice';
  anth.drumRows = ['rkick', 'rsnare', 'thigh', 'tlow', 'crash'];
  anth.hits = [{ t: 0, k: 'rkick', v: 100 }, { t: 1, k: 'rsnare', v: 100 }, { t: 2, k: 'tlow', v: 90 }];
  anth.sec.forEach(x => { x.snd = { piano: 'acoustic' }; x.hits = anth.hits; });
  const p3 = await ctx.newPage();
  p3.on('pageerror', e => errors.push('page error (anthem save): ' + e.message));
  await p3.goto(url);
  await p3.evaluate(o => localStorage.setItem('cadence.v1', JSON.stringify(o)), anth);
  await p3.reload();
  await p3.click('#mainGo');
  await p3.waitForSelector('#studio', { state: 'visible' });
  await p3.click('#play'); await p3.waitForTimeout(900); await p3.click('#play');
  await p3.waitForTimeout(400);
  const a3 = await p3.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(a3.lanes.piano.inst === 'piano' && a3.lanes.bass.inst === 'bass' && a3.lanes.lead.inst === 'sax' && a3.drumRows.join() === 'kick,snare,tom,crash' && !a3.sec.some(x => x.snd), 'an old anthem beat opens on built-in sounds and plays');
  check(!(await p3.$('[data-go="anthem"]')) && !(await p3.$('#anthem')), 'the anthem maker is gone');
  await p3.close();

  // Groove maker: spawn a funky 7/8 groove on vibes, double bass and drums, respawn it, and check many meters and styles
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="groove"]');
  await page.click('#gMeters [data-n="7"][data-d="8"]');
  await page.click('#gStyles [data-s="funk"]');
  await page.click('#gGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  let gs = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check((await page.textContent('#meterTxt')) === '7/8' && gs.num === 7 && gs.den === 8, 'Groove maker spawns a groove in 7/8');
  const REAL = ['ebassst', 'ebass', 'ebassdark', 'dbpizz', 'wurli', 'rhodes', 'rhodesbark', 'rhodessoft', 'grand', 'vibhard', 'vibsoft'];
  check(REAL.includes(gs.lanes.piano.inst) && REAL.includes(gs.lanes.bass.inst) && REAL.includes(gs.lanes.lead.inst) && gs.fx && gs.fx.piano.pan < 0 && gs.fx.lead.pan > 0 && !gs.part && gs.lanes.bass.vol < gs.lanes.piano.vol && gs.hits.length > 8 && gs.lanes.piano.notes.length > 0 && gs.lanes.bass.notes.length > 0, 'the groove is a band of real recorded instruments, chords and tune panned apart and the bass under the chords, with notes and hits');
  const firstHits = JSON.stringify(gs.hits);
  await page.click('#grooveBtn');
  check(!(await page.isVisible('#modal')), 'the Groove chip swaps an untouched groove without asking');
  await page.waitForTimeout(400);
  gs = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(JSON.stringify(gs.hits) !== firstHits && gs.num === 7 && gs.den === 8, 'the Groove chip spawns a different groove in the same meter');
  await page.click('#undo');
  await page.waitForTimeout(400);
  gs = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(JSON.stringify(gs.hits) === firstHits, 'Undo brings the last groove back');
  const sweep = await page.evaluate(() => {
    const bad = []; let n = 0;
    for (const den of [4, 8]) for (let num = 2; num <= 13; num++) for (const style of ['any', 'funk', 'jazzfunk', 'latin', 'swing', 'soul', 'afro', 'neo']) for (const form of ['loop', 'aaba']) {
      const g = window.cadenceGroove({ num, den, style, form, feel: n % 3, bars: n % 2 ? 2 : 4, tune: true, seed: n + 1 }); n++;
      const s = g.S, secs = s.sec;
      const grp = s.group.reduce((a, b) => a + b, 0) === num;
      for (const c of secs) {
        const len = num * c.bars;
        const onGrid = x => Math.abs(x * s.spb - Math.round(x * s.spb)) < 1e-6;
        if (!grp || s.num !== num || s.den !== den) bad.push(`${num}/${den} ${style}: meter`);
        if (!c.hits.length || !c.notes.piano.length || !c.notes.bass.length) bad.push(`${num}/${den} ${style}: empty`);
        if (c.hits.some(h => !onGrid(h.t) || h.t < 0 || h.t >= len)) bad.push(`${num}/${den} ${style}: hit off grid`);
        for (const k of ['piano', 'bass', 'lead']) if (c.notes[k].some(x => !onGrid(x.t) || x.t < 0 || x.t + x.d > len + 1e-6 || x.d <= 0)) bad.push(`${num}/${den} ${style}: ${k} note off grid`);
        if (c.notes.bass.some(x => x.p < 28 || x.p > 55)) bad.push(`${num}/${den} ${style}: bass range`);
      }
    }
    return { n, bad: bad.slice(0, 5) };
  });
  check(sweep.bad.length === 0, `${sweep.n} spawned grooves across 2/4 to 13/8 and every style sit on the grid` + (sweep.bad.length ? ': ' + sweep.bad.join('; ') : ''));

  check(!(await page.isVisible('#partBtn')), 'Just the band shows no Mute my part chip');

  // Practice-first: pick a part, it comes out front with a band that fits the style, and one tap mutes it
  await page.click('#homeBtn');
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="groove"]');
  check((await page.$$('#gPart [data-p]')).length === 6 && await page.isVisible('#gPart [data-p="none"][aria-pressed="true"]'), 'the groove maker asks what you are practising first, with Just the band picked');
  await page.click('#gPart [data-p="keys"]');
  const kfit = await page.evaluate(() => [...document.querySelectorAll('#groove button, #groove select')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth);
  check(kfit && /keys out front/.test(await page.textContent('#gHint')), 'the part choices fit a 390 px phone and the hint names your part');
  await page.click('#gMeters [data-n="5"][data-d="4"]');
  await page.click('#gStyles [data-s="swing"]');
  await page.click('#gGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  let ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(ps.part === 'keys' && ps.num === 5 && ps.lanes.piano.inst === 'grand' && ps.lanes.bass.inst === 'dbpizz' && ps.drumRows.includes('ride') && ps.lanes.piano.vol > ps.lanes.bass.vol && ps.lanes.piano.vol > (ps.drumVol ?? 1) && ps.lanes.piano.notes.length > 0,
    'Keys over swing in 5/4: grand piano out front, double bass and the jazz kit behind');
  check(await page.evaluate(() => document.querySelector('#tabs [aria-selected="true"]')?.dataset.t) === 'piano' && (await page.textContent('#partBtn')) === 'Mute my keys', 'it opens on the Piano track with a Mute my keys chip');
  await page.click('#partBtn');
  await page.waitForTimeout(400);
  ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(ps.lanes.piano.mute && !ps.lanes.bass.mute && (await page.getAttribute('#partBtn', 'aria-pressed')) === 'true' && (await page.getAttribute('#mute', 'aria-pressed')) === 'true', 'one tap on Mute my keys mutes your part and nothing else');
  await page.click('#partBtn');
  await page.waitForTimeout(400);
  ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(!ps.lanes.piano.mute && (await page.getAttribute('#partBtn', 'aria-pressed')) === 'false', 'a second tap brings your part back');
  await page.click('#grooveBtn');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForTimeout(400);
  ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(ps.part === 'keys' && ps.lanes.piano.inst === 'grand' && ps.num === 5, 'the Groove chip respawns with your part still out front');

  // Feel: notes can sit a little off the grid. The groove starts at Natural, the Setup slider goes from Tight to Loose, Undo puts it back
  const sv = () => page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(ps.feel === .5 && ps.fs === 'swing', 'a new groove starts at a Natural feel in its own style');
  await page.click('#tabs button[data-t="setup"]');
  check((await page.inputValue('#feel')) === '0.5' && (await page.textContent('#feelv')) === 'Natural', 'Setup shows Feel at Natural');
  const setFeel = v => page.$eval('#feel', (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await setFeel('0.9');
  await page.waitForTimeout(400);
  ps = await sv();
  check(ps.feel === .9 && (await page.textContent('#feelv')) === 'Loose', 'sliding Feel toward Loose saves it');
  check(await page.evaluate(() => { const f = document.querySelector('#feel').getBoundingClientRect(), v = document.querySelector('#feelv').getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && f.right <= innerWidth && v.right <= innerWidth + 1; }), 'the Feel slider fits a 390 px phone');
  await page.click('#undo');
  await page.waitForTimeout(400);
  ps = await sv();
  check(ps.feel === .5, 'Undo puts Feel back');
  // a pasted pattern keeps each note's lean and the Feel; one without them stays on the grid
  const base = Object.assign({}, ps); for (const k of ['sec', 'cur', 'order', 'songPlay']) delete base[k];
  const withFeel = JSON.parse(JSON.stringify(base)); withFeel.feel = .7; withFeel.fs = 'dilla'; withFeel.hits[0].o = .03; withFeel.hits[1].o = 5; withFeel.lanes.bass.notes[0].o = -.02;
  await page.fill('#pat', JSON.stringify(withFeel));
  await page.click('#load2');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForTimeout(400);
  ps = await sv();
  check(ps.feel === .7 && ps.fs === 'dilla' && ps.hits[0].o === .03 && ps.hits[1].o === .12 && ps.lanes.bass.notes[0].o === -.02 && ps.hits[0].t === withFeel.hits[0].t, 'a pasted pattern keeps the Feel and each note\'s lean, capped small, with the note still on the grid');
  const plain = JSON.parse(JSON.stringify(base)); delete plain.feel; delete plain.fs; for (const h of plain.hits) delete h.o; for (const k in plain.lanes) for (const n of plain.lanes[k].notes) delete n.o;
  await page.fill('#pat', JSON.stringify(plain));
  await page.click('#load2');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForTimeout(400);
  ps = await sv();
  check(ps.feel == null && ps.hits.every(h => h.o == null), 'an old pattern with no Feel stays tight, exactly as before');
  const fe = await page.evaluate(() => { const C = window.cadenceCore, G = window.cadenceGroove, Lk = window.cadenceLick, out = [];
    const tight = C.hum('dilla', 0, { f: 'd', k: 'snare', t: 1, v: 100 }, 3, 2, .68); out.push(['Tight leaves time and loudness alone', tight[0] === 0 && tight[1] === 100]);
    let late = 0; for (let k = 0; k < 20; k++) late += C.hum('dilla', .5, { f: 'd', k: 'snare', t: 1, v: 100 }, 3, k, .68)[0];
    out.push(['a J Dilla snare lands 25 to 60 ms late', late / 20 > .025 && late / 20 < .06]);
    let ride = 0; for (let k = 0; k < 20; k++) ride += C.hum('swing', .5, { f: 'd', k: 'ride', t: 1, v: 80 }, 3, k, .4)[0];
    out.push(['a swing ride rides a touch ahead', ride / 20 < 0 && ride / 20 > -.012]);
    const hk = []; for (let k = 0; k < 10; k++) hk.push(C.hum('house', .5, { f: 'd', k: 'kick', t: 0, v: 100 }, 1, k, .5)); out.push(['a house kick stays locked', hk.every(h => h[0] === 0 && h[1] === 100)]);
    const vs = new Set(), ts = []; for (let k = 0; k < 12; k++) { const h = C.hum('funk', .5, { f: 'd', k: 'chh', t: .25, v: 70 }, 5, k, .6); vs.add(h[1]); ts.push(h[0]); }
    out.push(['hats change a little in time and loudness from pass to pass', vs.size >= 4 && new Set(ts.map(x => x.toFixed(4))).size >= 6 && ts.every(x => Math.abs(x) < .02)]);
    let ok = true, ghosts = 0; for (const style of ['funk', 'neo', 'swing', 'latin']) for (let i = 0; i < 15; i++) { const g = G({ num: 4, den: 4, group: [2, 2], style, feel: 1, bars: 2, form: 'loop' }); if (g.S.feel !== .5 || g.S.fs !== style) ok = false; for (const h of g.S.hits) if (h.o != null) { ghosts++; if (!(h.o > 0 && h.o < .03 && h.v < 60)) ok = false; } }
    out.push(['grooves start at Natural in their style, and ghost notes drag a little', ok && ghosts > 10]);
    const lk = Lk({ num: 4, den: 4, group: [2, 2], style: 'funk', busy: 2, bars: 2 }); out.push(['a bass line starts at Natural in its style', lk.S.feel === .5 && lk.S.fs === 'funk']);
    const T = window.cadenceTribute.build('dilla', { key: 0 }).S; out.push(['the J Dilla tribute has the Dilla feel', T.feel === .5 && T.fs === 'dilla']);
    const LS = window.cadenceLessons, B = LS.build(LS.LESSONS.find(l => l.id === 'reggae'), 7);
    out.push(['lesson parts know which part they are, for the feel', B.layers.every(l => l.ev.every(e => e.ln === l.lane))]);
    const st = LS.toStudio(B, B.layers, B.bpm); out.push(['a lesson opened in the studio keeps its feel', st.feel === .5 && st.fs === 'reggae']);
    return out; });
  for (const [m, c] of fe) check(c, 'feel: ' + m);
  for (const [part, style, tabWant, ok, what] of [
    ['drums', 'funk', 'drums', s => s.drumVol === .85 && s.drumRows.every(k => /^st_/.test(k)) && s.lanes.bass.inst === 'ebassst' && s.lanes.piano.inst === 'wurli', 'Drums over funk: studio kit out front, electric bass and Wurlitzer behind'],
    ['gtr', 'soul', 'piano', s => s.lanes.piano.inst === 'hofner' && s.lanes.piano.vol === .95 && s.fx.piano.pan > 0 && s.lanes.bass.inst === 'ebass' && s.drumRows.every(k => /^rm_/.test(k)), 'Guitar over soul: hollowbody guitar out front, electric bass and room kit behind'],
    // the tune is random, so it can happen to have no two notes close enough to slur; check that every pair that can be slurred is
    ['lead', 'latin', 'lead', s => s.lanes.lead.inst === 'flute' && s.lanes.lead.vol === .95 && s.sec.some(x => x.notes.lead.length) && s.sec.every(x => {
      const a = x.notes.lead.slice().sort((p, q) => p.t - q.t || q.p - p.p).filter((n, i, A) => !i || Math.abs(n.t - A[i - 1].t) > 1e-6);
      return a.every((n, i) => { const m = a[i + 1]; if (!m) return true; const gap = m.t - (n.t + n.d), step = Math.abs(m.p - n.p);
        return !(gap <= Math.max(.26, (m.t - n.t) * .3) && step >= 1 && step <= 7 && m.t - n.t <= 2) || m.lg === 1; }); }), 'Melody over Latin: a flute tune out front, slurred wherever its notes run into each other'],
  ]) {
    await page.click('#homeBtn');
    await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="groove"]');
    await page.click(`#gPart [data-p="${part}"]`);
    await page.click('#gMeters [data-n="4"][data-d="4"]');
    await page.click(`#gStyles [data-s="${style}"]`);
    await page.click('#gGo');
    if (await page.isVisible('#modal')) await page.click('#mOk');
    await page.waitForSelector('#studio', { state: 'visible' });
    await page.waitForTimeout(400);
    ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
    check(ps.part === part && ok(ps) && await page.evaluate(() => document.querySelector('#tabs [aria-selected="true"]')?.dataset.t) === tabWant, what);
  }
  await page.click('#homeBtn');
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="groove"]');
  await page.click('#gPart [data-p="drums"]');
  await page.click('#gGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.click('#partBtn');
  await page.waitForTimeout(400);
  ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(ps.drumMute === true && (await page.getAttribute('#dmute', 'aria-pressed')) === 'true' && (await page.textContent('#partBtn')) === 'Mute my drums', 'Mute my drums silences the drums and the Drums track shows it');
  await page.click('#dmute');
  await page.waitForTimeout(400);
  ps = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(!ps.drumMute && (await page.getAttribute('#partBtn', 'aria-pressed')) === 'false', 'the Drums track Mute and the chip stay in step');
  const pfit = await page.evaluate(() => [...document.querySelectorAll('#studio .strike > *')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth);
  check(pfit, 'the studio bar with Mute my drums fits a 390 px phone');
  await page.click('#homeBtn');
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="groove"]');
  await page.click('#gPart [data-p="none"]');
  await page.click('#gGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  check(!(await page.isVisible('#partBtn')), 'back on Just the band, the Mute my part chip goes away');

  // Bass (the old bass lick maker, now the groove maker's Bass part): spawn a funk line in 7/8, land on the Bass track
  // with a closed "Why it works" dropdown, and respawn from the chip
  await page.click('#homeBtn');
  check(!(await page.$('#home [data-go="licks"]')) && (await page.$$('#makers [data-go]')).length >= 1, 'the title page has no separate bass lick button');
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="groove"]');
  await page.click('#gPart [data-p="bass"]');
  await page.waitForSelector('#gLick', { state: 'visible' });
  check(!(await page.isVisible('#gBand')) && (await page.textContent('#gGo')).includes('bass'), 'Bass swaps the groove choices for the bass line choices');
  const lfit = await page.evaluate(() => [...document.querySelectorAll('#groove button, #groove select')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth);
  check(lfit, 'every control on the Bass screen fits a 390 px phone');
  await page.click('#gMeters [data-n="7"][data-d="8"]');
  await page.click('#lStyles [data-s="funk"]');
  await page.selectOption('#lKey', '4');
  await page.click('#gGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  let ls = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check((await page.textContent('#meterTxt')) === '7/8' && ls.lanes.bass.inst === 'ebassst' && ls.lanes.bass.vol === .75 && ls.lanes.bass.notes.length > 3 && ls.hits.some(h => h.k === 'st_kick') && ls.lanes.piano.inst === 'rhodesbark' && ls.lanes.piano.notes.length > 0 && ls.part === 'bass', 'Bass spawns a 7/8 funk line on electric bass, out front of a studio kit and barking Rhodes chords');
  await page.click('#partBtn');
  await page.waitForTimeout(400);
  ls = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check((await page.textContent('#partBtn')) === 'Mute my bass' && ls.lanes.bass.mute && !ls.lanes.piano.mute && ls.hits.length > 0, 'Mute my bass silences the bass and keeps the band');
  await page.click('#partBtn');
  await page.waitForTimeout(300);
  check(await page.isVisible('#why summary') && !(await page.$eval('#why', d => d.open)) && !(await page.isVisible('#why p')) && await page.evaluate(() => document.querySelector('#tabs [aria-selected="true"], #tabs .on')?.dataset.t) === 'bass', 'it opens on the Bass track with "Why it works" as a closed dropdown');
  await page.click('#why summary');
  check(await page.isVisible('#why p') && /root/.test(await page.textContent('#why p')), 'tapping Why it works opens the note');
  check((await page.textContent('#grooveBtn')).includes('Lick'), 'the studio chip turns into ✦ Lick');
  const firstBass = JSON.stringify(ls.lanes.bass.notes);
  await page.click('#grooveBtn');
  check(!(await page.isVisible('#modal')), 'the Lick chip swaps an untouched lick without asking');
  await page.waitForTimeout(400);
  ls = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(JSON.stringify(ls.lanes.bass.notes) !== firstBass && ls.num === 7 && ls.den === 8, 'the Lick chip spawns a different lick in the same meter');
  await page.click('#why summary');
  await page.click('#whyX');
  check(!(await page.isVisible('#why')), 'Hide takes the why note away');
  const p4 = await ctx.newPage();
  await p4.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('cadence.maker', 'lick'); } });
  await p4.goto(url);
  await p4.click('#mainGo');
  await p4.waitForSelector('#studio', { state: 'visible' });
  check((await p4.textContent('#grooveBtn')).includes('Lick'), 'an old ✦ Lick choice still shows the Lick chip');
  await p4.close();
  const lsweep = await page.evaluate(() => {
    const bad = []; let n = 0;
    for (const den of [4, 8]) for (let num = 2; num <= 15; num++) for (const style of ['any', 'funk', 'rock', 'soul', 'reggae', 'latin', 'walk']) for (const busy of [0, 1, 2]) {
      const changes = ['vamp', 'two', 'four'][n % 3], bars = [1, 2, 4][n % 3], chord = ['m7', 'd7', 'M7', 'any'][n % 4];
      const g = window.cadenceLick({ num, den, style, busy, bars, changes, chord, key: n % 12, drums: true, keys: n % 2 == 0, seed: n + 7 }); n++;
      const s = g.S, len = num * s.bars, b = s.lanes.bass.notes, at = `${num}/${den} ${g.style} busy ${busy}`;
      const onGrid = x => Math.abs(x * s.spb - Math.round(x * s.spb)) < 1e-6;
      if (s.num !== num || s.den !== den || s.group.reduce((a, c) => a + c, 0) !== num) bad.push(at + ': meter');
      if (b.length < 2 * s.bars) bad.push(at + ': too few notes');
      if (b.some(x => !onGrid(x.t) || x.t < 0 || x.d <= 0 || x.t + x.d > len + 1e-6)) bad.push(at + ': note off grid');
      if (b.some((x, i) => i && x.t < b[i - 1].t + b[i - 1].d - 1e-6)) bad.push(at + ': notes overlap');
      if (b.some(x => x.p < 28 || x.p > 55)) bad.push(at + ': out of bass range');
      if (s.hits.some(h => !onGrid(h.t) || h.t < 0 || h.t >= len)) bad.push(at + ': hit off grid');
      if (g.style !== 'walk' && g.style !== 'reggae' && s.hits.filter(h => h.k === 'kick').some(h => h.t % num !== 0 && !b.some(x => Math.abs(x.t - h.t) < 1e-6))) bad.push(at + ': a kick with no bass note');
      if (!g.why || g.why.length < 40 || /undefined|NaN|null/.test(g.why + g.info)) bad.push(at + ': why note');
    }
    return { n, bad: [...new Set(bad)].slice(0, 12) };
  });
  check(lsweep.bad.length === 0, `${lsweep.n} spawned licks across 2/4 to 15/8 and every groove sit on the grid, stay in bass range and lock the kick to the bass` + (lsweep.bad.length ? ': ' + lsweep.bad.join('; ') : ''));


  // The scale rule: every note in its chord's scale, chord tones on the strong beats, and chromatic notes only where the
  // style allows them (never in funk), as short approach notes a half step from the next note. The judge has its own tables.
  const tight = await page.evaluate(() => {
    const MODE = { m7: [0, 2, 3, 5, 7, 9, 10], m9: [0, 2, 3, 5, 7, 9, 10], m11: [0, 2, 3, 5, 7, 9, 10], m6: [0, 2, 3, 5, 7, 9, 10], d7: [0, 2, 4, 5, 7, 9, 10], d9: [0, 2, 4, 5, 7, 9, 10], d13: [0, 2, 4, 5, 7, 9, 10],
      s9: [0, 2, 3, 4, 5, 7, 9, 10], b9: [0, 1, 3, 4, 5, 7, 8, 10], alt: [0, 1, 3, 4, 6, 8, 10], sus: [0, 2, 5, 7, 9, 10], M7: [0, 2, 4, 5, 7, 9, 11], M9: [0, 2, 4, 5, 7, 9, 11], six9: [0, 2, 4, 5, 7, 9, 11], h7: [0, 1, 3, 5, 6, 8, 10] };
    const TONE = { m7: [0, 3, 7, 10], m9: [0, 3, 7, 10], m11: [0, 3, 7, 10], m6: [0, 3, 7, 9], d7: [0, 4, 7, 10], d9: [0, 4, 7, 10], d13: [0, 4, 7, 10], s9: [0, 4, 7, 10], b9: [0, 4, 7, 10], alt: [0, 4, 8, 10], sus: [0, 5, 7, 10], M7: [0, 4, 7, 11], M9: [0, 4, 7, 11], six9: [0, 4, 7, 9], h7: [0, 3, 6, 10] };
    const pc = p => ((p % 12) + 12) % 12, NM = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    // extra(c): notes a chord may borrow from its key (vi is Aeolian in a major key, a maj7 is Lydian in a minor key)
    const judge = (notes, chords, len, strong, chrom, extra) => { const out = []; notes = notes.slice().sort((a, b) => a.t - b.t);
      const at = t => { let c = chords[0]; for (const x of chords) if (x.t <= t + 1e-6) c = x; return c; };
      const nx = t => { for (const x of chords) if (x.t > t + 1e-6) return x; return Object.assign({}, chords[0], { t: len }); };
      const inS = (c, p) => MODE[c.q].concat(extra ? extra(c) : []).some(i => pc(c.pc + i) === pc(p)), inT = (c, p) => TONE[c.q].some(i => pc(c.pc + i) === pc(p));
      notes.forEach((n, i) => { const c = at(n.t), u = nx(n.t), ant = u.t - n.t <= 1 + 1e-6 && n.t + n.d >= u.t - 1e-6, nn = notes[i + 1] || notes[0];
        if (strong(n.t)) { if (!inT(c, n.p) && !(ant && inT(u, n.p))) out.push(`${NM[pc(n.p)]} on a strong beat over ${NM[c.pc]}${c.q}`); }
        else if (!inS(c, n.p) && !(ant && inS(u, n.p)) && !(chrom && n.d <= 1 + 1e-6 && Math.abs(nn.p - n.p) === 1)) out.push(`${NM[pc(n.p)]} out of the scale over ${NM[c.pc]}${c.q}`); });
      return out; };
    const bad = [], per = {}; let n = 0, m = 0;
    const meters = [[4, 4], [3, 4], [5, 4], [7, 4], [6, 8], [7, 8], [9, 8]];
    for (const style of ['funk', 'rock', 'soul', 'reggae', 'latin', 'walk']) for (let key = 0; key < 12; key++) for (const chord of ['m7', 'd7', 'M7']) for (const changes of ['vamp', 'two', 'four']) for (const k of [0, 1]) {
      const [num, den] = meters[(n + k) % meters.length], g = window.cadenceLick({ num, den, style, chord, changes, key, busy: n % 3, bars: [1, 2, 4][n % 3], drums: true, seed: n + 11 }); n++; per[style] = (per[style] || 0) + 1;
      if (style === 'funk' && g.chrom) bad.push('funk lick allows chromatic notes');
      const par = (key + { m7: 10, d7: 5, M7: 0 }[chord]) % 12, maj = [0, 2, 4, 5, 7, 9, 11].map(i => (par + i) % 12);
      const extra = c => maj.map(x => pc(x - c.pc)).concat(chord === 'm7' && /^M/.test(c.q) ? [6] : []);
      for (const e of judge(g.S.lanes.bass.notes, g.harm, g.len, g.strong, g.chrom, extra)) bad.push(`${style} lick in ${NM[key]} ${chord} ${changes} ${num}/${den}: ${e}`);
    }
    for (const style of ['funk', 'jazzfunk', 'latin', 'swing', 'soul', 'afro', 'neo']) for (let i = 0; i < 60; i++) {
      const [num, den] = meters[i % meters.length], g = window.cadenceGroove({ num, den, style, feel: i % 3, bars: i % 2 ? 2 : 4, form: i % 5 ? 'loop' : 'aaba', tune: true, seed: i + 101 }); m++;
      if (style === 'funk' && g.chrom) bad.push('funk groove allows chromatic notes');
      g.S.sec.forEach((sec, j) => { for (const lane of ['bass', 'lead']) for (const e of judge(sec.notes[lane], g.harm[j], g.len, g.strong, g.chrom)) bad.push(`${style} groove ${lane} ${num}/${den}: ${e}`); });
    }
    return { n, m, per, bad: [...new Set(bad)].slice(0, 10), total: bad.length };
  });
  check(tight.total === 0, `${tight.n} bass licks (${Object.values(tight.per)[0]} per style, every key) and ${tight.m} grooves keep every note in the scale, chord tones on strong beats, no chromatic notes in funk` + (tight.total ? `: ${tight.total} wrong, e.g. ${tight.bad.join('; ')}` : ''));
  check(await page.evaluate(() => typeof window.cadenceTight?.check === 'function' && typeof window.cadenceTight?.fix === 'function'), 'the scale rule is shared as window.cadenceTight');

  // Lessons: style builds, soloing practice and ear training
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  check((await page.$$eval('#lessons [data-go]', b => b.map(x => x.dataset.go).join())) === 'challenge,playalong,styles,solo,ear,practice', 'Learn has the Daily challenge, then the lessons, soloing, ear training and meter practice');
  await page.click('#home [data-go="learn"]').then(() => page.click('#learn [data-go="styles"]'));
  await page.waitForSelector('#styles', { state: 'visible' });
  check((await page.$$eval('#styles [data-lsn]', b => b.length)) === 8, 'there are eight style lessons');
  await page.click('#styles [data-lsn="house"]');
  const shown = () => page.$$eval('#styles .lsn-layers li:not(.more-l)', l => l.length);
  check((await shown()) === 1 && (await page.textContent('#styles .lsn-now')).includes('Kick'), 'a style lesson starts with one layer and says what it does');
  await page.click('#stNext');
  await page.click('#stNext');
  await page.waitForTimeout(700);
  check((await shown()) === 3 && await page.evaluate(() => window.cadenceLessons.playing()) && (await page.textContent('#stPlay')) === 'Stop', 'Add the next layer adds one part at a time and plays');
  check((await page.$$eval('#stLights i.on', l => l.length)) === 1, 'the beat lights follow the lesson');
  await page.click('#styles [data-solo="clap"]');
  check((await page.$$eval('#styles .lsn-layers li.off', l => l.length)) === 2, 'Solo leaves one layer playing');
  await page.click('#styles [data-solo="clap"]');
  const sfit = await page.evaluate(() => [...document.querySelectorAll('#styles button, #styles select')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth);
  check(sfit, 'every control in a style lesson fits a 390 px phone');
  const lsw = await page.evaluate(() => {
    const L = window.cadenceLessons, C = window.cadenceCore, bad = [], lane = { piano: [43, 79], bass: [28, 55], lead: [53, 88] };
    for (const les of L.LESSONS) for (let k = 0; k < 12; k++) {
      const B = L.build(les, k);
      for (const ly of B.layers) { if (ly.lane != 'drums' && !C.hasInst(ly.inst)) bad.push(les.id + ': no sound ' + ly.inst);
        for (const e of ly.ev) { if (e.f == 'd' && !C.hasDrum(e.k)) bad.push(les.id + ': no drum ' + e.k);
          if (e.t < 0 || e.t >= B.len - 1e-9 || Math.abs(e.t * B.spb - Math.round(e.t * B.spb)) > 1e-6) bad.push(les.id + '/' + ly.id + ': off grid');
          if (e.f == 'n' && (e.p < lane[ly.lane][0] || e.p > lane[ly.lane][1] || e.t + e.d > B.len + 1e-6)) bad.push(les.id + '/' + ly.id + ': out of range'); } }
      const s = L.toStudio(B, B.layers); if (B.bars > 8 && !(s.sec && s.sec.length == 3)) bad.push(les.id + ': long form not split into sections');
    }
    return [...new Set(bad)].slice(0, 10);
  });
  check(lsw.length === 0, 'all eight lessons in all twelve keys use real sounds, sit on the grid and stay in range' + (lsw.length ? ': ' + lsw.join('; ') : ''));
  await page.click('#stOpen');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  st = await saved();
  check(st.bpm === 124 && st.num === 4 && ['house_kick', '909_ohh'].every(k => st.drumRows.includes(k)) && st.hits.length > 10 && !(await page.evaluate(() => window.cadenceLessons.playing())), 'Open in the Studio brings the house layers into the Studio');
  await page.click('#homeBtn');
  await page.click('#home [data-go="learn"]').then(() => page.click('#learn [data-go="solo"]'));
  await page.waitForSelector('#solo', { state: 'visible' });
  await page.click('#soL [data-l="blues"]');
  await page.click('#soView [data-v="keys"]');
  await page.click('#soLead [data-v="sax"]');
  await page.click('#soS [data-s="minp"]');
  check((await page.$$eval('#soPad .sc', b => b.length)) === 11 && (await page.$$eval('#soPad .rt', b => b.length)) === 3, 'soloing practice lights the A minor pentatonic on the keys, roots marked');
  await page.click('#soView [data-v="bass"]');
  check((await page.$$eval('#soPad [data-p]', b => b.length)) === 52, 'the bass neck shows four strings to the 12th fret');
  if (!(await page.$eval('#soCR', b => b.classList.contains('on')))) await page.click('#soCR');
  await page.click('#soPlay');
  await page.waitForTimeout(900);
  check((await page.textContent('#soWhere')).includes('A7') && (await page.textContent('#soTurn')).includes('Listen'), 'the blues backing plays, shows the chord, and call and response starts with a phrase to listen to');
  await page.click('#soPad [data-p="33"]');
  const sofit = await page.evaluate(() => [...document.querySelectorAll('#solo .row button, #solo select, #solo .tools button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth);
  check(sofit, 'every soloing control fits a 390 px phone');
  await page.click('#soPlay');
  await page.click('.hback[data-go=home]');
  await page.click('#home [data-go="learn"]').then(() => page.click('#learn [data-go="ear"]'));
  await page.waitForSelector('#ear', { state: 'visible' });
  await page.click('#eaD [data-d="note"]');
  await page.click('#eaGo');
  const a1 = await page.evaluate(() => window.cadenceLessons.answer());
  check((await page.$$eval('#eaAns [data-a]', b => b.length)) >= 3 && a1 != null, 'ear training asks a question with answer buttons');
  await page.click(`#eaAns [data-a="${a1}"]`);
  await page.waitForTimeout(1200);
  check((await page.textContent('#eaProg')).startsWith('Question 2 of 10 · 1 right'), 'a right answer scores and moves on');
  await page.click('#eaD [data-d="int"]');
  await page.click('#eaGo');
  check((await page.textContent('#eaBig')) === 'Which interval?', 'the interval drill starts');
  await page.click('#eaD [data-d="sing"]');
  await page.click('#eaGo');
  await page.waitForTimeout(500);
  check(await page.isVisible('#eaTun') && (await page.textContent('#eaBig')).startsWith('Sing or play'), 'the sing-it drill listens through the mic with a tuner');
  await page.click('.hback[data-go=home]');
  check(!(await page.evaluate(() => window.cadenceLessons.playing())), 'leaving the lessons stops their sound');
  await page.click('#mainGo');
  await page.waitForSelector('#studio', { state: 'visible' });
  // The sound library: families on a phone sheet, every sound loads and plays, kits swap by role, old sax is the real one
  await page.click('#tabs button[data-t="lead"]');
  await page.click('#inst');
  const sh = await page.evaluate(() => { const s = document.querySelector('#sheet .sheetin').getBoundingClientRect(); return { fams: document.querySelectorAll('#sheet [data-fam]').length, fits: s.left >= 0 && s.right <= innerWidth && s.bottom <= innerHeight + 1, items: document.querySelectorAll('#sheet [data-snd]').length }; });
  check(sh.fams >= 12 && sh.items > 3 && sh.fits, `the sound sheet fits the phone and shows ${sh.fams} families`);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.waitForTimeout(150);
  const famFit = await page.evaluate(() => { const c = [...document.querySelectorAll('#sheet [data-fam]')], bad = [];
    c.forEach((b, k) => { if (b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().height > 56) bad.push(b.textContent + ' is cut off');
      const n = c[k + 1]; if (n && b.getBoundingClientRect().right > n.getBoundingClientRect().left + 0.5) bad.push(b.textContent + ' overlaps ' + n.textContent); });
    return bad; });
  check(famFit.length === 0, 'every family button on the sound sheet shows its whole name at 360 px, with no overlap' + (famFit.length ? ': ' + famFit.join('; ') : ''));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#sheet [data-fam="ep"]');
  await page.click('#sheet [data-snd="rhodestrem"]');
  await page.click('#shDone');
  check(!(await page.$('#sheet')) && (await page.textContent('#inst')).includes('Rhodes suitcase'), 'picking Rhodes suitcase closes the sheet and names it on the Sound button');
  // Search on the sound sheet finds sounds in any family; Escape clears the search before it closes the sheet
  await page.click('#inst');
  await page.fill('#shFind', 'koto');
  const kt = await page.evaluate(() => [...document.querySelectorAll('#sheet [data-snd]')].map(b => b.dataset.snd));
  check(kt.includes('koto') && kt.length <= 4, `searching "koto" finds the koto (${kt.join(', ')})`);
  await page.fill('#shFind', 'warm pad');
  const wp = await page.evaluate(() => [...document.querySelectorAll('#sheet [data-snd]')].map(b => b.dataset.snd));
  check(wp.includes('warmpad') && wp.includes('warmpad2'), 'searching two words ("warm pad") matches both words across families');
  await page.fill('#shFind', 'zzqx');
  check((await page.textContent('#sheet .snds')).includes('No sound matches'), 'a search with no match says so');
  await page.fill('#shFind', 'sitar');
  await page.click('#sheet [data-snd="sitar"]');
  await page.keyboard.press('Escape');
  const esc1 = await page.evaluate(() => ({ open: !!document.querySelector('#sheet'), q: document.querySelector('#shFind') && document.querySelector('#shFind').value }));
  check(esc1.open && esc1.q === '', 'Escape clears the search first and keeps the sheet open');
  await page.keyboard.press('Escape');
  check(!(await page.$('#sheet')) && (await page.textContent('#inst')).includes('Sitar'), 'picking Sitar from a search uses it and names it on the Sound button');
  const lib = await page.evaluate(() => ({ n: window.cadenceSounds.ids().length, d: window.cadenceSounds.drums().length, sax: window.cadenceSounds.name('sax'), kits: window.cadenceSounds.kits.map(k => k.id).join() }));
  check(lib.n >= 240 && lib.d >= 260 && lib.sax === 'Alto sax' && /house/.test(lib.kits) && /808/.test(lib.kits) && /brush/.test(lib.kits) && /world/.test(lib.kits), `the library has ${lib.n} instruments, ${lib.d} drum and texture sounds, and house, 808, brush and world kits`);
  // every kit's sounds exist, and every family in the picker has sounds
  const libOk = await page.evaluate(() => { const L = window.cadenceSounds.lib, bad = [];
    for (const K of L.KITS) { for (const r in K.map) if (!L.DR[K.map[r]]) bad.push(K.id + ' ' + r); for (const id of K.rows) if (!L.DR[id]) bad.push(K.id + ' row ' + id); }
    for (const f of L.FAMS) if (!Object.values(L.I).some(I => I.f == f[0])) bad.push('empty family ' + f[1]);
    // sounds made for one 808 track (x808) stay out of the picker's families on purpose: they are that track's own takes
    const own = (id, g) => id.startsWith('x_') && g == 'x808';
    for (const id in L.I) if (!own(id, L.I[id].f) && !L.FAMS.some(f => f[0] == L.I[id].f)) bad.push(id + ' has no family');
    for (const k in L.DR) if (!own(k, L.DR[k][3]) && !L.DGRP.some(g => g[0] == L.DR[k][3])) bad.push(k + ' has no group');
    return bad; });
  check(libOk.length === 0, 'every kit, family and drum group in the library is complete' + (libOk.length ? ': ' + libOk.slice(0, 8).join('; ') : ''));
  const self = await page.evaluate(() => window.cadenceSounds.selfTest());
  check(self.length === 0, 'every instrument, drum and texture sound loads and plays' + (self.length ? ': ' + self.slice(0, 12).join('; ') : ''));
  await page.click('#tabs button[data-t="drums"]');
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1')).drumRows);
  await page.selectOption('#kit', 'house');
  await page.waitForTimeout(400);
  let ks = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(before.includes('kick') ? ks.drumRows.includes('house_kick') && !ks.drumRows.includes('kick') && ks.sec.every(x => !x.hits.some(h => h.k === 'kick')) : ks.drumRows.length > 0, 'swapping to the House kit turns the kick row and its hits into the house kick');
  if (!ks.drumRows.includes('808_boom')) await page.selectOption('#addRow', '808_boom');
  await page.waitForTimeout(300);
  ks = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(ks.drumRows.includes('808_boom'), 'the long 808 boom can be added as a drum row');
  // While the loop plays, picking a sound swaps it in without a preview of its own; when stopped, the preview uses the track's own notes
  await page.click('#tabs button[data-t="bass"]');
  const bassNotes = await page.evaluate(() => (JSON.parse(localStorage.getItem('cadence.v1') || '{}').lanes?.bass.notes || []).map(n => n.p));
  const nPrev = async () => (await page.evaluate(() => window.cadenceSounds.previews())).length;
  let pv = await nPrev();
  await page.click('#play');
  await page.waitForFunction(() => document.querySelector('#playIco').innerHTML.includes('rect'), null, { timeout: 8000 });
  await page.click('#inst');
  await page.click('#sheet [data-fam="sbass"]');
  await page.click('#sheet [data-snd="moogbass"]');
  await page.waitForTimeout(300);
  check((await nPrev()) === pv && (await page.textContent('#sheet .hint')).includes('loop carries on'), 'picking a sound while the loop plays swaps it in with no preview over the top');
  await page.click('#shDone');
  check((await page.textContent('#inst')).includes(await page.evaluate(() => window.cadenceSounds.name('moogbass'))), 'the playing track now uses the new sound');
  await page.click('#play');
  await page.waitForFunction(() => !document.querySelector('#playIco').innerHTML.includes('rect'), null, { timeout: 8000 });
  await page.click('#inst');
  await page.click('#sheet [data-fam="sbass"]');
  await page.click('#sheet [data-snd="acid"]');
  await page.waitForTimeout(400);
  const prevs = await page.evaluate(() => window.cadenceSounds.previews());
  check(prevs.length === pv + 1 && (!bassNotes.length || prevs[prevs.length - 1].every(p => bassNotes.includes(p))), 'with the song stopped, the preview plays the track\'s own notes: ' + JSON.stringify(prevs[prevs.length - 1]));
  await page.click('#shDone');

  // The big Delete on the title page: no question, Undo brings it back
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  const dl = await page.evaluate(() => { const g = document.querySelector('#mainGo').getBoundingClientRect(), d = document.querySelector('#delBeat').getBoundingClientRect();
    return { shown: d.width > 60 && d.height > 100, beside: Math.abs(g.top - d.top) < 2 && d.left > g.right, fits: d.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth, big: g.width > 220 }; });
  check(dl.shown && dl.beside && dl.fits && dl.big, 'Delete sits beside Carry on, big and inside a 390 px phone');
  const hitsBefore = (await saved()).hits.length;
  await page.click('#delBeat');
  await page.waitForTimeout(400);
  check(!(await page.isVisible('#modal')) && (await page.textContent('#mainTxt')) === 'Start a beat' && !(await page.isVisible('#delBeat')) && (await saved()).hits.length === 0, 'Delete throws the beat away at once, with no question');
  check(await page.isVisible('#undoT') && (await page.textContent('#undoT span')).startsWith('Beat deleted'), 'an Undo note shows after Delete');
  await page.click('#undoT .btn');
  await page.waitForTimeout(400);
  check((await page.textContent('#mainTxt')) === 'Carry on' && (await saved()).hits.length === hitsBefore && hitsBefore > 0, 'Undo brings the deleted beat back');

  // Tribute maker: liquid drum and bass in the style of LTJ Bukem, and every artist keeps its notes in key
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="tribute"]');
  const tl = await page.evaluate(() => ({ n: document.querySelectorAll('#trbList [data-a]').length, fits: document.documentElement.scrollWidth <= innerWidth }));
  check(tl.n >= 8 && tl.fits, `the tribute maker lists ${tl.n} artists and fits the phone`);
  await page.click('#trbList [data-a="bukem"]');
  await page.click('#trbGo');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  let tb = await saved();
  check(!(await page.isVisible('#modal')) && tb.bpm >= 170 && tb.bpm <= 174 && tb.num === 4 && tb.lanes.bass.inst === 'sub' && tb.lanes.piano.inst === 'rhodessoft' && tb.drumRows.includes('st_kick') && tb.hits.length > 20, 'Tribute maker makes liquid drum and bass at about 172 bpm on sub, Rhodes and a break');
  check((await page.textContent('#why')).includes('LTJ Bukem') && tb.sec[0].notes.bass.length > 0 && tb.lanes.lead.notes.length > 0, 'it opens on the Bass track with a note on the style');
  const tr = await page.evaluate(() => { const T = window.cadenceTribute, out = []; for (const r of T.R) for (let i = 0; i < 40; i++) { const g = T.build(r.id, { key: i % 12 }), S = g.S, steps = S.num * S.spb;
      const strong = new Set(); let s = 0; for (const q of S.group) { strong.add(s); s += q * S.spb; }
      const named = (p, kn) => [...new Set(p.map(([o, q]) => T.chordOf(g.key, o, q, r.pent, kn).name))].join() === g.chords.join(); // D♭ and A♭ minor are named C♯ and G♯ minor
      const prog = r.progs.find(p => [undefined, 'C♯', 'G♯'].some(kn => named(p, kn))), ch = [];
      for (const [o, q, b] of prog) { const c = T.chordOf(g.key, o, q, r.pent); for (let j = 0; j < b * steps; j++) ch.push(c); }
      for (const k of ['bass', 'lead']) for (const n of S.lanes[k].notes) { const j = Math.round(n.t * S.spb), c = ch[j], st = strong.has(j % steps);
        if (st && !T.pcOk(n.p, c, c.tones)) out.push(r.id + ' ' + k + ' off a chord tone on a strong beat');
        else if (!T.pcOk(n.p, c, c.scale) && !(r.chrom && k == 'bass' && !st)) out.push(r.id + ' ' + k + ' out of the scale'); } }
    return [...new Set(out)]; });
  check(tr.length === 0, 'every tribute keeps bass and lead in the scale, with chord tones on the strong beats' + (tr.length ? ': ' + tr.join('; ') : ''));
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="tribute"]');
  await page.click('#trbList [data-a="brubeck"]');
  await page.click('#trbGo');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  tb = await saved();
  check(!(await page.isVisible('#modal')) && (await page.textContent('#meterTxt')) === '5/4' && tb.group.join() === '3,2' && (await page.textContent('#undoT span')).includes('swapped out'), 'a Brubeck tribute in 5/4 replaces the beat without asking and offers Undo');

  // Remix maker: 18 public-domain tunes in 3 styles each, filters, practice part, Spin again
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  check((await page.$$eval('#makers [data-go]', b => b.map(x => x.dataset.go).join())) === 'newbeat,packs,groove,tribute,remix,aisong', 'Make has New beat and Sound packs, then the makers, with one Remix maker button');
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="remix"]'); await page.click('#rmxTab [data-tab="own"]');
  const rl = await page.evaluate(() => { const R = window.cadenceRemix, bad = [];
    for (const t of R.TUNES) { if (t.styles.length < 3) bad.push(t.id + ' has under 3 styles');
      R.parseMel(t.mel, 0).forEach((b, i) => { const s = b.reduce((a, e) => a + e.d, 0); if (Math.abs(s - R.barLen(t)) > 1e-3) bad.push(t.id + ' bar ' + (i + 1) + ' is ' + s + ' beats'); }); }
    return { tunes: R.TUNES.length, cards: document.querySelectorAll('#remix .rmx-tune:not(.rmx-work .rmx-tune)').length, chips: document.querySelectorAll('#remix [data-t]').length, odd: [...document.querySelectorAll('#remix .rmx-odd')].every(r => r.querySelectorAll('[data-s]').length == 3), bad }; });
  check(rl.tunes === 18 && rl.cards === 18 && rl.chips >= 108 && rl.odd && !rl.bad.length, `the remix maker lists 18 tunes with three styles each plus 5/4, 7/8 and 9/8, and every bar adds up` + (rl.bad.length ? ': ' + rl.bad.join('; ') : ''));
  await page.click('#remix [data-mood="dark"]');
  await page.click('#remix [data-genre="dnb"]');
  const rf = await page.$$eval('#remix .rmx-tune:not(.rmx-work .rmx-tune) h3', h => h.map(x => x.textContent));
  check(rf.length > 0 && rf.length < 18 && rf.includes('In the Hall of the Mountain King') && !rf.includes('Ode to Joy'), 'mood and style filters cut the list down');
  await page.click('#remix [data-mood="all"]');
  await page.click('#remix [data-genre="all"]');
  await page.click('#rmxTab [data-tab="ready"]');
  check(await page.isVisible('#remix [data-w="mk78"]'), 'the remix maker shows the hand-arranged worked versions');
  await page.click('#remix [data-w="mk78"]');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  { const wk = await saved(); check(wk.num === 7 && wk.den === 8 && wk.sec.length === 7 && wk.songPlay && wk.lanes.bass.inst === 'ebass' && wk.sec[1].notes.bass.length > 40 && wk.sec[0].notes.bass.length === 0, 'a worked version opens as a whole 7/8 song, drums alone first and the riff on bass'); }
  { const wl = await page.evaluate(() => window.cadenceWorked.LIST.map(w => { const S = window.cadenceWorked.make(w.id).S; return w.id + ' ' + S.num + '/' + S.den + ' ' + S.sec.length; }).join());
    check(wl === 'mk78 7/8 7,sf54 5/4 7,fe158 15/8 5,dm118 11/8 7,tf138 13/8 5,gs74 7/4 6,oj98 9/8 5,bb118 11/8 6,hb78 7/8 6,ms54 5/4 5,cb54 5/4 7,sl98 9/8 6,ek78 7/8 7,di108 10/8 6,ek138 13/8 8,gn98 9/8 8,aq118 11/8 8,lf108 10/8 8,pv54 5/4 7,an118 11/8 8,cp148 14/8 8,bm138 13/8 8,rm78 7/8 8,fg94 9/8 8,cs158 15/8 7', `twenty-five worked versions, each in its own odd meter (${wl})`); }
  { const vl = await page.evaluate(async () => { const fail = await window.cadenceCore.load(['salgrand', 'salwarm'], []);
      const ok = await Promise.all(['salpp', 'salmp', 'salmf', 'salff'].map(s => fetch('s/' + s + '/60.mp3').then(r => r.ok)));
      return [fail, ...ok, window.cadenceCore.instName('salgrand')]; });
    { const wv = await page.evaluate(() => window.cadenceWorked.LIST.map(w => { const S = window.cadenceWorked.make(w.id).S, bad = [];
        if (S.sec.length > 8) bad.push('more than 8 sections');
        for (const x of S.sec) { const end = x.bars * S.num; if (x.bars > 16) bad.push(x.name + ' has ' + x.bars + ' bars');
          for (const k in x.notes) for (const n of x.notes[k]) if (!(n.t >= 0 && n.t < end)) bad.push(x.name + ' ' + k + ' note at ' + n.t);
          for (const h of x.hits) if (!(h.t >= 0 && h.t < end)) bad.push(x.name + ' hit at ' + h.t); }
        return bad.length ? w.id + ': ' + bad.slice(0, 3).join(', ') : ''; }).filter(Boolean));
      check(wv.length === 0, `every worked version fits its sections: at most 8 of up to 16 bars, every note inside its section (${wv.join('; ')})`); }
    { const sp = await page.evaluate(async () => { const sec = (id, bars, notes) => ({ id, name: 'S' + id, bars, notes: { piano: notes, bass: [], lead: [] }, hits: [] });
        const S = Object.assign(window.cadenceWorked.make('mk78').S, { bars: 2, hits: [], cur: 0, order: ['A', 'B', 'A'],
          sec: [sec('A', 2, [{ t: 0, d: 1, p: 60, v: 90 }]), sec('B', 20, [{ t: 0, d: 1, p: 62, v: 90 }, { t: 119, d: 1, p: 64, v: 90 }, { t: 141, d: 1, p: 65, v: 90 }])] });
        for (const k in S.lanes) S.lanes[k].notes = S.sec[0].notes[k];
        await window.cadenceCore.openBeat(S, 'piano'); await new Promise(r => setTimeout(r, 300)); const s = window.cadenceCore.song();
        return JSON.stringify({ bars: s.sec.map(x => x.id + x.bars), order: s.order, c: s.sec[2] && s.sec[2].notes.piano.map(n => n.t + ':' + n.p) }); });
      check(sp === JSON.stringify({ bars: ['A2', 'B16', 'C4'], order: ['A', 'B', 'C', 'A'], c: ['7:64'] }), `a section longer than 16 bars is split into the next free section, not crammed, and a note past the end is dropped (${sp})`); }
    check(vl[0] === 0 && vl.slice(1, 5).every(Boolean) && vl[5] === 'Salamander grand', `the Salamander grand loads all four touch layers (${vl})`); }
  { const dp = await page.evaluate(async () => { const C = window.cadenceCore, kit = ['st_kick', 'st_snare', 'st_chh', 'rm_snare', 'lf_snare'];
      const fail = await C.load(['rhodes', 'rhodessoft', 'rhodesbark', 'dbpizz', 'ebass', 'ebassst', 'gtrmute', 'strings', 'harp', 'vibsoft'], kit);
      const soft = C.noteBuf('rhodes', 62, 30), hard = C.noteBuf('rhodes', 62, 120);
      const takes = new Set([1, 2, 3, 4, 5, 6].map(() => C.drumBuf('st_snare', 100))), ghost = C.drumBuf('st_snare', 30), acc = C.drumBuf('st_snare', 127);
      return { fail, files: C.instFiles('rhodes').length, rhodesSt: soft && soft.numberOfChannels, layers: soft !== hard, snareSt: ghost && ghost.numberOfChannels,
        takes: takes.size, dyn: ghost !== acc && !takes.has(ghost), pizz: new Set([1, 2, 3].map(() => C.noteBuf('dbpizz', 45, 90))).size, shared: C.instFiles('rhodessoft').every(u => u.startsWith('s/rhodes/')) }; });
    check(dp.fail === 0 && dp.files === 75 && dp.rhodesSt === 2 && dp.layers && dp.snareSt === 2 && dp.takes === 3 && dp.dyn && dp.pizz === 3 && dp.shared,
      `deep-sampled sounds: stereo Rhodes in five touch layers, stereo kit with ghost and accent layers, a new take on every repeat (${JSON.stringify(dp)})`); }
  { const lg = await page.evaluate(async () => { const S = window.cadenceWorked.make('oj98').S; await window.cadenceCore.openBeat(S, 'lead'); await new Promise(r => setTimeout(r, 600));
      const k = JSON.parse(localStorage.getItem('cadence.v1') || '{}'); return k.sec ? k.sec[1].notes.lead.filter(n => n.lg === 1).length : -1; });
    check(lg > 40, `slurred clarinet notes keep their slur when the song is saved (${lg})`); }
  await page.click('#homeBtn'); await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="remix"]'); await page.click('#rmxTab [data-tab="own"]');
  await page.click('#remix [data-part="bass"]');
  await page.click('#rmxTab [data-tab="ready"]'); await page.click('#remix [data-w="sf54"]');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  { const wk = await saved(); check(wk.part === 'bass' && wk.lanes.bass.vol > wk.lanes.lead.vol * .5 && (await page.textContent('#partBtn')) === 'Mute my bass', 'practising bass on a worked version brings the bass forward with Mute my bass'); }
  await page.click('#partBtn'); await page.waitForTimeout(400);
  { const wk = await saved(); check(wk.lanes.bass.mute === true, 'Mute my bass mutes the worked version\'s bass'); }
  await page.click('#homeBtn'); await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="remix"]'); await page.click('#rmxTab [data-tab="own"]');
  await page.click('#remix [data-part="listen"]');
  await page.$eval('#homeBtn', b => b.click()); await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="makers"]'); await page.click('#makers [data-go="remix"]'); await page.click('#rmxTab [data-tab="own"]');
  for (const w of [360, 390]) { await page.setViewportSize({ width: w, height: 800 });
    const rfit = await page.evaluate(() => [...document.querySelectorAll('#remix .rmx-tune, #remix .rmx-sty .chip, #remix .tools button')].every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && b.scrollWidth <= b.clientWidth + 1; }) && document.documentElement.scrollWidth <= innerWidth);
    check(rfit, `the remix maker fits a ${w} px phone with nothing cut off`); }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#remix [data-part="melody"]');
  await page.click('#remix [data-t="mountainking"][data-s="slapfunk"]');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  let rm = await saved();
  check(rm.label === 'Remix of In the Hall of the Mountain King, public domain' && (await page.textContent('.songlabel')) === rm.label && rm.remix.tune === 'mountainking' && (rm.why || '').startsWith('Remix of In the Hall of the Mountain King, public domain'), 'a remix shows "Remix of …, public domain" on the track and in its note');
  check(rm.lanes.bass.inst === 'ebass' && rm.part === 'bass' && (await page.textContent('#partBtn')) === 'Mute my bass' && rm.sec.reduce((a, x) => a + x.notes.bass.length, 0) > 60, 'Mountain King funk puts the tune on slap bass, out front, with Mute my bass');
  check(await page.isVisible('#spinBtn') && !(await page.isVisible('#grooveBtn')), 'the Studio shows Spin again in place of the Groove chip');
  const mel = x => x.sec.map(q => q.notes.bass.map(n => n.p).join()).join('|'), dr = x => JSON.stringify(x.sec.map(q => q.hits.map(h => h.k + h.t)));
  const m1 = mel(rm), d1 = dr(rm), seed1 = rm.remix.seed;
  await page.click('#partBtn');
  await page.click('#spinBtn');
  await page.waitForTimeout(800);
  rm = await saved();
  check(mel(rm) === m1 && dr(rm) !== d1 && rm.remix.seed !== seed1 && rm.lanes.bass.mute === true && (await page.textContent('.songlabel')).startsWith('Remix of In the Hall'), 'Spin again keeps the tune and your mute, with new drums');
  const rt = await page.evaluate(() => { const R = window.cadenceRemix, T = window.cadenceTight, C = window.cadenceCore, out = [];
    const tuneOf = g => g.melody.map(n => n.t + ':' + n.p).join();
    for (const t of R.TUNES) for (const sid of [...t.styles, ...R.ODD]) { const a = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(seed => tuneOf(R.build(t.id, sid, { seed })))); if (a.size > 1) out.push(t.id + '/' + sid + ' tune changes between spins'); }
    for (const t of R.TUNES) for (const sid of [...t.styles, ...R.ODD]) for (const seed of [11, 22]) { const g = R.build(t.id, sid, { seed }), S = g.S;
      if (S.sec.length > 8 || S.sec.some(x => x.bars < 1 || x.bars > 16)) out.push(t.id + '/' + sid + ' sections');
      for (const k in S.lanes) if (!C.hasInst(S.lanes[k].inst)) out.push(t.id + '/' + sid + ' sound ' + S.lanes[k].inst);
      if (S.lanes.lead.inst == 'violin' && !S.sec.some(x => x.notes.lead.some(n => n.lg === 1))) out.push(t.id + '/' + sid + ' violin not slurred');
      for (const k in S.lanes) if (['sax', 'saxsoft', 'tenor', 'trumpet', 'trpstab', 'sawlead', 'brightlead', 'melodica', 'harmonica', 'funkclav', 'clav', 'soulorg', 'b3full', 'gospel', 'bass', 'vibes'].includes(S.lanes[k].inst)) out.push(t.id + '/' + sid + ' cheesy sound ' + S.lanes[k].inst);
      if (!S.fx || !(S.fx.piano.pan * S.fx.lead.pan < 0) || S.lanes.bass.vol > .6) out.push(t.id + '/' + sid + ' mix');
      for (const k of S.drumRows) if (!C.hasDrum(k)) out.push(t.id + '/' + sid + ' drum ' + k);
      const bn = []; let off = 0; for (const x of S.sec) { for (const n of x.notes.bass) bn.push(Object.assign({}, n, { t: n.t + off })); for (const k in x.notes) for (const n of x.notes[k]) if (!(n.d > 0 && n.t >= 0 && isFinite(n.p))) out.push(t.id + '/' + sid + ' bad note'); off += x.bars * S.num; }
      if (g.s.bass && T.check(bn.sort((a, b) => a.t - b.t), g.o).length) out.push(t.id + '/' + sid + ' bass leaves the scale');
      const ml = S.sec.flatMap(x => x.notes[g.s.mel.on == 'bass' ? 'bass' : 'lead']); if (ml.some(n => Math.abs(n.t * S.spb - Math.round(n.t * S.spb)) > 1e-3)) out.push(t.id + '/' + sid + ' tune off the grid');
      if (S.bpm * 4 / S.den / g.fit.mt < Math.min(t.bpm * 1.1, S.bpm * 4 / S.den) - 1) out.push(t.id + '/' + sid + ' tune slower than it needs to be');
      const want = g.melody.length, got = S.sec.reduce((a, x) => a + x.notes[g.s.mel.on == 'bass' ? 'bass' : 'lead'].length, 0); if (got < want) out.push(t.id + '/' + sid + ' lost tune notes'); }
    return [...new Set(out)]; });
  check(rt.length === 0, 'all 108 remixes, odd time ones included, build on the grid at a brisk pace on real recorded sounds (no sax, synth leads or browser organs), mix the bass under the band with chords and tune panned apart, keep every tune note, and keep the bass in the scale' + (rt.length ? ': ' + rt.join('; ') : ''));

  // Title page modes: new beat in 7/8, meter practice, the guide, and Reset everything
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="makers"]').then(() => page.click('#makers [data-go="newbeat"]'));
  await page.click('#presets [data-n="7"][data-d="8"]');
  await page.click('#nbGo');
  check(!(await page.isVisible('#modal')), 'starting a new beat swaps out the old one without asking');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  st = await saved();
  check((await page.textContent('#meterTxt')) === '7/8' && st.hits.length === 0 && st.num === 7 && st.den === 8, 'New beat opens an empty 7/8 beat');
  await page.click('#homeBtn');
  await page.click('#home [data-go="learn"]').then(() => page.click('#learn [data-go="practice"]'));
  await page.click('#pPresets [data-i="3"]');
  check((await page.$$eval('#pBeats i', b => b.length)) === 9, 'meter practice shows 9 beats for 9/8');
  await page.click('#pGo');
  await page.waitForTimeout(700);
  check((await page.textContent('#pGo')) === 'Stop' && (await page.$$eval('#pBeats i.on', b => b.length)) === 1, 'meter practice counts and lights one beat at a time');
  await page.click('#pGo');
  await page.goBack(); await page.waitForSelector('#learn', { state: 'visible' }); await page.goBack();
  await page.waitForSelector('#home', { state: 'visible' });
  check(true, 'the phone back button goes back to Learn, then to the title page');
  await page.click('#home [data-go="extras"]').then(() => page.click('#extras [data-go="guide"]'));
  check((await page.$$eval('#guide details', d => d.length)) >= 10, 'the guide has a section for each part of the app');
  await page.click('#guide summary:text-is("6. Song")');
  await page.click('#guide [data-show="song"]');
  await page.waitForSelector('#studio', { state: 'visible' });
  check((await page.getAttribute('#tabs button[data-t="song"]', 'aria-selected')) === 'true', '"Show me" opens that part of the studio');
  await page.click('#homeBtn');
  await page.waitForFunction(() => !document.querySelector('#undoT.on'), null, { timeout: 8000 }); // the Undo note from the last swap sits over the bottom of the page for 6 s
  await page.click('#home [data-go="extras"]'); await page.click('#resetAll');
  await page.click('#mOk');
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => ({ songs: localStorage.getItem('cadence.songs'), main: document.querySelector('#mainTxt').textContent, msg: document.querySelector('#homeMsg').textContent }));
  check(after.songs === null && after.main === 'Start a beat' && after.msg === 'Everything is cleared.', 'Reset everything clears the beat and saved songs');

  // Groove tools: a hit that plays only some of the time, and a polyrhythm row
  {
    const g = await ctx.newPage();
    g.on('pageerror', e => errors.push('page error (groove): ' + e.message));
    await g.goto(url); await g.evaluate(() => localStorage.clear()); await g.reload();
    await g.click('#home [data-go="listen"]').then(() => g.click('#listen [data-go="demo"]')); await g.waitForSelector('#studio', { state: 'visible' });
    await g.click('#tabs button[data-t="drums"]');
    check(await g.isVisible('#gbox #gsw') && await g.isVisible('#gbox #gfeel'), 'the Drums tab has a Groove box with Swing and Human');
    await g.click('#chance button[data-c="0.5"]');
    const kickRow = await g.evaluate(() => cadenceCore.song().drumRows.indexOf('kick'));
    await g.locator('#g canvas').tap({ position: { x: 34 + 17, y: kickRow * 40 + 20 } });
    await g.selectOption('#polyRow', 'snare');
    await g.selectOption('#polyN', '3');
    await g.waitForTimeout(400);
    const gr = await g.evaluate(() => {
      const S = cadenceCore.song(), ev = cadenceCore.events();
      const i = ev.findIndex(e => e.f == 'd' && e.h.k == 'kick' && e.t == 0.5);
      let on = 0; for (let k = 0; k < 40; k++) if (!cadenceCore.skip(ev[i], i, k)) on++;
      const poly = ev.filter(e => e.nw && e.h.k == 'snare').map(e => +e.t.toFixed(3));
      return { hit: S.hits.find(h => h.k == 'kick' && h.t == 0.5), on, poly, chip: document.querySelector('#polys').textContent };
    });
    check(gr.hit && gr.hit.c === 0.5, 'a kick placed at 50% chance keeps its chance');
    check(gr.on > 8 && gr.on < 32, `a 50% hit plays on some passes and not others (${gr.on} of 40)`);
    check(gr.poly.slice(0, 3).join() === '0,1.667,3.333' && gr.poly.length === 12, 'a 3-against-5 snare spreads 3 hits evenly over each of the 4 bars: ' + gr.poly.slice(0, 4).join());
    check(gr.chip.includes('3 against 5'), 'the polyrhythm shows as a chip that can be removed');
    await g.click('#play'); await g.waitForTimeout(700); await g.click('#play');
    await g.click('#tabs button[data-t="setup"]');
    await g.click('#copy'); await g.click('#load2'); await g.waitForTimeout(300);
    const back = await g.evaluate(() => { const S = cadenceCore.song(); return { c: (S.hits.find(h => h.k == 'kick' && h.t == 0.5) || {}).c, poly: S.poly }; });
    check(back.c === 0.5 && back.poly && back.poly.snare === 3, 'chance and polyrhythm survive copy and paste');
    await g.close();
  }

  // Effects on each track: a preset, the filter knob, and the pump ducking the bass on every kick
  {
    const f = await ctx.newPage();
    f.on('pageerror', e => errors.push('page error (effects): ' + e.message));
    await f.goto(url); await f.evaluate(() => localStorage.clear()); await f.reload();
    await f.click('#home [data-go="listen"]').then(() => f.click('#listen [data-go="demo"]')); await f.waitForSelector('#studio', { state: 'visible' });
    await f.click('#tabs button[data-t="bass"]');
    await f.click('#fxBox summary');
    await f.click('#fxPre [data-pre="Pump"]');
    await f.waitForTimeout(200);
    check(await f.isVisible('#fx_sc') && (await f.textContent('#fo_sc')) === '70%', 'the Pump preset opens with Pump at 70% on the bass');
    await f.fill('#fx_flt', '-1'); await f.dispatchEvent('#fx_flt', 'input');
    await f.waitForTimeout(300);
    const fx = await f.evaluate(() => { const n = cadenceCore.fx.bass.flt; return { type: n.type, hz: n.frequency.value, s: cadenceCore.song().fx.bass }; });
    check(fx.type === 'lowpass' && fx.hz < 300 && fx.s.flt === -1 && fx.s.sc === 0.7, `the filter knob all the way left darkens the bass (${Math.round(fx.hz)} Hz)`);
    await f.fill('#fx_pan', '-0.5'); await f.dispatchEvent('#fx_pan', 'input');
    await f.waitForTimeout(300);
    const pn = await f.evaluate(() => ({ v: cadenceCore.fx.bass.pan.pan.value, s: cadenceCore.song().fx.bass.pan, say: document.querySelector('#fo_pan').textContent }));
    check(Math.abs(pn.v + .5) < .02 && pn.s === -0.5 && pn.say === 'Left 50%', 'the Pan knob moves the bass to the left');
    await f.click('#play');
    const dip = await f.evaluate(async () => { let lo = 1; const g = cadenceCore.fx.bass.duck.gain; const end = performance.now() + 2500; while (performance.now() < end) { lo = Math.min(lo, g.value); await new Promise(r => setTimeout(r, 5)); } return lo; });
    await f.click('#play');
    check(dip < 0.6, `the kick pumps the bass down while playing (lowest ${dip.toFixed(2)})`);
    await f.click('#fxPre [data-pre="Clean"]');
    await f.waitForTimeout(200);
    check(await f.evaluate(() => cadenceCore.song().fx.bass.sc === 0 && cadenceCore.song().fx.bass.flt === 0 && cadenceCore.song().fx.bass.pan === -0.5), 'Clean puts the effects back to none and keeps the pan');
    await f.close();
  }

  // Chords and scales: a key lights its rows, and one tap places a rootless jazz voicing
  {
    const c = await ctx.newPage();
    c.on('pageerror', e => errors.push('page error (chords): ' + e.message));
    await c.goto(url); await c.evaluate(() => localStorage.clear()); await c.reload();
    await c.click('#home [data-go="listen"]').then(() => c.click('#listen [data-go="demo"]')); await c.waitForSelector('#studio', { state: 'visible' });
    await c.click('#tabs button[data-t="piano"]');
    await c.click('#chordBox summary');
    await c.selectOption('#keyR', '3');
    await c.selectOption('#keySc', 'dorian');
    await c.selectOption('#chT', 'm7');
    await c.selectOption('#chV', 'rlA');
    check(await c.evaluate(() => JSON.stringify(cadenceCore.song().key)) === '{"r":3,"sc":"dorian"}' && (await c.textContent('#chOn')) === 'Chords on', 'picking E♭ Dorian and a chord turns the chord tool on');
    await c.evaluate(() => { const s = document.querySelector('#g .scroll'); s.scrollTop = 0; });
    await c.locator('#g canvas').tap({ position: { x: 34 + 17, y: 4 * 26 + 13 } }); // E♭5, half a beat in
    await c.waitForTimeout(300);
    const placed = await c.evaluate(() => cadenceCore.song().lanes.piano.notes.filter(n => n.t === 0.5).map(n => n.p).sort((a, b) => a - b));
    check(placed.join() === '66,70,73,77', 'one tap on E♭ places E♭m7 rootless A (G♭ B♭ D♭ F), moved into the piano range: ' + placed.join());
    check((await c.textContent('#chordSay')).startsWith('Placed E♭m7'), 'the chord tool says which chord it placed');
    await c.selectOption('#chT', 'auto');
    await c.selectOption('#chV', 'close');
    await c.evaluate(() => { const s = document.querySelector('#g .scroll'); s.scrollTop = 0; });
    await c.locator('#g canvas').tap({ position: { x: 3 * 34 + 17, y: (79 - 70) * 26 + 13 } }); // B♭4 in E♭ Dorian is the v chord
    await c.waitForTimeout(300);
    const v = await c.evaluate(() => cadenceCore.song().lanes.piano.notes.filter(n => n.t === 1.5).map(n => n.p).sort((a, b) => a - b));
    check(v.join() === '58,61,65,68,72' || v.join() === '58,61,65,68', 'From the key builds B♭m9 on B♭ in E♭ Dorian: ' + v.join());
    await c.close();
  }

  // Mic sampling 2.0: find a sound's pitch, chop it across the keys, and turn a hummed tune into notes
  {
    const sr = 44100, tones = [[0, .6, 220], [.65, 1.25, 329.63], [1.3, 1.9, 261.63]], n = Math.floor(sr * 2.1);
    const wav = Buffer.alloc(44 + n * 2);
    wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(sr, 24); wav.writeUInt32LE(sr * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) { const s = i / sr, tn = tones.find(([a, b]) => s >= a && s < b); let v = 0;
      if (tn) { const env = Math.min(1, (s - tn[0]) / .01, (tn[1] - s) / .01); v = .5 * env * (Math.sin(2 * Math.PI * tn[2] * s) + .3 * Math.sin(4 * Math.PI * tn[2] * s)); }
      wav.writeInt16LE(Math.round(v * 32000), 44 + i * 2); }
    const m = await ctx.newPage();
    m.on('pageerror', e => errors.push('page error (mic 2.0): ' + e.message));
    await m.goto(url); await m.evaluate(() => localStorage.clear()); await m.reload();
    await m.click('#home [data-go="listen"]').then(() => m.click('#listen [data-go="demo"]')); await m.waitForSelector('#studio', { state: 'visible' });
    await m.click('#tabs button[data-t="sampler"]');
    await m.setInputFiles('#file', { name: 'hum.wav', mimeType: 'audio/wav', buffer: wav });
    await m.waitForFunction(() => /hum\.wav/.test(document.querySelector('#recState').textContent));
    await m.click('#hum'); await m.click('#hmKeep');
    await m.waitForTimeout(300);
    const hum = await m.evaluate(() => cadenceCore.song().lanes.lead.notes.map(n => [n.t, n.p]));
    check(hum.map(x => x[1]).join() === '69,76,72' && hum[0][0] === 0 && hum[1][0] > hum[0][0] && hum[2][0] > hum[1][0], 'a hummed A, E, C becomes three notes in order on the Lead lane: ' + JSON.stringify(hum));
    await m.click('#tabs button[data-t="sampler"]');
    // the first note alone: Find its pitch hears an A
    await m.click('#more summary');
    await m.evaluate(() => { const r = document.querySelector('#tb'); r.value = 250; r.dispatchEvent(new Event('input')); });
    await m.click('#findP');
    check((await m.textContent('#pmsg')).startsWith('Sounds like A3') && (await m.inputValue('#root')) === '57', 'Find its pitch hears the A and sets the root to A3: ' + await m.textContent('#pmsg'));
    await m.evaluate(() => { const r = document.querySelector('#tb'); r.value = 1000; r.dispatchEvent(new Event('input')); });
    await m.click('#chopN [data-n="4"]');
    await m.selectOption('#lane', 'piano');
    await m.click('#chopKeys');
    await m.waitForTimeout(300);
    const kit = await m.evaluate(() => { const S = cadenceCore.song(); return { inst: S.lanes.piano.inst, msg: document.querySelector('#msg').textContent, list: document.querySelector('#ulist').textContent }; });
    check(/^u\d+$/.test(kit.inst) && kit.msg.startsWith('4 slices now play the Piano lane') && kit.list.includes('4 slices on the keys'), 'Chop across the keys makes a 4-slice kit that plays the Piano lane');
    await m.click('#play'); await m.waitForTimeout(600); await m.click('#play');
    await m.close();
  }

  // Export: the mix comes out as a full-quality WAV and as an MP3
  {
    const x = await ctx.newPage();
    x.on('pageerror', e => errors.push('page error (export): ' + e.message));
    await x.goto(url); await x.evaluate(() => localStorage.clear()); await x.reload();
    await x.click('#home [data-go="listen"]').then(() => x.click('#listen [data-go="demo"]')); await x.waitForSelector('#studio', { state: 'visible' });
    await x.click('#tabs button[data-t="setup"]');
    await x.selectOption('#bars', '1');
    await x.click('#bLoops [data-n="1"]');
    const exp = async fmt => {
      await x.click(`#bFmt [data-f="${fmt}"]`);
      await x.click('#bnc');
      await x.waitForFunction(f => { const b = cadenceCore.lastExport(); return b && b.fn.endsWith('.' + f); }, fmt, { timeout: 30000 });
      return x.evaluate(async () => { const b = cadenceCore.lastExport(), u = new Uint8Array(await b.blob.arrayBuffer());
        let e = 0, holes = 0; if (b.fn.endsWith('.wav')) { const v = new DataView(u.buffer); for (let i = 44; i < u.length; i += 4) e = Math.max(e, Math.abs(v.getInt16(i, true)));
          // a hole: the sound drops from loud to exact silence for 32 samples or more and comes straight back
          const L = i => v.getInt16(44 + i * 4, true), n = (u.length - 44) / 4;
          for (let i = 1; i < n; i++) if (L(i) === 0 && Math.abs(L(i - 1)) > 300) { let j = i; while (j < n && L(j) === 0) j++; if (j - i >= 32 && j < n && Math.abs(L(j)) > 300) holes++; i = j; } }
        return { holes, type: b.blob.type, size: u.length, secs: b.secs, sr: cadenceCore.ctx.sampleRate, head: String.fromCharCode(...u.slice(0, 4)), b0: u[0], b1: u[1], peak: e, msg: document.querySelector('#bmsg').textContent }; });
    };
    const w = await exp('wav');
    check(w.type === 'audio/wav' && w.head === 'RIFF' && w.size === 44 + Math.round(w.secs * w.sr) * 4 && w.secs > 3 && w.secs < 3.6, `WAV export is a stereo 16-bit file of the 5/4 bar plus a 1.5 s tail (${w.secs && w.secs.toFixed(2)} s)`);
    check(w.peak > 1000 && w.peak < 32200, 'the WAV has the music in it, turned down to fit rather than clipped (peak ' + w.peak + ')');
    check(w.msg.startsWith('Done'), 'the export says when it is done');
    check(w.holes === 0, `the WAV has no clicks from dropped blocks of sound (${w.holes})`);
    const m3 = await exp('mp3');
    check(m3.type === 'audio/mpeg' && ((m3.b0 === 0xff && (m3.b1 & 0xe0) === 0xe0) || m3.head.startsWith('ID3')) && m3.size > 20000 && m3.size < w.size / 4, `MP3 export is a real MP3, much smaller than the WAV (${m3.size} bytes)`);
    await x.close();
  }

  // Arranger: tracks sit out in chosen parts of the form, and an automation line moves a track's volume in Play song
  {
    const a = await ctx.newPage();
    a.on('pageerror', e => errors.push('page error (arranger): ' + e.message));
    await a.goto(url); await a.evaluate(() => localStorage.clear()); await a.reload();
    await a.click('#home [data-go="listen"]').then(() => a.click('#listen [data-go="demo"]')); await a.waitForSelector('#studio', { state: 'visible' });
    await a.evaluate(() => document.querySelector('#secAdd').click());
    await a.click('#tabs button[data-t="song"]');
    await a.click('#aaba');
    check((await a.$$eval('#arr [data-clip]', b => b.length)) === 16 && (await a.$$eval('#arr .ahd', h => h.map(x => x.textContent).join(' '))) === 'A A B A', 'the arrangement shows four tracks across A A B A');
    await a.click('#arr [data-clip="0"][data-tr="d"]');
    await a.click('#arr [data-clip="2"][data-tr="b"]');
    await a.click('#pmode button[data-m="1"]');
    const ar = await a.evaluate(() => { const S = cadenceCore.song(), ev = cadenceCore.events(), B = S.sec[0].bars * S.num;
      return { om: S.omute, drumsIn1: ev.filter(e => e.f == 'd' && e.t < B).length, drumsIn2: ev.filter(e => e.f == 'd' && e.t >= B && e.t < 2 * B).length, bassIn3: ev.filter(e => e.k == 'bass' && e.t >= 2 * B && e.t < 3 * B).length, bassIn4: ev.filter(e => e.k == 'bass' && e.t >= 3 * B).length }; });
    check(ar.om.join() === 'd,,b,' && ar.drumsIn1 === 0 && ar.drumsIn2 > 0 && ar.bassIn3 === 0 && ar.bassIn4 > 0, 'no drums in the first A and no bass in B, and the rest plays: ' + JSON.stringify(ar));
    await a.selectOption('#autoK', 'bass'); await a.selectOption('#autoX', 'vol'); await a.click('#autoAdd');
    await a.locator('.alane').first().tap({ position: { x: 2, y: 54 } });
    check(await a.evaluate(() => JSON.stringify(cadenceCore.song().auto)) === '[{"k":"bass","x":"vol","pts":[[0,0]]}]', 'tapping the lane bottom at the start sets the bass volume line to silent');
    await a.click('#play'); await a.waitForTimeout(700);
    const g1 = await a.evaluate(() => cadenceCore.bus.bass.gain.value);
    await a.click('#play'); await a.waitForTimeout(100);
    const g2 = await a.evaluate(() => cadenceCore.bus.bass.gain.value);
    check(g1 < 0.05 && g2 > 0.8, `the automation turns the bass down in Play song (${g1.toFixed(2)}) and Stop puts it back (${g2.toFixed(2)})`);
    await a.click('#tabs button[data-t="setup"]'); await a.click('#copy'); await a.click('#load2'); await a.waitForTimeout(300);
    check(await a.evaluate(() => { const S = cadenceCore.song(); return S.omute.join() === 'd,,b,' && S.auto.length === 1; }), 'the arrangement and automation survive copy and paste');
    await a.close();
  }

  // Sounds per section: a track can play its own sound in one section and the song's sound everywhere else
  {
    const a = await ctx.newPage();
    a.on('pageerror', e => errors.push('page error (section sounds): ' + e.message));
    await a.goto(url); await a.evaluate(() => localStorage.clear()); await a.reload();
    await a.click('#home [data-go="listen"]').then(() => a.click('#listen [data-go="demo"]')); await a.waitForSelector('#studio', { state: 'visible' });
    await a.evaluate(() => document.querySelector('#secAdd').click());
    await a.click('#tabs button[data-t="piano"]');
    const songSnd = await a.evaluate(() => cadenceCore.song().lanes.piano.inst);
    await a.click('#inst');
    check(await a.$eval('#shScope', e => e.textContent.includes('Whole song') && e.textContent.includes('Only in B')), 'with two sections the Sound sheet asks: whole song or only in B');
    await a.click('#shScope [data-o="1"]');
    await a.click('#sheet [data-fam="mallets"]'); await a.click('#sheet [data-snd="vibes"]'); await a.click('#shDone');
    const s1 = await a.evaluate(() => { const S = cadenceCore.song(); S.songPlay = true; const ev = cadenceCore.events(), B = S.sec[0].bars * S.num, p = ev.filter(e => e.k == 'piano');
      return { lane: S.lanes.piano.inst, b: S.sec[1].inst, a: S.sec[0].inst || null, inA: [...new Set(p.filter(e => e.t < B).map(e => e.inst))], inB: [...new Set(p.filter(e => e.t >= B).map(e => e.inst))] }; });
    check(s1.lane === songSnd && s1.b && s1.b.piano === 'vibes' && !s1.a, 'Only in B gives section B its own piano sound and leaves the song\'s sound alone: ' + JSON.stringify(s1));
    check(s1.inA.join() === songSnd && s1.inB.join() === 'vibes', 'Play song plays the song\'s sound in A and vibes in B');
    check((await a.textContent('#inst')).includes('B only'), 'the Sound button says the sound is for B only');
    await a.click('#secbar [data-sec="A"]');
    check(!(await a.textContent('#inst')).includes('B only') && (await a.textContent('#inst')).includes(await a.evaluate(id => window.cadenceSounds.name(id), songSnd)), 'in section A the Sound button shows the song\'s sound');
    await a.click('#tabs button[data-t="song"]');
    check((await a.textContent('.secl .sswap')).includes('Vibraphone') || (await a.textContent('.secl .sswap')).includes(await a.evaluate(() => window.cadenceSounds.name('vibes'))), 'the Song tab lists the sound B swaps in');
    await a.click('#tabs button[data-t="setup"]'); await a.click('#copy'); await a.click('#load2'); await a.waitForTimeout(300);
    check(await a.evaluate(() => { const S = cadenceCore.song(); return S.sec[1].inst && S.sec[1].inst.piano === 'vibes' && !S.sec[0].inst; }), 'the section sound survives copy and paste');
    await a.click('#secbar [data-sec="B"]'); await a.click('#tabs button[data-t="piano"]');
    await a.click('#inst'); await a.click('#shScope [data-o="0"]'); await a.click('#shDone');
    check(await a.evaluate(() => !cadenceCore.song().sec[1].inst), 'Whole song puts B back on the song\'s sound');
    // a song file can swap sounds per section, and a sound that isn't in Cadence is reported and left out
    const rd = await a.evaluate(() => window.cadenceSongFile.read(JSON.stringify({ bpm: 100, num: 4, den: 4, lanes: { piano: { inst: 'rhodes' }, bass: { inst: 'ebass' }, lead: { inst: 'sax' } },
      sec: [{ id: 'A', bars: 1, notes: { lead: [{ t: 0, d: 1, p: 72 }] } }, { id: 'B', bars: 1, inst: { lead: 'flute', piano: 'nosuchthing', drums: 'x' }, notes: { lead: [{ t: 0, d: 1, p: 72 }] } }], order: ['A', 'B'], songPlay: true }), window.cadenceSounds.lib, {}));
    check(!rd.errors.length && rd.song.sec[1].inst && rd.song.sec[1].inst.lead === 'flute' && !rd.song.sec[1].inst.piano && rd.notes.some(n => /nosuchthing/.test(n)) && rd.notes.some(n => /"drums"/.test(n)), 'a song file\'s section sounds are read and checked: ' + JSON.stringify(rd.song && rd.song.sec[1].inst));
    await a.close();
  }

  // Levels per section: a track can be turned up or down in one section only
  {
    const a = await ctx.newPage();
    a.on('pageerror', e => errors.push('page error (section levels): ' + e.message));
    await a.goto(url); await a.evaluate(() => localStorage.clear()); await a.reload();
    await a.click('#home [data-go="listen"]').then(() => a.click('#listen [data-go="demo"]')); await a.waitForSelector('#studio', { state: 'visible' });
    await a.click('#tabs button[data-t="lead"]');
    check(!(await a.$('#slv')), 'with one section there is no section level');
    await a.evaluate(() => document.querySelector('#secAdd').click());
    await a.click('#tabs button[data-t="bass"]');
    check(await a.$eval('#slv', e => e.closest('label').textContent.includes('Level in B')), 'with two sections each track has a level for the section being edited');
    await a.$eval('#slv', e => { e.value = '0.5'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
    check((await a.textContent('#slvo')) === '50%' && (await a.textContent('#slvs')).includes('50%'), 'the level says 50%');
    await a.click('#tabs button[data-t="drums"]');
    await a.$eval('#slv', e => { e.value = '1.3'; e.dispatchEvent(new Event('input', { bubbles: true })); });
    const s1 = await a.evaluate(() => { const S = cadenceCore.song(); S.songPlay = true; const ev = cadenceCore.events(), B = S.sec[0].bars * S.num;
      const gs = f => [...new Set(ev.filter(f).map(e => e.g ?? 1))];
      return { b: S.sec[1].vol, a: S.sec[0].vol || null, leadA: gs(e => e.k == 'bass' && e.t < B), leadB: gs(e => e.k == 'bass' && e.t >= B), drA: gs(e => e.f == 'd' && e.t < B), drB: gs(e => e.f == 'd' && e.t >= B), vol: S.lanes.bass.vol }; });
    check(s1.b && s1.b.bass === 0.5 && s1.b.drums === 1.3 && !s1.a && s1.leadA.join() === '1' && s1.leadB.join() === '0.5' && s1.drA.join() === '1' && s1.drB.join() === '1.3', 'Play song plays B\'s bass at 50% and drums at 130%, A as before: ' + JSON.stringify(s1));
    await a.click('#tabs button[data-t="song"]');
    check((await a.textContent('.secl .sswap')).includes('50%') && (await a.textContent('.secl .sswap')).includes('Drums: 130%'), 'the Song tab lists B\'s levels');
    await a.click('#tabs button[data-t="setup"]'); await a.click('#copy'); await a.click('#load2'); await a.waitForTimeout(300);
    check(await a.evaluate(() => { const S = cadenceCore.song(); return S.sec[1].vol && S.sec[1].vol.bass === 0.5 && !S.sec[0].vol; }), 'section levels survive copy and paste');
    await a.click('#secbar [data-sec="B"]'); await a.click('#tabs button[data-t="bass"]');
    await a.click('#slvRst');
    check(await a.evaluate(() => { const v = cadenceCore.song().sec[1].vol; return v && !('bass' in v) && v.drums === 1.3; }), 'Same as the song puts B\'s bass back to the track\'s volume');
    const rd = await a.evaluate(() => window.cadenceSongFile.read(JSON.stringify({ bpm: 100, num: 4, den: 4, lanes: { piano: { inst: 'rhodes' }, bass: { inst: 'ebass' }, lead: { inst: 'sax' } },
      sec: [{ id: 'A', bars: 1, notes: { lead: [{ t: 0, d: 1, p: 72 }] } }, { id: 'B', bars: 1, vol: { lead: 0.4, drums: 3, horns: 1, bass: 'loud' }, notes: { lead: [{ t: 0, d: 1, p: 72 }] } }], order: ['A', 'B'], songPlay: true }), window.cadenceSounds.lib, {}));
    check(!rd.errors.length && rd.song.sec[1].vol && rd.song.sec[1].vol.lead === 0.4 && rd.song.sec[1].vol.drums === 2 && !('bass' in rd.song.sec[1].vol) && rd.notes.some(n => /horns/.test(n)) && rd.notes.some(n => /became 2/.test(n)), 'a song file\'s section levels are read and checked: ' + JSON.stringify(rd.song && rd.song.sec[1].vol));
    await a.close();
  }

  // Song from an AI: the one-page guide matches the sound library, a pasted reply is checked and plays, and it saves as MP3 and video
  {
    const { lists, current } = await import('../tools/song-format.mjs');
    const guide = await readFile(join(root, 'SONG_FORMAT.md'), 'utf8');
    check(current(guide) === lists(), 'the sound lists in SONG_FORMAT.md match sounds.js (run node tools/song-format.mjs after changing sounds)');
    const blocks = [...guide.matchAll(/```json\n([\s\S]*?)```/g)].map(m => m[1]);
    const tiny = blocks[0], worked = blocks[1];
    const s = await ctx.newPage();
    s.on('pageerror', e => errors.push('page error (ai song): ' + e.message));
    await s.goto(url); await s.evaluate(() => localStorage.clear()); await s.reload();
    await s.evaluate(() => { window.__clip = ''; const w = async t => { window.__clip = t; };
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: w, write: async items => { const b = await items[0].getType('text/plain'); window.__clip = await (await b).text(); } } }); });
    const wk = await s.evaluate(t => { const L = window.cadenceSounds.lib, r = window.cadenceSongFile.read(t, L, {}); return { e: r.errors, n: r.notes, title: r.title }; }, worked);
    check(wk.e.length === 0 && wk.n.length === 0 && wk.title === 'Late Bus Home', 'the worked example in the guide checks out with nothing to fix' + (wk.e.length + wk.n.length ? ': ' + [...wk.e, ...wk.n].join('; ') : ''));
    const gone = await s.evaluate(() => { const L = window.cadenceSounds.lib, bad = [];
      for (const id in L.GONE.inst) { if (L.I[id]) bad.push('still has ' + id); if (!L.I[L.GONE.inst[id]]) bad.push(id + ' maps to missing ' + L.GONE.inst[id]); }
      for (const id in L.GONE.drum) { if (L.DR[id]) bad.push('still has ' + id); if (!L.DR[L.GONE.drum[id]]) bad.push(id + ' maps to missing ' + L.GONE.drum[id]); }
      return { bad, n: Object.keys(L.GONE.inst).length, d: Object.keys(L.GONE.drum).length }; });
    check(gone.bad.length === 0 && gone.n >= 40 && gone.d >= 20, `the ${gone.n} removed instruments and ${gone.d} removed drum sounds are gone and each has a stand-in` + (gone.bad.length ? ': ' + gone.bad.slice(0, 6).join('; ') : ''));
    await s.click('#home [data-go="makers"]'); await s.click('#makers [data-go="aisong"]'); await s.waitForSelector('#aisong', { state: 'visible' });
    check(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the Song from an AI screen fits the phone screen');
    await s.click('#aiCopy'); await s.waitForFunction(() => window.__clip.length > 1000, null, { timeout: 10000 }).catch(() => {});
    const clip = await s.evaluate(() => window.__clip);
    check(clip.includes('Cadence song format') && clip.includes('[YOUR IDEA]') && clip.includes('`rhodes`'), `Copy instructions puts the whole guide on the clipboard (${clip.length} characters): ` + await s.textContent('#aiCopyMsg'));
    await s.fill('#aiText', 'Sure! Here is your song:\n```json\n{"bpm": 90, "num": 4, "lanes": {"bass": {"inst": "ebass", "notes": [{"t": 0, "d": 1, "p": 36, "v": 90}\n');
    await s.click('#aiCheck');
    const bad = await s.evaluate(() => ({ out: document.querySelector('#aiOut').textContent, act: document.querySelector('#aiAct').hidden }));
    check(bad.act && bad.out.includes("won't play yet") && /cut off/.test(bad.out), 'a reply that was cut off says so in plain words and offers nothing to play: ' + bad.out.slice(0, 160));
    await s.fill('#aiText', 'Here you go, a tiny one:\n```json\n' + tiny + '```\nEnjoy!');
    await s.click('#aiCheck');
    const ok = await s.evaluate(() => ({ out: document.querySelector('#aiOut').textContent, act: document.querySelector('#aiAct').hidden }));
    check(!ok.act && ok.out.includes('It plays'), 'the tiny example from the guide, wrapped in chat, checks out and can be played: ' + ok.out.slice(0, 160));
    await s.click('#aiMp3');
    await s.waitForFunction(() => { const b = cadenceCore.lastExport(); return b && b.fn.endsWith('.mp3'); }, null, { timeout: 30000 });
    const m3 = await s.evaluate(async () => { const b = cadenceCore.lastExport(), u = new Uint8Array(await b.blob.arrayBuffer()); return { type: b.blob.type, size: u.length, b0: u[0], b1: u[1], head: String.fromCharCode(...u.slice(0, 3)), msg: document.querySelector('#aiBmsg').textContent, link: document.querySelector('#aiBlink').textContent }; });
    check(m3.type === 'audio/mpeg' && ((m3.b0 === 0xff && (m3.b1 & 0xe0) === 0xe0) || m3.head === 'ID3') && m3.size > 10000 && m3.msg.startsWith('Done') && m3.link.includes('Download'), `Save as MP3 on that screen makes an MP3 and a download link (${m3.size} bytes)`);
    await s.click('#aiVid');
    await s.waitForFunction(() => { const b = cadenceCore.lastExport(); return b && /\.(webm|mp4)$/.test(b.fn); }, null, { timeout: 40000 }).catch(() => {});
    const vd = await s.evaluate(async () => { const b = cadenceCore.lastExport(); return { fn: b && b.fn, type: b && b.blob.type, size: b ? b.blob.size : 0, msg: document.querySelector('#aiBmsg').textContent }; });
    check(/\.(webm|mp4)$/.test(vd.fn || '') && /^video\//.test(vd.type) && vd.size > 20000 && vd.msg.startsWith('Done'), `Save as video records the song with its notes on screen (${vd.fn}, ${vd.type}, ${vd.size} bytes): ${vd.msg}`);
    if (vd.size) {
      const tracks = await s.evaluate(async () => { const b = cadenceCore.lastExport(), v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(b.blob);
        await new Promise(r => { v.onloadedmetadata = r; v.onerror = r; setTimeout(r, 5000); }); return { w: v.videoWidth, h: v.videoHeight }; });
      check(tracks.w === 1280 && tracks.h === 720, `the video is 1280 by 720 (${tracks.w} by ${tracks.h})`);
    }
    await s.click('#aiPlay'); await s.waitForSelector('#studio', { state: 'visible' });
    const st = await s.evaluate(() => { const S = cadenceCore.song(); return { label: S.label, inst: [S.lanes.piano.inst, S.lanes.bass.inst, S.lanes.lead.inst].join(), saved: JSON.parse(localStorage.getItem('cadence.songs') || '[]').map(x => x.name) }; });
    check(st.label === 'Tiny example' && st.inst === 'rhodes,ebass,sax' && st.saved.includes('Tiny example'), 'Play it opens the song in the Studio on its sounds and keeps it in Saved songs: ' + JSON.stringify(st));
    // an old save that used removed sounds opens on their stand-ins
    await s.click('#tabs button[data-t="setup"]');
    const old = { v: 1, bpm: 100, num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, bars: 1, drumRows: ['ch_kick', 'zap'], hits: [{ t: 0, k: 'ch_kick', v: 100 }, { t: 1, k: 'zap', v: 90 }], poly: { fx_laser: 3 },
      lanes: { piano: { inst: 'toypiano', vol: 1, notes: [{ t: 0, d: 1, p: 60, v: 80 }] }, bass: { inst: 'chipbass', vol: 1, notes: [{ t: 0, d: 1, p: 36, v: 90 }] }, lead: { inst: 'orchhit', vol: 1, notes: [{ t: 2, d: 1, p: 72, v: 90 }] } } };
    await s.fill('#pat', JSON.stringify(old)); await s.click('#load2'); await s.waitForTimeout(300);
    const mo = await s.evaluate(() => { const S = cadenceCore.song(); const hk = (S.sec || [{ hits: S.hits }]).flatMap(x => x.hits).map(h => h.k); return [S.lanes.piano.inst, S.lanes.bass.inst, S.lanes.lead.inst, [...new Set(hk)].sort().join('+'), Object.keys(S.poly || {}).join('+'), S.drumRows.some(r => r === 'ch_kick' || r === 'zap')].join(); });
    check(mo === 'celesta2,pluckbass,brasssec,909_rim+el_kick,fx_down,false', 'an old save on toy piano, chip bass, orchestra hit and the 8-bit kit opens on the nearest good sounds: ' + mo);
    check(await s.evaluate(() => [...document.querySelectorAll('#bFmt [data-f]')].map(b => b.dataset.f).includes('video')), 'Setup offers Video beside WAV and MP3');
    await s.close();
  }

  // AI songs shelf: songs/ai/index.json is current, each song is one tap to play, and a broken file says why without breaking the shelf
  {
    const { build, worthTaking } = await import('../tools/ai-songs.mjs');
    check(!worthTaking('PLACEHOLDER') && !worthTaking('') && !worthTaking('Sure! I will write the song next.') && worthTaking(await readFile(join(root, 'songs/ai/seven-lanterns-example.json'), 'utf8')) && worthTaking('{"title":"Half done","bpm":120,"num":4,"den":4,"lanes":{}, "hits": [] }'),
      'the copy step leaves a placeholder or a reply with no song in it on its branch, but takes a real song (even a broken one, which then says why)');
    const before = await readFile(join(root, 'songs/ai/index.json'), 'utf8');
    const rebuilt = build(JSON.parse(before).songs[0]?.added);
    const now = await readFile(join(root, 'songs/ai/index.json'), 'utf8');
    check(before === now, 'songs/ai/index.json matches the song files (run node tools/ai-songs.mjs after adding one)');
    // an AI's broken file is allowed on the shelf (its card says why), so only the example must play; each entry must carry a reason or a summary
    check(rebuilt.some(x => x.file === 'seven-lanterns-example.json' && !x.error) && rebuilt.every(x => x.error || x.summary), 'the example song in songs/ai plays, and every other entry has a summary or a plain reason it won\'t');
    const s = await ctx.newPage();
    s.on('pageerror', e => errors.push('page error (ai shelf): ' + e.message));
    const real = JSON.parse(before).songs;
    await s.route('**/songs/ai/index.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ songs: [...real,
      { file: 'not-a-song.json', title: 'Broken one', added: '2026-12-01' },
      { file: 'flagged.json', title: 'Flagged one', added: '2026-12-01', error: 'This song has no notes and no drum hits.' },
      { file: '../../evil.json', title: 'Sneaky path', added: '2026-12-01' }] }) }));
    await s.route('**/songs/ai/not-a-song.json', r => r.fulfill({ contentType: 'application/json', body: 'Sure! Here is a poem about drums instead.' }));
    await s.goto(url); await s.evaluate(() => localStorage.clear()); await s.reload();
    check(!(await s.$('#home #aiShelf')) && !(await s.isVisible('#aiShelf')), 'AI songs live on their own screen, not the title page'); await s.click('#home [data-go="listen"]');
    await s.waitForFunction(() => /\d+ songs? written by AIs/.test(document.querySelector('#aiCount').textContent));
    check(/won't play/.test(await s.textContent('#aiCount')), 'the AI songs button says how many songs there are, and how many won\'t play');
    await s.click('#listen [data-go="aisongs"]');
    await s.waitForSelector('#aiShelf [data-ai]');
    const shelf = await s.$$eval('#aiShelf [data-ai]', b => b.map(x => ({ t: x.textContent, bad: x.classList.contains('bad') })));
    check(shelf.length === real.length + 2 && shelf[0].t.includes(real[0].title), 'the AI songs shelf lists each song by title, and leaves out a file name that tries to leave songs/ai');
    check(shelf.find(x => x.t.includes('Flagged one')).bad && shelf.find(x => x.t.includes('Flagged one')).t.includes('Won\'t play'), 'a song the index flags as broken shows a short reason on its card');
    await s.click('#aiShelf [data-ai]:has-text("Broken one")');
    await s.waitForFunction(() => /won't play/.test(document.querySelector('#aiShelfMsg').textContent));
    check(await s.isVisible('#aisongs') && await s.evaluate(() => JSON.parse(localStorage.getItem('cadence.songs') || '[]').length === 0), 'tapping a file that isn\'t a song says why in plain words and leaves the beat alone');
    await s.click('#aiShelf .row2:has-text("Seven Lanterns")');
    await s.waitForSelector('#studio', { state: 'visible' });
    const st = await s.evaluate(() => ({ S: window.cadenceCore.song() }));
    check(st.S.num === 7 && st.S.den === 8 && st.S.songPlay && st.S.sec.length === 2 && st.S.bpm === 230, 'one tap on an AI song opens it in the studio as a whole song');
    check(await s.evaluate(() => JSON.parse(localStorage.getItem('cadence.songs') || '[]').some(x => /Seven Lanterns/.test(x.name || x.title || ''))), 'an AI song played from the shelf is kept in Saved songs');
    await s.close();

    // versions: one card per song with older versions as chips; Save my version writes the next version through GitHub's API
    const v = await ctx.newPage();
    v.on('pageerror', e => errors.push('page error (ai versions): ' + e.message));
    const lant = real.find(x => x.file === 'seven-lanterns-example.json'), lantText = await readFile(join(root, 'songs/ai', lant.file), 'utf8');
    await v.route('**/songs/ai/index.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ songs: [
      { ...lant, file: 'seven-lanterns-example--2-will.json', by: 'Will', added: '2026-12-19T01:00:00Z' }, lant] }) }));
    await v.route('**/songs/ai/seven-lanterns-example--2-will.json', r => r.fulfill({ contentType: 'application/json', body: lantText }));
    const puts = [];
    await v.route('https://api.github.com/**', async r => {
      const q = r.request();
      if (q.method() === 'GET') return r.fulfill({ contentType: 'application/json', body: JSON.stringify(['index.json', 'seven-lanterns-example.json', 'seven-lanterns-example--2-will.json'].map(name => ({ name }))) });
      puts.push({ url: q.url(), auth: q.headers().authorization, body: JSON.parse(q.postData()) });
      return r.fulfill({ status: puts.length === 1 ? 422 : 201, contentType: 'application/json', body: '{}' });
    });
    await v.goto(url); await v.evaluate(() => localStorage.clear()); await v.reload();
    await v.click('#home [data-go="listen"]').then(() => v.click('#listen [data-go="aisongs"]'));
    await v.waitForSelector('#aiShelf [data-ai]');
    const vs = await v.evaluate(() => ({ cards: document.querySelectorAll('#aiShelf .row2').length, chips: [...document.querySelectorAll('#aiShelf .aivers .chip')].map(c => c.textContent), first: document.querySelector('#aiShelf .row2').textContent }));
    check(vs.cards === 1 && vs.chips.join() === 'v1 Claude' && /version 2/.test(vs.first) && /Will/.test(vs.first), 'a song with versions shows one card for its newest version and a chip for each older one');
    await v.click('#aiShelf .row2');
    await v.waitForSelector('#studio', { state: 'visible' });
    await v.click('#tabs button[data-t="setup"]');
    check(/version 2/.test(await v.textContent('#aiVerHint')), 'Setup says which AI song and version the beat came from');
    await v.fill('#aiWho', 'Tester'); await v.click('#aiVerSave');
    check(/Connect GitHub/.test(await v.textContent('#aiVerMsg')) && await v.evaluate(() => document.querySelector('#aiTokBox').open) && puts.length === 0, 'Save my version without a GitHub key asks for one and sends nothing');
    await v.fill('#aiTok', 'github_pat_test'); await v.click('#aiTokSave'); await v.click('#aiVerSave');
    await v.waitForFunction(() => /Saved as version/.test(document.querySelector('#aiVerMsg').textContent));
    const put = puts[puts.length - 1], saved = Buffer.from(put.body.content, 'base64').toString('utf8');
    const back = await v.evaluate(t => { const r = window.cadenceSongFile.read(t, window.cadenceSounds.lib, {}); return { e: r.errors, sec: r.song && r.song.sec.length }; }, saved);
    const sj = JSON.parse(saved);
    check(puts.length === 2 && /seven-lanterns-example--3-tester\.json$/.test(puts[0].url) && /seven-lanterns-example--4-tester\.json$/.test(put.url) && put.body.branch === 'main' && put.auth === 'Bearer github_pat_test',
      'Save my version writes the next free version file to main, and takes the one after if that name was just taken');
    check(sj.by === 'Tester' && sj.ver === 4 && sj.song === 'seven-lanterns-example' && sj.basedOn === 'seven-lanterns-example--2-will.json' && sj.title === 'Seven Lanterns (example)' && !sj.hits.length && back.e.length === 0 && back.sec === 2,
      'the saved version names who made it and what it came from, keeps its notes in its sections, and reads back as the same song');
    check(/version 5/.test(await v.textContent('#aiVerHint')) || /version 4/.test(await v.textContent('#aiVerHint')), 'after saving, the next save builds on the version just saved');
    await v.close();
  }

  // Prompt builder: tap choices, the prompt updates; Grok is told to save to the shelf, other AIs get the guide; a shelf song can be handed back to change
  {
    const q = await ctx.newPage();
    q.on('pageerror', e => errors.push('page error (prompt builder): ' + e.message));
    await q.goto(url); await q.evaluate(() => { localStorage.clear(); }); await q.reload();
    await q.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window.__clip = t; }, write: async items => { const b = await items[0].getType('text/plain'); window.__clip = await (await b).text(); } } }); });
    const ids = await q.evaluate(() => { const L = window.cadenceSounds.lib, P = window.cadencePrompt; return { bad: P.ids().filter(i => !L.I[i]) }; });
    check(ids.bad.length === 0, 'every sound in the prompt builder is a real instrument id' + (ids.bad.length ? ': ' + ids.bad.join(', ') : ''));
    await q.click('#home [data-go="listen"]').then(() => q.click('#listen [data-go="aisongs"]')); await q.click('#aisongs [data-go="aiprompt"]');
    await q.waitForSelector('#aiprompt', { state: 'visible' }); await q.waitForSelector('#pbBody .chip');
    check(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the prompt builder fits the phone screen');
    let pv = await q.textContent('#pbOut');
    check(/grok\/songs-/.test(pv) && /7\/8/.test(pv) && /"rhodes"/.test(pv) && /dorian/.test(pv), 'by default the prompt is for Grok, saves to the AI songs list, and says the style, meter, scale and sounds');
    await q.click('#pbBody [data-k="ai"] [data-v="chatgpt"]'); await q.click('#pbBody [data-k="meter"] [data-v="11/8"]'); await q.click('#pbBody [data-k="sounds"] [data-v="harp"]');
    pv = await q.textContent('#pbOut');
    check(/11\/8/.test(pv) && /"harp"/.test(pv) && /canvas/.test(pv) && !/grok\/songs-/.test(pv) && await q.isVisible('#pbBack'), 'picking ChatGPT, 11/8 and harp updates the prompt at once, with no GitHub steps and a way back to paste the reply');
    await q.click('#pbCopy'); await q.waitForFunction(() => /Copied/.test(document.querySelector('#pbMsg').textContent));
    const clip = await q.evaluate(() => window.__clip || '');
    check(clip.startsWith('# Cadence song format') && /Here is my request/.test(clip) && /11\/8/.test(clip), 'Copy prompt puts the whole song guide in front of the request for an AI that can\'t save to Cadence');
    check(/Make it yours/.test(clip), 'the prompt asks the AI for a "Make it yours" list of ways to personalise the song');
    const tipN = await q.$$eval('#pbTips .pbtip', t => t.length);
    await q.click('#pbTips [data-tip="1"]');
    check(tipN >= 5 && /so I can play it myself/.test(await q.inputValue('#pbMore')) && /so I can play it myself/.test(await q.textContent('#pbOut')), 'Make it yours shows ideas, and Add puts one in Anything else and the prompt');
    await q.click('#pbDice'); pv = await q.textContent('#pbOut');
    check(/A [a-z]+ .+ song in \d+\/\d/.test(pv), 'Surprise me fills in a fresh idea');
    check(await q.evaluate(() => [...document.querySelectorAll('#pbSong option')].some(o => o.value === 'seven-lanterns-example.json')), 'songs from AI songs can be picked to change');
    await q.selectOption('#pbSong', 'seven-lanterns-example.json'); await q.waitForSelector('#pbChange');
    await q.fill('#pbChange', 'make the outro longer');
    await q.click('#pbBody [data-k="ai"] [data-v="grokgh"]');
    pv = await q.textContent('#pbOut');
    check(/Seven Lanterns/.test(pv) && /make the outro longer/.test(pv) && /songs\/ai\/seven-lanterns-example--<next>-grok\.json/.test(pv), 'changing a shelf song with Grok asks for its next version file, with what to change');
    await q.click('#pbBody [data-k="ai"] [data-v="claude"]'); await q.click('#pbCopy'); await q.waitForFunction(() => /Copied/.test(document.querySelector('#pbMsg').textContent));
    const c2 = await q.evaluate(() => window.__clip || '');
    check(/"basedOn": "seven-lanterns-example\.json"/.test(c2) && /"bpm":230/.test(c2) && /artifact/.test(c2), 'changing a shelf song with another AI includes the song itself and what it came from');
    await q.close();
  }

  // Song library: hidden until library.json names the service; open to anyone (no code), share from Song from an AI
  // and from Setup after Save as new song, play counts, likes, the Top songs list, report, admin delete.
  // The service here is library/core.js itself, run in this process over an in-memory store.
  {
    const { makeLibrary, memoryStore } = await import('../library/core.js');
    const { soundLib } = await import('../tools/song-format.mjs');
    const w = {}; new Function('window', await readFile(join(root, 'songfile.js'), 'utf8'))(w);
    const store = memoryStore(), svc = makeLibrary({ store, read: w.cadenceSongFile.read, lib: soundLib(), env: { ADMIN_KEY: 'adm' } });
    const L = await ctx.newPage();
    L.on('pageerror', e => errors.push('page error (library): ' + e.message));
    await L.route('**/library.json', r => r.fulfill({ contentType: 'application/json', body: '{"url":""}' }));
    await L.goto(url); await L.evaluate(() => localStorage.clear()); await L.reload();
    await L.waitForTimeout(300);
    await L.click('#home [data-go="listen"]'); await L.waitForTimeout(300);
    check(await L.isVisible('#listen') && !(await L.isVisible('#libBtn')), 'the Library button stays hidden until the library is set up');
    await L.unroute('**/library.json');
    await L.route('**/library.json', r => r.fulfill({ contentType: 'application/json', body: '{"url":"https://lib.test"}' }));
    await L.route('https://lib.test/**', async r => { const q = r.request(); const res = await svc(new Request(q.url(), { method: q.method(), headers: q.headers(), body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postData() }));
      r.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: Buffer.from(await res.arrayBuffer()) }); });
    await L.goto(url + '?code=old');
    await L.waitForFunction(() => window.cadenceCore); await L.click('#home [data-go="listen"]'); await L.waitForSelector('#libBtn', { state: 'visible' });
    check(await L.evaluate(() => !location.search.includes('code')), 'an old link with ?code= still opens, and the code is tidied out of the address');
    await L.click('#libBtn'); await L.waitForSelector('#library', { state: 'visible' });
    await L.waitForFunction(() => /No songs yet/.test(document.querySelector('#libList').textContent));
    check(true, 'an empty library says how to add the first song');
    await L.click('#library [data-go="aisong"]'); await L.waitForSelector('#aisong', { state: 'visible' });
    const guide = await readFile(join(root, 'SONG_FORMAT.md'), 'utf8'), tiny = [...guide.matchAll(/```json\n([\s\S]*?)```/g)][0][1];
    await L.fill('#aiText', tiny); await L.click('#aiCheck'); await L.waitForSelector('#libShareAiGo', { state: 'visible' });
    check(!(await L.$('#libShareAiCode')), 'the share form has no share code box: just a name');
    await L.fill('#libShareAiBy', 'Sam'); await L.selectOption('#libShareAiAi', 'ChatGPT'); await L.click('#libShareAiGo');
    await L.waitForFunction(() => /Shared/.test(document.querySelector('#libShareAiMsg').textContent));
    check(store.rows.length === 1 && store.rows[0].by === 'Sam' && store.rows[0].ai === 'ChatGPT' && store.rows[0].title === 'Tiny example', 'anyone can share a checked song with its title, name and AI, no code needed');
    // a song made by hand: Save as new song offers to share it, in one tap because the name is known
    await L.click('.hback[data-go=home]'); await L.click('#home [data-go="listen"]').then(() => L.click('#listen [data-go="demo"]')); await L.waitForSelector('#studio', { state: 'visible' });
    await L.click('#tabs button[data-t="setup"]'); await L.fill('#songName', 'Hand Made'); await L.click('#songSave');
    await L.waitForSelector('#libOfferGo', { state: 'visible' });
    check(/Saved as Hand Made/.test(await L.textContent('#songMsg')), 'Save as new song saves, then offers Share it with everyone');
    await L.click('#libOfferGo');
    await L.waitForFunction(() => /Shared/.test(document.querySelector('#libShareSetupMsg').textContent));
    const hand = store.rows.find(x => x.title === 'Hand Made');
    check(hand && hand.by === 'Sam' && hand.ai === 'A person', 'one tap shares the saved song under the name used before, as made by a person');
    await L.click('#homeBtn'); await L.click('#home [data-go=\"listen\"]').then(() => L.click('#libBtn'));
    await L.waitForSelector('#libList [data-lib]');
    check(/Hand Made/.test(await L.textContent('#libList')) && /by Sam with ChatGPT/.test(await L.textContent('#libList')), 'the Library lists the shared songs, who shared them and which AI');
    const iTiny = await L.evaluate(() => [...document.querySelectorAll('#libList [data-lib]')].findIndex(b => /Tiny example/.test(b.textContent)));
    await L.click(`#libList [data-lib="${iTiny}"]`); await L.waitForSelector('#studio', { state: 'visible' });
    check(await L.evaluate(() => window.cadenceCore.song().label === 'Tiny example'), 'one tap on a library song opens it in the studio');
    const tinyId = store.rows.find(x => x.title === 'Tiny example').id;
    await L.waitForFunction(async () => true); await L.waitForTimeout(200);
    check((await store.list(0, 50, false, true)).find(x => x.id === tinyId).plays === 1, 'opening a library song counts a play');
    await L.click('#homeBtn'); await L.click('#home [data-go=\"listen\"]').then(() => L.click('#libBtn')); await L.waitForSelector('#libList [data-libl]');
    const iHand = await L.evaluate(() => [...document.querySelectorAll('#libList [data-lib]')].findIndex(b => /Hand Made/.test(b.textContent)));
    await L.click(`#libList [data-libl="${iHand}"]`);
    await L.waitForFunction(i => document.querySelector(`#libList [data-libl="${i}"]`).getAttribute('aria-pressed') === 'true', iHand);
    check(/1/.test(await L.textContent(`#libList [data-libl="${iHand}"]`)), 'tapping ♥ likes a song and shows the count');
    await L.click('#libSort [data-sort="top"]');
    await L.waitForFunction(() => document.querySelector('#libList [data-lib="0"]') && /Hand Made/.test(document.querySelector('#libList [data-lib="0"]').textContent));
    check(/1 play/.test(await L.textContent('#libList')), 'Top songs puts the most liked first, ranked, with play counts');
    await L.reload(); await L.click('#home [data-go=\"listen\"]').then(() => L.click('#libBtn')); await L.waitForSelector('#libList [data-libl]');
    check(await L.evaluate(() => [...document.querySelectorAll('#libList [data-libl]')].some(b => b.getAttribute('aria-pressed') === 'true')), 'the phone remembers what it liked');
    await L.click('#libSort [data-sort="new"]'); await L.waitForSelector('#libList [data-libr]');
    const iT2 = await L.evaluate(() => [...document.querySelectorAll('#libList [data-lib]')].findIndex(b => /Tiny example/.test(b.textContent)));
    await L.click(`#libList [data-libr="${iT2}"]`); await L.click('#mOk');
    await L.waitForFunction(() => /reported/.test(document.querySelector('#libMsg').textContent));
    check(store.rows.find(x => x.id === tinyId).reports === 1, 'Report sends a report after asking first');
    await L.evaluate(() => { document.querySelector('#libAdmBox').open = true; }); await L.fill('#libAdm', 'adm'); await L.click('#libAdmSave');
    await L.waitForSelector('#libList [data-libd]');
    check(/1 report/.test(await L.textContent('#libList')), 'with the admin key, the list shows report counts and Hide and Delete');
    for (let n = store.rows.length; n > 0; n--) { await L.click('#libList [data-libd="0"]'); await L.click('#mOk'); await L.waitForFunction(k => document.querySelectorAll('#libList [data-libd]').length < k, n); }
    await L.waitForFunction(() => /No songs yet/.test(document.querySelector('#libList').textContent), null, { timeout: 5000 }).catch(() => {});
    check(store.rows.length === 0 && /No songs yet/.test(await L.textContent('#libList')), 'the admin can delete songs for everyone, after a confirm');
    await L.close();
  }

  // Desktop: Clear track still sits beside the track title
  const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const dp = await desk.newPage();
  dp.on('pageerror', e => errors.push('page error (desktop): ' + e.message));
  await dp.goto(url);
  await dp.click('#home [data-go="listen"]').then(() => dp.click('#listen [data-go="demo"]'));
  await dp.waitForSelector('#studio', { state: 'visible' });
  for (const t of ['drums', 'lead']) {
    await dp.click(`#tabs button[data-t="${t}"]`);
    const d = await dp.evaluate(() => { const b = document.querySelector('#clrTrack').getBoundingClientRect(), h = document.querySelector('.trackhead h2').getBoundingClientRect(); return Math.abs((b.top + b.bottom) / 2 - (h.top + h.bottom) / 2) < 20 && b.right <= innerWidth && !document.querySelector('#clr'); });
    check(d, `desktop ${t}: Clear track is on the title row, and a one-section beat has no second clear button`);
  }
  await desk.close();

  check(errors.length === 0, 'no errors in the page' + (errors.length ? ':\n  ' + errors.join('\n  ') : ''));
} finally {
  await browser.close();
  server.close();
}
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
