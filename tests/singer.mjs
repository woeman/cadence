// A synthetic singer for tests/humtrack.mjs: an untrained person humming, la-ing or whistling a tune into a phone.
// Everything random comes from a seed, so a recording is the same on every machine and every run.
//   sing(tune('C4 D4 E4:2 -:1'), { bpm, voice, mode, seed, ... }) -> { samples, sr, start, sung, truth, pitchAt, offset }

export function random(seed) {
  let a = seed >>> 0; const u = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // people miss by a bit, not by miles: the bell curve is cut at 2.3 sd
  const g = () => { let x; do x = Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); while (Math.abs(x) > 2.3); return x; };
  return { u, g, between: (lo, hi) => lo + (hi - lo) * u() };
}

// "C4 F#4:2 -:1 | ..." -> the true notes, in beats from the first beat: [{ t, d, p }]. A bare name is one beat, - is a rest, bar lines are only for the reader.
export function tune(text, up = 0) {
  const out = []; let t = 0;
  for (const w of text.split(/[\s|]+/).filter(Boolean)) {
    const [n, d = '1'] = w.split(':'), len = +d;
    if (n != '-') { const m = /^([A-G])([#b]?)(\d)$/.exec(n); if (!m || !(len > 0)) throw new Error('bad note ' + w); out.push({ t, d: len, p: 12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] == '#' ? 1 : m[2] == 'b' ? -1 : 0) + up }); }
    t += len;
  }
  return out;
}
// the ground truth notes in beats, with an optional pickup (beats before the first full bar's downbeat are written as t starting partway into bar 1)
export const truth = (notes, first = 0) => notes.map(n => ({ t: n.t + first, d: n.d, p: n.p }));

const SIZE = { male: 1, female: 1.16, child: 1.32 };
const VOWEL = { la: [[720, 90], [1220, 110], [2600, 170], [3400, 250]], da: [[680, 90], [1300, 110], [2550, 170], [3400, 250]], ooh: [[330, 70], [820, 100], [2300, 180], [3200, 260]], hum: [[260, 70], [1050, 260], [2150, 320]] };

export function sing(notes, o = {}) {
  o = { bpm: 100, sr: 44100, seed: 1, voice: 'female', mode: 'la', lead: .8, tail: .7, late: 0, timing: .018, wander: 0, swing: .5, flat: 0, drift: .12, miss: .12, scoop: .5, slide: .07, vib: .25, vibRate: 5.6, vibNow: false,
    legato: .75, bar: 4, first: 0, accent: .12, breath: .03, room: 34, fan: 0, mains: 0, clicks: 0, clickBar: 4, level: .3, clip: 0, reverb: .12, ...o };
  const { sr } = o, R = random(o.seed), beat = 60 / o.bpm, CB = 32, whistle = o.mode == 'whistle', TAU = 2 * Math.PI;
  // ---- when: the beat the singer has in mind, then their aim
  const swung = t => { const f = t - Math.floor(t); return Math.abs(f - .5) < .01 ? Math.floor(t) + o.swing : t; };
  const wob = R.u() * TAU, clock = t => o.lead + o.late + beat * (t + o.wander * 2 * (Math.sin(t / 9 * TAU + wob) - Math.sin(wob)));
  const sung = notes.map(n => ({ ...n, plan: clock(swung(n.t)), at: 0, end: 0, off: 0 }));
  for (const [i, n] of sung.entries()) { n.at = n.plan + o.timing * R.g(); if (i) n.at = Math.max(n.at, sung[i - 1].at + .06); n.off = o.miss * R.g(); }
  for (const [i, n] of sung.entries()) {
    const next = sung[i + 1], due = clock(swung(n.t + n.d)), touch = next && next.t - n.t - n.d < .01;
    n.same = !!i && sung[i - 1].p == n.p; n.tied = false; n.joined = touch && next.p != n.p && R.u() < o.legato && o.mode != 'da' && !whistle;
    n.end = n.joined ? next.at : touch ? next.at - R.between(.015, .05) - (whistle || o.mode == 'da' ? .03 : 0) : due - R.between(0, .12) * Math.min(1, n.d * beat);
    n.end = Math.max(n.end, n.at + .08); if (i) n.tied = sung[i - 1].joined;
    n.dip = R.u(); n.loud = .85 + .12 * R.g() + (n.t % 1 ? -.06 : .02) + ((n.t + o.first) % o.bar ? 0 : o.accent);   // people lean on the first beat of a bar
     n.scoop = o.scoop * (n.tied ? .25 : 1) * (.4 + 1.6 * R.u()) * 1.4; n.vp = R.u() * TAU; n.vr = o.vibRate * (1 + .06 * R.g());
  }
  const total = (sung.length ? sung.at(-1).end : o.lead) + o.tail, N = Math.ceil(total * sr), K = Math.ceil(N / CB) + 2, dt = CB / sr;
  // ---- control curves, one value every 32 samples: pitch, loudness, breath and how closed the mouth is
  const pitch = new Float32Array(K).fill(NaN), amp = new Float32Array(K), air = new Float32Array(K), shut = new Float32Array(K), smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const d1 = R.u() * TAU, d2 = R.u() * TAU, drift = s => o.drift * (Math.sin(s * .55 + d1) + .5 * Math.sin(s * 1.27 + d2)); let slow = 0, shake = 0;
  let sum = 0, len = 0;
  for (const [i, n] of sung.entries()) {
    const prev = sung[i - 1], next = sung[i + 1], from = n.tied ? n.at : n.at - .02, to = n.end + (n.joined ? 0 : .07); let on = 0, tot = 0;
    for (let k = Math.max(0, Math.ceil(from / dt)); k < K && k * dt < to; k++) {
      const s = k * dt, x = s - n.at, held = n.end - n.at;
      slow += (R.g() - slow) * .02; shake += (R.g() * .5 - shake) * .2;                                    // jitter: a slow wobble and a quick one
      let p = n.p + n.off + drift(s) - n.scoop * Math.exp(-Math.max(0, x) / .038) + slow * .35 + shake * .06;
      const grow = o.vibNow ? smooth(x / .15) : smooth((x - .22) / .3); if (held > .4) p += o.vib * grow * Math.sin(TAU * n.vr * x + n.vp);
      if (n.tied) { const g = smooth((x + o.slide * .4) / o.slide); p = prev.p + prev.off + drift(s) + (p - prev.p - prev.off - drift(s)) * g; }
      if (n.joined && x > held - o.slide * .4) { const g = smooth((x - held + o.slide * .4) / o.slide); p += (next.p + next.off - n.p - n.off) * g; }
      if (!n.joined && x > held - .05) p -= .8 * n.dip * smooth((x - held + .05) / .12);                     // the voice sags as it lets go
      if (x > .08 && x < held - .06) { tot += p - n.p; on++; }
      let a = n.loud * (1 - .22 * smooth(x / Math.max(.4, held))) * (1 + .05 * shake);
      if (n.tied) a *= 1 - (.1 + .15 * n.dip) * Math.exp(-(((x + .005) / .03) ** 2)); else a *= smooth((x + .02) / (o.mode == 'da' ? .035 : .06));
      if (!n.joined) a *= 1 - smooth((x - held + .02) / .08);
      pitch[k] = p + o.flat; amp[k] = Math.max(amp[k], a); air[k] = o.breath * (1 + 2 * Math.exp(-Math.max(0, x) / .04));
      if (o.mode == 'la') shut[k] = Math.exp(-(((x + .015) / .035) ** 2)) * .8;
    }
    n.heard = on ? tot / on : n.off; sum += n.heard * n.d; len += n.d;
    // the join between notes: how people really separate the same note sung twice
    if (prev && !n.tied && n.at - prev.end < .1) for (let k = Math.max(0, Math.floor((n.at - .13) / dt)); k < K && k * dt < n.at + .03; k++) {
      const x = k * dt - n.at + .03, w = smooth((x + .055) / .03) * (1 - smooth((x - .015) / .035)), left = { la: .5, da: .07, ooh: .16, hum: .2, whistle: .05 }[o.mode] * (.7 + .6 * n.dip);
      if (isNaN(pitch[k])) pitch[k] = n.p + n.off + o.flat; const base = Math.max(amp[k], .75 * prev.loud * (o.mode == 'da' || whistle ? .12 : 1) * (x < .02 ? 1 : 0)); amp[k] = base * (1 - w * (1 - left)); if (o.mode == 'ooh') air[k] += w * .25; if (o.mode == 'da') shut[k] = w; }
    // a breath before a phrase
    if (!i || n.at - prev.end > .3) { const a = Math.max(0, n.at - .42), b = n.at - .12, h = .05 + .05 * R.u(); for (let k = Math.ceil(a / dt); k * dt < b; k++) air[k] += -h * Math.sin(Math.PI * (k * dt - a) / (b - a)); }
  }
  const offset = o.flat + (len ? sum / len : 0);
  // ---- the voice: a glottal pulse through the mouth, or a whistle
  const y = new Float32Array(N), size = SIZE[o.voice], F = (VOWEL[o.mode] || VOWEL.ooh).map(([f, b]) => [f * size, b * size]), nf = F.length, z1 = new Float64Array(nf), z2 = new Float64Array(nf), A = new Float64Array(nf), B = new Float64Array(nf), C = new Float64Array(nf);
  let ph = 0, last = 0, cyc = 1, h1 = 0, lp = 0, lp2 = 0, curP = 60, b1 = 0, b2 = 0; const lipK = 1 - Math.exp(-TAU * 650 / sr);
  for (let k = 0; k * CB < N; k++) {
    const q = isNaN(pitch[k]) ? curP : pitch[k], q2 = isNaN(pitch[k + 1]) ? q : pitch[k + 1]; curP = q2;
    const f0 = 440 * 2 ** ((q - 69) / 12) / sr, f1 = 440 * 2 ** ((q2 - 69) / 12) / sr, a0 = amp[k], a1 = amp[k + 1], w = air[k];
    for (let j = 0; j < nf; j++) { let f = F[j][0]; if (!j) f += (300 * size - f) * shut[k]; f = j ? f : Math.max(f, f0 * sr * (o.mode == 'hum' ? .8 : .95)); const r = Math.exp(-Math.PI * F[j][1] / sr); C[j] = -r * r; B[j] = 2 * r * Math.cos(TAU * f / sr); A[j] = 1 - B[j] - C[j]; }
    const open = Math.min(.8, .5 + f0 * sr / 2200), shutK = 1 - .55 * shut[k];
    for (let i = k * CB, e = Math.min(N, i + CB), j = 0; i < e; i++, j++) {
      const u = j / CB, f = f0 + (f1 - f0) * u, a = a0 + (a1 - a0) * u, noise = R.u() * 2 - 1; ph += f; if (ph >= 1) { ph -= 1; cyc = 1 + .06 * (R.u() * 2 - 1); }                // shimmer: no two pulses are equally strong
      let v;
      if (whistle) { b1 += (noise - b1) * .3; v = a * (Math.sin(TAU * ph) + .03 * Math.sin(2 * TAU * ph)) + (a * .12 + Math.abs(w) * .5) * (noise - b1); }
      else {
        const t1 = open * .68, t2 = open; let g = ph < t1 ? .5 - .5 * Math.cos(Math.PI * ph / t1) : ph < t2 ? Math.cos(Math.PI / 2 * (ph - t1) / (t2 - t1)) : 0; g *= cyc;
        const src = (g - last) / f * .16; last = g; v = a * src + (w > 0 ? w * a * noise * (.4 + g) * 2 : 0);
        for (let m = 0; m < nf; m++) { const r = A[m] * v + B[m] * z1[m] + C[m] * z2[m]; z2[m] = z1[m]; z1[m] = r; v = r; }
        if (o.mode == 'hum') { lp += (v - lp) * lipK; v = lp; } else if (shutK < 1) { lp2 += (v - lp2) * .12; v = v * shutK + lp2 * (1 - shutK); }
        if (w < 0) { b2 += (noise - b2) * .35; v += -w * b2 * .7; }                                             // breathing in
      }
      y[i] = v;
    }
  }
  if (o.mode == 'da') for (const n of sung) { const a = Math.round((n.at - .022) * sr), L = .012 * sr, h = .12 + .1 * n.dip; for (let i = 0; i < L * 2 && a + i < N; i++) if (a + i >= 0) y[a + i] += (R.u() * 2 - 1) * h * Math.exp(-i / L * 2.5); }
  // ---- the room and the phone
  // the room: eight echoes smeared by two all-passes, `reverb` = how loud the room is next to the voice (.12 is -18 dB, .3 is -10 dB)
  if (o.reverb) { const wet = new Float32Array(N), delay = d => new Float32Array(Math.round(d * sr));
    for (const d of [.0253, .0269, .0290, .0307, .0322, .0338, .0353, .0367]) { const buf = delay(d), D = buf.length, g = 10 ** (-3 * d / .35); let at = 0, l = 0; for (let i = 0; i < N; i++) { const r = buf[at]; l += (r - l) * .5; buf[at] = y[i] + l * g; if (++at == D) at = 0; wet[i] += r; } }
    for (const d of [.0126, .0051]) { const buf = delay(d), D = buf.length; let at = 0; for (let i = 0; i < N; i++) { const r = buf[at], x = wet[i] + r * .5; buf[at] = x; if (++at == D) at = 0; wet[i] = r - x * .5; } }
    let a = 0, b = 0; for (let i = 0; i < N; i++) { a += y[i] * y[i]; b += wet[i] * wet[i]; } const g = b ? o.reverb * Math.sqrt(a / b) : 0; for (let i = 0; i < N; i++) y[i] += wet[i] * g; }
  let e = 0, c = 0; for (const n of sung) for (let i = Math.max(0, Math.round(n.at * sr)), z = Math.min(N, Math.round(n.end * sr)); i < z; i++) { e += y[i] * y[i]; c++; }
  const rms = c ? Math.sqrt(e / c) : 1, gain = c ? 1 / rms : 1, noise = o.room ? 10 ** (-o.room / 20) : 0, fan = o.fan ? 10 ** (-o.fan / 20) : 0, hum = o.mains ? 10 ** (-(o.mainsDb || 20) / 20) : 0;
  let n1 = 0, n2 = 0, f1 = 0, f2 = 0, x1 = 0; const kf = 1 - Math.exp(-TAU * 160 / sr), kn = 1 - Math.exp(-TAU * 900 / sr), hp = Math.exp(-TAU * 75 / sr);
  if (o.clicks) for (let b = -Math.floor((o.lead - .05) / beat); ; b++) { const at = Math.round((o.lead + b * beat) * sr); if (at >= N) break; const f = b % o.clickBar ? 1100 : 1760; for (let i = 0; i < .05 * sr && at + i < N; i++) y[at + i] += rms * o.clicks * Math.sin(TAU * f * i / sr) * Math.exp(-i / sr / .014) * Math.min(1, i / 40); }
  for (let i = 0; i < N; i++) {
    const w = R.u() * 2 - 1; n1 += (w - n1) * kn; f1 += ((R.u() * 2 - 1) - f1) * kf; f2 += (f1 - f2) * kf; n2 = i / sr * TAU;
    let v = y[i] * gain + noise * (n1 * 5 + w * .7); if (fan) v += fan * (f2 * 22 + .35 * Math.sin(n2 * 118) + .15 * Math.sin(n2 * 236)); if (hum) v += hum * (Math.sin(n2 * o.mains) + .6 * Math.sin(n2 * o.mains * 2) + .5 * Math.sin(n2 * o.mains * 3) + .2 * Math.sin(n2 * o.mains * 5));
    h1 = hp * (h1 + v - x1); x1 = v; v = h1 * o.level * .5; if (o.clip) v = Math.max(-1, Math.min(1, v * o.clip)); y[i] = Math.round(Math.max(-1, Math.min(1, v)) * 32767) / 32767;
  }
  return { samples: y, sr, start: o.lead, sung, truth: truth(notes), offset, pitchAt: s => { const k = Math.round(s / dt); return k >= 0 && k < K && amp[k] > .3 ? pitch[k] : NaN; }, total };
}

// a recording with nobody singing: room noise, and whatever else is asked for
export const nobody = (secs, o = {}) => sing([], { lead: 0, tail: secs, ...o });
