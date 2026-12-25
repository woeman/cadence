// Hum a tune, get a melody: turns a recording of someone humming, singing "la la" or whistling into notes on the grid.
// Four steps, each a plain function with no page and no sound in it, so it runs in the page, in a Worker and in Node alike:
//   track  the pitch and loudness, a hundred times a second      notes  which notes were sung, and when
//   fit    those notes on the beat, in any meter                 keys   which keys the tune could be in
// live is a quick pitch reading for the screen while someone is still singing.
(() => {
'use strict';
const HOP = .01, FMIN = 74, FMAX = 2300;
const midi = f => 69 + 12 * Math.log2(f / 440), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pct = (a, q) => { const b = Array.from(a).sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(q * b.length))] : NaN; };
const med = a => pct(a, .5);

// ---------- hearing: pitch candidates
// Down to about 8 kHz: nothing above FMAX is needed to follow a tune, and it leaves out hiss and most of an "s" or a "t".
function shrink(x, sr) {
  const k = Math.max(1, Math.round(sr / 8000)), H = k > 1 ? 5 * k : 0, h = [], n = Math.floor(x.length / k), y = new Float32Array(n);
  for (let i = -H, c = 2 * 2500 / sr; i <= H; i++) h.push((i ? Math.sin(Math.PI * c * i) / (Math.PI * i) : c) * (.5 + .5 * Math.cos(Math.PI * i / (H + 1))));
  const g = H ? h.reduce((a, b) => a + b) : h[0];
  for (let j = 0; j < n; j++) { let s = 0; const at = j * k - H, a = Math.max(0, -at), b = Math.min(h.length, x.length - at); for (let i = a; i < b; i++) s += h[i] * x[at + i]; y[j] = s / g; }
  // rumble goes, and so do 50 and 60 Hz mains hum, which sit just under the lowest note anyone hums
  const r = sr / k, biquad = (f, q, notch) => { const w = 2 * Math.PI * f / r, c = Math.cos(w), al = Math.sin(w) / 2 / q, a0 = 1 + al;
    const b0 = (notch ? 1 : (1 + c) / 2) / a0, b1 = (notch ? -2 * c : -(1 + c)) / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const v = y[i], o = b0 * (v + x2) + b1 * x1 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } };
  biquad(65, .7); biquad(50, 3, true); biquad(60, 3, true);
  return [y, r];
}
// How well the sound around sample c matches itself one period later, for every period, with a window centred on c.
// Peaks are candidates: [pitch, how good]. A sound also repeats after two periods, so longer ones pay a little.
function peaks(x, E, r, c, R) {
  const lo = Math.floor(r / FMAX), hi = Math.ceil(r / FMIN), W = Math.round(r * .026), out = [];
  for (let l = lo - 1; l <= hi + 1; l++) {
    const a = clamp(c - ((W + l) >> 1), 0, x.length - W - l), b = a + l; let s = 0;
    for (let i = 0; i < W; i++) s += x[a + i] * x[b + i];
    R[l] = 2 * s / (E[a + W] - E[a] + E[b + W] - E[b] + 1e-12);
  }
  const top = l => { const d = R[l - 1] - 2 * R[l] + R[l + 1], q = d < 0 ? clamp((R[l - 1] - R[l + 1]) / 2 / d, -.5, .5) : 0; return [l + q, R[l] - (R[l - 1] - R[l + 1]) * q / 4]; };
  for (let l = lo; l <= hi; l++) if (R[l] > .35 && R[l] >= R[l - 1] && R[l] > R[l + 1]) {
    let [T, v] = top(l), w = v;
    // a high note's period is only a few samples, so measure it over several periods in a row
    for (let k = 2, p = T; k * T < hi - 1 && k <= 8; k++) { let q = Math.round(p * k); if (R[q + 1] > R[q]) q++; else if (R[q - 1] > R[q]) q--;
      if (R[q] < v - .15 || R[q] < R[q - 1] || R[q] < R[q + 1]) break; const t = top(q); T = p = t[0] / k; w = Math.max(w, t[1]); }
    if (T < 12) v = Math.min(w, v + (T < 5 ? .2 : .06)); // so coarse a peak reads low
    out.push([midi(r / T), Math.min(1, v) - .04 * Math.log2(T / lo)]);
  }
  return out.sort((a, b) => b[1] - a[1]).slice(0, 6);
}
const sums = x => { const E = new Float64Array(x.length + 1); for (let i = 0; i < x.length; i++) E[i + 1] = E[i] + x[i] * x[i]; return E; };

