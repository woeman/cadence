// Cadence 808: Flip. Record anything and it is cut across eight pads and thrown over an 808 beat: tuned to the beat, dirtied, and played as a
// chopped-up part you can take over. kit808.js opens it as a tab. The recorder and the sound itself (u0) are in js/sampler.js (FLIP).
// The chops are an ordinary sliced sound on the lead track, so what you make opens in the Studio like any other beat.
(() => {
'use strict';
const C = window.cadenceCore, M = window.cadence808, X = C.flip, { STYLES, BEATS } = window.cadenceBeats808, KEY = 'cadence.flip', N = 8, VOL = .8;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, dup = o => JSON.parse(JSON.stringify(o));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), r3 = x => Math.round(x * 1000) / 1000, S = () => C.song();

// ---------- choices, kept on this phone. pit: semitones. flt: left of 0 dark, right of 0 thin. back: backwards. src: each style's beat
const O = { seed: 1, pit: null, flt: 0, back: false, src: Object.fromEntries(Object.keys(STYLES).map(k => [k, BEATS.find(b => b.st == k).id])) };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && typeof j == 'object') { if (Number.isInteger(j.seed)) O.seed = j.seed; if (Number.isInteger(j.pit) && Math.abs(j.pit) <= 12) O.pit = j.pit; if (typeof j.flt == 'number' && Math.abs(j.flt) <= .7) O.flt = j.flt; O.back = j.back === true; for (const k in O.src) if (j.src && BEATS.some(b => b.id == j.src[k] && b.st == k)) O.src[k] = j.src[k]; } } catch (e) { /* start fresh */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) { /* no room: it still plays */ } };
let el = null, st = 'kay', A = null, ask = 0, raf = 0, rec = false, hold = 0, holdT = 0, last = -1, ring = null, reT = 0; // A: what was heard in the recording: {x, sr, cuts, low}
const $ = q => el && el.querySelector(q), say = t => { const m = $('#f8Msg'); if (m) m.textContent = t; }, beat = () => BEATS.find(b => b.id == O.src[st]) || BEATS.find(b => b.st == st);
const pit = () => O.pit ?? (A && A.low ? 0 : -3); // a voice or a noise sits a little lower than life to begin with

