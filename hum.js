// Cadence: Hum a tune. Sing into the phone and the melody is written as notes on the grid, in any meter.
// humtrack.js does the listening (pitch, notes, beat). This file is the screen: pick how to sing, a bar of counting in,
// the recording with your voice drawn as you go, then the notes to hear, tidy and keep.
(() => {
'use strict';
const C = window.cadenceCore, H = globalThis.cadenceHumTrack; if (!C || !C.tune || !H) return;
const T = C.tune, ctx = C.ctx, $ = s => document.querySelector(s), box = $('#humtune');
const METERS = [[4, 4], [3, 4], [5, 4], [6, 8], [7, 8], [9, 8], [11, 8]], LONG = 45; // LONG: the longest take, in seconds
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// what you picked last time
let PF; try { PF = JSON.parse(localStorage.getItem('cadence.hum')); } catch (e) {}
PF = Object.assign({ mode: 'beat', back: 'flash' }, PF && typeof PF == 'object' ? PF : {});
const save = () => { try { localStorage.setItem('cadence.hum', JSON.stringify(PF)); } catch (e) {} };

let st = 'setup', msg = '', ln = 'lead', M = null, bars = 4;   // M: the meter and speed being sung in
let R = null;    // the take: {x, sr, tr, list, start, mode}
let O = null;    // how it is written: {snap, key, oct, move, hint, add}
let F = null;    // the notes as fitted, before octave, key and nudge
const seg = (id, label, list, val) => `<span class="seg big" id="${id}" role="group" aria-label="${label}">${list.map(([v, n, off]) => `<button data-v="${v}" class="${v === val ? 'on' : ''}" aria-pressed="${v === val}"${off ? ' disabled' : ''}>${n}</button>`).join('')}</span>`;
const pick = (id, fn) => { const s = $('#' + id); if (s) for (const b of s.children) b.onclick = () => { const v = b.dataset.v; fn(v); again(`#${id} [data-v="${v}"]`); }; };
const again = q => { const e = $(q); if (e && !e.disabled) e.focus({ preventScroll: true }); }; // the page is redrawn after a choice, so put the focus back on it
const secs = n => n * M.num * 60 / M.bpm;
const lengths = () => { const l = [1, 2, 4, 8, 16].filter(n => secs(n) <= LONG); return l.includes(M.bars) || secs(M.bars) > LONG ? l : l.concat(M.bars).sort((a, b) => a - b); };

// ---------- the first page
function meter() { const was = M, m = T.now(); M = m.empty ? Object.assign(m, was && was.empty ? { num: was.num, den: was.den, group: was.group, bpm: was.bpm } : {}) : m; const l = lengths(); if (!l.includes(bars)) bars = l.includes(M.bars) ? M.bars : l[l.length - 1]; }
function setup() {
  meter(); const beat = PF.mode == 'beat', back = M.empty && PF.back == 'beat' ? 'flash' : PF.back;
  box.innerHTML = `<img class="badge" src="art/labels/hum.svg" alt=""><h2>Hum a tune</h2><p class="hint">Hum, sing "la la la" or whistle. Cadence writes it down as notes you can edit.</p>
  <div class="row">${seg('hmMode', 'How to sing', [['beat', 'With a count-in'], ['free', 'Just sing']], PF.mode)}</div>
  <p class="hint">${beat ? 'You get one bar of clicks, then sing in time. Best for odd meters.' : M.empty ? 'Start when you like. Cadence works out your speed.' : `Start when you like. Your tune is fitted to this beat's ${M.bpm} bpm.`}</p>
  <div class="rec hmrec"><button class="recbtn" id="hmGo">Sing</button><div><b>${M.num}/${M.den}${beat || !M.empty ? ` at ${M.bpm} bpm` : ''}</b><small>${beat ? 'Tap, listen for the count, and come in after it.' : 'Tap and sing. It stops when you do.'}</small></div></div>
  <div class="msg" id="hmMsg" role="status">${msg}</div>
  ${M.empty ? `<h3>Time signature</h3><div class="row" id="hmMeter">${METERS.map(([n, d]) => `<button class="chip${M.num == n && M.den == d ? ' on' : ''}" data-n="${n}" data-d="${d}" aria-pressed="${M.num == n && M.den == d}">${n}/${d}</button>`).join('')}</div>` : ''}
  ${beat ? `${M.empty ? `<h3>Speed</h3><div class="row"><span class="tempo"><button id="hmDn" aria-label="Slower"><svg class="ic"><use href="#i-minus"/></svg></button><output id="hmBpm">${M.bpm}</output><button id="hmUp" aria-label="Faster"><svg class="ic"><use href="#i-plus"/></svg></button><small>bpm</small></span><button class="btn" id="hmTap">Tap the speed</button></div>` : ''}
  <h3>Length</h3><div class="row">${seg('hmBars', 'Bars to sing', lengths().map(n => [n, n + (n == 1 ? ' bar' : '')]), bars)}</div>
  <h3>While you sing</h3><div class="row">${seg('hmBack', 'What plays while you sing', [['flash', 'Lights only'], ['click', 'Click'], ['beat', 'My beat', M.empty]], back)}</div>
  <p class="hint">${back == 'flash' ? 'After the count-in the phone goes quiet and the lights keep time.' : 'Wear headphones, or the mic will hear the ' + (back == 'click' ? 'click' : 'beat') + ' as well as you.'}</p>` : ''}
  <div class="tools"><button class="btn" data-go="${from}">${from == 'home' ? 'Home' : 'Back'}</button></div>`;
  pick('hmMode', v => { PF.mode = v; save(); msg = ''; setup(); }); pick('hmBars', v => { bars = +v; setup(); }); pick('hmBack', v => { PF.back = v; save(); setup(); });
  if (M.empty) for (const b of $('#hmMeter').children) b.onclick = () => { const n = +b.dataset.n, d = +b.dataset.d; if (d != M.den) M.bpm = d == 8 ? 200 : 100; M.num = n; M.den = d; M.group = T.group(n); setup(); again(`#hmMeter [data-n="${n}"]`); };
  if ($('#hmUp')) { const set = v => { M.bpm = Math.max(40, Math.min(300, v)); setup(); }; $('#hmUp').onclick = () => { set(M.bpm + 4); $('#hmUp').focus(); }; $('#hmDn').onclick = () => { set(M.bpm - 4); $('#hmDn').focus(); };
    $('#hmTap').onclick = () => { const now = performance.now(); if (now - (TAP[TAP.length - 1] || 0) > 2000) TAP = []; TAP.push(now); if (TAP.length > 8) TAP.shift(); if (TAP.length > 2) { set(Math.round(60000 * (TAP.length - 1) / (now - TAP[0]))); $('#hmTap').focus(); } }; }
  $('#hmGo').onclick = record;
}
let TAP = [], from = 'home';

// ---------- the recording. Samples carry the audio clock's time, so the count-in and your voice share one timeline
let REC = null, ask = 0, open = null; // open: a microphone that is on but not recording yet, so leaving can still turn it off
const WORKLET = `registerProcessor('cadence-hum',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0}
process(i){const c=i[0]&&i[0][0];if(!c)return true;if(!this.n)this.t=currentTime;this.b.set(c,this.n);this.n+=c.length;if(this.n>=2048){this.port.postMessage({t:this.t,x:this.b.slice()});this.n=0}return true}})`;
let made = null;
async function tap(src, got) {
  if (ctx.audioWorklet && window.AudioWorkletNode) try {
    if (!made) { const u = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' })); made = ctx.audioWorklet.addModule(u); made.catch(() => { made = null; }); }
    await made; const n = new AudioWorkletNode(ctx, 'cadence-hum', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' }); n.port.onmessage = e => got(e.data.t, e.data.x); return n;
  } catch (e) {}
  const n = ctx.createScriptProcessor(2048, 1, 1); n.onaudioprocess = e => got(e.playbackTime - 4096 / ctx.sampleRate, e.inputBuffer.getChannelData(0).slice()); return n; // older phones
}
async function record() {
  if (st == 'ask') return; hush(); C.unlock(); const me = ++ask; st = 'ask'; msg = ''; $('#hmGo').disabled = true; $('#hmMsg').textContent = 'Opening the microphone…';
  const fail = t => { if (me !== ask) return; st = 'setup'; msg = t; setup(); };
  let stream; C.micMode(true);
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
  catch (e) { if (me === ask) C.micMode(false); return fail('The microphone is not available here. Allow it for this site in your browser settings, then try again.'); }
  const quit = () => { for (const t of stream.getTracks()) t.stop(); if (open === quit) open = null; }, off = () => { quit(); C.micMode(false); };
  if (me !== ask) return quit(); // you left, or tapped again, while the phone was asking
  if (document.hidden) { off(); return fail(''); }
  open = quit;
  try { await begin(me, stream, off); } catch (e) { if (me === ask) { off(); fail('The microphone could not start. Unplug or disconnect any headset, then try again.'); } }
}
async function begin(me, stream, off) {
  await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 1000))]);
  const beat = PF.mode == 'beat', back = M.empty && PF.back == 'beat' ? 'flash' : PF.back;
  if (beat && back == 'beat') await T.ready();
  const r = { me, beat, back, x: [], t: null, n: 0, trail: [], top: 0, low: 1, quiet: 0, heard: false, stream, off, out: C.channel(1) };
  const src = ctx.createMediaStreamSource(stream), zero = ctx.createGain(); zero.gain.value = 0;
  const node = await tap(src, (t, x) => { if (REC === r) take(r, t, x); });
  if (me !== ask) { r.out.hush(); return; }
  src.connect(node); node.connect(zero); zero.connect(ctx.destination); r.cut = () => { try { src.disconnect(); node.disconnect(); zero.disconnect(); } catch (e) {} };
  REC = r; open = null; C.awake('hum', true);
  const sb = 60 / M.bpm; r.t0 = ctx.currentTime + .35;
  if (beat) {
    r.t0 += M.num * sb; const heads = new Set(); let a = 0; for (const g of M.group) { heads.add(a); a += g; }
    const last = back == 'click' ? M.num * bars : 0; for (let i = -M.num; i < last; i++) { const k = (i + M.num) % M.num; T.click(r.t0 + i * sb, k ? heads.has(k) ? 1 : 0 : 2, r.out); }
    r.end = r.t0 + bars * M.num * sb; if (back == 'beat') T.play(r.t0);
  } else r.end = ctx.currentTime + LONG;
  st = 'sing'; singing(); r.raf = requestAnimationFrame(draw);
}
function take(r, t, x) {
  if (r.t == null) r.t = t; else { const gap = Math.round((t - r.t) * ctx.sampleRate) - r.n; if (gap > 256 && gap < ctx.sampleRate) { r.x.push(new Float32Array(gap)); r.n += gap; } } // a stall leaves silence, so the rest stays in time
  r.x.push(x); r.n += x.length; let l = 0; for (const v of x) l = Math.max(l, Math.abs(v));
  r.top = Math.max(r.top, l); if (l > 0) r.low = Math.min(r.low, l); r.lev = l; const now = r.t + r.n / ctx.sampleRate, dt = x.length / ctx.sampleRate;
  const p = r.x[r.x.length - 2], b = new Float32Array((p ? p.length : 0) + x.length); if (p) b.set(p); b.set(x, p ? p.length : 0);
  const m = H.live(b, ctx.sampleRate); r.trail.push([now, m]);
  if (m === m && l > .01) r.heard = true; r.quiet = m === m && l > Math.max(.006, r.top * .05) ? 0 : r.quiet + dt;
  // singing freely stops a moment after you do. With a count-in the last bar decides, and a late last note gets a little room
  if (r.beat ? now > r.end + .4 : r.heard && r.quiet > 2 || now > r.end) finish();
}
function close() { const r = REC; if (!r) return; REC = null; cancelAnimationFrame(r.raf); r.cut(); r.off(); r.out.hush(); if (r.back == 'beat' && r.beat) T.stop(); C.awake('hum', false); return r; }
function cancel() { ask++; close(); if (open) open(); if (st == 'ask') C.micMode(false); if (st == 'ask' || st == 'sing' || st == 'work') st = 'setup'; }
function finish() {
  const r = close(); if (!r) return; const x = new Float32Array(r.n); let at = 0; for (const c of r.x) { x.set(c, at); at += c.length; }
  listen(x, ctx.sampleRate, r.beat ? { mode: 'beat', start: r.t0 - r.t + T.lag() + .015 } : { mode: 'free', start: 0 });
}
// from a recording to a list of notes
function listen(x, sr, how) {
  st = 'work'; box.innerHTML = '<h2>Hum a tune</h2><p class="hint" role="status">Writing it down…</p>'; const me = ++ask;
  setTimeout(() => { if (me !== ask) return; const tr = H.track(x, sr), n = H.notes(tr);
    if (!n.list.length) { st = 'setup'; let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); msg = pk < .01 ? 'That was too quiet to hear. Hold the phone closer and try again.' : 'No tune found in that. Try one clear note at a time, on "da" or "la".'; setup(); return; }
    R = Object.assign({ x, sr, tr, tune: n.tune, list: n.list }, how); O = { snap: 'step', pick: M.empty, key: false, oct: 0, move: 0, hint: how.mode == 'free' && !M.empty || M.den == 8 ? M.bpm : undefined, add: false };
    R.key = M.key || H.keys(n.list)[0]; st = 'done'; fit(); result(); }, 30);
}