function track(samples, sr) {
  const [x, r] = shrink(samples, sr), n = Math.floor(samples.length / sr / HOP), m = new Float32Array(n).fill(NaN), db = new Float32Array(n).fill(-120);
  if (x.length < r * .06) return { hop: HOP, m, db };
  const E = sums(x), H = Math.round(r * .013), win = Array.from({ length: 2 * H + 1 }, (_, i) => .5 + .5 * Math.cos(Math.PI * (i - H) / (H + 1))), ws = win.reduce((a, b) => a + b);
  for (let f = 0; f < n; f++) { const c = Math.round(f * HOP * r); let s = 0; for (let i = Math.max(0, H - c); i <= 2 * H && c - H + i < x.length; i++) s += win[i] * x[c - H + i] ** 2; db[f] = 10 * Math.log10(s / ws + 1e-12); }
  // the room's own level, and the singer's. Anything near the room's level is room; with no gaps to hear the room in, only a clear pitch counts
  const room = pct(db, .06), loud = pct(db, .93), gate = Math.max(-72, Math.min(room + 5, loud - 14));
  // the likeliest path through the candidates: jumps cost, and so does starting or stopping. State 0 is "not singing"
  const C = [], B = [], R = new Float32Array(Math.ceil(r / FMIN) + 3); let P = [0], was = [];
  for (let f = 0; f < n; f++) {
    const c = db[f] < gate ? [] : peaks(x, E, r, Math.round(f * HOP * r), R), need = .5 + .3 * clamp(1 - (db[f] - room) / 8, 0, 1), back = [0], now = [P[0]];
    was.forEach((w, j) => { if (P[j + 1] - .25 > now[0]) { now[0] = P[j + 1] - .25; back[0] = j + 1; } });
    c.forEach(([p, v], i) => { let b = P[0] - .25, k = 0;
      was.forEach((w, j) => { const d = Math.abs(w[0] - p), s = P[j + 1] - Math.min(.7, d < .5 ? d * .1 : .05 + d * .05); if (s > b) { b = s; k = j + 1; } });
      now.push(b + v - need); back.push(k); });
    C.push(c); B.push(back); P = now; was = c;
  }
  for (let f = n - 1, k = P.indexOf(Math.max(...P)); f >= 0; f--) { if (k) m[f] = C[f][k - 1][0]; k = B[f][k]; }
  return { hop: HOP, m, db };
}

