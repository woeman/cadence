// Hum a tune, get the melody: does humtrack.js hear what a synthetic singer (tests/singer.mjs) sang?
// Run with `node tests/humtrack.mjs`. The pass marks were set before the engine was first run, and harder cases added since use the same marks: a musician would say
// "it got my tune" at nine notes in ten in ordinary conditions, eight in ten in rough ones. Missed notes and invented ones both count.
// Tunes are long out of copyright or made up for this test.
import { sing, nobody, tune, truth } from './singer.mjs';

const failures = [], check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };
const began = performance.now();
try { await import('../humtrack.js'); } catch (e) { check(false, 'humtrack.js loads: ' + e.message.split('\n')[0]); process.exit(1); }
const H = globalThis.cadenceHumTrack; check(H && ['track', 'notes', 'fit', 'keys', 'live'].every(k => typeof H[k] == 'function'), 'track, notes, fit, keys and live are there'); if (failures.length) process.exit(1);
const attempt = (name, f) => { try { return f(); } catch (e) { check(false, `${name}: threw ${e.stack.split('\n').slice(0, 2).join(' ')}`); } };
const ORDINARY = .9, ROUGH = .8, pc = x => Math.round(x * 100) + '%', near = (a, b, e = .002) => Math.abs(a - b) <= e;

const ODE = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2';
const TWINKLE = 'C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 | G4 G4 F4 F4 | E4 E4 D4:2';
const FRERE = 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | C4 G3 C4:2 | C4 G3 C4:2';
const GREEN = 'A4 | C5:2 D5 | E5:1.5 F5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:2 A4 | A4:1.5 G#4:.5 A4 | B4:2 G#4 | E4:2 A4 | C5:2 D5 | E5:1.5 F5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 | C5:1.5 B4:.5 A4 | G#4:1.5 F#4:.5 G#4 | A4:3';
const KING = 'E2:.5 F#2:.5 G2:.5 A2:.5 B2:.5 G2:.5 B2 | A#2:.5 F#2:.5 A#2 A2:.5 F2:.5 A2 | E2:.5 F#2:.5 G2:.5 A2:.5 B2:.5 G2:.5 B2:.5 E3:.5 | D3:.5 B2:.5 G2:.5 B2:.5 D3:2';
const FIVE = 'D4:2 E4 F#4 F#4 | A4:3 G4:2 | F#4 E4 D4 B3 B3 | E4:3 -:2 | D4:2 E4 F#4 A4 | B4:3 A4:2 | G4 F#4 E4 C#4 C#4 | D4:3 -:2';
const SEVEN = 'A2:2 C3:2 D3:3 | E3 E3 D3:2 C3:3 | G2:2 B2:2 D3:2 D3 | C3 C3 B2:2 A2:3 | A2:2 C3:2 E3:3 | G3 G3 E3:2 D3:3 | C3:2 B2:2 G2:2 B2 | A2:4 -:3';
const ELEVEN = 'G4:3 B4:3 A4:3 G4 F#4 | E4:2 G4 D4:3 G4:3 -:2 | A4:3 C5:3 B4:2 A4 G4 A4 | B4:2 A4 F#4:3 G4:3 -:2';
const SWING = 'G3 B3:.5 D4:.5 F4 D4 | E4:.5 D4:.5 B3 G3 -:1 | A3 C4:.5 E4:.5 G4 E4 | F4:.5 D4:.5 C4:.5 B3:.5 G3:2';

// how many notes agree: each true note may be claimed once. The score is the worse of "found" (recall) and "really there" (precision).
function score(want, got, same) { const free = new Set(got); let hit = 0; const miss = []; for (const w of want) { const g = [...free].find(x => same(w, x)); if (g) { free.delete(g); hit++; } else miss.push(w); } const r = hit / want.length, p = got.length ? hit / got.length : 0; return { r, p, s: Math.min(r, p), miss, extra: [...free] }; }
const NAMES = 'C C# D D# E F F# G G# A A# B'.split(' '), nm = p => NAMES[(p % 12 + 12) % 12] + (Math.floor(p / 12) - 1), tell = l => l.slice(0, 7).map(n => nm(n.p) + '@' + (n.t ?? n.s ?? 0).toFixed(2)).join(' ') + (l.length > 7 ? ' ...' : '');
const why = x => x.s < 1 ? ` (${x.miss.length ? 'missed ' + tell(x.miss) : ''}${x.miss.length && x.extra.length ? '; ' : ''}${x.extra.length ? 'extra ' + tell(x.extra) : ''})` : '';
let trackMs = 0, trackSec = 0; const pitchFrames = {}, heard = {};

