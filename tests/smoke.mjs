// Smoke test: serves the repo, opens Cadence in headless Chrome at phone size
// and checks the main screens work. Run with `npm test`.
// Set CHROME_PATH to use a specific Chrome; otherwise Playwright's "chrome" channel is used.
import { chromium } from 'playwright-core';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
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
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, permissions: ['microphone'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => { if (!r.url().includes('fonts.g')) errors.push('request failed: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.querySelector('#load') || document.querySelector('#load').classList.contains('off'), null, { timeout: 30000 });
  check(!(await page.$('#load')), 'all instrument sounds load');

  // Title page first: one big button, and the studio stays out of the way until asked for
  check(await page.isVisible('#home') && !(await page.isVisible('#studio')), 'Cadence opens on the title page');
  check((await page.textContent('#mainTxt')) === 'Start a beat', 'a fresh start offers "Start a beat"');
  await page.click('[data-go="demo"]');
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
  await page.click('#secAdd');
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
  await page.selectOption('#inst', 'vibes');
  await page.click('#mute');
  await page.click('#clrTrack');
  check(await page.isVisible('#modal') && (await page.textContent('#mText')).includes('every section (A, B)'), 'Clear track asks first and says it covers every section');
  await page.click('#mNo');
  await page.waitForTimeout(400);
  st = await saved();
  check(st.sec.every(x => x.notes.piano.length > 0) && st.lanes.piano.inst === 'vibes', 'Cancel leaves the piano track as it was');
  await page.click('#clrTrack');
  await page.click('#mOk');
  await page.waitForTimeout(400);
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
  await page.click('#mOk');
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
  await p2.waitForSelector('#secbar [data-sec]');
  check((await p2.$$eval('#secbar [data-sec]', b => b.map(x => x.dataset.sec).join(''))) === 'A', 'an old saved pattern opens as section A');
  await p2.close();

  // Groove maker: spawn a funky 7/8 groove on vibes, double bass and drums, respawn it, and check many meters and styles
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="groove"]');
  await page.click('#gMeters [data-n="7"][data-d="8"]');
  await page.click('#gStyles [data-s="funk"]');
  await page.click('#gGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  let gs = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check((await page.textContent('#meterTxt')) === '7/8' && gs.num === 7 && gs.den === 8, 'Groove maker spawns a groove in 7/8');
  check(gs.lanes.piano.inst === 'vibes' && gs.lanes.bass.inst === 'bass' && gs.lanes.lead.inst === 'vibes' && gs.hits.length > 8 && gs.lanes.piano.notes.length > 0 && gs.lanes.bass.notes.length > 0, 'the groove is vibes, double bass and drums, with notes and hits');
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

  // Anthem maker: a full rock song with an acoustic build, a distorted drop and the gravel voice
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="anthem"]');
  await page.click('#aMeters [data-n="4"][data-d="4"]');
  await page.click('#aForm [data-v="full"]');
  await page.click('#aGo');
  if (await page.isVisible('#modal')) await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  gs = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(gs.num === 4 && gs.den === 4 && gs.lanes.piano.inst === 'acoustic' && gs.lanes.bass.inst === 'rbass' && gs.lanes.lead.inst === 'voice' && gs.songPlay, 'Anthem maker spawns a song on acoustic guitar, rock bass and the gravel voice');
  let dropSec = gs.sec.find(x => x.name === 'Drop');
  check(!!dropSec && dropSec.snd && dropSec.snd.piano === 'dist' && dropSec.notes.lead.length > 0 && dropSec.notes.piano.length > 0 && dropSec.hits.some(h => h.k === 'rkick') && gs.order.length >= 8, 'the drop plays distorted guitar, rock drums and the voice, inside a full song form');
  check(gs.sec[0].name === 'Intro' && gs.sec[0].notes.piano.length > 0 && !gs.sec[0].snd, 'the song opens on the acoustic intro');
  check((await page.textContent('#grooveBtn')).includes('Anthem'), 'the studio chip now spawns anthems');
  await page.click('#play');
  await page.waitForTimeout(2500);
  await page.click('#play');
  check(errors.length === 0, 'an anthem plays without errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  const firstSong = JSON.stringify(gs.sec);
  await page.click('#grooveBtn');
  check(!(await page.isVisible('#modal')), 'the Anthem chip swaps an untouched anthem without asking');
  await page.waitForTimeout(400);
  gs = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.v1') || '{}'));
  check(JSON.stringify(gs.sec) !== firstSong && gs.num === 4, 'the Anthem chip spawns a different song in the same meter');
  dropSec = gs.sec.find(x => x.name === 'Drop');
  await page.click('#tabs button[data-t="piano"]');
  await page.click(`#secbar [data-sec="${dropSec.id}"]`);
  await page.waitForTimeout(200);
  check((await page.inputValue('#inst')) === 'dist' && await page.isVisible('#sndAll'), 'the Piano track shows distorted guitar in the drop, with a way to use one sound everywhere');
  await page.click('#secbar [data-sec="A"]');
  await page.waitForTimeout(200);
  check((await page.inputValue('#inst')) === 'acoustic', 'and the acoustic guitar in the intro');
  const sweepA = await page.evaluate(() => {
    const bad = []; let n = 0;
    for (const den of [4, 8]) for (let num = 2; num <= 13; num++) for (const mood of ['dark', 'bright', 'any']) for (const form of ['drop', 'full', 'bridge']) {
      const tune = [0, -1, -2, 'any'][n % 4];
      const g = window.cadenceAnthem({ num, den, mood, form, tune, vox: true, seed: n + 7 }); n++;
      const s = g.S, rg = { piano: [36, 79], bass: [24, 55], lead: [43, 88] };
      if (s.num !== num || s.den !== den || s.group.reduce((a, b) => a + b, 0) !== num) bad.push(`${num}/${den}: meter`);
      if (s.order.some(id => !s.sec.some(x => x.id === id))) bad.push(`${num}/${den}: order`);
      for (const c of s.sec) {
        const len = num * c.bars, onGrid = x => Math.abs(x * s.spb - Math.round(x * s.spb)) < 1e-6;
        if (c.hits.some(h => !onGrid(h.t) || h.t < 0 || h.t >= len || !s.drumRows.includes(h.k))) bad.push(`${num}/${den} ${c.name}: hit`);
        for (const k in rg) if (c.notes[k].some(x => !onGrid(x.t) || x.t < 0 || x.t + x.d > len + 1e-6 || x.d <= 0 || x.p < rg[k][0] || x.p > rg[k][1])) bad.push(`${num}/${den} ${c.name}: ${k} note`);
        if (c.name === 'Drop' && (!c.notes.piano.length || !c.notes.bass.length || !c.notes.lead.length || !c.hits.length)) bad.push(`${num}/${den}: empty drop`);
      }
    }
    return { n, bad: bad.slice(0, 5) };
  });
  check(sweepA.bad.length === 0, `${sweepA.n} spawned anthems across 2/4 to 13/8, every mood, form and tuning sit on the grid and in range` + (sweepA.bad.length ? ': ' + sweepA.bad.join('; ') : ''));
  const levels = await page.evaluate(() => window.cadenceSoundCheck());
  for (const [k, v] of Object.entries(levels)) console.log(`     level ${k}: rms ${v.rms}, peak ${v.peak}`);
  check(Object.values(levels).every(v => v.ok && v.rms > 0.003 && v.peak < 3), 'every new sound renders, is not silent and does not blow up');

  // Title page modes: new beat in 7/8, meter practice, the guide, and Reset everything
  await page.click('#homeBtn');
  await page.waitForSelector('#home', { state: 'visible' });
  await page.click('#home [data-go="newbeat"]');
  await page.click('#presets [data-n="7"][data-d="8"]');
  await page.click('#nbGo');
  check(await page.isVisible('#modal'), 'starting a new beat asks before replacing the one you have');
  await page.click('#mOk');
  await page.waitForSelector('#studio', { state: 'visible' });
  await page.waitForTimeout(400);
  st = await saved();
  check((await page.textContent('#meterTxt')) === '7/8' && st.hits.length === 0 && st.num === 7 && st.den === 8, 'New beat opens an empty 7/8 beat');
  await page.click('#homeBtn');
  await page.click('#home [data-go="practice"]');
  await page.click('#pPresets [data-i="3"]');
  check((await page.$$eval('#pBeats i', b => b.length)) === 9, 'meter practice shows 9 beats for 9/8');
  await page.click('#pGo');
  await page.waitForTimeout(700);
  check((await page.textContent('#pGo')) === 'Stop' && (await page.$$eval('#pBeats i.on', b => b.length)) === 1, 'meter practice counts and lights one beat at a time');
  await page.click('#pGo');
  await page.goBack();
  await page.waitForSelector('#home', { state: 'visible' });
  check(true, 'the phone back button returns to the title page');
  await page.click('#home [data-go="guide"]');
  check((await page.$$eval('#guide details', d => d.length)) >= 11, 'the guide has a section for each part of the app');
  await page.click('#guide summary:text-is("6. Song")');
  await page.click('#guide [data-show="song"]');
  await page.waitForSelector('#studio', { state: 'visible' });
  check((await page.getAttribute('#tabs button[data-t="song"]', 'aria-selected')) === 'true', '"Show me" opens that part of the studio');
  await page.click('#homeBtn');
  await page.click('#resetAll');
  await page.click('#mOk');
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => ({ songs: localStorage.getItem('cadence.songs'), main: document.querySelector('#mainTxt').textContent, msg: document.querySelector('#homeMsg').textContent }));
  check(after.songs === null && after.main === 'Start a beat' && after.msg === 'Everything is cleared.', 'Reset everything clears the beat and saved songs');

  // Desktop: Clear track still sits beside the track title
  const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const dp = await desk.newPage();
  dp.on('pageerror', e => errors.push('page error (desktop): ' + e.message));
  await dp.goto(url);
  await dp.click('[data-go="demo"]');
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
