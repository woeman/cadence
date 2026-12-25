// Cadence play-along lessons: learn a real groove by tapping it in time with a band.
// The lessons are data in playalonglist.js (its header explains the fields). This file plays them, listens to the taps and
// marks them. Sound and timing come from the small looping player in lessons.js.
(() => {
'use strict';
const C = window.cadenceCore, P = window.cadenceLessons && window.cadenceLessons.player, LIST = globalThis.cadencePlayalongList;
if (!C || !P || !LIST) return;
const $ = s => document.querySelector(s), ctx = C.ctx;
const PASS = .7, KEYS = ['f', 'j', 'k'], INK = ['#f2c868', '#8fd0c2', '#e86a4c'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- saved: how far you got in each lesson, your best full run, and the lag of this phone's sound
let PF; try { PF = JSON.parse(localStorage.getItem('cadence.playalong')); } catch (e) {}
PF = Object.assign({ step: {}, best: {}, lag: 0 }, PF && typeof PF == 'object' ? PF : {});
for (const k of ['step', 'best']) { const a = PF[k] && typeof PF[k] == 'object' ? PF[k] : {}; PF[k] = {}; for (const L of LIST) if (Number.isInteger(a[L.id]) && a[L.id] > 0) PF[k][L.id] = Math.min(a[L.id], k == 'best' ? 3 : L.steps.length); }
PF.lag = Number.isFinite(PF.lag) ? Math.max(-.2, Math.min(.5, PF.lag)) : 0;
const save = () => { try { localStorage.setItem('cadence.playalong', JSON.stringify(PF)); } catch (e) {} };

// ---------- a lesson's parts as timed notes. t is in beats on the grid, w the same after swing, which is when it sounds
function notesOf(L, id) {
  const p = L.parts[id], bar = L.num * L.spb, out = [];
  if (p.k) { const bars = p.p.split('|'); for (let b = 0; b < L.bars; b++) { const s = bars[b % bars.length]; for (let i = 0; i < s.length; i++) if (P.VEL[s[i]]) out.push({ t: (b * bar + i) / L.spb, v: P.VEL[s[i]] }); } }
  else for (const [st, ps, du, v] of p.ev) out.push({ t: st / L.spb, d: du / L.spb, ps: [].concat(ps), v });
  out.sort((a, b) => a.t - b.t); for (const n of out) n.w = P.warp(n.t, L.swing);
  return out;
}
const len = L => L.bars * L.num;
function eventsOf(L, id, at = 0, gain = 1) {
  const p = L.parts[id];
  return notesOf(L, id).flatMap(n => p.k ? [{ t: at + n.t, f: 'd', k: p.k, v: n.v * gain, ln: 'drums' }] : n.ps.map(q => ({ t: at + n.t, f: 'n', i: p.i, p: q, d: n.d, v: n.v * gain, ln: p.ln })));
}
// the whole groove as a studio beat
function toStudio(L, bpm) {
  const lanes = { piano: { inst: 'piano', vol: .8, mute: false, notes: [] }, bass: { inst: 'bass', vol: .9, mute: false, notes: [] }, lead: { inst: 'sax', vol: .8, mute: false, notes: [] } }, rows = [], hits = [];
  for (const id in L.parts) for (const e of eventsOf(L, id)) {
    if (e.f == 'd') { hits.push({ t: e.t, k: e.k, v: e.v }); if (!rows.includes(e.k)) rows.push(e.k); }
    else { lanes[e.ln].inst = e.i; lanes[e.ln].notes.push({ t: e.t, d: e.d, p: e.p, v: e.v }); }
  }
  return { v: 1, bpm: bpm || L.bpm, num: L.num, den: L.den, group: L.group.slice(), spb: L.spb, swing: L.swing, bars: L.bars, rev: .2, click: false, drumVol: 1, lanes, drumRows: rows, hits, feel: .5, fs: L.feel };
}

// ---------- marking. Each part has its own notes; a tap takes the nearest one still waiting, inside a window that never
// reaches halfway to the next note
const WIN = .13, TIGHT = .055;
function rowsOf(L, st) {
  return st.play.map((id, r) => { const n = notesOf(L, id), T = len(L); return { id, r, part: L.parts[id], n, gap: n.map((x, i) => { const a = i ? x.w - n[i - 1].w : x.w + T - n[n.length - 1].w, b = i < n.length - 1 ? n[i + 1].w - x.w : n[0].w + T - x.w; return Math.min(a || T, b || T); }) }; });
}
function nearest(row, T, loops, start, b, bpm, taken) { // b: tapped beat. returns [key, error in seconds] or null
  let best = null; const k0 = Math.floor((b - start) / T);
  for (let k = Math.max(0, k0 - 1); k <= Math.min(loops - 1, k0 + 1); k++) row.n.forEach((x, i) => {
    const key = k * row.n.length + i; if (taken && taken.has(key)) return;
    const e = (b - (start + k * T + x.w)) * 60 / bpm; if (Math.abs(e) <= Math.min(WIN, row.gap[i] * 60 / bpm * .48) && (!best || Math.abs(e) < Math.abs(best[1]))) best = [key, e];
  });
  return best;
}
// how late the taps run as a whole, if moving them all by one amount makes them fit clearly better: wireless speakers do that
function lagOf(taps, rows, T, loops, start) {
  if (taps.length < 6) return 0;
  const fit = s => { let g = 0; for (const t of taps) { const m = nearest(rows[t.r], T, loops, start, t.b - s * t.bpm / 60, t.bpm); if (m) g += Math.max(0, 1 - Math.abs(m[1]) / .07); } return g / taps.length; };
  const now = fit(0); let best = 0, bf = now;
  // a lag fitted to a wireless speaker makes every tap early once the phone's own speaker is back, so look that far back too
  for (let s = -.1 - Math.max(0, PF.lag); s <= .32; s += .01) { const f = fit(s); if (f > bf + 1e-9) { bf = f; best = s; } }
  return bf > .5 && bf > now + .2 ? Math.round(best * 100) / 100 : 0;
}

// ---------- state
const S = { L: null, i: 0, mode: null, bpm: 0, help: false, rows: [], hit: [], taps: [], extra: 0, res: null, raf: 0, flash: [0, 0, 0] };
const step = () => S.L.steps[S.i];
const loopsOf = () => { const last = S.i == S.L.steps.length - 1; return Math.max(last ? 3 : 2, Math.ceil((last ? 8 : 4) / S.L.bars)); };
const lag = () => (ctx.outputLatency || ctx.baseLatency || 0) + PF.lag;
const heard = () => P.pos() - lag() * S.bpm / 60; // the beat you are hearing now

function src(turn) {
  const L = S.L, st = step(), T = len(L), start = turn ? L.num : 0, loops = turn ? loopsOf() : 1, ev = [];
  for (let k = 0; k < loops; k++) {
    for (const id of st.band) ev.push(...eventsOf(L, id, start + k * T));
    if (!turn || S.help) for (const id of st.play) ev.push(...eventsOf(L, id, start + k * T, turn ? .55 : 1));
  }
  if (turn) { const g = new Set(); let a = 0; for (const x of L.group) { g.add(a); a += x; } for (let b = 0; b < L.num; b++) ev.push({ t: b, f: 'd', k: 'stick', v: b == 0 ? 112 : g.has(b) ? 88 : 56, ln: 'drums' }); }
  return { bpm: S.bpm, len: start + loops * T, swing: L.swing, fs: L.feel, events: k => turn && k ? [] : ev,
    onFrame: () => { if (turn && heard() > start + loops * T + .15 * S.bpm / 60) finish(); },
    onStop: () => { S.mode = null; if (S.L) { dry(); controls(); } } };
}
// the pads and the band are heard as they are, whatever the beat in the Studio has muted or put effects on
const dry = () => { C.bus.drums.gain.value = 1; C.fxFlat(); };
function start(turn) {
  P.stop(); S.res = null; S.taps = []; S.extra = 0; S.rows = rowsOf(S.L, step()); S.hit = S.rows.map(() => new Map());
  P.play(src(turn)); S.at = performance.now(); S.mode = turn ? 'turn' : 'listen'; result(); controls(); loop();
  // on a small phone, bring the strip and the pads on screen together
  const pads = $('#paPads').getBoundingClientRect(); if (pads.bottom > innerHeight || $('#paStrip').getBoundingClientRect().top < 0) $('#paStrip').scrollIntoView({ block: 'start', behavior: reduced.matches ? 'auto' : 'smooth' });
}
function finish() {
  const L = S.L, loops = loopsOf(), all = S.rows.reduce((a, r) => a + r.n.length * loops, 0), errs = S.hit.flatMap(m => [...m.values()]);
  const T = len(L), lg = lagOf(S.taps, S.rows, T, loops, L.num), taps = S.taps.length;
  P.stop();
  const score = Math.max(0, (errs.length - S.extra * .5) / all), tight = errs.filter(e => Math.abs(e) <= TIGHT).length, mean = errs.length ? errs.reduce((a, b) => a + b, 0) / errs.length : 0;
  const last = S.i == L.steps.length - 1, ok = score >= PASS && !S.help, lit = !ok ? 0 : score >= .95 && tight >= errs.length * .7 ? 3 : score >= .85 ? 2 : 1;
  if (ok) { PF.step[L.id] = Math.max(PF.step[L.id] || 0, S.i + 1); if (last && S.bpm >= L.bpm * .95) PF.best[L.id] = Math.max(PF.best[L.id] || 0, lit); save(); }
  // which part was weakest, when there was more than one
  const per = S.rows.map((r, i) => [r.part.n, S.hit[i].size / (r.n.length * loops)]).sort((a, b) => a[1] - b[1]);
  S.res = { ok, score, lit, last, lag: lg, hits: errs.length, all, extra: S.extra, mean, taps, slow: S.bpm < L.bpm * .95, help: S.help, weak: per.length > 1 && per[per.length - 1][1] - per[0][1] > .15 ? per[0][0] : null };
  result(); controls(); draw();
}
function tap(r) {
  const row = S.rows[r]; if (!row) return; C.unlock();
  const b = S.mode ? heard() : -1, L = S.L, T = len(L);
  // the pad plays its drum, or for a tune or chords whichever note is due
  let i = 0; if (S.mode) { const at = ((b - (S.mode == 'turn' ? L.num : 0)) % T + T) % T; let bd = 1e9; row.n.forEach((x, j) => { const d = Math.abs(x.w - at), e = Math.min(d, T - d); if (e < bd) { bd = e; i = j; } }); }
  else { i = S.idle = ((S.idle == null ? -1 : S.idle) + 1) % row.n.length; }
  const n = row.n[i], now = ctx.currentTime + .003;
  if (row.part.k) C.playDrum(row.part.k, now, Math.max(80, n.v)); else for (const p of n.ps) C.playNote(row.part.i, p, now, Math.max(.12, n.d * 60 / S.bpm * .95), Math.max(80, n.v), C.master);
  const pad = $(`#paPads [data-r="${r}"]`); pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 110);
  if (S.mode != 'turn' || b < L.num - .5) return;
  S.taps.push({ r, b, bpm: S.bpm });
  const m = nearest(row, T, loopsOf(), L.num, b, S.bpm, S.hit[r]); let say, c = '';
  if (m) { S.hit[r].set(m[0], m[1]); S.flash[r] = performance.now(); say = Math.abs(m[1]) <= TIGHT ? 'On it' : m[1] < 0 ? 'Early' : 'Late'; c = say == 'On it' ? 'good' : ''; }
  else if (nearest(row, T, loopsOf() + 1, L.num, b, S.bpm, S.hit[r])) say = ''; // carried on into the next time round: that is no mistake
  else { S.extra++; say = 'Extra'; c = 'bad'; }
  const f = $('#paSay'); f.textContent = say; f.className = c;
}

// ---------- the strip: matches slide towards the striker and light when you catch them
function loop() { cancelAnimationFrame(S.raf); const f = () => { draw(); if (S.mode) S.raf = requestAnimationFrame(f); }; f(); }
function draw() {
  const cv = $('#paStrip'); if (!cv || !S.L) return;
  const L = S.L, dpr = Math.min(3, devicePixelRatio || 1), W = cv.clientWidth, RH = 50, H = 24 + RH * S.rows.length;
  if (cv.width != Math.round(W * dpr) || cv.height != Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; }
  const g = cv.getContext('2d'), T = len(L), turn = S.mode == 'turn', b0 = turn ? L.num : 0, p = S.mode ? heard() : -.0001;
  const X = Math.round(W * .2), ppb = Math.min((W - X) / Math.max(2, 2.3 * S.bpm / 60), 150);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const x = b => X + (b - p) * ppb, gs = new Set(); let a = 0; for (const n of L.group) { gs.add(a); a += n; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let b = Math.ceil(p - X / ppb); x(b) < W + 20; b++) { if (b < 0) continue; const m = b % L.num, one = m == 0, grp = gs.has(m);
    g.fillStyle = one ? 'rgba(245,219,174,.55)' : grp ? 'rgba(245,219,174,.3)' : 'rgba(245,219,174,.12)'; g.fillRect(x(b) - (one ? 1 : .5), 22, one ? 2 : 1, H - 22);
    g.font = `700 ${one || grp ? 15 : 12}px "Archivo Narrow",sans-serif`; g.fillStyle = one || grp ? '#f2c868' : '#8fb3ab'; if (ppb > 15 || grp) g.fillText(L.count ? L.count[m] : m + 1, x(b), 11); }
  g.fillStyle = '#6e3424'; g.fillRect(X - 5, 22, 10, H - 22); g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 24; y < H; y += 5) g.fillRect(X - 5, y, 10, 2);
  S.rows.forEach((row, r) => { const y = 24 + RH * r + RH / 2, col = INK[r];
    for (let k = Math.max(0, Math.floor((p - X / ppb - b0) / T)); b0 + k * T < p + (W - X) / ppb + 1 && !(turn && k >= loopsOf()); k++) row.n.forEach((n, i) => {
      const at = b0 + k * T + n.w, q = x(at); if (q < -20 || q > W + 20) return;
      const e = turn && S.hit[r] ? S.hit[r].get(k * row.n.length + i) : undefined, got = e !== undefined, gone = turn && !got && (p - at) * 60 / S.bpm > WIN, soft = n.v < 60, R = soft ? 6 : n.v > 100 ? 11 : 9;
      g.globalAlpha = gone ? .3 : 1; g.fillStyle = '#cfae7a'; g.fillRect(q - 1.5, y, 3, RH / 2 - 5); // the stick
      if (got) { const c = g.createRadialGradient(q, y, 1, q, y, R * 2.1); c.addColorStop(0, '#fff3cf'); c.addColorStop(.45, 'rgba(242,200,104,.8)'); c.addColorStop(1, 'rgba(242,200,104,0)'); g.fillStyle = c; g.beginPath(); g.arc(q, y, R * 2.1, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(q, y, R * .82, R, 0, 0, 7); if (soft && !got) { g.strokeStyle = col; g.lineWidth = 2; g.stroke(); } else { g.fillStyle = got ? '#fff3cf' : col; g.fill(); } g.globalAlpha = 1; });
    const since = performance.now() - S.flash[r]; if (since < 160 && !reduced.matches) { g.fillStyle = `rgba(242,200,104,${.5 * (1 - since / 160)})`; g.fillRect(X - 9, y - RH / 2 + 2, 18, RH - 4); } });
  if (S.mode) { P.lightUp($('#paLights'), { num: L.num }, p); const w = $('#paWhere'); if (w) { const c = P.pos() == -1 && performance.now() - S.at > 300 ? 'Loading sounds…' : turn && p < L.num ? 'Count in' : `Bar ${Math.floor(Math.max(0, p - b0) / L.num) % (turn ? 1e9 : L.bars) + 1}${turn ? ` of ${loopsOf() * L.bars}` : ''}`; if (w.textContent != c) w.textContent = c; } }
}

// ---------- screens
const matches = n => `<span class="pa-lit" role="img" aria-label="${n} of 3 matches lit">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
function listView() {
  const el = $('#playalong');
  el.innerHTML = `<img class="badge" src="art/labels/playalong.svg" alt=""><h2>Play-along lessons</h2><p class="hint">Learn a real groove by tapping it. Hear a part, take your turn with the band, then put the parts together. Each lesson takes a few minutes.</p>
  <div class="lsn-list">${LIST.map(L => { const s = Math.min(PF.step[L.id] || 0, L.steps.length); return `<button class="row2" data-pa="${L.id}"><i class="gl meter" aria-hidden="true">${L.num}/${L.den}</i><span>${L.name}<small>${PF.best[L.id] ? 'Learned. ' : s ? `Step ${s} of ${L.steps.length} done. ` : ''}${L.blurb}</small></span>${PF.best[L.id] ? matches(PF.best[L.id]) : ''}</button>`; }).join('')}</div>
  <div class="tools"><button class="btn" data-go="home">Home</button></div>`;
  for (const b of el.querySelectorAll('[data-pa]')) b.onclick = () => { C.unlock(); open(b.dataset.pa); };
}
function open(id, i) {
  const L = LIST.find(x => x.id === id); if (!L) return; P.stop(); S.L = L; dry(); const ps = Object.values(L.parts);
  if (C.load) C.load([...new Set(ps.filter(p => p.i).map(p => p.i))], ['stick', ...new Set(ps.filter(p => p.k).map(p => p.k))]).then(bad => { if (bad && S.L === L) C.note('Some sounds couldn\'t be loaded. Check you\'re online, then open the lesson again.'); });
  const done = PF.step[id] || 0; go(i != null ? i : done >= L.steps.length ? 0 : done); scrollTo(0, 0);
}
function go(i) { P.stop(); S.i = i; S.res = null; S.idle = null; S.help = false; S.bpm = Math.round(S.L.bpm * step().pace); S.rows = rowsOf(S.L, step()); S.hit = S.rows.map(() => new Map()); lessonView(); }
function lessonView() {
  const L = S.L, st = step(), n = L.steps.length, el = $('#playalong');
  el.innerHTML = `<img class="badge" src="art/labels/playalong.svg" alt=""><h2>${L.name}</h2><p class="hint">${S.i ? `${L.num}/${L.den}, counted ${L.group.join('+')}` : L.about}</p>
  <div class="lsn-now lsn-card"><small>Step ${S.i + 1} of ${n}</small><b>${st.t}</b>${st.say}</div>
  <canvas id="paStrip" class="pa-strip" role="img" aria-label="Your part: ${S.rows.map(r => `${r.part.n}, ${r.n.length} taps every ${L.bars > 1 ? L.bars + ' bars' : 'bar'}`).join('; ')}"></canvas>
  <div class="pa-info"><span class="lsn-lights" id="paLights" aria-hidden="true">${P.lightsHTML(L)}</span><b id="paSay"></b><span class="lsn-where" id="paWhere"></span></div>
  <div class="pa-pads" id="paPads">${S.rows.map((r, i) => `<button data-r="${i}" style="--c:${INK[i]}">${r.part.n}</button>`).join('')}</div>
  <div class="tools pa-go"><button class="btn" id="paListen"></button><button class="btn" id="paTurn"></button></div>
  <div class="pa-res lsn-card" id="paRes" role="status"></div>
  <div class="row pa-tempo"><label>Tempo <input type="range" id="paBpm" min="${Math.round(L.bpm * .5)}" max="${Math.round(L.bpm * 1.15)}" value="${S.bpm}"></label><output id="paBpmO"></output></div>
  <div class="row"><button class="chip" id="paHelp" aria-pressed="false">Play my part quietly too</button></div>
  <div class="tools"><button class="btn" id="paPrev"${S.i ? '' : ' disabled'}>Back a step</button><button class="btn" id="paNext"${S.i < n - 1 ? '' : ' disabled'}>Next step</button><button class="btn" id="paOpen">Open in the Studio</button><button class="btn" id="paAll">All lessons</button></div>`;
  const tempo = () => { $('#paBpmO').textContent = S.bpm + ' bpm' + (S.bpm < L.bpm * .95 ? `, full speed is ${L.bpm}` : ''); };
  tempo(); controls(); draw();
  $('#paPads').onpointerdown = e => { const b = e.target.closest('[data-r]'); if (b) { e.preventDefault(); tap(+b.dataset.r); } };
  $('#paPads').onclick = e => { const b = e.target.closest('[data-r]'); if (b && e.detail === 0) tap(+b.dataset.r); }; // Enter, Space or a screen reader
  $('#paListen').onclick = () => S.mode == 'listen' ? P.stop() : start(false);
  $('#paTurn').onclick = () => S.mode == 'turn' ? P.stop() : start(true);
  $('#paBpm').oninput = e => { S.bpm = +e.target.value; tempo(); P.setTempo(S.bpm); if (!S.mode) draw(); };
  $('#paHelp').onclick = () => { S.help = !S.help; const h = $('#paHelp'); h.classList.toggle('on', S.help); h.setAttribute('aria-pressed', S.help); if (S.mode == 'turn') start(true); };
  $('#paPrev').onclick = () => go(S.i - 1); $('#paNext').onclick = () => go(S.i + 1);
  $('#paAll').onclick = () => { S.L = null; P.stop(); listView(); scrollTo(0, 0); };
  $('#paOpen').onclick = async () => { P.stop(); if (await C.openBeat(toStudio(L), 'drums')) C.note(`${L.name} is in the Studio, every part of it. Change anything you like.`); };
}
function controls() {
  const a = $('#paListen'), b = $('#paTurn'); if (!a) return;
  a.textContent = S.mode == 'listen' ? 'Stop' : 'Listen'; b.textContent = S.mode == 'turn' ? 'Stop' : S.res ? 'Go again' : 'My turn';
  a.classList.toggle('red', S.mode == 'listen'); b.classList.toggle('red', S.mode != 'listen' && !(S.res && S.res.ok && !S.res.last));
  if (!S.mode) { P.lightUp($('#paLights'), { num: S.L.num }, -1); $('#paSay').textContent = ''; $('#paWhere').textContent = `${S.L.bars} bar${S.L.bars > 1 ? 's' : ''}, round and round`; draw(); }
}
function result() {
  const el = $('#paRes'), R = S.res; if (!el) return; if (!R) { el.innerHTML = ''; return; }
  const ms = Math.round(Math.abs(R.mean) * 1000), tips = [];
  if (!R.taps) tips.push('No taps that time. Tap the pads under the strip when a match reaches the striker.');
  else {
    if (R.lag) tips.push(`Your taps all run about ${Math.round(Math.abs(R.lag) * 1000)} ms ${R.lag > 0 ? 'late' : 'early'}. Wireless headphones and speakers do that.`);
    else if (ms >= 25) tips.push(R.mean > 0 ? `You sit about ${ms} ms behind the band. Aim for the front of the beat.` : `You rush by about ${ms} ms. Wait for the band.`);
    if (R.weak) tips.push(`${R.weak} is the one that slips. Listen once more and follow only that.`);
    if (R.extra > R.all * .15) tips.push(`${R.extra} extra taps. Leave the gaps empty.`);
    if (R.help) tips.push('Switch off “Play my part quietly too” to finish the step.');
    else if (!R.ok && !R.lag) tips.push('Slow it down and go again.');
    else if (R.ok && R.last && R.slow) tips.push(`Now take it up to ${S.L.bpm} bpm to light your matches.`);
  }
  el.innerHTML = `<b>${R.ok ? R.last ? (R.slow ? 'That’s the whole groove' : 'You’ve got the groove') : 'That’s it' : R.taps ? 'Nearly' : 'Your turn'}</b>${R.ok && !R.slow && R.last ? matches(R.lit) : ''}<span>${R.taps ? `${R.hits} of ${R.all} taps caught. ` : ''}${tips.join(' ')}</span>
  <div class="tools">${R.lag ? '<button class="btn" id="paLag">Fit to my speaker</button>' : ''}${R.ok && !R.last ? '<button class="btn red" id="paOn">On to the next step</button>' : ''}</div>`;
  if ($('#paOn')) $('#paOn').onclick = () => { go(S.i + 1); scrollTo(0, 0); };
  if ($('#paLag')) $('#paLag').onclick = () => { PF.lag = Math.max(-.2, Math.min(.5, PF.lag + R.lag)); save(); S.res = null; el.innerHTML = '<span>Done. Your taps are now marked against what you hear. Go again.</span>'; controls(); };
}
document.addEventListener('keydown', e => { if (!S.L || $('#playalong').hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const r = KEYS.indexOf(e.key.toLowerCase()); if (r >= 0 && r < S.rows.length) { e.preventDefault(); tap(r); } });
addEventListener('resize', () => { if (S.L && !$('#playalong').hidden) draw(); });

const css = document.createElement('style');
css.textContent = `
.pa-strip{scroll-margin-top:8px;display:block;width:100%;height:74px;border-radius:var(--r);background:var(--well);border:1.5px solid var(--line)}
.pa-info{display:flex;align-items:center;gap:8px;min-height:34px}.pa-info .lsn-where{margin-left:auto;font-size:14px;white-space:nowrap}
.pa-info .lsn-lights{gap:4px;flex:none}#paSay{color:var(--ash);font-size:17px;white-space:nowrap}#paSay.good{color:var(--fl)}#paSay.bad{color:#f08a70}
.pa-pads{display:flex;gap:8px;margin:2px 0 10px;touch-action:none;user-select:none;-webkit-user-select:none}
.pa-pads button{flex:1;height:112px;border-radius:var(--r);border:2px solid var(--c);background:var(--well);color:var(--c);font-weight:700;font-size:18px;line-height:1.1;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.pa-pads button.hit{background:var(--c);color:var(--coal)}
.pa-tempo{flex-wrap:nowrap}.pa-tempo label{flex:1}.pa-tempo input{flex:1;width:60px;max-width:180px}.pa-tempo output{flex:none}
.pa-go{margin:0 0 12px}.pa-go .btn{flex:1}
.pa-res:not(:empty){padding:10px 12px;margin:0 0 12px;line-height:1.35}
.pa-res b{font-size:19px;color:var(--fl);margin-right:8px}.pa-res>span:not(.pa-lit){display:block}.pa-res .tools:empty{display:none}.pa-res .pa-lit{vertical-align:-5px}
.pa-lit{display:inline-flex;gap:2px;flex:none}
#playalong .row2 .gl.meter{width:46px;font:700 18px/1 "Archivo Narrow",sans-serif;color:var(--char)}
`;
document.head.append(css);

function show(v) { if (v !== 'playalong') { if (S.L) C.setBus(); S.L = null; cancelAnimationFrame(S.raf); S.mode = null; return; } S.L = null; listView(); }
window.cadencePlayalong = { show, open, LIST, notesOf, eventsOf, toStudio, lagOf, rowsOf, len, tap, state: () => ({ mode: S.mode, step: S.i, res: S.res, bpm: S.bpm, pos: S.mode ? heard() + PF.lag * S.bpm / 60 : -1, loops: S.L ? loopsOf() : 0 }), saved: () => PF };
})();