// what any fit must obey, whatever was sung
function tidy(f, o) {
  const bad = [], need = (ok, m) => { if (!ok && !bad.includes(m)) bad.push(m); }, st = o.snap == 'step' ? 1 / o.spb : o.snap == 'beat' ? 1 : 0;
  need(Number.isInteger(f.bars) && f.bars >= 1 && f.bars <= 16, 'bars ' + f.bars); need(Number.isInteger(f.late) && f.late >= 0, 'late ' + f.late); need(Number.isFinite(f.bpm) && Number.isFinite(f.shift), 'bpm or shift');
  f.notes.forEach((n, i) => { const z = f.notes[i + 1]; need(n.t >= 0 && n.t < f.bars * o.num, 'a note outside the bars'); need(n.d > 0 && Number.isInteger(n.p) && n.v >= 40 && n.v <= 110, 'length, pitch or loudness'); need(!z || z.t > n.t + 1e-6, 'order'); need(!z || n.t + n.d <= z.t + .002, 'overlap');
    if (st) need(near(n.t / st, Math.round(n.t / st), .01), 'a start off the grid'); if (o.snap == 'step') need(near(n.d * o.spb, Math.round(n.d * o.spb), .01) && n.d * o.spb > .9, 'a length off the grid'); });
  return bad;
}

// one sung case: text, what the singer does, what the app would ask for
function sung(name, text, S, F, level = ORDINARY) { attempt(name, () => {
  const { up = 0, first = 0, ...how } = S, line = tune(text, up), bpm = how.bpm, rec = sing(line, { ...how, first, bar: F.num }), beat = 60 / bpm, half = beat / F.spb / 2;
  // is the test fair? Perfect ears and the nearest step must be able to get it
  const ideal = rec.sung.filter(n => Math.abs(n.at - n.plan) < half * .95 && Math.abs(n.heard + (how.flat || 0) - rec.offset) < .5).length / line.length; if (ideal < .95) check(false, `${name}: the singer is unfair (${pc(ideal)} possible), fix tests/singer.mjs`);
  const t0 = performance.now(), tr = H.track(rec.samples, rec.sr); trackMs += performance.now() - t0; trackSec += rec.total;
  const { tune: off, list } = H.notes(tr); heard[name] = list;
  const raw = score(rec.sung.map(n => ({ ...n, t: n.plan })), list, (w, g) => w.p == g.p && Math.abs(g.s - w.plan) <= half);
  check(raw.s >= level, `${name}: heard ${pc(raw.r)} of the notes, ${pc(raw.p)} of its notes are right, needs ${pc(level)}${why(raw)}`);
  const want = rec.offset - Math.round(rec.offset); let d = Math.abs(off - want); d = Math.min(d, 1 - d); check(d <= .2, `${name}: tuning ${off.toFixed(2)}, the singer sat at ${want.toFixed(2)}`);
  const bad = list.filter((n, i) => !(n.e > n.s && Number.isInteger(n.p) && Number.isFinite(n.db) && (!i || n.s >= list[i - 1].e - 1e-6))); check(!bad.length, `${name}: the heard notes are in order and never overlap`);
  let frames = 0, right = 0, octave = 0; for (let i = 0; i < tr.m.length; i++) { const p = rec.pitchAt(i * tr.hop); if (isNaN(p)) continue; frames++; const near2 = [-.02, -.01, 0, .01, .02].map(x => rec.pitchAt(i * tr.hop + x)).filter(x => !isNaN(x)); if (near2.some(x => Math.abs(x - tr.m[i]) < .5)) right++; else if (Math.abs(Math.abs(tr.m[i] - p) - 12) < .7) octave++; }
  pitchFrames[name] = [right / frames, octave / frames, level];
  const bars = Math.ceil((line.at(-1).t + line.at(-1).d + first) / F.num), o = { bars: F.mode == 'beat' ? bars : 16, snap: 'step', ...F, ...(F.mode == 'beat' ? { bpm, start: rec.start } : { start: 0 }) }, f = H.fit(list, o), rules = tidy(f, o);
  check(!rules.length, `${name}: the fitted tune is tidy${rules.length ? ': ' + rules.join(', ') : ''}`);
  const T = truth(line, first), slip = F.mode == 'free' && first && f.notes.length ? f.notes[0].t - T[0].t : 0, fit = score(T.map(n => ({ ...n, t: n.t + slip })), f.notes, (w, g) => w.p == g.p && near(w.t, g.t));
  check(fit.s >= level, `${name}: on the exact step ${pc(fit.r)} found, ${pc(fit.p)} right, needs ${pc(level)}, ${F.mode} at ${(+f.bpm).toFixed(1)} bpm (sung ${bpm})${why(fit)}`);
  if (F.mode == 'beat') { check(near(f.bpm, bpm, .001), `${name}: the count-in's tempo is kept`); check(Math.abs(Math.abs(f.shift) - Math.abs(how.late || 0)) <= .07, `${name}: shift ${(+f.shift).toFixed(3)} s, the singer was ${(how.late || 0).toFixed(3)} s late`); }
  else check(Math.abs(f.bpm / bpm - 1) <= .04 && f.bars == bars, `${name}: tempo ${(+f.bpm).toFixed(1)}, sung at ${bpm}${F.bpm ? ', hint ' + F.bpm : ', no hint'}; ${f.bars} bars, needs ${bars}`);
  if (first) check(near(f.notes[0]?.t, first), `${name}: the pickup starts on beat ${first + 1} of bar 1 (got ${(f.notes[0]?.t ?? -1) + 1})`);
  const lens = T.map(w => [w, f.notes.find(g => g.p == w.p && near(g.t, w.t + slip))]).filter(x => x[1]), close = lens.filter(([w, g]) => Math.abs(g.d - w.d) <= 1 / F.spb + .01).length / (lens.length || 1); check(close >= .8, `${name}: ${pc(close)} of lengths within a step, needs 80%`);
}); }