// ---------- listening: where each sound in the recording starts
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l, h = l >> 1; for (let k = 0; k < h; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += l) { const q = i + h, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[i] - x; im[q] = im[i] - y; re[i] += x; im[i] += y; } } } }
const peakOf = (x, a, b) => { let p = 0; for (let i = Math.max(0, a); i < Math.min(b, x.length); i++) { const v = Math.abs(x[i]); if (v > p) p = v; } return p; };
const rms = (x, a, b) => { let e = 0; a = Math.max(0, a); b = Math.min(b, x.length); for (let i = a; i < b; i++) e += x[i] * x[i]; return Math.sqrt(e / Math.max(1, b - a)); };
function highpass(x, hz, sr) { const k = Math.exp(-2 * Math.PI * hz / sr), y = new Float32Array(x.length); let a = 0, b = 0, p = 0, q = 0; for (let i = 0; i < x.length; i++) { const v = x[i]; a = k * (a + v - p); p = v; b = k * (b + a - q); q = a; y[i] = b; } return y; }
// how much new sound arrives in each band, a moment at a time: a knock, a new word and a new note sung in one breath all show
function onsets(x, sr) {
  const n = 1024, h = 256, T = Math.max(0, Math.floor((x.length - n) / h)), F = new Float32Array(T), win = Float32Array.from({ length: n }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / n)), edge = []; for (let f = 80; f < Math.min(9000, sr / 2); f *= 1.19) edge.push(Math.max(edge.length ? edge[edge.length - 1] + 1 : 1, Math.round(f * n / sr)));
  const past = [], top = peakOf(x, 0, x.length) || 1, re = new Float32Array(n), im = new Float32Array(n);
  for (let t = 0; t < T; t++) { for (let i = 0; i < n; i++) { re[i] = x[t * h + i] / top * win[i]; im[i] = 0; } fft(re, im); const B = new Float32Array(edge.length - 1); for (let b = 0; b < B.length; b++) { let e = 0; for (let k = edge[b]; k < edge[b + 1]; k++) e += re[k] * re[k] + im[k] * im[k]; B[b] = Math.log1p(Math.sqrt(e) * .6); }
    const was = t > 2 && Float32Array.from(B, (_, b) => { let m = 0; for (let k = Math.max(0, t - 8); k <= t - 3; k++) m = Math.max(m, past[k][b]); return m; }); if (was) for (let b = 0; b < B.length; b++) F[t] += Math.max(0, B[b] - Math.max(was[b], b ? was[b - 1] : 0, was[b + 1] || 0)); past.push(B); } // a band's neighbours count as it, so vibrato is not a new note, and nor is each slow swing of a low string
  const max = F.reduce((a, b) => Math.max(a, b), 1e-6), out = [], gap = .11 * sr / h; let at = -1e9;
  for (let t = 1; t < T - 1; t++) { if (F[t] < F[t - 1] || F[t] < F[t + 1]) continue; let m = 0, c = 0; for (let k = Math.max(0, t - 12); k < Math.min(T, t + 12); k++) { m += F[k]; c++; } if (F[t] < max * .16 || F[t] < m / c * 1.7) continue;
    if (t - at < gap) { const o = out[out.length - 1]; if (F[t] > o.f) { o.f = F[t]; o.at = t * h + n / 2; at = t; } continue; } if (t - at < gap * 2 && F[t] < out[out.length - 1].f * .5) continue; out.push({ at: t * h + n / 2, f: F[t] }); at = t; }
  // pull each one back onto its attack
  return out.map(o => { const a = Math.max(0, o.at - Math.floor(.03 * sr)), z = o.at + Math.floor(.05 * sr), p = peakOf(x, a, z), b = peakOf(x, a - Math.floor(.012 * sr), a); let j = a; if (b < p * .3) while (j < z && Math.abs(x[j]) < Math.max(b * 1.3, p * .12)) j++; else j = o.at - Math.floor(.012 * sr); return { at: Math.max(0, j - Math.floor(.002 * sr)), f: o.f }; });
}
// the note a chop is on (a MIDI number), or null for a knock, a hiss or a slide
function noteOf(x, a, z, sr) {
  const f = Math.max(1, Math.round(sr / 11025)), n = Math.floor((z - a) / f), d = new Float32Array(n), s2 = sr / f; for (let i = 0; i < n; i++) { let v = 0; for (let j = 0; j < f; j++) v += x[a + i * f + j] || 0; d[i] = v / f; }
  const pk = peakOf(d, 0, n), go = (W, s3, up) => { const ps = []; for (let i = 0; i + W * 2 + s2 / 30 < n; i += Math.floor(s2 * .02)) { if (peakOf(d, i, i + W) < pk * .25) continue; const m = X.yin(d, i, W, s3); ps.push(m == null ? null : m - up); } return ps; };
  let ps = go(Math.floor(s2 * .03), s2, 0); if (ps.filter(p => p != null && p > 38.5).length < ps.length * .5) ps = go(Math.floor(s2 * .05), s2 * 2, 12); // the second look goes down to a bass guitar's low E
  const ok = ps.filter(p => p != null).sort((p, q) => p - q); if (ok.length < 3) return null; const m = ok[ok.length >> 1]; return ok.filter(p => Math.abs(p - m) < .8).length >= ps.length * .5 ? m : null;
}
function listen(x, sr) { // the recording as eight chops
  x = highpass(x, 32, sr); const w = Math.floor(.01 * sr), P = []; for (let i = 0; i < x.length; i += w) P.push(peakOf(x, i, i + w)); const pk = Math.max(...P, 1e-9), room = P.slice().sort((a, b) => a - b)[Math.floor(P.length * .15)] * 2.2, th = Math.max(pk * .05, room < pk * .4 ? room : 0);
  if (pk < .004) return null; let a = P.findIndex(p => p >= th) * w, z = Math.min(x.length, (P.length - [...P].reverse().findIndex(p => p >= th)) * w + Math.floor(.05 * sr));
  if (z - a > 12 * sr) { let best = 0, at = a; for (let s = a; s + 12 * sr <= z; s += sr / 2) { const e = rms(x, s, s + 12 * sr); if (e > best * 1.1) { best = e; at = s; } } a = Math.floor(at); z = a + 12 * sr; } // a long file: its fullest twelve seconds
  x = x.slice(Math.max(0, a - Math.floor(.003 * sr)), z);
  const end = (p, q) => { q = Math.min(q, p + Math.floor(1.8 * sr)); const top = peakOf(x, p, q); let e = q; while (e - w > p && peakOf(x, e - w, e) < Math.max(top * .05, th)) e -= w; return Math.min(q, e + Math.floor(.02 * sr)); };
  let on = onsets(x, sr).filter(o => o.at > .07 * sr && peakOf(x, o.at, o.at + Math.floor(.12 * sr)) > Math.max(pk * .08, th)); on = on.sort((p, q) => q.f - p.f).slice(0, N - 1).map(o => o.at).sort((p, q) => p - q);
  let cuts = [0, ...on].map((p, i, L) => [p, L[i + 1] ?? x.length]).map(([p, q]) => [p, end(p, q), q]).filter(c => c[1] - c[0] > .035 * sr);
  // too few sounds for eight pads: halve the longest at its quietest place, then fill up with the best ones played at other pitches
  while (cuts.length < N) { let k = -1, len = .8 * sr; cuts.forEach((c, i) => { const l = Math.min(c[2], end(c[0], x.length)) - c[0]; if (l > len) { len = l; k = i; } }); if (k < 0) break; const [p, , q0] = cuts[k], q = Math.min(q0, p + len); let at = p + len / 2, low = 9; for (let i = p + len * .35; i < p + len * .65; i += w) { const e = rms(x, Math.floor(i), Math.floor(i) + w * 2); if (e < low) { low = e; at = i; } } at = Math.floor(at); cuts.splice(k, 1, [p, end(p, at), at], [at, end(at, q), q0]); }
  cuts = cuts.map(([p, q]) => ({ a: p, z: q, m: noteOf(x, p, q, sr), l: rms(x, p, Math.min(q, p + Math.floor(.15 * sr))), up: 0 }));
  const own = cuts.length, by = cuts.slice().sort((p, q) => q.l * (q.z - q.a) - p.l * (p.z - p.a)); for (let i = 0; cuts.length < N; i++) cuts.push({ ...by[i % own], up: [-5, -12, 3, 7, -7, 5, -9][Math.floor(i / own) % 7] });
  const ms = cuts.slice(0, own).map(c => c.m).filter(m => m != null).sort((p, q) => p - q), low = ms.length >= own / 2 && ms[ms.length >> 1] < 50;
  return { x, sr, cuts, own, low };
}

