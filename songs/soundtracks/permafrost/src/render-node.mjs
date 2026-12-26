#!/usr/bin/env node
// Renders Cadence song files with no browser: Cadence's own page runs in jsdom and its own audio engine (js/audio.js, js/play.js)
// plays into node-web-audio-api's OfflineAudioContext. Same samples, synths, feel, effects and limiter as tools/render.mjs, for a
// machine with no Chrome. Loops are cut the same way: the second pass, so the tails are already blended into the start.
//
//   MODS=/folder/with/node_modules node render-node.mjs song.json [more…] --out dir [--once] [--sections name:A,B] [--stem lead] [--rate 44100]
//
// It writes 24-bit WAVs. master.py sets the loudness and makes the files for the game. Needs node-web-audio-api and jsdom.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { Script } from 'node:vm';
import { checkSong, wav24, slug } from '../../../../tools/render.mjs';

const req = createRequire(join(process.env.MODS || process.cwd(), 'x.js'));
const { OfflineAudioContext } = req('node-web-audio-api');
const { JSDOM, VirtualConsole } = req('jsdom');
const root = fileURLToPath(new URL('../../../../', import.meta.url));
const TAIL = 5;

const arg = process.argv.slice(2), opt = { songs: [], out: 'renders', once: false, stem: null, rate: 48000, cuts: [] };
for (let i = 0; i < arg.length; i++) {
  if (arg[i] === '--out') opt.out = arg[++i];
  else if (arg[i] === '--once') opt.once = true;
  else if (arg[i] === '--stem') opt.stem = arg[++i];
  else if (arg[i] === '--rate') opt.rate = +arg[++i];
  else if (arg[i] === '--sections') { const [n, ids] = arg[++i].split(':'); opt.cuts.push({ name: n, order: ids.split(',') }); }
  else opt.songs.push(arg[i]);
}

const files = new Map();
const file = u => { const p = join(root, decodeURIComponent(u.replace(/^https?:\/\/[^/]+\//, '').split(/[?#]/)[0])); if (!files.has(p)) files.set(p, existsSync(p) ? readFileSync(p) : null); return files.get(p); };

async function render(text, order) {
  const song = JSON.parse(text), ids = order || song.order, len = id => song.sec.find(s => s.id === id).bars * song.num;
  const secs = ids.reduce((a, id) => a + len(id), 0) * 60 / song.bpm, loops = opt.once ? 1 : 2;
  const total = 0.1 + secs * loops + (opt.once ? TAIL : 0.5), errs = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
  let html = readFileSync(root + 'index.html', 'utf8').replace(/<script src="([^"]+)"[^>]*><\/script>/g, '');
  const list = [...readFileSync(root + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: false, virtualConsole: vc });
  const w = dom.window, vmc = dom.getInternalVMContext();
  class Ctx extends OfflineAudioContext {
    constructor() { super({ numberOfChannels: 2, length: Math.ceil(total * opt.rate), sampleRate: opt.rate }); Ctx.it = this; }
    resume() { return Promise.resolve(); }
    go() { return super.resume(); }
  }
  const nul = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : nul, apply: () => nul, set: () => true });
  Object.assign(w, { AudioContext: Ctx, OfflineAudioContext: Ctx, Float32Array, Uint8Array, ArrayBuffer, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    scrollTo() {}, IntersectionObserver: class { observe() {} disconnect() {} unobserve() {} }, ResizeObserver: class { observe() {} disconnect() {} }, requestIdleCallback: f => setTimeout(f, 1), requestAnimationFrame: () => 0, cancelAnimationFrame() {}, CanvasRenderingContext2D: class {}, Path2D: class { addPath() {} },
    fetch: async u => { const b = file(String(u)); return b ? { ok: true, status: 200, arrayBuffer: async () => { const a = new ArrayBuffer(b.length); new Uint8Array(a).set(b); return a; }, json: async () => JSON.parse(b), text: async () => b.toString() } : { ok: false, status: 404 }; } });
  w.HTMLCanvasElement.prototype.getContext = () => nul;
  w.HTMLMediaElement.prototype.play = async () => {}; w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {};
  let s = 0x9e3779b9; // the same dice every time
  w.Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (const f of list) { try { new Script(readFileSync(root + f, 'utf8'), { filename: f }).runInContext(vmc); } catch (e) { errs.push(f + ': ' + e.message); } if (f === 'js/boot.js' && !w.cadenceRender) break; }
  const R = w.cadenceRender, ctx = Ctx.it;
  if (!R) return { errors: errs };
  const info = await R.load(text, order);
  if (info.errors.length) return { errors: info.errors };
  R.solo(opt.stem);
  const { t0, L } = R.begin(loops);
  for (let t = 0.05; t < total - 0.01; t += 0.05) ctx.suspend(t).then(() => { R.tick(); ctx.go(); });
  R.tick();
  await new Promise(r => setTimeout(r, 400)); // let every suspend reach the renderer first
  const buf = await ctx.startRendering(); R.end(); w.close();
  const a = buf.getChannelData(0), b = buf.getChannelData(1), sr = opt.rate, n = Math.round(L * sr);
  const from = Math.round(t0 * sr) + (opt.once ? 0 : n), m = opt.once ? Math.min(a.length - from, n + TAIL * sr) : n, out = new Float32Array(m * 2);
  for (let i = 0; i < m; i++) { out[2 * i] = a[from + i] || 0; out[2 * i + 1] = b[from + i] || 0; }
  return { ...info, errors: [], audio: out, L, warn: errs };
}

mkdirSync(opt.out, { recursive: true });
for (const f of opt.songs) {
  const text = readFileSync(f, 'utf8'), c = checkSong(text);
  for (const n of c.notes || []) console.log('  note: ' + n);
  if (c.errors.length) { console.log('WON\'T PLAY ' + f, c.errors); process.exitCode = 1; continue; }
  for (const cut of opt.cuts.length ? opt.cuts : [{ name: '', order: null }]) {
    const t = Date.now(), r = await render(text, cut.order), name = slug(basename(f)) + (cut.name ? '-' + cut.name : '') + (opt.stem ? '-' + opt.stem : '');
    if (r.errors.length) { console.log('FAILED ' + name, r.errors); process.exitCode = 1; continue; }
    if (process.env.DEBUG) for (const e of r.warn) console.log('  page: ' + e);
    writeFileSync(join(opt.out, name + '.wav'), wav24(r.audio, opt.rate));
    console.log(`made ${name}: ${(r.audio.length / 2 / opt.rate).toFixed(1)} s, ${r.bpm} bpm ${r.num}/${r.den} in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
}
process.exit();