const C4 = { num: 4, group: [2, 2], spb: 2 };
sung('Ode to Joy, a woman on la', ODE, { bpm: 104, voice: 'female', mode: 'la', seed: 11, late: .02, flat: -.15 }, { ...C4, mode: 'beat' });
sung('Twinkle, a man humming late', TWINKLE, { bpm: 100, voice: 'male', mode: 'hum', up: -14, seed: 12, late: .14, flat: .2 }, { ...C4, mode: 'beat' });
sung('Frere Jacques, a child on da, clicks leaking', FRERE, { bpm: 108, voice: 'child', mode: 'da', up: 7, seed: 13, clicks: .1, lead: 2.6, timing: .025, late: .03 }, { ...C4, mode: 'beat' });
sung('Five four, vibrato', FIVE, { bpm: 152, voice: 'female', mode: 'la', up: 3, seed: 14, vib: .5, late: .04, flat: -.2 }, { num: 5, group: [3, 2], spb: 2, mode: 'beat' });
sung('Swung eighths', SWING, { bpm: 104, voice: 'male', mode: 'la', up: -3, seed: 15, swing: .61 }, { ...C4, mode: 'beat' });
sung('Greensleeves, no count-in, slides', GREEN, { bpm: 126, first: 2, voice: 'female', mode: 'ooh', up: -2, seed: 16, wander: .015, slide: .09, legato: .9 }, { num: 3, group: [3], spb: 2, mode: 'free', bpm: 120 });
sung('Ode to Joy, no tempo hint', ODE, { bpm: 106, voice: 'male', mode: 'la', up: -16, seed: 17, wander: .01 }, { ...C4, mode: 'free' });
sung('Seven eight, no count-in, hint 15% out', SEVEN, { bpm: 226, voice: 'male', mode: 'hum', up: 2, seed: 18, wander: .01 }, { num: 7, group: [2, 2, 3], spb: 1, mode: 'free', bpm: 196 });
sung('Frere Jacques whistled', FRERE, { bpm: 112, mode: 'whistle', up: 24, seed: 19, scoop: .7 }, { ...C4, mode: 'beat' });
// the rough ones
sung('Mountain King, very low, fan and mains hum', KING, { bpm: 112, voice: 'male', mode: 'da', seed: 21, room: 26, fan: 18, mains: 50, mainsDb: 22, timing: .028, late: .05 }, { ...C4, mode: 'beat' }, ROUGH);
sung('Eleven eight, a child, clipped', ELEVEN, { bpm: 232, voice: 'child', mode: 'la', up: 3, seed: 22, clip: 5, room: 28, timing: .03 }, { num: 11, group: [3, 3, 3, 2], spb: 1, mode: 'beat' }, ROUGH);
sung('Twinkle, very quiet, 38 cents flat, noisy room', TWINKLE, { bpm: 96, voice: 'female', mode: 'hum', up: -3, seed: 23, level: .02, room: 18, flat: -.38, timing: .03, scoop: 1.2, mains: 60, mainsDb: 24 }, { ...C4, mode: 'beat' }, ROUGH);