// ---------- making it filthy: each chop tuned into the beat's minor key, levelled, driven, and put through an old sampler's rough resolution
const PENT = [0, 3, 5, 7, 10];
const inKey = m => { let b = 0, d = 9; for (let p = Math.floor(m) - 3; p <= m + 3; p++) if (PENT.includes(((p - STYLES[st].key) % 12 + 12) % 12) && Math.abs(p - m) < d) { d = Math.abs(p - m); b = p; } return b; };
function render() {
  const { x, sr, cuts, low } = A, y = low ? x : highpass(x, 100, sr), out = C.ctx.sampleRate, parts = [], at = []; let n = 0; // the 808 keeps the low end to itself, unless you are the bass
  for (const c of cuts) {
    const up = pit() + c.up, to = c.m == null ? up : inKey(c.m + up) - c.m, rate = Math.pow(2, to / 12) * sr / out, len = Math.min(Math.floor((c.z - c.a) / rate), Math.floor(2 * out)), d = new Float32Array(len), sh = Math.max(1, out / 26040), top = Math.max(1e-4, peakOf(y, c.a, c.z)); let body = 0; for (let i = c.a; i < c.z; i += 1024) body = Math.max(body, rms(y, i, i + 1024));
    const g = Math.min(.5 / Math.max(body, 1e-4), 2.2 / top); let lp = 0, k = -1, v = 0;
    for (let i = 0; i < len; i++) { const q = Math.floor(i / sh); if (q != k) { k = q; const p = O.back ? c.z - 2 - q * sh * rate : c.a + q * sh * rate, j = Math.floor(p), f = p - j, s = ((y[j] || 0) * (1 - f) + (y[j + 1] || 0) * f) * g; v = Math.round((Math.tanh(1.9 * s + .12) - .1194) * 1024) / 1024; } lp += .75 * (v - lp); d[i] = lp; }
    const fi = Math.min(len, Math.floor(out * .002)), fo = Math.min(len, Math.floor(out * .014)); for (let i = 0; i < fi; i++) d[i] *= i / fi; for (let i = 0; i < fo; i++) d[len - 1 - i] *= i / fo;
    let loud = 0; for (let i = 0; i < len; i += 2048) loud = Math.max(loud, rms(d, i, i + 2048)); const gg = Math.min(.42 / Math.max(loud, 1e-4), .95 / Math.max(1e-4, peakOf(d, 0, len))); for (let i = 0; i < len; i++) d[i] *= gg;
    parts.push(d); at.push([n / out, (n + len) / out]); n += len + Math.floor(out * .06);
  }
  const all = new Float32Array(n); parts.forEach((d, i) => all.set(d, Math.round(at[i][0] * out))); X.set(all, at); A.parts = parts;
}

