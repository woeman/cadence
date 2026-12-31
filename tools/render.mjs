#!/usr/bin/env node
// Game soundtracks from the command line: turns Cadence song files into game-ready audio with no tapping in the app.
//
//   node tools/render.mjs <song.json> [more songs…] [options]
//
//   --out <dir>        where the files go (default: renders/)
//   --format <list>    any of ogg, mp3, wav, comma separated (default: ogg,mp3)
//   --once             play the song once and let it ring out (stingers, jingles, victory music)
//                      the default is a seamless loop: the file is exactly one pass of the song, and the reverb and
//                      delay tails from its end are already blended into its start, so it loops with no gap or click
//   --sections <ids>   play only these sections, in this order, e.g. --sections C,D (one song, a loop per game mood).
//                      Add a name with a colon to make several loops in one run: --sections calm:A,B --sections fight:C,D
//   --stems            also write one file per part (piano, bass, lead, drums), lined up sample for sample with the mix
//   --lufs <n|off>     match loudness so every track in a game sits at the same level (default -16, needs ffmpeg)
//   --vintage <kind>   wear it out: radio (an old valve radio: narrow, warm, crackling, wobbling) or vinyl (a worn record:
//                      full range, crackle, hiss and a slow wobble). Loops stay seamless
//   --rate <hz>        sample rate (default 48000)
//   --kbps <n>         MP3 bit rate in kbit/s (default 256). 96 or 128 keeps phone-game MP3s small
//   --check            only check the song files and say what is wrong, without rendering (needs no browser)
//
// Each track gets a <name>.meta.json beside its audio: tempo, meter, length and the loop points, in samples and seconds.
// It runs Cadence itself in headless Chrome, swapping the audio for an OfflineAudioContext, so it renders faster than real
// time and sounds exactly like the app. Needs playwright-core (npm install) and Chrome or Chromium (CHROME_PATH, or found);
// ffmpeg for OGG and loudness (MP3 falls back to the app's own encoder). Guide for game bots: SOUNDTRACK.md.
import http from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import { extname, join, normalize, basename, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { soundLib } from './song-format.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const songFile = (() => { const w = {}; new Function('window', readFileSync(root + 'songfile.js', 'utf8'))(w); return w.cadenceSongFile; })();
const PARTS = ['piano', 'bass', 'lead', 'drums'];

export function parseArgs(argv) {
  const o = { songs: [], cuts: [], vintage: null, out: 'renders', formats: ['ogg', 'mp3'], once: false, stems: false, lufs: -16, rate: 48000, kbps: 256, check: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], next = () => { if (i + 1 >= argv.length) throw new Error(a + ' needs a value'); return argv[++i]; };
    if (a === '--out') o.out = next();
    else if (a === '--format') o.formats = next().toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
    else if (a === '--once') o.once = true;
    else if (a === '--loop') o.once = false;
    else if (a === '--stems') o.stems = true;
    else if (a === '--sections') {
      const v = next(), m = v.match(/^([a-z0-9-]+):(.*)$/i), ids = (m ? m[2] : v).toUpperCase().split(/[\s,]+/).filter(Boolean);
      if (!ids.length || ids.some(x => !/^[A-H]$/.test(x))) throw new Error('--sections takes section letters A to H, like C,D or fight:C,D');
      o.cuts.push({ name: m ? m[1].toLowerCase() : '', order: ids });
    }
    else if (a === '--lufs') { const v = next(); o.lufs = v === 'off' ? null : +v; if (o.lufs !== null && !isFinite(o.lufs)) throw new Error('--lufs takes a number like -16, or off'); }
    else if (a === '--rate') { o.rate = +next(); if (![22050, 32000, 44100, 48000].includes(o.rate)) throw new Error('--rate is 22050, 32000, 44100 or 48000'); }
    else if (a === '--kbps') { o.kbps = +next(); if (![64, 80, 96, 112, 128, 160, 192, 224, 256, 320].includes(o.kbps)) throw new Error('--kbps is one of 64, 80, 96, 112, 128, 160, 192, 224, 256 or 320'); }
    else if (a === '--check') o.check = true;
    else if (a === '--vintage') { o.vintage = next().toLowerCase(); if (!VINTAGE[o.vintage]) throw new Error('--vintage is radio or vinyl'); }
    else if (a === '-h' || a === '--help') o.help = true;
    else if (a.startsWith('--')) throw new Error('unknown option ' + a);
    else o.songs.push(a);
  }
  for (const f of o.formats) if (!['ogg', 'mp3', 'wav'].includes(f)) throw new Error('unknown format ' + f + ' (use ogg, mp3 or wav)');
  return o;
}