// somebody who cannot really sing: lands wide of the note, scoops, slides, wobbles, breathes into the phone and rushes and drags
const SHY = { scoop: 1.6, slide: .12, miss: .16, drift: .17, breath: .1, timing: .03, legato: .95, room: 20, vib: .35, reverb: .3 };
sung('Ode to Joy, a shy man on la', ODE, { ...SHY, bpm: 116, voice: 'male', mode: 'la', up: -17, seed: 24, late: .1 }, { ...C4, mode: 'beat' }, ROUGH);
sung('Frere Jacques, a shy woman humming, no count-in', FRERE, { ...SHY, bpm: 108, voice: 'female', mode: 'hum', up: -2, seed: 25, wander: .025, fan: 20 }, { ...C4, mode: 'free', bpm: 120 }, ROUGH);

// more takes of the hard ones, so that one lucky or unlucky take does not decide it
attempt('more takes', () => { for (const [name, text, S, F, level] of [
  ['Five four, vibrato', FIVE, { bpm: 152, voice: 'female', mode: 'la', up: 3, vib: .5, late: .04, flat: -.2 }, { num: 5, group: [3, 2], spb: 2, mode: 'beat' }, ORDINARY],
  ['Seven eight, humming', SEVEN, { bpm: 210, voice: 'female', mode: 'hum', up: 12, late: .06 }, { num: 7, group: [2, 2, 3], spb: 1, mode: 'beat' }, ORDINARY],
  ['Frere Jacques, shy and humming', FRERE, { ...SHY, bpm: 108, voice: 'female', mode: 'hum', up: -2, wander: .025, fan: 20 }, { ...C4, mode: 'free', bpm: 120 }, ROUGH]]) {
  const got = [51, 52, 53, 54].map(seed => { const line = tune(text, S.up), r = sing(line, { ...S, seed, bar: F.num }), o = { bpm: S.bpm, start: F.mode == 'beat' ? r.start : 0, bars: F.mode == 'beat' ? 8 : 16, snap: 'step', ...F }; return score(line, H.fit(H.notes(H.track(r.samples, r.sr)).list, o).notes, (w, g) => w.p == g.p && near(w.t, g.t)).s; }), mean = got.reduce((x, y) => x + y) / got.length;
  check(mean >= level, `${name}, four more takes: ${got.map(pc).join(', ')} on the exact step, ${pc(mean)} on average, needs ${pc(level)}`); } });

// ---------- one note or many
attempt('repeats', () => { for (const [mode, voice, p, seed] of [['hum', 'male', 'C3', 31], ['da', 'female', 'A4', 32], ['la', 'child', 'E5', 33]]) {
  const r = sing(tune(`${p} ${p} ${p} ${p} ${p}:.5 ${p}:.5 ${p}:8`), { bpm: 100, mode, voice, seed, vib: .6, vibRate: 6, vibNow: true, drift: .1 }), { list } = H.notes(H.track(r.samples, r.sr));
  check(list.length == 7 && list[6].e - list[6].s > 4 && list.every(n => n.p == r.sung[0].p), `six short ${p}s and one long one with a wide vibrato on ${mode} make 7 notes (got ${list.length}: ${tell(list)})`); } });