// ---------- the flip: chop patterns for each style, two bars of sixteenths. a to d are four of the pads, - holds one on, . is silence
const CHOPS = {
  kay: ['a-..b--.a..c--..|a-..b--.d-d.c---', '..a-..b-..a-c--.|..a-..b-.d.dc---', 'a--b--..c-..a--.|a--b--..d-ddc--.', '....a-b-..c--...|....a-b-..d-.dd.', 'a-..a-..b---..c-|..a-..a-d---....'],
  ukg: ['a..b..a...b.c-..|a..b..a.d.d.c-..', '..a...a.b-..a.c.|..a...a.b-..dd.d', 'a.a...b-..a...c-|a.a...b-..d..dd.', '...a-.b...a..c-.|...a-.b..dd..c-.', 'a-.b..c...a-.b..|a-.b..c.....d.d.'],
  mem: ['a---b-..a---c-..|a---b-..d-d-c---', 'a-a-a-b---..c---|a-a-a-b---..d-dd', 'a------.b---a---|c------.b---dddd', '..a-..a-b---..c-|..a-..a-d---....', 'a---....a-b-c---|a---....d-d-d---'],
  dnb: ['a-------........|b-------........', 'a-----b---------|......c---------', 'a---------..b---|........c-------', '..a-------------|..b-----..d-----', 'a-----------....|....b-----c-----'],
  sad: ['a---b---c-------|a---b---d-------', 'a-----b---..c---|a-----b-----d---', 'a-------b---....|c-------..d-....', '..a---b---......|..a---c---d-....', 'a---..b---c-----|a---..d---......'],
  ram: ['a-----b---------|......c---------', 'a-------..b-----|....c-------....', '..a-----b---....|a-------....c---', 'a---------b-----|......c---d-----', '....a-----b-....|b-------c---....'],
  jaz: ['a--b--..c---....|a--b--..d-----..', '..a-..b---c-....|..a-..b-----....', 'a-----b-c---....|..a---b-----d-..', 'a--b----..c-....|a--b------......', '..a--b--c-----..|..a--b----......'],
  dis: ['a-------....b---|c-------....b-bb', 'a---..a-----b---|a---..a-dddd....', 'a-----a-a-----..|b-----b-c---....', '......a-b-------|......c-dd......', 'a---b---....a-a-|a---b---....cccc'] };
