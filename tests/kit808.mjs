// The 808 dashboard at phone size: the finger drum kit, its walkthrough and rhythm strip, and the library that plays right through.
// Run with `node tests/kit808.mjs`; SHOTS=dir also saves pictures.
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
const url = `http://127.0.0.1:${server.address().port}/`, failures = [], errors = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--autoplay-policy=no-user-gesture-required'] });
const c = await browser.newContext({ viewport: { width: 412, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: process.env.SHOTS ? 2 : 1 }), p = await c.newPage();
p.on('pageerror', e => errors.push(e.message));
const boot = async () => { await p.waitForFunction(() => window.cadenceCore && window.cadence808 && !document.querySelector('#load')); };
const shot = (n, o) => process.env.SHOTS ? p.screenshot({ path: join(process.env.SHOTS, n + '.png'), ...o }) : 0;
const playing = v => p.waitForFunction(v => cadenceCore.playing() === v, v, { timeout: 15000 });
const pad = async (name, ms = 60) => { const b = p.locator('.k8pad', { has: p.locator(`b:text-is("${name}")`) }); await b.dispatchEvent('pointerdown', { button: 0, pointerId: 1 }); await p.waitForTimeout(ms); await b.dispatchEvent('pointerup', { button: 0, pointerId: 1 }); };
const names = () => p.$$eval('.k8pad b', e => e.map(x => x.textContent)), rhythm = () => p.$eval('.k8rh', e => e.querySelector('b').textContent + ' ' + e.querySelector('.k8m').textContent);
// what sits behind More: open it, tap, close it again
const press = async q => { if (await p.isVisible(q)) return p.click(q); await p.click('.more8 summary'); await p.click(q); if (await p.isVisible(q)) await p.click('.more8 summary'); };
try {
  await p.goto(url); await boot();
  await p.evaluate(() => { window.LOG = []; for (const k of ['playDrum', 'youDrum', 'playNote', 'startVoice']) { const f = window[k]; window[k] = function (...a) { LOG.push([k, a[0], a[1], k == 'startVoice' && a[4] === you().g]); return f.apply(this, a); }; } cadenceCore.youDrum = (...a) => youDrum(...a); });
  const heard = async ms => { await p.evaluate(() => { LOG = []; }); await p.waitForTimeout(ms); return p.evaluate(() => LOG.filter(x => x[0] == 'playDrum' || x[0] == 'playNote').map(x => x[1])); };
  await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await p.waitForSelector('#studio', { state: 'visible' }); await p.waitForTimeout(300); const mine = await p.evaluate(() => JSON.stringify(S.hits) + S.bpm); await p.click('#homeBtn');
  await p.click('#home [data-go="sandbox808"]'); await p.waitForSelector('.k8pad');

  for (const [w, h] of [[412, 740], [360, 640], [320, 568]]) { await p.setViewportSize({ width: w, height: h }); const r = await p.evaluate(() => { const b = [...document.querySelectorAll('.k8pad')].map(e => e.getBoundingClientRect()), y = document.querySelector('.sbdock').getBoundingClientRect(); return { over: document.documentElement.scrollWidth - innerWidth, w: Math.min(...b.map(x => x.width)), h: Math.min(...b.map(x => x.height)), seen: Math.max(...b.map(x => x.bottom)) <= y.top + 1, more: document.querySelector('.more8 summary').getBoundingClientRect().top + 24 <= innerHeight }; });
    check(r.over <= 0 && r.w >= 60 && r.h >= 52 && (h < 600 || r.seen) && (h < 640 || r.more), `${w} by ${h}: eight pads of ${Math.round(r.w)} by ${Math.round(r.h)}, play and More, all on one screen`); }
  await p.setViewportSize({ width: 412, height: 740 });
  await p.click('[data-tab="lib"]'); await p.click('.k8top [data-go="home"]'); await p.click('#home [data-go="sandbox808"]'); check(await p.isVisible('.k8pad'), 'Play drums on the title page opens the pads, whichever tab was open last');

  // the whole kit: the loop leaves the drums to you
  check(same(await names(), ['Open hat', 'Ride', 'Rim', 'Pipe', 'Snare', 'Clap', 'Hat', 'Kick']), 'a whole kit of eight pads to start with');
  await p.click('#k8Play'); await playing(true); await p.waitForTimeout(500); let a = await heard(2500);
  check(a.length > 8 && !a.some(x => /^(808_|909_|f_(?!grit))/.test(x)) && a.includes('clip808'), 'the loop plays chords and bass, and no drums'); await shot('kit');
  await p.evaluate(() => { LOG = []; }); await pad('Kick'); await pad('Snare'); check(same(await p.evaluate(() => LOG.filter(x => x[0] == 'youDrum').map(x => x[1])), ['f_kick', 'f_snare']), 'pads play the kit');
  check(await p.waitForFunction(() => [...document.querySelectorAll('.k8pad i')].some(e => +(e.style.transform.match(/[\d.]+/) || [0])[0] > .3)).then(() => 1, () => 0), 'pads fill up before the loop would hit them');
  // thumbs: take over the ride and snare, then the bass too
  await press('#k8yback'); check(same(await names(), ['Ride', 'Clap', 'Snare', 'Kick']), 'Snare + kick gives four big pads, snare on the left and kick on the right'); await p.waitForTimeout(700); a = await heard(2500);
  check(a.includes('f_chh') && a.includes('clip808') && !a.some(x => /kick|snare|clap|ride/.test(x)), 'the loop keeps its hats and bass, and leaves out the kick, snare, clap and ride'); await p.click('#k8ybass'); await press('#k8yhats');
  check(same(await names(), ['Root', '3rd', '4th', '5th', '7th', 'Snare', 'Hat', 'Open hat', 'High', 'Kick']), 'with the 808 and the hats too, six 808 notes over the drums'); await p.waitForTimeout(700); a = await heard(2500); check(a.some(x => /rhodes/.test(x)) && !a.some(x => /f_kick|f_snare|f_chh|808/.test(x)), 'and the bass and the hats drop out of the loop'); await shot('thumbs');
  await p.evaluate(() => { LOG = []; }); await pad('5th', 200); const bass = await p.evaluate(() => { const x = LOG.find(x => x[0] == 'startVoice' && x[3]); return x && [x[1], [cadence808.BEATS[0], ...cadence808.BEATS[0].prog].flatMap(c => c.bass).some(n => n[1] == x[2])]; });
  check(same(bass, ['clip808', true]), 'the 808 notes are the loop\'s bass sound, in its key');
  // from the finger to the speaker: nothing in the way that looks ahead
  const lag = await p.evaluate(async () => { const src = `registerProcessor('ear',class extends AudioWorkletProcessor{process(i){const x=i[0][0];if(x)for(let k=0;k<x.length;k++)if(Math.abs(x[k])>.02&&!this.f){this.f=1;this.port.postMessage(currentTime+k/sampleRate)}return true}})`;
    await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); cadenceCore.stop(); await new Promise(r => setTimeout(r, 1500)); const run = async (direct) => { const n = new AudioWorkletNode(ctx, 'ear'), y = you(); const from = direct ? null : lim; const got = new Promise(r => { n.port.onmessage = e => r(e.data); }); const orig = AudioNode.prototype.connect; if (direct) { const w = ctx.createGain(); y.w.connect(w); w.connect(n); } else lim.connect(n); await new Promise(r => setTimeout(r, 60)); const t = ctx.currentTime; if (direct) youDrum('f_kick', 104); else playDrum('f_kick', t, 104); return (await got) - t; };
    return [await run(true), await run(false)]; });
  check(lag[0] < .008 && lag[1] - lag[0] > .008, `a tap reaches the speaker in ${(lag[0] * 1000).toFixed(1)} ms, against ${(lag[1] * 1000).toFixed(1)} ms through the mix`); await p.click('#k8Play'); await playing(true);
  const lay = []; for (let i = 0; i < 16; i++) { for (const [b, k] of [['all', 'all'], ['bass', 'bass'], ['hats', 'hats'], ['back', 'back']]) { const want = !!(i >> ['all', 'bass', 'hats', 'back'].indexOf(b) & 1), on = await p.$eval('#k8y' + k, e => e.getAttribute('aria-pressed') == 'true'); if (want != on) await press('#k8y' + k); }
    const q = await p.$$eval('.k8pad', e => e.map(x => { const r = x.getBoundingClientRect(); return [x.textContent, r.x + r.width / 2, r.y]; })), g = n => q.find(x => x[0] == n), s = g('Snare'), k = g('Kick'); if (s || k) lay.push(!!s && !!k && s[1] < k[1] && s[2] == k[2] && k[1] == Math.max(...q.map(x => x[1])) && s[1] == Math.min(...q.map(x => x[1]))); }
  check(lay.length > 8 && lay.every(Boolean), 'in every layout with drums the snare is far left and the kick far right: ' + lay.length); for (const [k, w] of [['all', false], ['bass', true], ['hats', true], ['back', true]]) if (await p.$eval('#k8y' + k, e => e.getAttribute('aria-pressed') == 'true') != w) await press('#k8y' + k);
  await p.click('#k8Dly'); check(await p.waitForFunction(() => you().s.gain.value > .2, null, { timeout: 4000 }).then(() => true, () => false), 'delay goes on the pads'); await p.click('#k8Dly'); await p.click('#k8Dly');

  // six notes of the minor key, sliding when one is held into the next, and riffs to learn
  await press('#k8yhats'); await press('#k8yback'); check(same(await names(), ['Root', '3rd', '4th', '5th', '7th', 'High']), 'the 808 alone gives six notes'); await shot('notes');
  await p.evaluate(() => { LOG = []; const y = cadenceCore.youNote; window.PADN = []; cadenceCore.youNote = (...a) => { PADN.push([a[1], !!a[3]]); return y(...a); }; }); const bd = n => p.locator('.k8pad').nth(n).dispatchEvent('pointerdown', { button: 0, pointerId: 1 }), bu = n => p.locator('.k8pad').nth(n).dispatchEvent('pointerup', { button: 0, pointerId: 1 });
  for (let i = 0; i < 6; i++) { await bd(i); await bu(i); } await bd(0); await bd(3); await bu(0); await bu(3); check(same(await p.evaluate(() => PADN), [[33, false], [36, false], [38, false], [40, false], [43, false], [45, false], [33, false], [40, true]]), 'root, third, fourth, fifth, seventh and high of A minor, and a held note slides into the next');
  await p.evaluate(() => { PADN = []; }); await p.click('#k8Riff'); await p.waitForFunction(() => PADN.length >= 6, null, { timeout: 16000 }); check(same(await p.evaluate(() => PADN.map(x => x[0])), [33, 36, 33, 33, 40, 38]), 'Learn a riff plays it to you once'); await p.waitForFunction(() => /Your turn/.test(document.querySelector('#k8Msg').textContent), null, { timeout: 9000 }); check(await p.waitForFunction(() => +(document.querySelector('.k8pad i').style.transform.match(/[\d.]+/) || [0])[0] > .4, null, { timeout: 6000 }).then(() => true, () => false), 'then the pads light up for you'); for (let i = 0; i < 4; i++) await p.click('#k8Riff'); check(await p.$eval('#k8Riff', e => e.textContent == 'Learn a riff'), 'and four riffs later it is off');
  // timing: tap along with the clicks, 90 ms late every time
  await p.evaluate(() => { window.TAPPED = new Promise(r => { const o = cadenceCore.youDrum; let n = 0; cadenceCore.youDrum = (k, v, t) => { o(k, v, t); if (t > ctx.currentTime + .3) setTimeout(() => { const e = new PointerEvent('pointerdown', { button: 0, bubbles: true }); document.querySelector('#k8CalPad').dispatchEvent(e); if (++n == 8) { cadenceCore.youDrum = o; r(); } }, (t - ctx.currentTime + .09) * 1000); }; }); }); await press('#k8Cal'); await p.waitForSelector('#k8CalPad'); await shot('timing'); await p.evaluate(() => TAPPED);
  await p.waitForFunction(() => /Set to/.test(document.querySelector('#k8Msg').textContent)); const cl = await p.evaluate(() => cadenceKit808.choices.lag); check(cl > .06 && cl < .14, 'tapping along with eight clicks measures the lag: ' + cl); await p.evaluate(() => { cadenceKit808.choices.lag = .02; });
  await press('#k8yhats'); await press('#k8yback'); await p.click('#k8Play'); await playing(true);

  // rolls and Loop it
  await p.click('#k8Roll'); await p.evaluate(() => { LOG = []; }); await pad('Hat', 900); const rolls = await p.evaluate(() => LOG.filter(x => x[0] == 'youDrum').length); check(rolls >= 5 && rolls <= 9, 'a held pad rolls in sixteenths: ' + rolls); for (let i = 0; i < 3; i++) await p.click('#k8Roll');
  await p.click('#k8Rec'); await pad('Snare'); await p.waitForTimeout(300); await pad('Root', 250); const kept = await p.evaluate(() => { const s = cadenceCore.song(), all = s.sec.map((x, i) => i == s.cur ? { h: s.hits, n: s.lanes.bass.notes } : { h: x.hits, n: x.notes.bass }); return [all.flatMap(x => x.h).filter(h => h.y).map(h => h.k), all.flatMap(x => x.n).filter(n => n.y).length, all.flatMap(x => x.h).filter(h => h.y).every(h => h.t * 4 % 1 == 0 && Math.abs(h.o || 0) <= .12)]; });
  check(same(kept, [['f_snare'], 1, true]), 'Loop it keeps a snare and an 808 note, near the sixteenths: ' + JSON.stringify(kept)); await p.click('#k8Rec');
  await p.evaluate(() => { LOG = []; }); await p.waitForFunction(() => LOG.some(x => x[0] == 'playDrum' && x[1] == 'f_snare'), null, { timeout: 20000 }); check(true, 'and the loop plays them back');
  await p.click('.sbmore summary'); await p.click('#k8Clear'); check(await p.evaluate(() => cadenceKit808.now().taps === 0) && !(await p.isVisible('#k8Clear')), 'Clear my taps takes them out'); await p.click('.sbmore summary');

  // how it's made
  await p.click('.more8 summary'); await p.click('#k8How'); await p.waitForTimeout(700); a = await heard(1800); check(a.length && a.every(x => /kick/.test(x)), 'the Kick tab plays the kick alone'); await p.click('#k8Next'); await p.click('#k8Next'); await p.click('#k8Next'); await p.waitForTimeout(700); a = await heard(2500);
  check(a.includes('clip808') && a.includes('f_clap') && !a.some(x => /rhodes/.test(x)), 'each step adds a part: by the 808 there are still no chords'); await shot('how'); await p.click('#k8Next'); await p.waitForTimeout(700); check((await heard(2500)).some(x => /rhodes/.test(x)), 'then the chords'); await p.click('#k8Back');

  // the gauge, loops, chords that move
  const names4 = []; for (const [k, fs] of [['ukg', 'garage'], ['mem', 'memphis'], ['dis', 'sludge']]) { await p.click(`.k8g [data-st="${k}"]`); await p.waitForFunction(fs => cadenceCore.song().fs == fs, fs); await p.waitForTimeout(150); names4.push(await rhythm()); } check(new Set(names4).size == 3 && await p.evaluate(() => cadenceCore.playing()), 'the gauge changes style without stopping, and the strip says so: ' + names4.join(', '));
  check(await p.evaluate(() => cadenceCore.song().order.length == 4), 'chords move through eight bars'); await p.click('.sbmore summary'); await p.click('#k8Mv'); await p.waitForFunction(() => !cadenceCore.song().songPlay); check(true, 'or stay on two'); await p.click('#k8Mv'); await p.click('.sbmore summary');
  const TR = await p.evaluate(() => cadenceBeats808.TRACKS.map(({ id, st, name, map }) => ({ id, st, name, map }))), inSt = k => TR.filter(t => t.st == k), [one, two] = inSt('kay'), oddAt = Object.values(one.map).findIndex(m => m.m != '4/4'), oddM = Object.values(one.map)[oddAt].m;
  const src = await p.$$eval('#k8Src option', e => e.map(x => x.value)); check(src.length == 4 + inSt('dis').length, 'four loops and the style\'s tracks to play over'); await p.selectOption('#k8Src', inSt('dis')[0].id); await p.waitForFunction(n => cadenceCore.song().label == n, inSt('dis')[0].name, { timeout: 15000 }); check(await p.evaluate(() => cadenceCore.playing()), 'a full track to play over');

  // the library
  await p.click('[data-tab="lib"]'); const T = await p.evaluate(async () => { let odds = 0; const bad = [], T = cadenceBeats808.TRACKS, D = CadenceSoundLib.DR, I = CadenceSoundLib.I; for (const t of T) { const j = await (await fetch('tracks808/' + t.id + '.json')).json(), s = cadenceCore.tidy(j), odd = new Set(), rs = new Set();
      if (j.sec.length > 8 || j.sec.some(x => x.bars > 16) || s.sec.length != j.sec.length) bad.push(t.id + ' sections'); if (j.sec.some(x => x.hits.some(h => !D[h.k] || h.t >= x.bars * j.num) || Object.values(x.notes).some(N => N.some(n => n.t >= x.bars * j.num))) || Object.values(j.lanes).some(l => !I[l.inst])) bad.push(t.id + ' sounds');
      for (const x of j.sec) { const m = t.map[x.id]; if (!m || !m.r || !/^\d+\/(4|8|16)$/.test(m.m) || m.g.reduce((a, b) => a + b, 0) % +m.m.split('/')[0]) { bad.push(t.id + ' map ' + x.id); continue; } rs.add(m.r); if (m.m != j.num + '/' + j.den) { odd.add(m.m); const [n, d] = m.m.split('/').map(Number), len = m.b || (d == 8 ? n / 2 : n); const [a, z] = m.o || [0, x.bars * j.num]; if (Math.abs((z - a) / len % 1) > .001 || z > x.bars * j.num || a % j.num) bad.push(t.id + ' ' + x.id + ' does not fill its bars'); } }
      if (rs.size < 3) bad.push(t.id + ' never changes'); odds += odd.size > 0; if (t.len < 105 || t.len > 200) bad.push(t.id + ' is ' + t.len); } if (odds < T.length - 1) bad.push('only ' + odds + ' go odd'); return [bad, T.length, T.filter(t => t.kind == 'pd').length, ['kay', 'ukg', 'mem', 'dis'].map(k => T.filter(t => t.st == k).length)]; });
  check(!T[0].length && T[1] == 11 && T[3].every(n => n > 1), T[1] + ' tracks, at least two in each style: all a minute and three quarters to three minutes, changing their drums at least three times, with odd bars that fit' + (T[0].length ? ': ' + T[0].join('; ') : ''));
  // the house rules for a track: mean, dirty, human, and tension made by taking away
  const R = await p.evaluate(async () => { const bad = [], D = CadenceSoundLib.DR, feels = new Set(); for (const t of cadenceBeats808.TRACKS) { const j = await (await fetch('tracks808/' + t.id + '.json')).json(), ins = new Set(Object.values(j.lanes).map(l => l.inst)); feels.add(j.feel); if (!(j.fx && j.feel !== .5)) bad.push(t.id + ' feel');
      for (const x of j.sec) { for (const i of Object.values(x.inst || {})) ins.add(i); for (const h of x.hits) if (/riser|impact|swell|revcym|fx_down|cowbell|bell/.test(h.k)) bad.push(t.id + ' ' + h.k); let was = ''; for (let b = 0; b < x.bars; b++) { const at = x.hits.filter(h => h.t >= b * j.num && h.t < (b + 1) * j.num), me = at.length > 4 ? at.map(h => [h.t - b * j.num, h.k, h.v, h.o]).sort() + '' : ''; if (me && me == was) bad.push(t.id + ' ' + x.id + ' bar ' + b + ' repeats'); was = me; }
        const sn = x.hits.filter(h => (D[h.k] || [])[2] == 'snare').map(h => h.t).sort((a, b) => a - b); sn.forEach((v, i) => { if (sn[i + 5] - v < 1) bad.push(t.id + ' ' + x.id + ' snare roll at ' + v); }); }
      for (const i of ins) if (!/^x_|808$/.test(i) && [...j.sec].some(x => ['piano', 'lead', 'bass'].some(k => x.notes[k].length && (x.inst && x.inst[k] || j.lanes[k].inst) == i))) bad.push(t.id + ' plays ' + i); } return [bad, feels.size]; });
  check(!R[0].length && R[1] > 5, 'no risers, impacts, bells or snare rolls, no preset playing a tune, no drum bar twice in a row, and a feel of its own for each' + (R[0].length ? ': ' + R[0].slice(0, 12).join('; ') : ''));
  await p.click('#k8All'); await playing(true); await p.waitForFunction(([n, k]) => cadenceCore.song().label == n && document.querySelectorAll('.k8tl button').length == k, [one.name, Object.keys(one.map).length]); const first = await p.evaluate(() => cadenceKit808.now().cur); await p.waitForTimeout(400); const r1 = await rhythm(); await p.locator('.k8tl button').nth(oddAt).click(); await p.waitForFunction(r => document.querySelector('.k8rh b').textContent + ' ' + document.querySelector('.k8rh .k8m').textContent != r, r1); await p.evaluate(([i, o]) => cadenceCore.at(+document.querySelectorAll('.k8tl button')[i].dataset.at + o), [oddAt, (Object.values(one.map)[oddAt].o || [0])[0] + .1]); await p.waitForTimeout(700); await shot('library');
  check(first == one.id && (await rhythm()).includes(oddM), 'Play all starts at the top; a tap on the timeline jumps to the odd break: ' + await rhythm());
  // jump to just before the end: the next one comes in on the beat
  await p.waitForFunction(() => { const u = songFiles(songify(JSON.parse(JSON.stringify(S)))); return u.length; }); await p.waitForTimeout(2500);
  const gap = await p.evaluate(async () => { const f = follow, L = plen(); let g = null; follow = s => { const e = t0 + plen() * spBeat(); const ok = f(s); g = t0 - e; return ok; }; cadenceCore.follow = s => follow(s); cadenceCore.at(L - 3); const id = cadenceKit808.now().cur; for (let i = 0; i < 200 && cadenceKit808.now().cur == id; i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 300)); return [g, cadenceKit808.now().cur, playing, S.label]; });
  check(gap[0] !== null && Math.abs(gap[0]) < .02 && gap[1] == two.id && gap[2] && gap[3] == two.name, 'when it ends the next track starts on the very next beat: ' + JSON.stringify(gap));
  await p.click('#k8Prev'); await p.waitForFunction(n => cadenceCore.song().label == n && cadenceCore.playing(), one.name, { timeout: 15000 }); check(true, 'back to the track before'); await p.click('.k8g [data-st="mem"]'); check(await p.evaluate(() => cadenceCore.playing()) && (await p.$$('.k8list [data-t]')).length == inSt('mem').length, 'the gauge shows another style\'s tracks without stopping the music');
  await p.click('#k8Over'); await p.waitForSelector('.k8pad'); await p.waitForTimeout(900); a = await heard(2000); check(await p.evaluate(n => cadenceCore.playing() && cadenceCore.song().label == n, one.name) && await p.isVisible('#k8Src'), 'Play over it takes the track to the pads, still playing');
  await p.click('[data-tab="lib"]'); await p.click('#k8Ai'); await p.waitForSelector('#aiprompt', { state: 'visible' }); await p.waitForFunction(() => /clip808/.test(document.querySelector('#pbOut').textContent)); await p.click('[data-k="s8"] [data-v="all"]'); check(await p.evaluate(() => ['Kaytranada', 'UK garage', 'Memphis', 'Distorted', 'dirtpiano', 'dist808', '"sw16": 2'].every(x => document.querySelector('#pbOut').textContent.includes(x))), 'Get an AI to write one: the prompt knows all four 808 styles'); await shot('ai');
  await p.click('[data-k="s8"] [data-v=""]');

  // leaving gives my own beat back
  await p.evaluate(() => cadenceCore.go('home')); check(mine === await p.evaluate(() => JSON.stringify(S.hits) + S.bpm) && !await p.evaluate(() => document.body.classList.contains('in808')), 'my own beat is untouched');
  await p.click('#home [data-go="sandbox808"]'); await p.click('[data-tab="kit"]'); await p.click('.sbmore summary'); await p.click('#k8Open'); await p.waitForSelector('#studio', { state: 'visible' }); const into = await p.evaluate(() => [S.label, (S.sec || []).length, (S.sec || []).filter(x => x.notes.bass.length).length, !!cadenceCore.lent()]); check(into[0] == one.name && into[1] == Object.keys(one.map).length && into[2] > 3 && !into[3], 'Open in Studio brings what was playing along, all of it: ' + JSON.stringify(into));
  check(!errors.length, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : ''));
} finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