// ---------- nobody singing
attempt('nobody', () => { for (const [name, s] of [['digital silence', { samples: new Float32Array(44100 * 4), sr: 44100 }], ['a quiet room', nobody(5, { seed: 41, room: 30 })], ['loud noise', nobody(5, { seed: 42, room: 6 })], ['a fan', nobody(5, { seed: 43, fan: 10 })], ['mains hum', nobody(5, { seed: 44, mains: 50, mainsDb: 26 })], ['only the count clicks', nobody(5, { seed: 45, clicks: .1, bpm: 110 })], ['no samples at all', { samples: new Float32Array(0), sr: 44100 }]]) { const { list } = H.notes(H.track(s.samples, s.sr)); check(list.length == 0, `${name} gives no notes (got ${list.length}${list.length ? ': ' + tell(list) : ''})`); }
  const f = H.fit([], { ...C4, bpm: 100, bars: 4, start: 0, mode: 'beat', snap: 'step' }); check(Array.isArray(f.notes) && !f.notes.length, 'fitting nothing gives nothing'); check(Array.isArray(H.keys([])), 'the key of nothing does not throw'); });

// ---------- the grid on its own, with notes given by hand
attempt('fit', () => {
  const o = { num: 4, group: [2, 2], spb: 2, bpm: 120, bars: 2, start: 1, mode: 'beat', snap: 'step' }, n = (t, d, p, db = -20) => ({ s: 1 + t * .5, e: 1 + (t + d) * .5, p, db }), show = f => f.notes.map(x => `${nm(x.p)}@${x.t}:${x.d}`).join(' ');
  let f = H.fit([n(-.18, 1, 60), n(1.02, .9, 62), n(2, .9, 64), n(3, .95, 65), n(4, 1.9, 67)], o); check(f.notes[0]?.t == 0 && f.notes[0]?.p == 60 && f.notes.length == 5, `a first note just before beat 0 belongs to it (${show(f)})`);
  f = H.fit([n(0, .9, 60), n(1, .9, 62), n(4, .9, 64), n(5, .9, 65), n(8, 1, 67), n(9, 1, 69)], o); check(f.late == 2 && f.notes.length == 4, `two notes past the last bar are dropped and counted (late ${f.late}, ${f.notes.length} left)`); check(f.notes[1]?.d <= 1.5, `a two-beat rest stays a rest (${show(f)})`); check(f.notes[0]?.d == 1, 'a breath gap is closed');
  f = H.fit([n(0, .9, 60), n(1.1, .9, 62), n(1.94, .9, 64), n(3.05, .9, 65)], { ...o, snap: 'beat' }); check(f.notes.map(x => x.t).join() == '0,1,2,3' && !tidy(f, { ...o, snap: 'beat' }).length, `snap to beats (${show(f)})`);
  f = H.fit([n(0, .9, 60), n(1.1, .9, 62), n(1.94, .9, 64), n(3.05, .9, 65)], { ...o, snap: '' }); check(f.notes.length == 4 && Math.abs(f.notes[1].t - f.notes[0].t - 1.1) < .005 && !tidy(f, { ...o, snap: '' }).length, `no snap keeps the feel (${show(f)})`);
  f = H.fit([n(0, .4, 60, -30), n(1, .4, 62, -12)], o); check(f.notes.length == 2 && f.notes[1].v > f.notes[0].v, 'a louder note is a harder one');
});

// ---------- the key, from the true notes and from what was heard
attempt('keys', () => {
  const by = (t, up = 0) => tune(t, up).map(n => ({ s: n.t * .5, e: (n.t + n.d) * .5, p: n.p, db: -20 })), say = k => NAMES[k.r] + ' ' + k.sc;
  for (const [name, list, r, sc, top] of [['Ode to Joy in C', by(ODE), 0, 'major', 1], ['Ode to Joy in Eb', by(ODE, 3), 3, 'major', 1], ['Twinkle in C', by(TWINKLE), 0, 'major', 1], ['Frere Jacques in G', by(FRERE, 7), 7, 'major', 1], ['Greensleeves in A minor', by(GREEN), 9, 'minor', 2], ['the five four tune in D', by(FIVE), 2, 'major', 1], ['Ode to Joy as heard', heard['Ode to Joy, a woman on la'] || [], 0, 'major', 1]]) {
    const k = H.keys(list), at = k.findIndex(x => x.r == r && x.sc == sc); check(at >= 0 && at < top, `${name}: ${top > 1 ? 'in the first two guesses' : 'the first guess'} (${k.slice(0, 3).map(say).join(', ')})`); check(k.every((x, i) => ['major', 'minor', 'dorian', 'mixo'].includes(x.sc) && (!i || k[i - 1].score >= x.score)), `${name}: guesses are best first`); }
});