// ---------- while you sing: lights for the beat, and your voice as a line across the bars
function singing() {
  box.innerHTML = `<h2>Hum a tune</h2><div class="hmbig" id="hmBig" role="status">${REC.beat ? 'Listen…' : 'Sing now'}</div>
  ${REC.beat ? `<div class="hmlights" id="hmLit" aria-hidden="true">${M.group.map(g => `<span style="flex-grow:${g}">${'<i></i>'.repeat(g)}</span>`).join('')}</div>` : ''}
  <div class="hmroll"><canvas id="hmCv" aria-label="Your voice, drawn as you sing"></canvas></div>
  <div class="tools"><button class="btn red" id="hmStop">${REC.beat ? 'Stop early' : 'Done'}</button><button class="btn" id="hmNo">Start again</button></div>`;
  $('#hmStop').onclick = () => { const r = REC; if (r && (!r.beat || ctx.currentTime > r.t0 + .3)) finish(); else { cancel(); setup(); } }; $('#hmNo').onclick = () => { cancel(); setup(); };
}
function canvas(id) { const c = $(id); if (!c) return null; const W = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width != Math.round(W * d) || c.height != Math.round(h * d)) { c.width = Math.round(W * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, h); return [x, W, h]; }
function barLines(x, W, h, beats) {
  const heads = new Set(); let a = 0; for (const g of M.group) { heads.add(a); a += g; } const w = W / beats;
  for (let i = 0; i < beats; i++) { const k = i % M.num; if (!k && Math.floor(i / M.num) % 2) { x.fillStyle = 'rgba(217,162,59,.07)'; x.fillRect(i * w, 0, w * M.num, h); } if (w < 5 && k) continue; x.fillStyle = k ? heads.has(k) ? 'rgba(245,219,174,.38)' : 'rgba(245,219,174,.13)' : 'rgba(245,219,174,.75)'; x.fillRect(i * w, 0, k ? 1 : 2, h); }
}
function trace(x, pts, X, Y) { // [seconds, pitch] as a line, broken where nothing is sung
  x.beginPath(); let up = true, was = 0; for (const [t, m] of pts) { if (!(m === m) || t < 0) { up = true; continue; } if (!up && Math.abs(m - was) > 9) up = true; up ? x.moveTo(X(t), Y(m)) : x.lineTo(X(t), Y(m)); up = false; was = m; } x.stroke(); }