const LEAN = { kay: .02, ukg: .012, mem: .03, dnb: .006, sad: .012, ram: .02, jaz: .026, dis: .018 };
function dice(seed) { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function patterns(num) { // four sections of two bars: the idea, the idea with a new answer, a new start, then a gap or a stutter
  const L = CHOPS[st], R = dice(O.seed), any = a => a[Math.floor(R() * a.length)], T = L[O.seed % L.length].split('|'), ix = A.cuts.map((c, i) => i), loud = ix.slice(0, A.own).sort((p, q) => A.cuts[q].l - A.cuts[p].l), pool = ix.slice().sort(() => R() - .5);
  const a = any(loud.slice(0, 3)), rest = pool.filter(i => i != a), map = { a, b: rest[0], c: rest[1], d: rest[2] }, tail = any(['b-..', 'a-a-', '....', 'c---']), bars = T.map((b, i) => num > 4 ? b + (i ? '....' : tail) : b), end = R() < .5, cut = bars[1].slice(0, -4) + (end ? '....' : 'bbbb');
  return [[bars, map], [bars, { ...map, d: rest[3], c: rest[4] }], [bars, { ...map, a: any(loud.slice(0, 4)), b: rest[5] }], [[bars[0], cut], map]].map(([bs, m]) => bs.flatMap((b, k) => { const out = []; for (let i = 0; i < b.length; i++) { const c = m[b[i]]; if (c == null) continue; let n = 1; while (b[i + n] == '-') n++; const again = i && b[i - 1] == b[i]; out.push({ t: k * num + i / 4, d: r3(n / 4 - .02), p: 60 + c, v: Math.round(b[i] == 'a' ? 98 + R() * 6 : again ? (i % 2 ? 68 : 86) + R() * 6 : 82 + R() * 12), o: r3(LEAN[st] + R() * .018) }); } return out; }));
}
function song() {
  const b = beat(), s = M.song(b, true), P = patterns(b.num); s.sec.forEach((x, i) => { x.name = ''; const n = { piano: [], bass: A.low ? [] : x.notes.bass, lead: P[i % 4] }; x.notes = n; if (!i) for (const k in n) s.lanes[k].notes = n[k]; });
  s.lanes.lead = { ...s.lanes.lead, inst: 'u0', vol: VOL, mute: false }; s.fx.lead = { rev: .06, dly: .08, dt: .75, sc: r3(Math.min(.6, b.pump * .8)), flt: O.flt }; s.label = 'Flip, ' + b.name; return s;
}

// ---------- your taps. While you play, the flip steps aside; what you tap with Loop it on takes its place
const secs = () => { const s = S(); return s.sec ? s.sec.map((x, i) => i == s.cur ? s.lanes.lead : { get notes() { return x.notes.lead; }, set notes(v) { x.notes.lead = v; } }) : [s.lanes.lead]; };
const mine = () => secs().some(x => x.notes.some(n => n.y));
let own = false; const cover = e => e.f == 'n' && e.k == 'lead' && !e.n.y && (own || performance.now() < hold);
const lagB = () => ((window.cadenceKit808 && cadenceKit808.choices.lag) ?? C.outLag()) / C.beat();
function tap(i) {
  C.unlock(); if (!A) return; if (ring) ring.stop(C.ctx.currentTime + .004); const stop = X.tap(i, 88); ring = stop && { stop }; hit(i, 140);
  if (C.playing()) { const fresh = performance.now() >= hold; hold = performance.now() + S().num * C.beat() * 1000; if (fresh && !own) C.cover(cover); clearTimeout(holdT); holdT = setTimeout(() => { if (el && C.lent() && C.playing()) C.cover(cover); }, S().num * C.beat() * 1000 + 20); if (rec) put(i); }
}
function put(i) { // on the nearest sixteenth, keeping half of how early or late you were
  // the four sections share your taps, so they come round again after two bars and not eight
  const s = S(), len = s.bars * s.num, c = A.parts[i].length / C.ctx.sampleRate / C.beat(); let l = C.where().local - lagB(); if (l < -.12) l += len; let q = Math.round(l * 4) / 4; const o = r3(clamp((l - q) * .5, -.12, .12)); q = q >= len ? 0 : Math.max(0, q);
  for (const x of secs()) {
    x.notes = x.notes.filter(n => !(n.y && Math.abs(n.t - q) < .01)); for (const n of x.notes) if (n.y && n.t < q && n.t + n.d > q) n.d = r3(q - n.t - .01); const nx = Math.min(len, ...x.notes.filter(n => n.y && n.t > q).map(n => n.t));
    x.notes.push({ t: q, d: r3(Math.max(.1, Math.min(c, nx - q))), p: 60 + i, v: 92, o, y: 1 }); x.notes.sort((a, b) => a.t - b.t);
  }
  if (!own) { own = true; C.cover(cover); say('Yours now. Flip it again to start over.'); } C.touch();
}

// ---------- the screen
const wave = d => { const n = 36, s = d.length / n; let p = ''; for (let i = 0; i < n; i++) { const h = Math.max(.6, Math.min(12, peakOf(d, Math.floor(i * s), Math.floor((i + 1) * s)) * 12.5)); p += `M${i * 2 + 1} ${(12 - h).toFixed(1)}v${(h * 2).toFixed(1)}`; } return p; };
const drawPads = () => el.querySelectorAll('.f8pad path').forEach((e, i) => e.setAttribute('d', wave(A.parts[i])));
function hit(i, ms) { const e = el && el.querySelector(`[data-c="${i}"]`); if (!e) return; e.classList.add('hit'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('hit'), ms); }
const file = lab => `<label class="btn upl">${lab}<input type="file" accept="audio/*,video/*,.mp4,.m4a,.mp3,.wav,.mov,.aac" id="f8File" hidden></label>`;
function drawEmpty(t) {
  if (!el) return; el.innerHTML = `<div class="f8rec"><canvas id="f8Wave" hidden aria-hidden="true"></canvas><button class="f8go" id="f8Go">${ic('mic')}<b>Record</b></button><p id="f8Say" role="status"></p><div id="f8Up">${file('Use a file')}</div><div class="msg" id="f8Msg" role="status"></div></div>`; state(false); if (t) say(t); wireRec($('#f8Go')); wireFile();
}
function state(on, t) { const b = $('#f8Go'); if (!b) return; b.classList.toggle('live', on); b.querySelector('b').textContent = on ? 'Stop' : 'Record'; $('#f8Wave').hidden = !on; $('#f8Up').hidden = on; $('#f8Say').textContent = t || (on ? 'Listening…' : 'Your bass, your voice, any noise.'); }
function wireRec(b) { b.onpointerdown = X.micTap; b.onclick = () => { if (X.micOn()) return X.micStop(); record(); }; }
function wireFile() { $('#f8File').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 150e6) return say('That file is too big. Trim it to under 150 MB first.'); C.stop(); say('Listening to it…'); got(await f.arrayBuffer(), 0); }; }
function record() {
  C.stop(); say(''); if (A && !$('#f8Go')) drawEmpty(); const me = ++ask, here = () => !!el && me == ask;
  X.mic({ here, max: 12000, canvas: () => $('#f8Wave'), ui: (on, t) => { if (here()) state(on, t); }, fail: t => { if (here()) back(t); }, got });
}
const back = t => { if (A) { draw(); say(t); } else drawEmpty(t); }; // a take that didn't work leaves the last one as it was
async function got(ab, tail) {
  const me = ++ask; let b; try { b = await X.decode(ab); } catch (e) { if (me == ask && el) back('There was no sound in that. Try again.'); return; } if (me != ask || !el) return;
  const n = Math.max(1, b.length - Math.floor((b.duration > tail + .15 ? tail : 0) * b.sampleRate)), x = new Float32Array(n); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / b.numberOfChannels; }
  const a = listen(x, b.sampleRate); if (!a) return back('That was too quiet to hear. Hold the phone closer and try again.');
  A = a; O.pit = null; O.flt = 0; O.back = false; O.seed = 1 + Math.floor(Math.random() * 1e6); keep(); open(true); X.store(A.x, A.sr).then(ok => { if (!ok) say('This phone has no room to keep the recording, so it goes when you close the app.'); });
}
async function open(go) { // the recording is ready: put it over the beat
  const me = ++ask; render(); own = rec = false; hold = 0; C.stop(); C.lend(song()); X.filter(O.flt); C.youDelay(0, .75); C.cover(cover); draw(); if (go) await play(me); else C.loadSong(S());
}
function draw() {
  if (!el || !A) return; const seg = (id, n, a, b, s, v, l, h) => `<label class="dial"><span>${n}<small>${l} <i></i> ${h}</small></span><input type="range" id="${id}" aria-label="${n}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`;
  el.innerHTML = `<div class="k8pads n8 f8pads">${A.cuts.map((c, i) => `<button class="k8pad f8pad" data-c="${i}" aria-label="Chop ${i + 1}"><svg viewBox="0 0 72 24" preserveAspectRatio="none" aria-hidden="true"><path/></svg></button>`).join('')}</div>
  <div class="tools f8tools"><button class="btn red" id="f8Again">${ic('dice')} Flip it again</button><button class="chip${O.back ? ' on' : ''}" id="f8Back" aria-pressed="${O.back}">Backwards</button><button class="btn" id="f8New" aria-label="Record">${ic('mic')} <span>Record</span></button></div>
  <div class="dials">${seg('f8Pit', 'Pitch', -12, 12, 1, pit(), 'Low', 'High')}${seg('f8Flt', 'Filter', -.7, .7, .02, O.flt, 'Dark', 'Thin')}</div>
  <div class="msg" id="f8Msg" role="status"></div>
  <div class="sbdock strike"><span class="tempo"><button id="f8Dn" aria-label="Slower">${ic('minus')}</button><output id="f8Bpm" aria-label="Tempo">${S().bpm}</output><button id="f8Up2" aria-label="Faster">${ic('plus')}</button></span><button class="play" id="f8Play"></button><span class="k8rec"><button class="chip${rec ? ' on' : ''}" id="f8Loop" aria-pressed="${rec}"><i></i>Loop it</button></span></div>
  <details class="sbmore more8"><summary>More</summary><div class="row"><label>Beat <select id="f8Src">${BEATS.filter(b => b.st == st).map(b => `<option value="${b.id}"${b.id == O.src[st] ? ' selected' : ''}>${esc(b.name)}${b.num != 4 ? ', ' + b.num + '/4' : ''}</option>`).join('')}</select></label></div><div class="row">${file('Use a file')}<button class="btn" id="f8Open">Open in Studio</button></div></details>`;
  drawPads(); ico(); wireFile(); const on = (q, f) => { $(q).onclick = f; };
  for (const b of el.querySelectorAll('.f8pad')) { const i = +b.dataset.c; b.onpointerdown = e => { if (e.button) return; e.preventDefault(); tap(i); }; b.onclick = e => { if (!e.detail) tap(i); }; b.oncontextmenu = e => e.preventDefault(); }
  on('#f8Again', () => { O.seed++; keep(); refresh(true); say(''); if (!C.playing()) play(++ask); });
  on('#f8Back', () => { O.back = !O.back; keep(); $('#f8Back').classList.toggle('on', O.back); $('#f8Back').setAttribute('aria-pressed', O.back); render(); drawPads(); C.touch(); });
  on('#f8New', () => { X.micTap(); C.unlock(); record(); });
  // while a finger drags, the sound follows a few times a second
  $('#f8Pit').oninput = e => { O.pit = +e.target.value; if (!reT) reT = setTimeout(() => { reT = 0; if (!el || !A) return; render(); drawPads(); C.touch(); keep(); }, 90); }; $('#f8Pit').onchange = () => { if (!C.playing()) tap(0); };
  $('#f8Flt').oninput = e => { const v = +e.target.value; O.flt = Math.abs(v) < .05 ? 0 : v; S().fx.lead.flt = O.flt; X.filter(O.flt); C.touch(); keep(); };
  on('#f8Play', () => { C.unlock(); if (C.playing()) { C.stop(); frame(); } else play(++ask); }); on('#f8Loop', () => { rec = !rec; $('#f8Loop').classList.toggle('on', rec); $('#f8Loop').setAttribute('aria-pressed', rec); say(rec ? (C.playing() ? 'Tap the pads. What you play stays.' : 'Press play, then tap the pads. What you play stays.') : ''); });
  const tempo = d => { const v = clamp(S().bpm + d, 60, 170); C.edit(() => { S().bpm = v; }); $('#f8Bpm').textContent = v; }; on('#f8Dn', () => tempo(-2)); on('#f8Up2', () => tempo(2));
  $('#f8Src').onchange = e => { O.src[st] = e.target.value; keep(); refresh(); }; on('#f8Open', studio); frame();
}
async function refresh(fresh) { // a new beat or a new pattern, without stopping
  const me = ++ask, was = C.playing(), taps = own && !fresh ? secs().map(x => x.notes.filter(n => n.y)) : null, s = song(); if (taps) s.sec.forEach((x, i) => { const add = taps[i].filter(n => n.t < x.bars * s.num); if (i) x.notes.lead.push(...add); else s.lanes.lead.notes.push(...add); });
  if (was) { await C.loadSong(s); if (me != ask || !el) return; } else C.loadSong(s); if (fresh) { own = false; hold = 0; } if (fresh) s.bpm = S().bpm; C.relend(s); C.cover(cover); last = -1; if ($('#f8Bpm')) $('#f8Bpm').textContent = s.bpm; frame();
}
function style(k) { st = k; if (!A || X.micOn()) return; render(); if (el.querySelector('.f8pad')) { const was = C.playing(), sel = $('#f8Src'); sel.innerHTML = BEATS.filter(b => b.st == st).map(b => `<option value="${b.id}"${b.id == O.src[st] ? ' selected' : ''}>${esc(b.name)}${b.num != 4 ? ', ' + b.num + '/4' : ''}</option>`).join(''); drawPads(); refresh().then(() => { if (was) frame(); }); } }
async function play(me) { say('Loading sounds…'); const bad = await C.loadSong(S()); if (me != ask || !el || !C.lent()) return; say(bad ? 'Some sounds couldn\'t be loaded, so they stay silent.' : ''); C.start(); frame(); }
function ico() { const b = $('#f8Play'), on = C.playing(); if (!b || b.dataset.on === String(on)) return; b.dataset.on = on; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${on ? '<rect x="6" y="5" width="12" height="14" rx="1" fill="#012a28"/>' : '<path d="M7 4l14 8-14 8z" fill="#012a28"/>'}</svg>`; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); }
function frame() { // pads light as the flip plays them
  cancelAnimationFrame(raf); if (!el) return; ico(); if (!C.playing()) { last = -1; return; }
  const s = S(), w = C.where(), k = s.sec ? s.sec.findIndex(x => x.id == s.order[w.oi]) : 0, at = k * 1e3 + w.local - lagB(); if (at < last || at - last > .5) last = at - .02; const quiet = own || performance.now() < hold;
  for (const n of secs()[k].notes) { const t = k * 1e3 + n.t; if (t > last && t <= at && (n.y ? own : !quiet)) hit(n.p - 60, Math.max(90, Math.min(400, n.d * C.beat() * 900))); } last = at; raf = requestAnimationFrame(frame);
}
async function studio() {
  const s = dup(S()), was = C.playing(), id = await X.keep('Flip'); if (!id || !el) return; const f = L => own ? L.filter(n => n.y) : L; s.lanes.lead.inst = id; s.lanes.lead.notes = f(s.lanes.lead.notes); for (const x of s.sec || []) { x.notes.lead = f(x.notes.lead); if (x.inst && x.inst.lead) x.inst.lead = id; }
  if (await C.openBeat(C.tidy(s), 'lead') && was) C.start();
}

// ---------- coming and going
async function show(e, style) {
  el = e; st = style; const me = ++ask; if (!A) { el.innerHTML = ''; C.lend(M.song(beat(), false)); C.loadSong(S()); let r = null; try { r = await X.load(); } catch (x) { /* none kept */ } if (me != ask || !el) return; if (r && r.ch) A = listen(Float32Array.from(r.ch[0]), r.sr); if (!A) return drawEmpty(); }
  open(false);
}
function hide() { if (!el) return; if (ring) ring.stop(C.ctx.currentTime + .01); ring = null; el.innerHTML = ''; el = null; ask++; rec = own = false; clearTimeout(holdT); cancelAnimationFrame(raf); X.micDrop(); C.stop(); C.cover(null); X.drop(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && el && A) frame(); });
window.cadenceFlip = { show, hide, style, listen, choices: O, forget: () => { A = null; }, now: () => ({ A, own, rec, parts: A && A.parts }) };
})();