// ---------- the live needle
attempt('live', () => {
  let tried = 0, right = 0; const wrong = [], times = [];
  for (const [i, [p, mode, voice]] of [['E2', 'hum', 'male'], ['A2', 'la', 'male'], ['D3', 'ooh', 'male'], ['G3', 'hum', 'female'], ['C4', 'la', 'female'], ['A4', 'la', 'female'], ['E5', 'da', 'child'], ['C6', 'ooh', 'child']].entries()) { const sr = i % 2 ? 48000 : 44100, r = sing(tune(p + ':4'), { bpm: 120, mode, voice, sr, seed: 60 + i, room: 30 });
    for (const size of [2048, 4096]) for (const at of [1.4, 1.75, 2.1, 2.45]) { const z = Math.round(at * sr), t0 = performance.now(), m = H.live(r.samples.slice(z - size, z), sr); times.push(performance.now() - t0); const want = r.pitchAt(at - .023); tried++; if (Math.abs(m - want) <= .5) right++; else wrong.push(`${p} ${mode} ${size}: ${Number(m).toFixed(1)}`); } }
  check(right / tried >= .9, `live() reads ${pc(right / tried)} of moments from E2 to C6 within a half semitone, needs 90%${wrong.length ? ' (' + wrong.slice(0, 5).join(', ') + ')' : ''}`);
  const q = nobody(3, { seed: 70, room: 30 }); let quiet = 0; for (let i = 0; i < 20; i++) if (isNaN(H.live(q.samples.slice(5000 + i * 5000, 9096 + i * 5000), q.sr))) quiet++; check(quiet >= 18 && isNaN(H.live(new Float32Array(2048), 44100)), `live() says nothing in a quiet room (${quiet} of 20)`);
  times.sort((a, b) => a - b); const mid = times[times.length >> 1]; check(mid < 6, `live() takes ${mid.toFixed(2)} ms, must stay under 6`);
});

// ---------- the pitch curve and the clock
{ const l = Object.entries(pitchFrames), o = l.filter(x => x[1][2] == ORDINARY), mean = (a, i) => a.reduce((s, x) => s + x[1][i], 0) / (a.length || 1), worst = [...l].sort((a, b) => a[1][0] - b[1][0])[0];
  check(mean(o, 0) >= .9 && mean(l, 1) <= .03, `the pitch curve is right ${pc(mean(o, 0))} of the time in ordinary takes, ${pc(mean(l, 0))} in all, an octave out ${(mean(l, 1) * 100).toFixed(1)}%${worst ? '; worst: ' + worst[0] + ' ' + pc(worst[1][0]) : ''}`); }
attempt('time', () => { const r = sing(tune(TWINKLE), { bpm: 100, sr: 48000, seed: 80 }), long = new Float32Array(48000 * 60); for (let i = 0; i < long.length; i += r.samples.length) long.set(r.samples.subarray(0, Math.min(r.samples.length, long.length - i)), i);
  const t0 = performance.now(), tr = H.track(long, 48000), t1 = performance.now(), { list } = H.notes(tr), f = H.fit(list, { ...C4, mode: 'free', snap: 'step', bars: 16 }), t2 = performance.now(), per = (t1 - t0) / 6;
  check(per < 600, `a minute at 48 kHz: ${per.toFixed(0)} ms per 10 s of sound (aim 150, fails at 600 for slow machines)`); check(t2 - t1 < 2000, `notes and tempo search over a minute: ${(t2 - t1).toFixed(0)} ms, must stay under 2000`); check(Math.abs(tr.m.length * tr.hop - 60) < .2 && tr.db.length == tr.m.length && tr.hop >= .005 && tr.hop <= .02 && f.bars <= 16, 'a minute gives a minute of frames'); });
console.log(`     ${trackSec.toFixed(0)} s sung, tracked at ${(trackMs / trackSec * 10).toFixed(0)} ms per 10 s; whole test ${((performance.now() - began) / 1000).toFixed(1)} s`);
if (failures.length) { console.error(`${failures.length} check(s) failed`); process.exit(1); }