function draw() {
  const r = REC; if (!r) return; const now = ctx.currentTime - T.lag(), sb = 60 / M.bpm, b = Math.floor((now - r.t0) / sb + 1e-6);
  if (r.beat && b !== r.b && b >= -M.num) { r.b = b; const k = ((b % M.num) + M.num) % M.num, L = document.querySelectorAll('#hmLit i'); L.forEach((e, i) => { e.className = i == k ? k ? 'on' : 'on one' : ''; });
    const bar = Math.floor(b / M.num) + 1, t = b < 0 ? 'Get ready: ' + -b : bar > bars ? 'Got it' : bars > 1 ? `Sing! Bar ${bar} of ${bars}` : 'Sing!', el = $('#hmBig'); if (el.textContent !== t) { el.textContent = t; el.setAttribute('aria-live', b < -1 ? 'off' : 'polite'); el.classList.toggle('sung', b >= 0); } }
  if (!r.beat && r.heard && !r.told) { r.told = true; $('#hmBig').textContent = 'Hearing you…'; $('#hmBig').classList.add('sung'); }
  const cv = canvas('#hmCv'); if (cv) { const [x, W, h] = cv, len = r.beat ? bars * M.num * sb : 8, t0 = r.beat ? r.t0 : Math.max(r.t0 - .3, now - len * .92), X = t => (t - t0) / len * W;
    if (r.beat) barLines(x, W, h, bars * M.num);
    const seen = r.trail.filter(p => p[1] === p[1]).map(p => p[1]).sort((a, c) => a - c), mid = seen.length ? seen[seen.length >> 1] : 60, span = seen.length ? Math.max(9, seen[Math.floor(seen.length * .97)] - mid + 2, mid - seen[Math.floor(seen.length * .03)] + 2) : 9, Y = m => h / 2 - (m - mid) / span * h * .46;
    x.strokeStyle = '#e86a4c'; x.lineWidth = 4; x.lineJoin = x.lineCap = 'round'; trace(x, r.trail.map(([t, m]) => [t - t0, m]), t => t / len * W, Y);
    if (r.beat && now > r.t0) { x.fillStyle = '#f2c868'; x.fillRect(Math.min(W - 2, X(now)), 0, 2, h); }
    x.fillStyle = 'rgba(143,208,194,.8)'; const l = Math.min(1, Math.sqrt(r.lev || 0)) * W; x.fillRect(0, h - 4, l, 4); } // how loud you are
  r.raf = requestAnimationFrame(draw);
}