// ---------- which notes were sung
// The steady levels in a stretch of singing. Every quarter tone is a possible level and changing level costs, so a scoop, a slide or
// vibrato is cheaper to put up with than to call a new note. Gives [from, to) pieces.
function levels(m, a, b) {
  let lo = Infinity, hi = -Infinity; for (let i = a; i < b; i++) { lo = Math.min(lo, m[i]); hi = Math.max(hi, m[i]); }
  lo = Math.floor(lo * 4) / 4; const N = Math.ceil((hi - lo) * 4) + 1, FAR = 4, STEP = 4, NEAR = 7, back = []; let P = new Float64Array(N);
  for (let i = a; i < b; i++) {
    const Q = new Float64Array(N), k = new Int16Array(N), L = new Int16Array(N), U = new Int16Array(N); let any = 0;
    for (let j = 1; j < N; j++) { L[j] = P[j] < P[L[j - 1]] ? j : L[j - 1]; if (P[j] < P[any]) any = j; }
    U[N - 1] = N - 1; for (let j = N - 2; j >= 0; j--) U[j] = P[j] < P[U[j + 1]] ? j : U[j + 1];
    for (let j = 0; j < N; j++) {
      let s = P[j], w = j; const go = (q, c) => { if (P[q] + c < s) { s = P[q] + c; w = q; } };
      if (i > a) { if (j >= FAR) go(L[j - FAR], STEP); if (j + FAR < N) go(U[j + FAR], STEP); go(any, NEAR); }
      Q[j] = s + Math.min(1, Math.abs(m[i] - lo - j / 4) / .9); k[j] = w;
    }
    P = Q; back.push(k);
  }
  const out = []; let j = P.indexOf(Math.min(...P)), end = b;
  for (let i = b - 1; i > a; i--) { const w = back[i - a][j]; if (w != j) { out.unshift([i, end]); end = i; j = w; } }
  out.unshift([a, end]); return out;
}
// Where the same breath starts a new note: the loudness dips and comes back quickly ("da da"), more than a wobble in the voice does.
function dips(db, m, a, b) {
  const cut = [], wob = []; let from = a;
  for (let i = a + 4; i < b - 4; i++) {
    let low = true; for (let j = Math.max(a, i - 5); j <= Math.min(b - 1, i + 5); j++) if (db[j] < db[i] || (db[j] == db[i] && j < i)) low = false;
    if (!low) continue;
    let L = -200, R = -200, near = -200; for (let j = Math.max(from, i - 25); j < i; j++) L = Math.max(L, db[j]);
    for (let j = i + 1; j < Math.min(b, i + 16); j++) { R = Math.max(R, db[j]); if (j <= i + 4) near = Math.max(near, db[j]); }
    // vibrato makes the loudness wobble too, so where the pitch is swinging a dip has to stand well clear of the usual wobble
    const deep = Math.min(L, R) - db[i], near12 = m.subarray(Math.max(a, i - 12), Math.min(b, i + 13)), sway = pct(near12, .9) - pct(near12, .1);
    wob.push(deep); const usual = wob.length > 3 ? med(wob.slice(-7)) : 7;
    if (deep < (sway > .3 ? clamp(2.2 * usual, 4.8, 7.2) : 3.5) || (deep < 9 && near - db[i] < (deep > 4 * usual ? 2 : Math.max(3, .45 * deep)))) continue;
    // the new note is heard where the loudness climbs fastest
    let on = i + 1; for (let j = i + 1; j <= Math.min(b - 2, i + 7); j++) if (db[j] - db[j - 1] > db[on] - db[on - 1]) on = j;
    cut.push(on); from = on;
  }
  return cut;
}
function notes(tr) {
  const { hop, db } = tr, m = Float32Array.from(tr.m), n = m.length, runs = [], raw = [];
  for (let i = 0; i < n; i++) if (m[i] == m[i]) { let j = i; while (j < n && m[j] == m[j]) j++;
    const p = runs[runs.length - 1], gap = p ? i - p[1] : 99;
    // a moment where the pitch was lost but the voice carried on is not a gap
    if (gap <= 4 && Math.abs(m[i] - m[p[1] - 1]) < 1.5 && Math.min(db[p[1] - 1], db[i]) - Math.min(...db.subarray(p[1], i)) < 3) { for (let k = p[1]; k < i; k++) m[k] = m[p[1] - 1]; p[1] = j; } else runs.push([i, j]);
    i = j; }
  for (const [a, b] of runs) { const cut = [a, ...dips(db, m, a, b), b];
    for (let c = 1; c < cut.length; c++) {
      const S = levels(m, cut[c - 1], cut[c]).map(([s, e]) => ({ s, e })), size = q => { const l = q.e - q.s, f = m.subarray(q.s + Math.floor(Math.max(l * .25, Math.min(8, l * .5))), q.e - Math.floor(l * .1));
        q.y = med(f); q.still = 0; for (let i = q.s; i < q.e; i++) if (Math.abs(m[i] - q.y) < .4) q.still++; return q; };
      S.forEach(size);
      // too short or never settling: a scoop belongs to the note it leads to, a fall to the note it leaves, a slide half to each
      for (let i = 0; i < S.length && S.length > 1; i++) { const q = S[i], l = S[i - 1], r = S[i + 1];
        if (q.still >= (l && r ? 5 : 6) && q.still > (q.e - q.s) * .35) continue;
        if (l && r) l.e = r.s = (q.s + q.e) >> 1; else if (r) r.s = q.s; else l.e = q.e;
        S.splice(i, 1); if (l) size(l); if (r) size(r); i = -1; }
      for (let i = 1; i < S.length; i++) if (Math.abs(S[i].y - S[i - 1].y) < .55) { S[i - 1].e = S[i].e; size(S[i - 1]); S.splice(i--, 1); }
      raw.push(...S); } }
  for (const q of raw) q.db = pct(db.subarray(q.s, q.e), .75);
  // blips: too short to be a note, or short and faint, or the count-in's click leaking into the mic (short, high, far from the tune)
  const long = raw.filter(q => q.e - q.s >= 12), mid = med(long.map(q => q.y)), lev = med(long.map(q => q.db));
  const N = raw.filter(q => { const l = q.e - q.s; return !(l < 7 || (l < 12 && (q.y > 83 && !(q.y - mid < 10) || q.db < lev - 12)) || q.db < lev - 26 || (l < 30 && Math.abs(q.y - mid) > 26)); });
  // one unwavering tone from the first moment to the last is a machine, not a singer
  if (!N.length || (N.length == 1 && n > 100 && N[0].e - N[0].s > n * .96 && pct(db, .97) - pct(db, .03) < 1.5)) return { tune: 0, list: [] };
  // how sharp or flat the singer sits. It may wander, so it is a path from note to note, with sudden changes costing most
  const O = Array.from({ length: 45 }, (_, i) => -.65 + i * .025), back = []; let P = O.map(o => .6 * (o + .03) ** 2);
  for (const q of N) { const w = Math.min(1.5, (q.e - q.s) * hop / .3), k = []; P = O.map((o, i) => { let b = Infinity;
      for (let j = Math.max(0, i - 6); j <= Math.min(44, i + 6); j++) { const s = P[j] + 14 * (O[j] - o) ** 2 + .004 * Math.abs(i - j); if (s < b) { b = s; k[i] = j; } }
      const d = q.y - o - Math.round(q.y - o); return b + w * Math.min(.12, d * d); }); back.push(k); }
  let o = P.indexOf(Math.min(...P)); for (let i = N.length - 1; i >= 0; i--) { N[i].o = O[o]; o = back[i][o]; }
  return { tune: clamp(+med(N.map(q => q.o)).toFixed(3), -.5, .5), list: N.map(q => ({ s: +(q.s * hop).toFixed(3), e: +(q.e * hop).toFixed(3), p: Math.round(q.y - q.o), db: +q.db.toFixed(1) })) };
}