// the same check the app runs on a song from an AI: errors mean it won't play, notes say what Cadence changed
export function checkSong(text) {
  try { return songFile.read(text, soundLib(true), {}); } catch { return { errors: ['Cadence couldn\'t read this file.'], notes: [] }; }
}

const has = cmd => spawnSync(cmd, ['-version'], { stdio: 'ignore' }).status === 0;
function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const p of ['/opt/pw-browsers/chromium/chrome-linux/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) if (existsSync(p)) return p;
  return null;
}
async function loadPlaywright() {
  for (const m of ['playwright-core', 'playwright']) { try { return (await import(m)).chromium; } catch {} }
  try { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('playwright').chromium; } catch {}
  throw new Error('playwright-core is missing: run npm install in the Cadence folder first');
}

// a tiny static server for the app, plus /__out where the page posts the rendered audio
function serve(sink) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.json': 'application/json', '.md': 'text/plain', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  const server = http.createServer(async (req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (req.method === 'POST' && path === '/__out') {
      const ch = []; req.on('data', c => ch.push(c)); req.on('end', () => { sink.got(Buffer.concat(ch)); res.end('ok'); }); return;
    }
    try {
      if (path.endsWith('/')) path += 'index.html';
      const body = await readFile(join(root, path));
      res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' }); res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

// Before Cadence runs: its AudioContext becomes an OfflineAudioContext of the right length. Its resume() is a no-op, so the
// app's own "unlock audio" calls can't start the render early; the tool starts it with go().
function offlineInit({ secs, rate }) {
  if (!secs) return;
  const O = window.OfflineAudioContext;
  class RenderCtx extends O {
    constructor() { super({ numberOfChannels: 2, length: Math.ceil(secs * rate), sampleRate: rate }); }
    resume() { return Promise.resolve(); }
    go() { return super.resume(); }
  }
  window.AudioContext = window.webkitAudioContext = RenderCtx;
  // the same random numbers every time (sample takes, noise), so a track renders the same twice and its stems line up with the mix
  let s = 0x9e3779b9;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// in the page: play the song into the offline context, ticking the scheduler every 50 ms of song time, then post the audio
async function renderInPage({ text, loops, solo, order }) {
  const R = window.cadenceRender, ctx = window.cadenceCore.ctx;
  const info = await R.load(text, order);
  if (info.errors.length) return info;
  R.solo(solo || null);
  const { t0, L } = R.begin(loops), step = 0.05, len = ctx.length / ctx.sampleRate;
  for (let t = step; t < len - 0.01; t += step) ctx.suspend(t).then(() => { R.tick(); ctx.go(); });
  R.tick();
  const buf = await ctx.startRendering();
  R.end();
  const a = buf.getChannelData(0), b = buf.getChannelData(1), out = new Float32Array(a.length * 2);
  for (let i = 0; i < a.length; i++) { out[2 * i] = a[i]; out[2 * i + 1] = b[i]; }
  const r = await fetch('/__out', { method: 'POST', body: out.buffer });
  if (!r.ok) return { errors: ['could not hand back the audio'] };
  return { ...info, t0, L, rate: ctx.sampleRate, frames: a.length };
}

const TAIL = 4; // seconds left for reverb and delay to ring out
async function renderOne(chromium, exe, url, sink, text, opt, solo, order) {
  // first find out how long the song is, with ordinary audio and no sound files
  const measure = async () => {
    const b = await chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required'] });
    try {
      const page = await b.newPage();
      await page.route('**/s/**', r => r.fulfill({ status: 200, body: '' }));
      await page.goto(url, { waitUntil: 'load' });
      return await page.evaluate(async ([t, order]) => {
        const i = await window.cadenceRender.load(t, order); return { errors: i.errors.filter(e => !/sound files/.test(e)), secs: i.secs };
      }, [text, order]);
    } finally { await b.close(); }
  };
  const m = await measure();
  if (m.errors.length) return { errors: m.errors };
  const loops = opt.once ? 1 : 2, secs = 0.1 + m.secs * loops + (opt.once ? TAIL : 0.5);
  const b = await chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await b.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(offlineInit, { secs, rate: opt.rate });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => window.cadenceRender && window.cadenceRender.offline, null, { timeout: 30000 });
    const got = new Promise(r => { sink.got = r; });
    const info = await page.evaluate(renderInPage, { text, loops, solo, order });
    if (info.errors && info.errors.length) return info;
    const raw = await got, all = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
    const sr = info.rate, s0 = Math.round(info.t0 * sr), n = Math.round(info.L * sr), cut = new Float32Array((opt.once ? Math.round((info.L + TAIL) * sr) : n) * 2);
    // loop: the second pass, whose start already holds the first pass's tail. once: the song from its first beat plus the tail
    const from = opt.once ? s0 : s0 + n;
    cut.set(all.subarray(from * 2, from * 2 + cut.length));
    return { ...info, audio: opt.once ? cut.subarray(0, trimTail(cut, sr)) : cut, pageErrors: errs };
  } finally { await b.close(); }
}