// ---------- the notes: hear them, tidy them, keep them
// Notes sung during the count-in are a pickup ("Hap-py birth-day"): they can have a bar of their own in front.
const early = () => { if (R.mode != 'beat') return 0; const sb = 60 / M.bpm; return R.list.filter(n => { const b = (n.s - R.start - SHIFT) / sb; return b < -.6 / M.spb && b >= -M.num; }).length; };
const lead = () => R.mode == 'beat' && O.pick && early() ? 1 : 0, from1 = () => R.start - lead() * M.num * 60 / M.bpm, sungBars = () => bars + lead();
let SHIFT = 0;
function fit() {
  const beat = R.mode == 'beat', swings = M.swing != .5 && (M.spb == 2 || M.spb == 4), o = { num: M.num, group: M.group, spb: M.spb, bpm: beat ? M.bpm : O.hint, start: R.start, mode: R.mode, snap: O.snap };
  if (beat) { o.bars = bars; SHIFT = H.fit(R.list, o).shift; o.bars = sungBars(); o.start = from1(); }
  F = H.fit(R.list, o); O.oct = 0; if (!swings) return;
  // The beat swings, and it will swing these notes too, so what was sung swung is written straight, as live keys do it.
  if (!beat) { if (!O.snap) straight(F.notes); return; }
  const sb = 60 / M.bpm, at = s => o.start + T.unwarp((s - o.start) / sb, M) * sb, G = H.fit(R.list.map(n => Object.assign({}, n, { s: at(n.s), e: at(n.e) })), o);
  // some people sing straight over a swinging beat: keep whichever reading sits closer to what was sung
  const miss = (f, w) => f.notes.reduce((a, n) => { const t = o.start + f.shift + w(n.t) * sb; return a + Math.min(...R.list.map(q => Math.abs(q.s - t))); }, 0) / Math.max(1, f.notes.length);
  if (!O.snap || G.notes.length >= F.notes.length && miss(G, t => T.warp(t, M)) < miss(F, t => t)) F = G;
}
const straight = a => { for (const n of a) { const e = T.unwarp(n.t + n.d, M); n.t = +T.unwarp(n.t, M).toFixed(3); n.d = +(e - n.t).toFixed(3); } };
// Back on this page after a while: if the beat has changed underneath, fit the same singing to the beat as it is now.
function back() { const n = T.now(), same = n.empty == M.empty && (n.empty || n.num == M.num && n.den == M.den && n.bpm == M.bpm && n.spb == M.spb && n.swing == M.swing && n.sw16 == M.sw16 && n.group.join() == M.group.join());
  if (!same) { M = n; R.mode = 'free'; R.start = 0; R.key = M.key || H.keys(R.list)[0]; Object.assign(O, { hint: M.empty ? undefined : M.bpm, hint0: 0, move: 0, add: false }); fit(); } result(); }
