// Cadence 808, Perform: four things to do to the beat while it plays (stutter, tape stop, filter, drop the beat out), and a recorder that keeps
// the jam to save as audio or video. kit808.js shows it in place of the pads. Everything the music goes through sits between the master and its
// compressor only while Perform is open; the pads' own way out is never touched.
(() => {
'use strict';
const C = window.cadenceCore, ctx = C.ctx, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'), wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- the sound, sample by sample. Times are in frames of the audio clock
function dsp() {
  const N = 1 << 19, M = N - 1; // eleven seconds at 48 kHz: more than any slice, any slowing tape and a slow phone's delay together
  class Perform extends AudioWorkletProcessor {
    constructor() {
      super(); const two = n => [new Float32Array(n), new Float32Array(n)];
      this.f = -1; this.a = two(N); this.b = two(N); // a: what came in. b: the same after the stutter, for the tape to read
      this.X = Math.round(sampleRate * .003); this.st = null; this.sm = 0; this.tp = null; this.tm = 0; this.pos = 0;
      this.x = 0; this.want = 0; this.wet = 0; this.z = [new Float64Array(8), new Float64Array(8)]; this.c = null;
      this.port.onmessage = e => { const m = e.data;
        if (m.k == 'stutter') { this.st = { g: m.g, L: m.L, off: Infinity, s: [new Float32Array(m.max), new Float32Array(m.max)], n: 0 }; }
        else if (m.k == 'slice' && this.st) this.st.L = m.L;
        else if (m.k == 'tape') { this.tp = { at: m.at, dur: m.dur, off: Infinity }; this.pos = -1; }
        else if (m.k == 'filter') this.want = m.x;
        else if (m.k == 'off') { const e = m.w == 'tape' ? this.tp : this.st; if (e) e.off = m.at; }
        else if (m.k == 'clear') { this.st = this.tp = null; this.want = 0; } };
    }
    process(ins, outs) {
      const I = ins[0], O = outs[0], n = O[0].length, sr = sampleRate, X = this.X; let i = 0;
      // count our own frames: Chrome can hand two blocks the same currentFrame. A real gap (the sound was paused or unplugged) is caught up
      if (this.f < 0 || Math.abs(currentFrame - this.f) > 1024) this.f = currentFrame; const f0 = this.f; this.f += n;
      const inL = I[0], inR = I[1] || I[0];
      for (let j = 0; j < n; j++) { this.a[0][f0 + j & M] = inL ? inL[j] : 0; this.a[1][f0 + j & M] = inR ? inR[j] : 0; }
      // the slice is copied out as it comes in, so holding on for minutes keeps it
      const s = this.st; if (s) { const end = Math.min(s.s[0].length, f0 + n - s.g); for (let q = s.n; q < end; q++) for (let c = 0; c < 2; c++) s.s[c][q] = this.a[c][s.g + q & M]; if (end > s.n) s.n = end; }
      for (i = 0; i < n; i++) {
        const f = f0 + i; let L = this.a[0][f & M], R = this.a[1][f & M];
        // stutter: the slice goes round in place of the music, which runs on underneath, so it is still on the beat when it comes back
        if (s) { const q = f - s.g, on = q >= s.L && f < s.off; this.sm += Math.max(-1 / X, Math.min(1 / X, (on ? 1 : 0) - this.sm));
          if (this.sm > 0 && q >= 0) { const r = q % s.L; let a = s.s[0][r], b = s.s[1][r]; if (r < X && q >= s.L) { const w = r / X; a = a * w + s.s[0][s.L + r] * (1 - w); b = b * w + s.s[1][s.L + r] * (1 - w); } L += (a - L) * this.sm; R += (b - R) * this.sm; }
          else if (f >= s.off) this.st = null; }
        this.b[0][f & M] = L; this.b[1][f & M] = R;
        // tape stop: the reading head slows to nothing
        const t = this.tp; if (t && f >= t.at) { if (this.pos < 0) this.pos = f - 3; // three samples back, so there is always something after it to read between
          const on = f < t.off; this.tm += Math.max(-1 / X, Math.min(1 / X, (on ? 1 : 0) - this.tm)); const v = Math.max(0, 1 - (f - t.at) / t.dur), k = Math.floor(this.pos), w = this.pos - k, g = Math.min(1, v * 9), rd = B => { const a = B[k - 1 & M], b = B[k & M], c = B[k + 1 & M], d = B[k + 2 & M]; return (((d - a + 3 * (b - c)) * .5 * w + a - 2.5 * b + 2 * c - .5 * d) * w + (c - a) * .5) * w + b; }; const a = rd(this.b[0]), b = rd(this.b[1]); L += (a * g - L) * this.tm; R += (b * g - R) * this.tm; this.pos += v; if (!on && this.tm <= 0) { this.tp = null; this.tm = 0; } }
        // filter: four poles, darker to the left, thinner to the right
        this.x += (this.want - this.x) * (1 - Math.exp(-1 / (sr * .018))); const ax = Math.abs(this.want) > .001 || Math.abs(this.x) > .02 ? 1 : 0; this.wet += Math.max(-1 / X, Math.min(1 / X, ax - this.wet));
        if (this.wet > 0) { if (!this.c || !(f & 15)) { const lo = Math.min(sr * .45, 18000 * Math.pow(2, Math.min(0, this.x) * 7.2)), hi = 18 * Math.pow(2, Math.max(0, this.x) * 7.4), T = (h, d) => { const g = Math.tan(Math.PI * h / sr), a = 1 / (1 + g * (g + d)); return [g, d, a]; }; this.c = [T(lo, 1.3), T(lo, .5), T(hi, 1.3), T(hi, .5)]; }
          const run = (x, z) => { let y = x; for (let q = 0; q < 4; q++) { const [g, d, a] = this.c[q], e = q * 2, v1 = a * (z[e] + g * (y - z[e + 1])), v2 = z[e + 1] + g * v1; z[e] = 2 * v1 - z[e]; z[e + 1] = 2 * v2 - z[e + 1]; y = q < 2 ? v2 : y - d * v1 - v2; } return y; };
          L += (run(L, this.z[0]) - L) * this.wet; R += (run(R, this.z[1]) - R) * this.wet; } else if (this.c) { this.c = null; this.z[0].fill(0); this.z[1].fill(0); this.x = 0; }
        O[0][i] = L; if (O[1]) O[1][i] = R;
      }
      return true;
    }
  }
  registerProcessor('cadence-perform', Perform);
  // the recorder hands over a tenth of a second at a time, as 16 bit numbers at half level so nothing loud is cut off
  class Jam extends AudioWorkletProcessor {
    constructor() { super(); this.on = false; this.n = 0; this.new(); this.port.onmessage = e => { if (e.data == 'on') { this.n = 0; this.on = true; this.t = -1; } else if (this.on) { this.on = false; this.send(); this.port.postMessage(null); } }; }
    new() { this.b = new Int16Array(8192); }
    send() { if (this.n) this.port.postMessage([this.t, this.b.subarray(0, this.n * 2)]); this.new(); this.n = 0; }
    process(ins) { const I = ins[0]; if (!this.on) return true; if (this.t < 0) this.t = currentFrame; const L = I[0], R = I[1] || L; for (let i = 0; i < 128; i++) { const o = this.n * 2, k = x => Math.max(-32768, Math.min(32767, Math.round(x * 16383))); this.b[o] = L ? k(L[i]) : 0; this.b[o + 1] = R ? k(R[i]) : 0; if (++this.n == 4096) this.send(); } return true; }
  }
  registerProcessor('cadence-jam', Jam);
}
let fx = null, jam = null, making = null, plugged = false, gates = {};
const can = () => !!(window.AudioWorkletNode && ctx.audioWorklet);
function make() { return making = making || (async () => { const u = URL.createObjectURL(new Blob([`(${dsp})()`], { type: 'text/javascript' })); try { await ctx.audioWorklet.addModule(u); } finally { URL.revokeObjectURL(u); }
  const o = { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' }; fx = new AudioWorkletNode(ctx, 'cadence-perform', o); jam = new AudioWorkletNode(ctx, 'cadence-jam', o);
  const quiet = ctx.createGain(); quiet.gain.value = 0; jam.connect(quiet); quiet.connect(ctx.destination); })().catch(e => { making = null; throw e; }); }
const BEAT = ['drums', 'bass'];
function plug(on) { // master > fx > comp, and a gate on the drums and the bass, on their way to the mix and to the room
  if (on == plugged || !fx) return; plugged = on;
  if (on) { master.connect(fx); fx.connect(comp); master.disconnect(comp); lim.connect(jam);
    for (const k of BEAT) { const g = gates[k] = [ctx.createGain(), ctx.createGain()], s = RSEND.get(bus[k]); bus[k].connect(g[0]); g[0].connect(FXN[k].flt); bus[k].disconnect(FXN[k].flt); s.connect(g[1]); g[1].connect(vsend); s.disconnect(vsend); for (const x of g) { x.channelCount = 2; x.channelCountMode = 'explicit'; } } }
  else { fx.port.postMessage({ k: 'clear' }); master.connect(comp); master.disconnect(fx); fx.disconnect(comp); lim.disconnect(jam);
    for (const k of BEAT) { const g = gates[k], s = RSEND.get(bus[k]); bus[k].connect(FXN[k].flt); bus[k].disconnect(g[0]); g[0].disconnect(); s.connect(vsend); s.disconnect(g[1]); g[1].disconnect(); } }
}

// ---------- in time. You press with what you hear, which left the app a moment ago, so a stutter takes the slice you heard
const late = () => Math.min(.45, opt.lag()), EARLY = .006; // EARLY: come back a hair before the beat, so its attack is whole
const next = (t, q) => { const b = C.beat() * q; return C.playing() ? t0 + Math.ceil((t - t0) / b - 1e-6) * b : t; }, fr = t => Math.round(t * ctx.sampleRate);
const CUT = [1, .5, .25, .125], held = {}; // what is on: {t: pressed, off: when it lets go}
const log = (k, v) => { if (J) J.log.push([ctx.currentTime, k, v]); };
function lit(k, on, v) { const e = box && box.querySelector(`[data-fx="${k}"]`); if (e) { e.classList.toggle('hit', on); e.style.setProperty('--at', v == null ? .5 : v); } log(k, on ? v == null ? 1 : v : null); }
function press(k, v) { // v: 0 to 1, how far along the button you are
  if (!fx || !plugged) return; C.unlock(); if (tip) { tip = false; say(''); } const now = ctx.currentTime, h = held[k]; if (h) clearTimeout(h.tm); held[k] = { t: now, v };
  if (k == 'stutter') { const q = CUT[slot(v)], L = q * C.beat(), top = C.beat() * 1; let g = next(now - late() + .07 - L, q); // the slice that is sounding, or the next one if you are just early
    if (!C.playing()) g = now - L; held[k].g = g; held[k].L = L; held[k].q = slot(v); fx.port.postMessage({ k, g: fr(g - EARLY), L: fr(L), max: fr(top) + 512 }); }
  else if (k == 'tape') fx.port.postMessage({ k, at: fr(now), dur: fr(C.beat() * 1.5) });
  else if (k == 'filter') fx.port.postMessage({ k, x: knob(v) });
  else for (const b of BEAT) for (const g of gates[b]) { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, .004); }
  lit(k, true, v);
}
const slot = v => Math.max(0, Math.min(3, Math.floor(v * 4))), knob = v => { const x = v * 2 - 1; return Math.abs(x) < .08 ? 0 : (x - Math.sign(x) * .08) / .92; };
function slide(k, v) { const h = held[k]; if (!h || h.off) return; h.v = v; if (k == 'filter') fx.port.postMessage({ k, x: knob(v) }); else if (k == 'stutter' && slot(v) != h.q) { h.q = slot(v); h.L = CUT[h.q] * C.beat(); fx.port.postMessage({ k: 'slice', L: fr(h.L) }); } else if (k == 'tape' || k == 'drop') return; lit(k, true, v); }
function release(k) { // let go and it comes back in time. A quick tap still does something worth hearing
  const h = held[k]; if (!h || h.off) return; const now = ctx.currentTime; let at = now;
  if (k == 'stutter') at = next(Math.max(now + .01, h.g + h.L * 3), .25); else if (k != 'filter') at = next(Math.max(now + .015, h.t + C.beat() * .75), .5); h.off = at;
  if (k == 'filter') fx.port.postMessage({ k, x: 0 }); else if (k == 'drop') { for (const b of BEAT) for (const g of gates[b]) { g.gain.setValueAtTime(0, Math.max(now + .001, at - EARLY - .004)); g.gain.linearRampToValueAtTime(1, at - EARLY + .001); } } else fx.port.postMessage({ k: 'off', w: k, at: fr(at - EARLY) });
  h.tm = setTimeout(() => { if (held[k] === h) { delete held[k]; lit(k, false); } }, Math.max(0, (at - now) * 1000));
}
function letGo() { for (const k of Object.keys(held)) { clearTimeout(held[k].tm); delete held[k]; lit(k, false); } if (fx) fx.port.postMessage({ k: 'clear' }); const now = ctx.currentTime; if (plugged) for (const k of BEAT) for (const g of gates[k]) { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(1, now, .004); } }

// ---------- the recorder
const MOST = 300; // seconds: about 60 MB on the phone
let J = null, last = null; // J: the jam being recorded. last: the one to save {pcm, n, sr, secs, log, title...}
async function record() {
  if (J) return finish(); if (!plugged) return; const was = C.playing(); if (!was) await opt.play(); if (!C.playing() || !plugged || J) return;
  const s = C.song(), me = J = { parts: [], log: [], from: was ? next(ctx.currentTime, 1) : t0, title: opt.title(), sub: s.num + '/' + s.den + ' · ' + s.bpm + ' bpm', beat: C.beat() };
  for (const k in held) if (!held[k].off) me.log.push([ctx.currentTime, k, held[k].v ?? 1]);
  me.end = new Promise(r => { jam.port.onmessage = e => { if (e.data) me.parts.push(e.data); else r(); }; }); jam.port.postMessage('on'); C.awake('jam', true); drawRec();
  me.iv = setInterval(() => { if (J != me) return; const t = ctx.currentTime - me.from; drawRec(); if (t > MOST || !C.playing() && !me.over) finish(); }, 200);
}
async function finish(quick) { // the music stops with it, and its last echoes are kept
  const me = J; if (!me || me.over) return; me.over = true; const at = ctx.currentTime; letGo(); C.stop(); drawRec(); if (!quick) await wait(1100); jam.port.postMessage('off'); await Promise.race([me.end, wait(1500)]);
  clearInterval(me.iv); C.awake('jam', false); J = null; jam.port.onmessage = null; const sr = ctx.sampleRate, all = me.parts.reduce((a, p) => a + p[1].length / 2, 0), cut = me.parts.length ? Math.max(0, fr(me.from - .004) + LAG() - me.parts[0][0]) : 0, n = all - cut;
  if (n < sr * .4) { say('Too short to keep.'); draw(); return; }
  const pcm = new Int16Array(n * 2); let o = -cut * 2; for (const [, b] of me.parts) { const skip = Math.max(0, -o); if (skip < b.length) pcm.set(b.subarray(skip), o + skip); o += b.length; }
  let pk = 1; for (let i = 0; i < pcm.length; i++) { const a = Math.abs(pcm[i]); if (a > pk) pk = a; } const g = pk < 200 ? 1 : Math.min(2, 32000 / pk), F = Math.min(n, Math.round(sr * .25)); for (let i = 0; i < pcm.length; i++) { const e = n - (i >> 1); pcm[i] = pcm[i] * g * (e < F ? e / F : 1); }
  last = { pcm, n, sr, secs: n / sr, log: me.log.map(([t, k, v]) => [Math.max(0, t - me.from), k, v]), title: me.title, sub: me.sub, beat: me.beat, stopAt: at - me.from }; made = null; say(''); draw();
}
const LAG = () => Math.round(.012 * ctx.sampleRate); // the compressor and the limiter each look 6 ms ahead

// ---------- hear it, save it
let src = null, busy = null, made = null;
function buffer() { const b = ctx.createBuffer(2, last.n, last.sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < last.n; i++) d[i] = last.pcm[i * 2 + c] / 32768; } return b; }
function hush() { if (!src) return; const s = src; src = null; s.onended = null; try { s.stop(); } catch (e) { /* over already */ } s.disconnect(); mark(); }
function listen(to, when) { hush(); C.unlock(); const s = src = ctx.createBufferSource(); s.buffer = buffer(); s.connect(ctx.destination); if (to) s.connect(to); s.onended = () => { if (src === s) { src = null; mark(); } }; s.start(when || 0); mark(); return s; }
const fileName = x => 'cadence-jam-' + (last.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || '808') + '.' + x;
function done(blob, ext) { if (made) URL.revokeObjectURL(made.url); made = { blob, fn: fileName(ext), url: URL.createObjectURL(blob) }; saveBlob(blob, made.url, made.fn); }
async function audio() {
  if (busy) return; hush(); const me = busy = { k: 'audio' }, J = last; mark(); let out;
  try { const lj = await loadLame(), enc = new lj.Mp3Encoder(2, J.sr, 192), B = 1152, l = new Int16Array(B), r = new Int16Array(B); out = [];
    for (let i = 0; i < J.n; i += B) { const m = Math.min(B, J.n - i); for (let q = 0; q < m; q++) { l[q] = J.pcm[(i + q) * 2]; r[q] = J.pcm[(i + q) * 2 + 1]; } const e = enc.encodeBuffer(l.subarray(0, m), r.subarray(0, m)); if (e.length) out.push(e); if (i % (B * 200) == 0) { say('Making the audio… ' + Math.round(i / J.n * 100) + '%'); await wait(0); if (busy != me) return; } }
    const e = enc.flush(); if (e.length) out.push(e); done(new Blob(out, { type: 'audio/mpeg' }), 'mp3');
  } catch (e) { if (busy != me) return; const L = new Float32Array(J.n), R = new Float32Array(J.n); for (let i = 0; i < J.n; i++) { L[i] = J.pcm[i * 2] / 32768; R[i] = J.pcm[i * 2 + 1] / 32768; } done(wavOf(L, R, J.sr), 'wav'); } // offline before the MP3 maker was ever fetched
  busy = null; saved();
}
const canFilm = () => !!(rec && window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
async function film() { // it plays back once while the picture is recorded, upright for a phone
  if (busy) return; if (!canFilm()) { say('This browser can\'t make video. Save the audio.'); return; } hush(); C.unlock(); const me = busy = { k: 'video' }, J = last, no = t => { busy = null; hush(); C.awake('film', false); clearInterval(me.iv); if (me.cv) me.cv.remove(); say(t); mark(); };
  const cv = me.cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; cv.className = 'k8film'; cv.setAttribute('aria-label', 'Video preview'); const g = cv.getContext('2d'); if (!g) return no('This browser can\'t make video. Save the audio.');
  mark(); try { await document.fonts.load('60px "Rubik Distressed"'); } catch (e) { /* plain letters will do */ } if (busy != me) return; const P = peaks(J); picture(g, J, P, 0); const c = box.querySelector('.k8jam'); if (c) c.prepend(cv);
  const vs = cv.captureStream(30), dest = ctx.createMediaStreamDestination(), type = VTYPES.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }); let r; const ch = [];
  try { r = new MediaRecorder(new MediaStream([...vs.getVideoTracks(), ...dest.stream.getAudioTracks()]), Object.assign({ videoBitsPerSecond: 4e6 }, type ? { mimeType: type } : {})); } catch (e) { return no('This browser can\'t make video. Save the audio.'); }
  C.awake('film', true); r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); }; const over = new Promise(z => { r.onstop = z; r.onerror = () => { me.bad = true; z(); }; }), up = new Promise(z => { r.onstart = z; setTimeout(z, 600); });
  try { r.start(1000); } catch (e) { return no('This browser can\'t make video. Save the audio.'); } await up; if (busy == me) { const at = ctx.currentTime + .1; listen(dest, at); src.onended = null; const total = J.secs + .1;
    await new Promise(z => { const step = () => { const t = ctx.currentTime - at; if (busy != me || document.hidden) { me.bad = me.bad || (busy == me ? 'hid' : true); clearInterval(me.iv); return z(); } picture(g, J, P, Math.max(0, t)); if (t >= total) { clearInterval(me.iv); return z(); } say('Making the video… ' + Math.ceil(total - t) + ' s left'); }; me.iv = setInterval(step, 1000 / 30); step(); }); }
  try { r.stop(); } catch (e) { /* stopped by itself */ } await Promise.race([over, wait(4000)]); for (const t of vs.getTracks()) t.stop(); C.awake('film', false); if (busy != me) { cv.remove(); return; }
  if (me.bad == 'hid') return no('Keep this screen open while the video is made.'); if (me.bad || ch.reduce((a, b) => a + b.size, 0) < 4000) return no('The video didn\'t work here. Save the audio.');
  const mt = (r.mimeType || type || 'video/webm').split(';')[0]; done(new Blob(ch, { type: mt }), mt.includes('mp4') ? 'mp4' : 'webm'); hush(); cv.remove(); busy = null; saved();
}
function saved() { say('Saved ' + made.fn + '.'); mark(); }