// once: fade the last 50 ms of the ring-out and say where it ends, so the silence after it can be cut off
function trimTail(a, sr) {
  let end = a.length; while (end > 2 && Math.abs(a[end - 1]) < 1e-4 && Math.abs(a[end - 2]) < 1e-4) end -= 2;
  const f = Math.min(Math.round(sr * 0.05) * 2, end);
  for (let i = 0; i < f; i += 2) { const g = i / f; a[end - f + i] *= g; a[end - f + i + 1] *= g; }
  return end;
}
// a stem of a one-shot is cut (or padded) to the mix's length, so the stems still line up with it sample for sample
function fitTo(a, n) { if (a.length === n) return a; const o = new Float32Array(n); o.set(a.subarray(0, Math.min(n, a.length))); return o; }

// ---------- vintage: an old radio or a worn record, done here in plain JavaScript so it needs nothing else.
// For a loop everything is periodic over the loop (the wobble makes whole cycles, filters run through the loop twice),
// so the worn version still loops without a seam.
export const VINTAGE = {
  radio: { hp: 280, lp: 3600, sat: 2.2, width: 0.15, wow: 0.0016, flutter: 0.00018, crackle: 26, pops: 0.8, hiss: 0.006, hum: 0.002 },
  vinyl: { hp: 45, lp: 11000, sat: 1.2, width: 0.8, wow: 0.0011, flutter: 0.00008, crackle: 14, pops: 0.35, hiss: 0.0025, hum: 0 },
};
function biquad(type, f, sr, q = 0.707) {
  const w = 2 * Math.PI * f / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  const [b0, b1, b2] = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2], a0 = 1 + al;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: -2 * c / a0, a2: (1 - al) / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
}
const run = (f, x) => { const y = f.b0 * x + f.b1 * f.x1 + f.b2 * f.x2 - f.a1 * f.y1 - f.a2 * f.y2; f.x2 = f.x1; f.x1 = x; f.y2 = f.y1; f.y1 = y; return y; };
export function vintage(a, sr, kind, loop) {
  const V = VINTAGE[kind], n = a.length / 2, secs = n / sr;
  let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // whole cycles over the file, so a loop's wobble ends where it began
  const cyc = hz => loop ? Math.max(1, Math.round(hz * secs)) / secs : hz;
  const wowHz = cyc(0.55), flHz = cyc(5.7), humHz = 50;
  const out = new Float32Array(a.length), at = i => loop ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
  // 1. wobble: read through a delay that drifts, with linear interpolation
  const base = (V.wow + V.flutter) * sr + 2;
  for (let i = 0; i < n; i++) {
    const d = base + V.wow * sr * Math.sin(2 * Math.PI * wowHz * i / sr) + V.flutter * sr * Math.sin(2 * Math.PI * flHz * i / sr);
    const p = i - d, j = Math.floor(p), fr = p - j, j0 = at(j), j1 = at(j + 1);
    out[2 * i] = a[2 * j0] * (1 - fr) + a[2 * j1] * fr; out[2 * i + 1] = a[2 * j0 + 1] * (1 - fr) + a[2 * j1 + 1] * fr;
  }
  // 2. crackle and pops: short clicks at random, the same in both ears, plus hiss and a little mains hum
  const clicks = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (rnd() < V.crackle / sr) clicks[i] += (rnd() - 0.5) * 0.09;
    if (rnd() < V.pops / sr) { const amp = 0.12 + rnd() * 0.18, len = Math.round(sr * (0.002 + rnd() * 0.003)); for (let k = 0; k < len && i + k < n; k++) clicks[i + k] += amp * Math.exp(-k / (len / 4)) * (k % 2 ? -1 : 1); }
  }
  // 3. narrow the stereo, add the noises, then the radio's band, then its warm saturation; twice round for a loop
  const fl = [biquad('hp', V.hp, sr), biquad('hp', V.hp, sr), biquad('lp', V.lp, sr), biquad('lp', V.lp, sr)];
  const fr_ = [biquad('hp', V.hp, sr), biquad('hp', V.hp, sr), biquad('lp', V.lp, sr), biquad('lp', V.lp, sr)];
  const hissF = biquad('lp', Math.min(V.lp, 6000), sr), sat = x => Math.tanh(x * V.sat) / Math.tanh(V.sat);
  const res = new Float32Array(a.length);
  for (let pass = loop ? 0 : 1; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const L = out[2 * i], R = out[2 * i + 1], m = (L + R) / 2, s = (L - R) / 2 * V.width;
    const noise = clicks[i] + run(hissF, (rnd() - 0.5) * 2) * V.hiss + V.hum * Math.sin(2 * Math.PI * humHz * i / sr);
    let l = m + s + noise, r = m - s + noise;
    for (const f of fl) l = run(f, l); for (const f of fr_) r = run(f, r);
    if (pass === 1) { res[2 * i] = sat(l); res[2 * i + 1] = sat(r); }
  }
  return res;
}