// ---------- onto the beat
// How unexpected a note is on each step of the bar: least on beat one, then where a group starts, then on a beat, then between beats.
function weights(num, group, spb) {
  const heads = [0]; for (const g of group && group.length ? group : num == 4 ? [2, 2] : [num]) heads.push(heads[heads.length - 1] + g);
  return Array.from({ length: num * spb }, (_, i) => i == 0 ? 0 : i % spb ? (spb % 2 == 0 && i % (spb / 2) == 0 ? .75 : spb == 3 ? .8 : 1.2) : heads.includes(i / spb) ? .2 : .5);
}
const LOOSE = .04; // seconds: how far off the beat an ordinary singer lands
function fit(list, o) {
  o = o || {}; const num = o.num || 4, spb = o.spb || 4, bar = num * spb, W = weights(num, o.group, spb), beat = o.mode != 'free', L = (list || []).filter(q => q.e > q.s).sort((a, b) => a.s - b.s);
  const none = { bpm: o.bpm || 100, notes: [], bars: beat && o.bars || 1, shift: 0, late: 0 }; if (!L.length) return none;
  const gapTo = L.map((q, i) => (L[i + 1] ? L[i + 1].s : q.e) - q.s), usual = med(gapTo), loud = med(L.map(q => q.db || 0));
  // long and loud notes say the most about where the beat is
  const say = L.map((q, i) => clamp(.4 + .6 * gapTo[i] / usual + clamp(((q.db || 0) - loud) / 12, -.2, .5), .3, 2.2)), all = say.reduce((a, b) => a + b);
  let bpm = o.bpm || 100, shift = 0, X, D; // X: where each note starts, D: how long it lasts, both in steps and not yet rounded
  if (beat) {
    const rate = bpm / 60 * spb, start = o.start || 0;
    const cost = sh => { let c = 0; L.forEach((q, i) => { const x = (q.s - start - sh) * rate, k = Math.round(x); c += say[i] * (Math.min(4, ((x - k) / rate / LOOSE) ** 2) + W[((k % bar) + bar) % bar] + (k < 0 ? 2 : 0)); });
      return c / all + (sh / .16) ** 2 * (sh < 0 ? .3 : .15); };
    let best = cost(0) - .22; for (let sh = -.2; sh <= .2401; sh += .01) { const c = cost(sh); if (c < best) { best = c; shift = +sh.toFixed(3); } }
    X = L.map(q => (q.s - start - shift) * rate); D = L.map(q => (q.e - q.s) * rate);
  } else {
    // Follow the singer: walk from note to note, and let each one pull the beat a little towards it, so a tempo that drifts stays on the grid.
    const walk = b => { const r = b / 60 * spb, k = [0], x = [0]; let c = 0, slow = 1;
      for (let i = 1, at = 0; i < L.length; i++) { const step = (L[i].s - L[i - 1].s) * r * slow; at += step; const n = Math.max(k[i - 1] + 1, Math.round(at)), e = at - n;
        k.push(n); x.push(at); c += say[i] * Math.min(5, (e / r / LOOSE) ** 2); at -= e * .35; slow = clamp(slow - .12 * e / Math.max(step, spb), .93, 1.07); }
      return { k, x, c: c / all, slow }; };
    const hint = o.bpm, lo = hint ? hint * .7 : 60, hi = hint ? hint * 1.42 : 180, mid = hint || 108; let best = Infinity, w, at0 = 0;
    for (let b = lo; b <= hi; b *= 1.01) { const t = walk(b), far = (Math.log2(b / mid) / (hint ? .35 : .7)) ** 2 * .25 + (hint ? .8 : .2) * Math.log(b / mid); // a finer grid fits anything, so it has to earn it
      for (let p = 0; p < bar; p++) { let c = t.c + far + (p ? .07 + (p % spb ? .15 : 0) : 0); for (let i = 0; i < L.length; i++) c += say[i] * W[(t.k[i] + p) % bar] / all;
        if (c < best) { best = c; w = t; bpm = b; at0 = p; } } }
    // the speed that the notes, once placed, really had
    const mk = w.k.reduce((a, b) => a + b) / L.length, ms = L.reduce((a, q) => a + q.s, 0) / L.length; let u = 0, v = 0; L.forEach((q, i) => { u += (w.k[i] - mk) * (q.s - ms); v += (q.s - ms) ** 2; });
    if (L.length < 3) bpm = mid; else if (u > 0) bpm = clamp(u / v * 60 / spb, lo, hi);
    bpm = Math.round(bpm); X = w.x.map(x => x + at0); D = L.map(q => (q.e - q.s) * bpm / 60 * spb);
  }
  // Each note to its nearest place, no two on the same one: the cheapest mix of nudging a note along and leaving it out.
  const g = o.snap == 'beat' ? spb : 1, snap = o.snap !== '', lose = g > 1 ? .3 : .6; let T = X.map(x => x < 0 && x > -.6 ? 0 : x), keep = T.map((x, i) => x >= 0 && !(i && T[i - 1] >= x));
  if (snap) {
    let P = [{ k: -1, c: 0 }];
    T.forEach((x, i) => { const y = x / g, near = Math.round(y), next = new Map(), put = (k, c, up, on) => { const h = next.get(k); if (!h || c < h.c) next.set(k, { k, c, up, on }); };
      for (const s of P) { put(s.k, s.c + (x < 0 ? 0 : lose * clamp(D[i] / g * 1.2, .5, 1.5)), s, null); if (x >= 0) for (let k = Math.max(0, near - 1); k <= near + 1; k++) if (k > s.k) put(k, s.c + (y - k) ** 2, s, k); }
      P = [...next.values()].sort((a, b) => a.c - b.c).slice(0, 8); });
    for (let s = P[0], i = L.length - 1; i >= 0; i--, s = s.up) { keep[i] = s.on != null; if (keep[i]) T[i] = s.on * g; }
  }
  const last = beat ? (o.bars ? o.bars * bar : Infinity) : 16 * bar, sec = bpm / 60 * spb, K = L.map((q, i) => i).filter(i => keep[i]), IN = K.filter(i => T[i] < last - 1e-6), late = K.length - IN.length;
  if (!IN.length) return { ...none, bpm, shift, late };
  const out = IN.map((i, j) => { const nx = j + 1 < IN.length ? IN[j + 1] : -1, room = (nx < 0 ? Infinity : T[nx]) - T[i];
    // a breath before the next note is not a rest; a longer silence is
    const hush = nx < 0 ? Infinity : X[nx] - X[i] - D[i]; let d = hush < Math.max(.17 * sec, .28 * (X[nx] - X[i])) ? room : snap ? Math.max(1, Math.round(D[i] + .15)) : Math.max(.1, D[i]);
    d = Math.min(d, room, last - T[i]);
    if (nx < 0) { const over = (T[i] + d) % bar; if (d > over && over > 0 && over <= spb / 2) d -= over; } // a last note that rings on a touch does not need another bar
    return { t: +(T[i] / spb).toFixed(3), d: +(d / spb).toFixed(3), p: L[i].p, v: Math.round(clamp(80 + 2.5 * ((L[i].db || 0) - loud), 40, 110)) }; }).filter((q, i, a) => !i || q.t > a[i - 1].t);
  const z = out[out.length - 1];
  return { bpm, notes: out, bars: beat && o.bars || clamp(Math.ceil((z.t + z.d) / num - 1e-3), 1, 16), shift, late };
}

