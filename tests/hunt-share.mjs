// Saving, sharing and exporting: bugs found by playing the app like a real person, each with the check that keeps it fixed.
// Run with `node tests/hunt-share.mjs`; set CHROME_PATH to use a specific Chrome. Nothing here reaches GitHub or the real library.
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
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const lib = { on: false }, song = await readFile(join(root, 'songs/ai/seven-lanterns-example.json'), 'utf8');
const c = await browser.newContext({ viewport: { width: 360, height: 700 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', acceptDownloads: true });
await c.addInitScript(() => { try { if (!localStorage.getItem('cadence.folds')) localStorage.setItem('cadence.folds', '{"all":1}'); } catch (e) {} }); // the extras start open here
c.setDefaultTimeout(8000);
await c.route('https://**', r => r.abort());
await c.route('**/library.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ url: lib.on ? 'https://lib.test' : '' }) }));
await c.route('https://lib.test/**', async r => {
  const headers = { 'access-control-allow-origin': '*' }, u = r.request().url();
  await new Promise(z => setTimeout(z, 150));
  if (r.request().method() === 'POST') return r.fulfill({ headers, contentType: 'application/json', body: '{"plays":1}' });
  if (/\/songs\/\w+$/.test(u)) return r.fulfill({ headers, body: song });
  return r.fulfill({ headers, contentType: 'application/json', body: JSON.stringify({ songs: [1, 2, 3].map(i => ({ id: 'a' + i, title: 'Song ' + i, by: 'Bo', created: 1e12 - i, likes: 0, plays: 1 })) }) });
});
let slow = 0;
await c.route('**/s/**', async r => { if (slow) await new Promise(z => setTimeout(z, slow)); await r.continue().catch(() => {}); });
async function open() {
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.cadenceCore && !document.querySelector('#load')); return p;
}
const saved = p => p.evaluate(() => songs().map(x => x.name));
const setup = p => p.evaluate(() => document.querySelector('#tabs [data-t="setup"]').click());
const parts = {
  async saving() { // saved songs, share links, pasted patterns, song files, backups
    const p = await open();
    await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]')); await setup(p);
    await p.fill('#songName', 'W'.repeat(40)); await p.click('#songSave');
    check(await p.evaluate(() => document.documentElement.scrollWidth <= 360), 'a long song name with no spaces keeps Setup inside the phone');
    await p.evaluate(() => localStorage.removeItem('cadence.songs'));
    const link = await p.evaluate(() => packPat(dup(S)));
    await p.evaluate(l => { S.bpm = 99; location.hash = '#p=' + l; }, link); await p.waitForSelector('#ask.on');
    await p.evaluate(() => { const b = document.querySelector('#askYes'); b.click(); b.click(); });
    check((await saved(p)).length === 1, 'a double tap on Load for a shared link keeps your old beat once');
    await setup(p); await p.fill('#pat', url + '#p=' + link + ' have a listen'); await p.evaluate(() => document.querySelector('#load2').click());
    await p.waitForFunction(() => document.querySelector('#smsg').textContent);
    check(/loaded/.test(await p.textContent('#smsg')), 'a pasted share link loads with words after it');
    check(await p.evaluate(() => mmss(59.7) === '1:00' && mmss(119.6) === '2:00' && mmss(61) === '1:01'), 'lengths never read 0:60');
    check(await p.evaluate(() => { const d = demo(); d.lanes.lead.notes = [{ t: 0, d: 1e308, p: 60, v: 80 }]; return clean(d).lanes.lead.notes[0].d <= 240; }), 'an absurd note length from a link is cut to size');
    const read = o => p.evaluate(t => { try { return cadenceSongFile.read(t, LIB, {}); } catch (e) { return { errors: ['threw'], notes: [] }; } }, JSON.stringify(o));
    const sec = id => ({ id, bars: 1, hits: [{ t: 0, k: 'kick' }] });
    const low = await read({ num: 4, bpm: 100, sec: [sec('a'), sec('b')], order: ['a', 'a', 'b'] });
    check(low.song && same(low.song.order, ['A', 'A', 'B']), 'sections named a and b keep their order');
    check(!(await read({ num: 4, bpm: 100, sec: [sec('Intro')], order: 'AAB' })).errors.length, 'an order that is not a list still opens');
    check(!/undefined/.test((await read({ num: 4, bpm: 100, sec: [sec()], hits: [{ t: 0 }, { t: 0, k: 'kick' }] })).notes.join()), 'nothing in a song file is called undefined');
    await p.evaluate(() => { go('aisong'); document.querySelector('#aiText').value = JSON.stringify({ title: 'L'.repeat(80), num: 4, bpm: 100, hits: [{ t: 0, k: 'kick' }] }); return aiCheck(); });
    check(await p.evaluate(() => document.documentElement.scrollWidth <= 360), 'a long title from a chatbot keeps Song from an AI inside the phone');
    await p.evaluate(() => { go('home'); localStorage.clear(); window.old = 1; });
    await p.setInputFiles('#extras [data-restore]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'cadence-backup', keep: { 'cadence.songs': '[{"id":"s1","S":{}}]', 'cadence.ghkey': 'K' }, sounds: [] })) });
    await p.waitForFunction(() => !window.old && window.cadenceCore);
    check((await saved(p)).length === 0 && await p.evaluate(() => !localStorage.getItem('cadence.ghkey')), 'songs a backup cannot read stay out of Saved songs, and so does a key');
    await p.close();
  },
  async exports() {
    const p = await open(), dl = []; p.on('download', d => dl.push(d));
    await p.click('#home [data-go="listen"]').then(() => p.click('#listen [data-go="demo"]'));
    await p.evaluate(async () => { const s = blank(4, 4, 300); s.bars = 1; s.click = false; s.lanes.piano.inst = Object.keys(INST).find(k => INST[k].f === 'pad' && INST[k].y); s.lanes.piano.notes = [{ t: 2, d: 2, p: 60, v: 110 }]; S = songify(s); setBus(); changed(); await ready(); });
    await setup(p); await p.click('#bLoops [data-n="1"]');
    const done = () => p.waitForFunction(() => /^Done|^Stopped/.test(document.querySelector('#bmsg').textContent));
    await p.click('#play'); await p.waitForTimeout(700);
    await p.evaluate(() => { const b = document.querySelector('#bnc'); b.click(); b.click(); });
    await p.waitForFunction(() => bouncing); await p.evaluate(() => document.querySelector('#bFmt [data-f="video"]').click()); await done(); await p.waitForTimeout(400);
    check(dl.length === 1, 'a double tap on Save makes one file');
    check(dl[0].suggestedFilename().endsWith('.wav'), 'picking another format while it records leaves the file as it was asked for');
    const b = await readFile(await dl[0].path()), sr = b.readUInt32LE(24), peak = (x, y) => { let k = 0; for (let i = Math.round(x * sr); i < y * sr; i++) k = Math.max(k, Math.abs(b.readInt16LE(44 + i * 4))); return k; };
    check(peak(0, .3) < 200 && peak(.5, .8) > 2000 && Math.abs((b.length - 44) / 4 / sr - 2.3) < .01, 'a file saved while the beat plays starts clean at bar 1 and is the right length');
    const n = dl.length;
    await p.click('#bFmt [data-f="wav"]'); await p.click('#bLoops [data-n="4"]'); await p.click('#bnc'); await p.waitForFunction(() => bouncing && playing);
    await p.click('#tdn'); await done(); await p.waitForTimeout(200);
    check(/^Stopped/.test(await p.textContent('#bmsg')) && dl.length === n && !(await p.evaluate(() => playing)), 'changing the tempo while it records stops it and saves nothing');
    await p.click('#bFmt [data-f="small"]'); await p.evaluate(() => { window.began = 0; const o = start; start = (...a) => { began++; return o(...a); }; });
    await p.evaluate(() => { document.querySelector('#bnc').click(); go('home'); }); await p.waitForTimeout(1300);
    check(await p.evaluate(() => !began && !bouncing), 'leaving before a recording starts cancels it');
    await p.close();
  },
  async shelf() { // the Library, and opening songs from it
    lib.on = true; const p = await open();
    await p.evaluate(() => localStorage.removeItem('cadence.songs'));
    await p.click('#home [data-go=\"listen\"]').then(() => p.click('#libBtn')); await p.click('#libSort [data-sort="top"]'); await p.click('#libSort [data-sort="new"]'); await p.waitForTimeout(700);
    check((await p.$$('#libList [data-lib]')).length === 3, 'quick taps on Newest and Top songs list each song once');
    await p.click('#libList [data-lib="1"]'); await p.evaluate(() => go('newbeat')); await p.waitForTimeout(500);
    check(await p.isVisible('#newbeat') && (await saved(p)).length === 0, 'going elsewhere while a song opens leaves you there');
    await p.evaluate(() => { localStorage.removeItem('cadence.songs'); go('library'); }); await p.waitForSelector('#libList [data-lib]');
    await p.evaluate(() => { for (const u in BUF) delete BUF[u]; for (const u in PEND) delete PEND[u]; });
    slow = 700; await p.dblclick('#libList [data-lib="0"]'); await p.waitForSelector('#studio', { state: 'visible' });
    check(!(await p.evaluate(() => playing && !isReady())), 'a song waits for its sounds before it plays');
    await p.waitForFunction(() => playing); slow = 0; await p.waitForTimeout(300);
    check((await saved(p)).length === 1, 'a double tap on a song keeps one copy');
    await setup(p); await p.fill('#songName', 'My jam'); await p.evaluate(() => document.querySelector('#songSave').click());
    check(await p.evaluate(() => libSetupSong().title) === 'My jam', 'Share it with everyone uses the name you just gave it');
    await p.close();
  },
};
try {
  for (const k in parts) try { await parts[k](); } catch (e) { check(false, k + ' ran to the end: ' + e.message.split('\n')[0]); }
  check(errors.length === 0, 'no errors in the page' + (errors.length ? ': ' + errors.join('; ') : ''));
} finally { await browser.close(); server.close(); }
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