export function wav24(a, sr) {
  const n = a.length / 2, b = Buffer.alloc(44 + n * 6);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 6, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 6, 40);
  for (let i = 0, o = 44; i < a.length; i++, o += 3) b.writeIntLE(Math.max(-8388608, Math.min(8388607, Math.round(a[i] * 8388607))), o, 3);
  return b;
}

const peak = a => { let p = 0; for (let i = 0; i < a.length; i++) { const x = Math.abs(a[i]); if (x > p) p = x; } return p; };
function lufsOf(a, sr, tmp) {
  const f = join(tmp, 'measure.wav'); writeFileSync(f, wav24(a, sr));
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = [...(r.stderr || '').matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return m ? +m[1] : null;
}

function encode(a, sr, fmt, file, meta, tmp, kbps = 256) {
  const w = join(tmp, 'enc.wav'); writeFileSync(w, wav24(a, sr));
  if (fmt === 'wav') { writeFileSync(file, readFileSync(w)); return; }
  const tags = Object.entries(meta).flatMap(([k, v]) => ['-metadata', `${k}=${v}`]);
  if (has('ffmpeg')) {
    const codec = fmt === 'ogg' ? ['-c:a', 'libvorbis', '-q:a', '6'] : ['-c:a', 'libmp3lame', '-b:a', kbps + 'k'];
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', w, ...codec, ...tags, file]);
    return;
  }
  if (fmt === 'ogg') throw new Error('OGG needs ffmpeg. Install it, or use --format mp3,wav');
  // MP3 with no ffmpeg: the app's own encoder (lamejs)
  const lame = new Function(readFileSync(root + 'vendor/lame.min.js', 'utf8') + ';return lamejs')();
  const enc = new lame.Mp3Encoder(2, sr, kbps), n = a.length / 2, L = new Int16Array(n), R = new Int16Array(n), out = [];
  for (let i = 0; i < n; i++) { L[i] = Math.max(-32768, Math.min(32767, Math.round(a[2 * i] * 32767))); R[i] = Math.max(-32768, Math.min(32767, Math.round(a[2 * i + 1] * 32767))); }
  for (let i = 0; i < n; i += 1152) { const m = enc.encodeBuffer(L.subarray(i, i + 1152), R.subarray(i, i + 1152)); if (m.length) out.push(Buffer.from(m)); }
  out.push(Buffer.from(enc.flush())); writeFileSync(file, Buffer.concat(out));
}

export const slug = s => String(s).toLowerCase().replace(/\.json$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'track';

async function main() {
  let opt;
  try { opt = parseArgs(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }
  if (opt.help || !opt.songs.length) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\nimport')[0].replace(/^#!.*\n/, '').replace(/^\/\/ ?/gm, '')); process.exit(opt.help ? 0 : 2); }
  let bad = 0;
  const texts = opt.songs.map(f => { try { return readFileSync(f, 'utf8'); } catch { return null; } });
  opt.songs.forEach((f, i) => {
    const r = texts[i] == null ? { errors: ['file not found'], notes: [] } : checkSong(texts[i]);
    console.log((r.errors.length ? 'WON\'T PLAY  ' : 'ok          ') + f + (r.summary ? '  (' + r.summary + ')' : ''));
    for (const e of r.errors) console.log('    error: ' + e);
    for (const n of r.notes || []) console.log('    note:  ' + n);
    if (r.errors.length) { bad++; texts[i] = null; }
  });
  if (opt.check || !texts.some(Boolean)) process.exit(bad ? 1 : 0);

  const exe = findChrome();
  if (!exe) { console.error('No Chrome or Chromium found. Set CHROME_PATH to one.'); process.exit(1); }
  if (opt.formats.includes('ogg') && !has('ffmpeg')) { console.error('OGG needs ffmpeg. Install it, or use --format mp3,wav'); process.exit(1); }
  if (opt.lufs != null && !has('ffmpeg')) { console.log('(no ffmpeg, so loudness is not matched)'); opt.lufs = null; }
  const chromium = await loadPlaywright(), sink = {}, server = await serve(sink), url = `http://127.0.0.1:${server.address().port}/`;
  const tmp = mkdtempSync(join(tmpdir(), 'cadence-render-'));
  mkdirSync(opt.out, { recursive: true });
  try {
    for (let i = 0; i < opt.songs.length; i++) {
      if (!texts[i]) continue;
      for (const cut of opt.cuts.length ? opt.cuts : [{ name: '', order: null }]) {
      const name = slug(basename(opt.songs[i])) + (cut.name ? '-' + cut.name : cut.order ? '-' + cut.order.join('').toLowerCase() : ''), t = Date.now();
      const mix = await renderOne(chromium, exe, url, sink, texts[i], opt, null, cut.order);
      if (mix.errors && mix.errors.length) { console.log(`FAILED ${name}: ${mix.errors.join('; ')}`); bad++; continue; }
      for (const e of mix.pageErrors) console.log('    page error: ' + e);
      const sr = mix.rate, wear = a => opt.vintage ? vintage(a, sr, opt.vintage, !opt.once) : a;
      mix.audio = wear(mix.audio);
      const parts = [['', mix.audio]];
      if (opt.stems) for (const k of PARTS) {
        const s = await renderOne(chromium, exe, url, sink, texts[i], opt, k, cut.order);
        // a part with nothing in it (well under -60 dBFS) gets no file
        if (!s.errors || !s.errors.length) { if (peak(s.audio) > 1e-3) parts.push(['-' + k, wear(fitTo(s.audio, mix.audio.length))]); }
      }
      // one gain for the mix and its stems, so the stems still add up to the mix: loudness target, never over -1 dBFS
      let g = 1; const lu = opt.lufs != null ? lufsOf(mix.audio, sr, tmp) : null;
      if (lu != null) g = Math.pow(10, (opt.lufs - lu) / 20);
      const pk = peak(mix.audio), capped = pk * g > 0.891; if (capped) g = 0.891 / pk;
      const frames = mix.audio.length / 2, files = [];
      const meta = { title: mix.title || name, artist: 'Cadence', ...(opt.once ? {} : { LOOPSTART: 0, LOOPLENGTH: frames }) };
      for (const [suf, a] of parts) {
        for (let j = 0; j < a.length; j++) a[j] *= g;
        for (const f of opt.formats) { const file = join(opt.out, name + suf + '.' + f); encode(a, sr, f, file, meta, tmp, opt.kbps); files.push(file); }
      }
      const sidecar = {
        title: mix.title || name, source: basename(opt.songs[i]), sections: cut.order, made: 'Cadence tools/render.mjs',
        bpm: mix.bpm, meter: `${mix.num}/${mix.den}`, sampleRate: sr, frames, seconds: +(frames / sr).toFixed(3),
        loop: opt.once ? null : { seamless: true, startFrame: 0, endFrame: frames, startSeconds: 0, endSeconds: +(frames / sr).toFixed(6) },
        songSeconds: +mix.L.toFixed(3), beats: mix.beats, sounds: { ...mix.lanes, drums: mix.drums },
        ...(mix.sectionSounds && Object.keys(mix.sectionSounds).length ? { sectionSounds: mix.sectionSounds } : {}),
        ...(mix.sectionLevels && Object.keys(mix.sectionLevels).length ? { sectionLevels: mix.sectionLevels } : {}),
        vintage: opt.vintage, loudness: lu != null ? { targetLUFS: opt.lufs, measuredLUFS: lu, gainDb: +(20 * Math.log10(g)).toFixed(2), heldBackByPeak: capped } : null,
        files: files.map(f => basename(f)), stems: parts.slice(1).map(p => p[0].slice(1)),
      };
      writeFileSync(join(opt.out, name + '.meta.json'), JSON.stringify(sidecar, null, 2) + '\n');
      console.log(`made ${name}: ${(frames / sr).toFixed(1)} s ${opt.once ? 'one-shot' : 'seamless loop'}, ${mix.bpm} bpm ${mix.num}/${mix.den}` +
        (lu != null ? `, ${opt.lufs} LUFS` : '') + ` in ${((Date.now() - t) / 1000).toFixed(1)} s -> ${files.map(f => basename(f)).join(', ')}`);
      }
    }
  } finally { server.close(); rmSync(tmp, { recursive: true, force: true }); }
  process.exit(bad ? 1 : 0);
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e.stack || e.message); process.exit(1); });