// ---------- which key: how well the time spent on each note matches what each key leans on, with a little extra for the note it ends on
const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const swap = (a, i, j) => a.map((v, k) => k == i ? a[j] : k == j ? a[i] : v), MODES = { major: MAJ, minor: MIN, dorian: swap(MIN, 8, 9), mixo: swap(MAJ, 10, 11) };
// A key that leaves out a note you sang costs more than one that merely leans on other notes.
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10, 11], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10] };
function keys(list) {
  if (!list || !list.length) return [];
  const h = new Array(12).fill(0), pc = p => ((p % 12) + 12) % 12, out = []; let all = 0;
  for (const q of list) { const d = Math.min(1.5, q.d ?? q.e - q.s); h[pc(q.p)] += d; all += d; }
  h[pc(list[list.length - 1].p)] += all * .12; h[pc(list[0].p)] += all * .04;
  const flat = a => { const u = a.reduce((x, y) => x + y) / 12, b = a.map(v => v - u), s = Math.hypot(...b) || 1; return b.map(v => v / s); }, H = flat(h);
  for (const sc in MODES) { const M = flat(MODES[sc]); for (let r = 0; r < 12; r++) { let s = sc == 'dorian' || sc == 'mixo' ? -.08 : 0; for (let i = 0; i < 12; i++) s += H[(i + r) % 12] * M[i] - (SCALE[sc].includes(i) ? 0 : h[(i + r) % 12] / all); out.push({ r, sc, score: +s.toFixed(4) }); } }
  return out.sort((a, b) => b.score - a.score);
}

function live(samples, sr) {
  const keep = Math.min(samples.length, Math.round(sr * .085)), [x, r] = shrink(samples.subarray(samples.length - keep), sr), W = Math.round(r * .026), hi = Math.ceil(r / FMIN) + 1;
  if (x.length < W + hi + 2) return NaN;
  const E = sums(x), n = x.length, c = n - ((W + hi) >> 1); if ((E[n] - E[n - W]) / W < 4e-7) return NaN; // about -64 dB: nobody is singing
  const p = peaks(x, E, r, c, new Float32Array(hi + 2))[0]; return p && p[1] > .68 ? p[0] : NaN;
}

globalThis.cadenceHumTrack = { track, notes, fit, keys, live };
})();