const speed = () => R.mode == 'free' && M.empty ? F.bpm : M.bpm;
// what will land on the grid: the fitted notes moved, kept to the key, and put in the octave that suits the track
function written() {
  const step = 1 / M.spb, most = 16 * M.num; let a = F.notes.map(n => Object.assign({}, n, { t: +(n.t + O.move * step).toFixed(3) })).filter(n => n.t > -1e-6 && n.t < most - 1e-6);
  const up = T.octave(a, ln) + 12 * O.oct; if (O.key && R.key) a = a.map(n => Object.assign(n, { p: T.scale(n.p, R.key) }));
  const end = a.reduce((m, n) => Math.max(m, n.t + n.d), 0), n = R.mode == 'beat' ? Math.max(sungBars(), Math.ceil(end / M.num - .01)) : Math.max(1, Math.ceil(end / M.num - .01));
  const B = Math.min(16, n); return { bars: B, up, notes: a.map(q => Object.assign(q, { t: Math.max(0, q.t), d: Math.min(q.d, B * M.num - q.t), p: q.p + up })) };
}
function result() {
  const w = written(), free = R.mode == 'free', D = T.lane(ln), busy = T.busy(ln), cents = Math.round(R.tune * 100), K = R.key, fits = o => w.notes.every(n => n.p + o >= D.lo && n.p + o <= D.hi);
  const names = w.notes.slice(0, 6).map(n => T.name(n.p).replace(/-?\d+$/, '')).join(' ');
  box.innerHTML = `<img class="badge" src="art/labels/hum.svg" alt=""><h2>Your tune</h2><p class="hint" id="hmSay" role="status"><b>${w.notes.length} note${w.notes.length == 1 ? '' : 's'}</b> in ${w.bars} bar${w.bars == 1 ? '' : 's'} of ${M.num}/${M.den}, at ${speed()} bpm: ${names}${w.notes.length > 6 ? ' …' : ''}${Math.abs(cents) > 20 ? ` You sang a little ${cents > 0 ? 'sharp' : 'flat'}, so the notes are put in tune.` : ''}${F.late ? ` ${F.late} came after the last bar and ${F.late == 1 ? 'is' : 'are'} left out.` : ''}${early() && !O.pick ? ` ${early()} came before bar 1 and ${early() == 1 ? 'is' : 'are'} left out.` : ''}</p>
  <div class="hmroll"><canvas id="hmCv" aria-label="The notes, with your voice drawn behind them"></canvas></div>
  <div class="tools hmhear"><button class="btn mus" id="hmPlay">Hear the notes</button><button class="btn" id="hmVoice">Hear my voice</button></div>
  <div class="hmopt">
  <div class="row"><b>Put it on</b>${seg('hmLane', 'Track', ['lead', 'piano', 'bass'].map(k => [k, T.lane(k).name]), ln)}</div>
  ${busy ? `<div class="row"><b>${D.name} has notes</b>${seg('hmAdd', 'What happens to the notes already there', [['', 'Replace'], ['add', 'Add to them']], O.add ? 'add' : '')}</div>` : ''}
  ${early() ? `<div class="row"><b>Before bar 1</b>${seg('hmPick', 'What you sang before bar 1', [['', 'Leave out'], ['bar', 'Add a bar for it']], O.pick ? 'bar' : '')}</div>` : ''}
  <div class="row"><b>Timing</b>${seg('hmSnap', 'Snap to', [['step', 'Step'], ['beat', 'Beat'], ['', 'As sung']], O.snap)}</div>
  ${K ? `<div class="row"><b>Notes</b>${seg('hmKey', 'Which notes', [['', 'All I sang'], ['key', `Keep to ${T.keyName(K)}`]], O.key ? 'key' : '')}</div>` : ''}
  <div class="row"><b>Move</b><button class="chip" id="hmL" aria-label="One step earlier">Earlier</button><button class="chip" id="hmR" aria-label="One step later">Later</button></div>
  <div class="row"><b>Octave</b><button class="chip" id="hmOd" aria-label="Down an octave"${fits(-12) ? '' : ' disabled'}>Down</button><button class="chip" id="hmOu" aria-label="Up an octave"${fits(12) ? '' : ' disabled'}>Up</button></div>
  ${free ? '<div class="row"><b>Wrong speed?</b><button class="chip" id="hmHalf">Half</button><button class="chip" id="hmDbl">Double</button></div>' : ''}</div>
  <div class="tools"><button class="btn red hmkeep" id="hmKeep"${w.notes.length ? '' : ' disabled'}>Put it in the beat</button><button class="btn" id="hmAgain">Sing it again</button><button class="btn" data-go="${from}">${from == 'home' ? 'Home' : 'Back'}</button></div>`;
  roll(w); const re = id => { hush(); result(); if (id && $(id) && !$(id).disabled) $(id).focus(); };
  pick('hmLane', v => { ln = v; O.oct = 0; O.add = false; re(); }); pick('hmAdd', v => { O.add = !!v; re(); }); pick('hmPick', v => { O.pick = !!v; O.move = 0; const o = O.oct; fit(); O.oct = o; re(); }); pick('hmSnap', v => { O.snap = v; const o = O.oct; fit(); O.oct = o; re(); }); pick('hmKey', v => { O.key = !!v; re(); });
  const first = Math.min(...w.notes.map(n => n.t)), step = 1 / M.spb;
  $('#hmL').disabled = !(first >= step - 1e-6); $('#hmL').onclick = () => { O.move--; re('#hmL'); }; $('#hmR').onclick = () => { O.move++; re('#hmR'); };
  $('#hmOd').onclick = () => { O.oct--; re('#hmOd'); }; $('#hmOu').onclick = () => { O.oct++; re('#hmOu'); };
  if (free) for (const [id, k] of [['#hmHalf', .5], ['#hmDbl', 2]]) { const v = (O.hint0 || F.bpm) * k, ok = v >= 40 && v <= 320; $(id).disabled = !ok; $(id).onclick = () => { O.hint = O.hint0 = Math.round(v); O.move = 0; fit(); re(id); }; }
  $('#hmPlay').onclick = () => hear('notes'); $('#hmVoice').onclick = () => hear('voice');
  $('#hmAgain').onclick = () => { hush(); st = 'setup'; msg = ''; setup(); };
  $('#hmKeep').onclick = () => { hush(); const q = written(), bpm = speed(); st = 'setup'; const m = M; M = null; T.put(ln, q.notes, { bars: q.bars, add: O.add, bpm, num: m.num, den: m.den, group: m.group, empty: m.empty, key: O.key ? R.key : null }); R = null; };
}
function roll(w, at) {
  const cv = canvas('#hmCv'); if (!cv) return; const [x, W, h] = cv, B = w.bars * M.num, ps = w.notes.map(n => n.p), lo = Math.min(...ps, 200) - 2, hi = Math.max(...ps, 0) + 2, rh = h / (hi - lo + 1), Y = p => (hi - p) * rh;
  barLines(x, W, h, B); if (!ps.length) return;
  // your voice behind the notes, on the same beats
  const sb = 60 / (R.mode == 'beat' ? M.bpm : F.bpm), off = R.mode == 'beat' ? from1() + F.shift : R.list[0].s - (F.notes[0] ? F.notes[0].t : 0) * sb; x.strokeStyle = 'rgba(143,208,194,.55)'; x.lineWidth = 2;
  const pts = []; for (let i = 0; i < R.tr.m.length; i += 2) pts.push([(i * R.tr.hop - off) / sb + O.move / M.spb, R.tr.m[i] - R.tune + w.up]); trace(x, pts, t => t / B * W, m => Y(m) + rh / 2);
  for (const n of w.notes) { x.fillStyle = at != null && at >= n.t && at < n.t + n.d ? '#f2c868' : T.lane(ln).col; x.beginPath(); x.roundRect(n.t / B * W + 1, Y(n.p) + 1, Math.max(3, n.d / B * W - 2), Math.max(3, rh - 2), Math.min(4, rh / 3)); x.fill(); }
  if (at != null) { x.fillStyle = '#f2c868'; x.fillRect(at / B * W, 0, 2, h); }
}
let P = null; // what is playing: {out, raf, src, kind}
function hush() { if (!P) return; const p = P; P = null; cancelAnimationFrame(p.raf); clearTimeout(p.tm); if (p.src) try { p.src.stop(); } catch (e) {} p.out.hush(); for (const [id, t] of [['#hmPlay', 'Hear the notes'], ['#hmVoice', 'Hear my voice']]) if ($(id)) $(id).textContent = t; }
async function hear(kind) {
  if (P && P.kind == kind) return hush(); hush(); C.unlock(); const w = written(), sb = 60 / speed(), me = ask, p = P = { kind, out: C.channel(1) }; $(kind == 'notes' ? '#hmPlay' : '#hmVoice').textContent = 'Stop';
  if (kind == 'voice') {
    const b = ctx.createBuffer(1, R.x.length, R.sr); b.getChannelData(0).set(R.x); let pk = .05; for (const v of R.x) pk = Math.max(pk, Math.abs(v)); const g = ctx.createGain(); g.gain.value = Math.min(12, .7 / pk); g.connect(p.out);
    const s = p.src = ctx.createBufferSource(), a = Math.max(0, R.list[0].s - .15); s.buffer = b; s.connect(g); s.start(ctx.currentTime + .03, a); p.tm = setTimeout(hush, (R.list[R.list.length - 1].e - a + .5) * 1000); return;
  }
  await C.load([T.inst(ln)]); if (P !== p || me !== ask) return; const t0 = ctx.currentTime + .12, end = w.notes.reduce((m, n) => Math.max(m, n.t + n.d), 0);
  for (const n of w.notes) { const a = T.warp(n.t, M), z = T.warp(n.t + n.d, M); C.playNote(T.inst(ln), n.p, t0 + a * sb, (z - a) * sb * .98, n.v, p.out); }
  const f = () => { if (P !== p) return; const at = (ctx.currentTime - T.lag() - t0) / sb; if (at > end + .5) { hush(); roll(w); return; } if (!reduced.matches) roll(w, Math.max(0, at)); p.raf = requestAnimationFrame(f); }; f();
}