// ---------- the picture: a matchbox standing up, the sound along the middle and the four buttons as you pressed them
function peaks(J) { const w = Math.round(J.sr / 30), a = []; for (let i = 0; i < J.n; i += w) { let p = 0; for (let q = i; q < Math.min(J.n, i + w); q += 3) p = Math.max(p, Math.abs(J.pcm[q * 2])); a.push(p / 32768); } return a; }
function picture(g, J, P, t) {
  const W = 720, H = 1280, bone = '#f5dbae', gold = '#d9a23b', red = '#c0402b', teal = '#8fd0c2', b = t / J.beat, live = t < J.stopAt, k = live ? Math.pow(1 - b % 1, 3) : 0, fit = (s, z, f) => { do g.font = z-- + f; while (z > 20 && g.measureText(s).width > W - 130); };
  g.fillStyle = '#012a28'; g.fillRect(0, 0, W, H); g.fillStyle = '#013c39'; g.fillRect(28, 28, W - 56, H - 56); g.strokeStyle = gold; g.lineWidth = 4; g.strokeRect(40, 40, W - 80, H - 80);
  const glow = g.createRadialGradient(W / 2, 560, 0, W / 2, 560, 330); glow.addColorStop(0, `rgba(217,162,59,${.12 + .3 * k})`); glow.addColorStop(1, 'rgba(217,162,59,0)'); g.fillStyle = glow; g.fillRect(44, 230, W - 88, 660);
  g.textAlign = 'center'; g.fillStyle = bone; fit(J.title, 76, 'px "Rubik Distressed","Archivo Narrow",sans-serif'); g.fillText(J.title, W / 2, 160); g.fillStyle = teal; g.font = '600 30px "Archivo Narrow",system-ui,sans-serif'; g.fillText(J.sub, W / 2, 210);
  const on = {}; for (const [at, w, v] of J.log) { if (at > t) break; on[w] = v; }
  const i = Math.floor(t * 30), n = 41, half = (n - 1) / 2; for (let q = 0; q < n; q++) { const p = P[i + q - half] || 0, h = Math.max(5, p * 420 * (q == half ? 1.1 : 1)), x = 74 + q * (W - 148) / (n - 1); g.fillStyle = q == half ? red : q < half ? gold : bone; g.globalAlpha = q == half ? 1 : 1 - Math.abs(q - half) / half * .65; g.fillRect(x - 5, 560 - h / 2, 10, h); } g.globalAlpha = 1;
  FX.forEach(([w, name], j) => { const x = 66 + j % 2 * 300, y = 880 + (j >> 1) * 146, v = on[w], hit = v != null; g.fillStyle = hit ? gold : '#022f2d'; g.fillRect(x, y, 288, 132); g.strokeStyle = hit ? bone : gold; g.lineWidth = 3; g.strokeRect(x, y, 288, 132); if (hit && (w == 'filter' || w == 'stutter')) { g.fillStyle = red; g.fillRect(x + 8 + v * 264, y + 4, 8, 124); } g.fillStyle = hit ? '#012a28' : bone; g.font = '700 36px "Archivo Narrow",system-ui,sans-serif'; g.fillText(name, x + 144, y + 79); });
  g.fillStyle = teal; g.font = '600 24px "Archivo Narrow",system-ui,sans-serif'; g.fillText('Made in Cadence', W / 2, 1216); g.textAlign = 'left';
}