$('#homeHum').onclick = () => window.cadenceHum.open();
document.addEventListener('visibilitychange', () => { if (document.hidden && (st == 'sing' || st == 'ask')) { cancel(); msg = 'The recording stopped because you left. Tap Sing to try again.'; setup(); } });
addEventListener('resize', () => { if (st == 'done' && !box.hidden && !P) roll(written()); });
window.cadenceHum = {
  // the app shows every screen through here: this one opens fresh, and any other turns the mic off
  show(v) { if (v != 'humtune') { cancel(); hush(); return; } if (st == 'done') return back(); st = 'setup'; msg = ''; setup(); },
  open(lane, back) { cancel(); hush(); st = 'setup'; R = null; M = null; from = back || 'home'; ln = lane || T.free(); const n = T.now(); bars = n.empty ? 4 : n.bars; C.go('humtune'); },
  // a sound already in the Sampler
  read(x, sr, lane) { cancel(); hush(); R = null; M = null; from = 'studio'; ln = lane || T.free(); C.go('humtune'); listen(x, sr, { mode: 'free', start: 0 }); },
  last: () => R && { list: R.list, fit: F, opt: O, state: st }, state: () => st, beatOne: () => REC && REC.t0 // beatOne: when bar 1 starts, on the audio clock (tests sing along to it)
};
})();