// ---------- the screen
const FX = [['stutter', 'Stutter'], ['filter', 'Filter'], ['tape', 'Tape stop'], ['drop', 'Drop the beat']];
const ART = { stutter: '<path d="M12 6v28M112 6v28M162 6v28M212 10v20M237 10v20M262 10v20M287 10v20M306 13v14M318 13v14M330 13v14M342 13v14M354 13v14M366 13v14M378 13v14M390 13v14"/>', filter: '<path d="M6 34C70 34 120 6 200 6S330 34 394 34" /><path d="M200 2v36" stroke-dasharray="4 5"/>' };
let box = null, opt = null, tip = false, tipped = false;
const say = t => { if (opt) opt.say(t); };
function draw() {
  if (!box) return; const c = !!last && !J; box.parentNode.classList.toggle('jammed', c); if (c) return card();
  box.innerHTML = `<div class="k8perf">${FX.map(([k, n]) => `<button class="k8pad f-${k}" data-fx="${k}"><i></i>${ART[k] ? `<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">${ART[k]}</svg>` : ''}<b>${n}</b></button>`).join('')}</div>`;
  for (const e of box.querySelectorAll('[data-fx]')) hold(e, e.dataset.fx); drawRec();
}
function hold(e, k) {
  const wide = k == 'stutter' || k == 'filter', v = ev => { if (!wide) return null; const r = e.getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); }; let id = null, key = k == 'filter' ? .25 : .4;
  e.onpointerdown = ev => { if (ev.button || id != null) return; ev.preventDefault(); id = ev.pointerId; try { e.setPointerCapture(id); } catch (x) { /* gone already */ } press(k, v(ev)); };
  e.onpointermove = ev => { if (ev.pointerId === id && wide) slide(k, v(ev)); }; e.onpointerup = e.onpointercancel = e.onlostpointercapture = ev => { if (ev.pointerId === id) { id = null; release(k); } }; e.oncontextmenu = ev => ev.preventDefault();
  e.onkeydown = ev => { const d = { ArrowLeft: -.125, ArrowRight: .125 }[ev.key]; if (d && wide) { ev.preventDefault(); key = Math.max(0, Math.min(.99, key + d)); slide(k, key); } else if ((ev.key == ' ' || ev.key == 'Enter') && !ev.repeat) { ev.preventDefault(); press(k, wide ? key : null); } }; e.onkeyup = ev => { if (ev.key == ' ' || ev.key == 'Enter') { ev.preventDefault(); release(k); } }; e.onblur = () => { if (id == null) release(k); };
}
function card() {
  box.innerHTML = `<div class="k8card k8jam"><p>Your jam <small>${clock(last.secs)}</small></p><div class="tools"><button class="btn red" data-j="audio">Save audio</button><button class="btn mus" data-j="video"${canFilm() ? '' : ' hidden'}>Save video</button><button class="btn" data-j="hear"></button><button class="btn" data-j="share" hidden>Share</button><button class="btn" data-j="again">Jam again</button></div></div>`;
  const on = (k, f) => { box.querySelector(`[data-j="${k}"]`).onclick = f; }; on('audio', audio); on('video', () => busy ? stopAll('Stopped. Nothing was saved.') : film()); on('hear', () => { say(''); src ? hush() : listen(); });
  on('share', () => navigator.share({ files: [share()], title: made.fn }).catch(() => {})); on('again', () => { stopAll(''); last = made = null; draw(); opt.play(); }); mark(); drawRec();
}
function stopAll(t) { const c = busy && busy.cv; if (busy) clearInterval(busy.iv); busy = null; hush(); C.awake('film', false); if (c) c.remove(); if (t != null) say(t); mark(); }
const share = () => { try { const f = new File([made.blob], made.fn, { type: made.blob.type }); return navigator.canShare && navigator.canShare({ files: [f] }) ? f : null; } catch (e) { return null; } };
function mark() { const q = k => box && box.querySelector(`[data-j="${k}"]`); if (!q('hear')) return; q('hear').textContent = src && !busy ? 'Stop' : 'Listen'; q('audio').disabled = q('hear').disabled = !!busy; q('video').disabled = !!busy && busy.k == 'audio'; q('video').textContent = busy && busy.k == 'video' ? 'Stop' : 'Save video'; q('share').hidden = !made || !!busy || !share(); }
function drawRec() { const b = opt && opt.rec(); if (!b) return; const t = J ? Math.max(0, ctx.currentTime - J.from) : 0, s = J ? clock(t) : 'Record'; b.classList.toggle('on', !!J); b.setAttribute('aria-pressed', !!J); b.setAttribute('aria-label', J ? 'Stop recording' : 'Record your jam'); b.disabled = !!(J && J.over); if (b.lastChild.textContent != s) b.lastChild.textContent = s; }
document.addEventListener('visibilitychange', () => { if (document.hidden && box) { letGo(); if (J) finish(true); } });
addEventListener('blur', () => { if (box) for (const k in held) release(k); });
// kit808.js: open(where to draw, {say, play, title, rec}). It resolves false where the browser can't do it
async function open(el, o) { letGo(); box = el; opt = o; if (!can()) { say('Perform needs a newer browser.'); return false; } draw(); try { await make(); } catch (e) { say('Perform couldn\'t start here.'); return false; } if (box !== el) return false; plug(true); return true; }
function hint() { if (box && !tipped) { tipped = tip = true; say('Hold a button. Slide along the top two.'); } }
function close() { if (!box) return; stopAll(null); if (J) finish(true); letGo(); plug(false); box.parentNode.classList.remove('jammed'); box = opt = null; } // a jam that wasn't saved is still there when you come back
window.cadencePerform808 = { open, close, record, hint, busy: () => !!J, state: () => ({ held: Object.keys(held), rec: !!J, last, made, plugged, making: busy && busy.k }), dsp };
})();
