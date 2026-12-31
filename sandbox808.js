// Cadence 808 sandbox: an 808 to pull apart in two styles, Kaytranada-style bounce and UK garage. Pads pick a sound, sixteen big steps
// place it, and the bass is the 808 itself, tuned and sliding (slide808 in sounds.js). The beat on this screen is an ordinary Cadence song
// that the studio's own player borrows while the screen is open (C.lend), so it sounds the same once it is opened in the Studio.
// To add a beat: a line in BEATS. Every beat here is original; the styles are the drum placement, the timing and the sounds.
(() => {
'use strict';
const C = window.cadenceCore, L = window.CadenceSoundLib, box = document.querySelector('#sandbox808'), $ = q => box.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dup = o => JSON.parse(JSON.stringify(o)), ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
const KEY = 'cadence.808', NN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], nn = p => NN[p % 12] + (Math.floor(p / 12) - 1);

// ---------- the two styles. lean: the feel in FEELS (js/play.js). key: the root and its minor scale, which the bass keys play
const STYLES = {
  kay: { name: 'Kaytranada style', fs: 'bounce', key: 9, say: 'The kick stays on the grid, the snare comes a touch early and the hats hang back. Bass and chords duck under every kick.',
    kit: { kick: '808_punch', snare: '808_snare', clap: '808_clap', rim: '808_rim', chh: '808_chh', ohh: '808_ohh', perc: '808_conga', shaker: 'shaker_syn' } },
  ukg: { name: 'UK garage', fs: 'garage', key: 7, say: 'Two-step: the kick skips beats 2, 3 and 4 while the clap holds 2 and 4. The sixteenths swing hard, and the bass plays in the gaps.',
    kit: { kick: '808_kick', snare: '808_snare', clap: '808_clap', rim: '808_rim', chh: '808_chh', ohh: '808_ohh', perc: '808_cowbell', shaker: 'shaker_syn' } },
};
const DRUMS = [['kick', 'Kick'], ['snare', 'Snare'], ['clap', 'Clap'], ['rim', 'Rim'], ['chh', 'Closed hat'], ['ohh', 'Open hat'], ['perc', 'Conga'], ['shaker', 'Shaker']];
const PADS = [...DRUMS, ['bass', '808 bass'], ['keys', 'Chords']];
const padName = k => k == 'perc' && st == 'ukg' ? 'Cowbell' : PADS.find(p => p[0] == k)[1];
// X hard, x medium, o softer, g a ghost. One character is a sixteenth, | is the bar line.
// bass: [step, note, length in steps, slides from the note before?]. chords: [from step, notes]. comp: [step, length, how hard]
const VEL = { X: 108, x: 90, o: 66, g: 42 };
const BEATS = [
  { id: 'k1', st: 'kay', name: 'Night bus', num: 4, bpm: 112, sw: .6, lean: [-.022, .022], pump: .6, bs: 'slide808', keys: 'rhodeschorus', k8: { depth: .4, decay: .8, punch: .55 },
    say: 'Listen for the bass answering the kick instead of landing with it, then sliding down into bar 2.',
    d: { kick: 'X..x..x...x..x..|X..x..x...x.....', clap: '....X.......X...|....X.......X...', snare: '.......g.g......|.......g.g....go', chh: 'x.o.x.oox.o.x.oo|x.o.x.oox.o.x.o.', ohh: '................|..............x.', perc: '...o......o.....|......o....o..o.', shaker: 'gogogogogogogogo|gogogogogogogogo' },
    bass: [[0, 29, 2], [3, 41, 1], [6, 29, 2], [10, 29, 1], [11, 36, 3], [14, 28, 2, 1], [16, 33, 3], [19, 33, 1], [22, 45, 2, 1], [26, 33, 1], [27, 31, 2, 1], [30, 28, 2, 1]],
    chords: [[0, [57, 60, 64, 67]], [14, [55, 59, 62, 64]], [16, [60, 64, 67, 71]]], comp: [[3, 2, 80], [6, 1, 60], [11, 2, 84], [14, 2, 74], [19, 2, 80], [22, 1, 60], [27, 3, 84]] },
  { id: 'k2', st: 'kay', name: 'Disco smoke', num: 4, bpm: 118, sw: .58, lean: [-.018, .02], pump: .8, bs: 'square808', keys: 'soulorg', k8: { depth: .3, decay: .5, punch: .45 },
    say: 'Four kicks to the bar and a heavy pump: the chords breathe in after every kick. Pull Pump down to hear what it was doing.',
    d: { kick: 'X...X...X...X...|X...X...X...X..x', clap: '....X.......X...|....X.......X...', rim: '..o....o..o.....|..o....o..o..o..', chh: '.gx..gx..gx..gx.|.gx..gx..gx..gx.', ohh: '..x...x...x...x.|..x...x...x...x.', perc: '...o..o....o....|...o..o....o..oo', shaker: 'gogogogogogogogo|gogogogogogogogo' },
    bass: [[2, 38, 1], [3, 38, 1], [6, 50, 1], [7, 38, 2], [11, 36, 2], [14, 38, 1], [18, 31, 1], [19, 31, 1], [22, 43, 1], [23, 31, 2], [27, 33, 2], [30, 36, 2, 1]],
    chords: [[0, [53, 57, 60, 64]], [16, [53, 57, 59, 64]]], comp: [[2, 2, 76], [7, 3, 84], [14, 2, 72], [18, 2, 76], [23, 3, 84], [29, 2, 66]] },
  { id: 'k3', st: 'kay', name: 'Slow kiln', num: 4, bpm: 100, sw: .62, lean: [-.03, .035], pump: .5, bs: 'slide808', keys: 'wurli', k8: { depth: .5, decay: 1.5, punch: .6 },
    say: 'The loosest one: the snare is early, the hats are late, and long 808 notes smear across the gap between them.',
    d: { kick: 'X.......x.x.....|X.....x...x..x..', snare: '....X.......X..g|....X.......X...', clap: '............x...|............x...', rim: '..........g...o.|...o......g.....', chh: 'x.oox.o.x.oox.oo|x.oox.o.x.oogogo', ohh: '......x.........|......x.........', shaker: '..o...o...o...o.|..o...o...o...o.' },
    bass: [[0, 33, 6], [8, 33, 2], [10, 40, 3, 1], [14, 36, 2, 1], [16, 29, 5], [22, 29, 1], [26, 41, 3], [29, 31, 3, 1]],
    chords: [[0, [60, 64, 67, 71]], [16, [57, 60, 64, 67]], [28, [55, 59, 62, 65]]], comp: [[0, 5, 72], [7, 2, 62], [14, 2, 78], [16, 5, 72], [23, 2, 62], [29, 3, 76]] },
  { id: 'k4', st: 'kay', name: 'Five on the stoop', num: 5, bpm: 110, sw: .6, lean: [-.02, .022], pump: .6, bs: 'square808', keys: 'rhodeschorus', k8: { depth: .35, decay: .7, punch: .5 },
    say: 'The same bounce in five. Count 3 and 2: the claps land on 2 and 4, and the fifth beat tips you back to the start.',
    d: { kick: 'X..x..x.....X..x....|X..x..x.....X.....x.', clap: '....X.......X.......|....X.......X.......', snare: '.........g.......g.o|.........g.......goo', chh: 'x.o.x.oox.o.x.o.x.oo|x.o.x.oox.o.x.o.x.o.', ohh: '................x...|................x...', perc: '..........o...o.....|..........o...o..o..', shaker: 'gogogogogogogogogogo|gogogogogogogogogogo' },
    bass: [[0, 33, 2], [3, 33, 1], [6, 45, 2, 1], [9, 40, 2], [12, 36, 2], [15, 33, 1], [17, 31, 3, 1], [20, 29, 2], [23, 29, 1], [26, 41, 2, 1], [29, 36, 2], [32, 31, 2], [35, 31, 1], [37, 28, 3, 1]],
    chords: [[0, [60, 64, 67, 71]], [20, [57, 60, 64, 67]], [32, [55, 59, 62, 65]]], comp: [[3, 2, 80], [9, 2, 70], [15, 3, 82], [23, 2, 80], [29, 2, 70], [35, 3, 82]] },
  { id: 'u1', st: 'ukg', name: 'Two-step', num: 4, bpm: 132, sw: .64, lean: [0, .008], pump: .3, bs: 'slide808', keys: 'houseorg', k8: { depth: .3, decay: .5, punch: .6 },
    say: 'The plain two-step: kick on 1 and just after 3. The loudest hats are the off ones, which is where the shuffle lives.',
    d: { kick: 'X.........x.....|X.x.......x.....', clap: '....X.......X...|....X.......X...', rim: '.......o.......o|.......o.......o', chh: 'oxgxoxgxoxgxoxgx|oxgxoxgxoxgxoxg.', ohh: '................|..............x.', shaker: '.o.o.o.o.o.o.o.o|.o.o.o.o.o.o.o.o' },
    bass: [[3, 31, 2], [6, 31, 1], [8, 34, 2], [13, 29, 2], [15, 31, 1], [19, 39, 2], [22, 39, 1], [24, 38, 2, 1], [29, 36, 2], [31, 34, 1, 1]],
    chords: [[0, [58, 62, 65, 69]], [16, [58, 62, 65, 67]]], comp: [[3, 1, 84], [6, 1, 70], [11, 1, 80], [14, 1, 72], [19, 1, 84], [22, 1, 70], [27, 1, 80]] },
  { id: 'u2', st: 'ukg', name: 'Skippy', num: 4, bpm: 134, sw: .62, lean: [.004, .01], pump: .3, bs: 'square808', keys: 'houseorg', k8: { depth: .4, decay: .45, punch: .5 },
    say: 'The kick trips over itself between the claps and never settles. Short, square bass notes keep out of its way.',
    d: { kick: 'X.....x..x......|X.....x...x....x', clap: '....X.......X...|....X.......X...', snare: '.......g..g....g|.......g..g..g.o', rim: '...o.......o..o.|...o.......o....', chh: 'gxoxgxoxgxoxgxox|gxoxgxoxgxoxgxox', ohh: '..............x.|......x.........', perc: '................|...........o..o.', shaker: 'g.o.g.o.g.o.g.o.|g.o.g.o.g.o.g.o.' },
    bass: [[2, 36, 1], [3, 36, 2], [7, 48, 1], [8, 36, 1], [11, 34, 2], [14, 31, 2, 1], [18, 31, 1], [19, 31, 2], [23, 43, 1], [24, 41, 1, 1], [27, 34, 2], [29, 36, 3, 1]],
    chords: [[0, [58, 62, 63, 67]], [14, [58, 62, 65, 69]]], comp: [[2, 1, 82], [5, 1, 68], [8, 1, 78], [15, 2, 84], [18, 1, 70], [23, 1, 80], [26, 1, 68]] },
  { id: 'u3', st: 'ukg', name: 'Speed garage', num: 4, bpm: 130, sw: .6, lean: [0, .006], pump: .45, bs: 'square808', keys: 'houseorg', k8: { depth: .5, decay: 1.4, punch: .8 },
    say: 'The four-to-the-floor side of garage. The bass is all slides, swooping up and falling back over a steady kick.',
    d: { kick: 'X...X...X...X...|X...X...X...X.x.', clap: '....X.......X...|....X.......X...', snare: '.......g......g.|.......g..g...oo', rim: '...o......o.....|...o......o..o..', chh: 'gxgxgxgxgxgxgxgx|gxgxgxgxgxgxgxgx', ohh: '..x...x...x...x.|..x...x...x...x.', shaker: '.o.o.o.o.o.o.o.o|.o.o.o.o.o.o.o.o' },
    bass: [[2, 31, 2], [4, 43, 2, 1], [6, 31, 3, 1], [11, 34, 1], [12, 36, 3, 1], [18, 31, 2], [20, 43, 2, 1], [22, 38, 3, 1], [27, 29, 2], [29, 31, 3, 1]],
    chords: [[0, [58, 62, 65, 69]], [24, [57, 60, 65, 67]]], comp: [[2, 1, 80], [5, 1, 66], [10, 1, 80], [13, 1, 70], [18, 1, 80], [21, 1, 66], [27, 2, 82]] },
  { id: 'u4', st: 'ukg', name: 'Five-step', num: 5, bpm: 132, sw: .63, lean: [0, .008], pump: .3, bs: 'slide808', keys: 'houseorg', k8: { depth: .3, decay: .5, punch: .6 },
    say: 'Two-step with a beat added. The claps stay on 2 and 4, so beat 5 is a trapdoor that the bass falls through.',
    d: { kick: 'X.........x......x..|X.x.......x.......x.', clap: '....X.......X.......|....X.......X.......', snare: '.......g..........go|.......g.........goo', rim: '.......o.......o....|.......o.......o....', chh: 'oxgxoxgxoxgxoxgxoxgx|oxgxoxgxoxgxoxgxoxg.', ohh: '................x...|................x...', shaker: '.o.o.o.o.o.o.o.o.o.o|.o.o.o.o.o.o.o.o.o.o' },
    bass: [[3, 31, 2], [6, 31, 1], [8, 34, 2], [13, 29, 2], [16, 31, 1], [18, 36, 2, 1], [23, 39, 2], [26, 39, 1], [28, 38, 2, 1], [33, 36, 2], [36, 34, 1], [38, 29, 2, 1]],
    chords: [[0, [58, 62, 65, 69]], [20, [58, 62, 65, 67]]], comp: [[3, 1, 84], [6, 1, 70], [11, 1, 80], [15, 1, 72], [18, 1, 78], [23, 1, 84], [26, 1, 70], [31, 1, 80], [35, 1, 72]] },
];
const beatOf = id => BEATS.find(b => b.id == id), r3 = x => Math.round(x * 1000) / 1000;

// ---------- a beat as a Cadence song
const drumHits = (k, rows, kit, lean, num) => rows.split('|').flatMap((bar, b) => [...bar].flatMap((c, i) => VEL[c] ? [mkHit(b * num + i / 4, kit[k], VEL[c], leanOf(k, lean))] : []));
const mkHit = (t, k, v, o) => o ? { t, k, v, o } : { t, k, v };
const leanOf = (k, lean) => k == 'snare' || k == 'clap' ? lean[0] : k == 'kick' || k == 'rim' ? 0 : lean[1];
const bassNotes = b => b.bass.map(([s, p, l, sl], i, A) => { const n = { t: s / 4, d: r3(l / 4 - (A[i + 1] && A[i + 1][0] == s + l ? 0 : .03)), p, v: 100 }; if (sl) n.lg = 1; return n; });
const chordAt = (b, s) => { let c = b.chords[0][1]; for (const [a, n] of b.chords) if (s >= a) c = n; return c; };
const compNotes = b => b.comp.flatMap(([s, l, v]) => chordAt(b, s).map(p => ({ t: s / 4, d: r3(l / 4 - .03), p, v })));
function song(b) {
  const X = STYLES[b.st], hits = Object.keys(b.d).flatMap(k => drumHits(k, b.d[k], X.kit, b.lean, b.num));
  return { v: 1, bpm: b.bpm, num: b.num, den: 4, group: b.num == 5 ? [3, 2] : [2, 2], spb: 4, swing: b.sw, sw16: 2, bars: 2, rev: .14, click: false, feel: .5, fs: X.fs, key: { r: X.key, sc: 'minor' }, drumVol: .8,
    k808: Object.assign({ pitch: 46 }, b.k8), fx: { bass: { sc: r3(b.pump * .8) }, piano: { sc: b.pump, rev: .12, flt: b.st == 'kay' ? -.18 : 0 } },
    lanes: { piano: { inst: b.keys, vol: 1, mute: false, notes: compNotes(b) }, bass: { inst: b.bs, vol: .74, mute: false, notes: bassNotes(b) }, lead: { inst: 'sax', vol: .8, mute: false, notes: [] } },
    drumRows: DRUMS.map(d => X.kit[d[0]]), hits, label: b.name + ', 808 sandbox' };
}

// ---------- what you have done to each beat, kept on this phone. BOX.b[id] = {s: the song, m: muted pads, l: [snare lean, hat lean]}
let st = 'kay', BOX = { st: 'kay', cur: { kay: 'k1', ukg: 'u1' }, b: {} };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && typeof j == 'object') { if (STYLES[j.st]) BOX.st = j.st; for (const k in STYLES) if (j.cur && (beatOf(j.cur[k]) || {}).st == k) BOX.cur[k] = j.cur[k]; if (j.b && typeof j.b == 'object') BOX.b = j.b; } } catch (e) { /* start fresh */ }
st = BOX.st;
const save = () => { if (!C.lent()) return; const s = dup(C.song()); for (const k of ['sec', 'order', 'omute', 'cur', 'songPlay']) delete s[k]; BOX.b[B.id] = { s, m: [...mute], l: lean.slice() }; keep(); };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(BOX)); } catch (e) { /* no room: it still plays */ } };
let B = null, mute = new Set(), lean = [0, 0], past = [];
let pad = 'kick', bar = 0, vel = 'x', len = 2, slide = false, pitch = 33, ask = 0, msg = '', raf = 0, lit = -1;
const kit = () => STYLES[st].kit, S = () => C.song(), steps = () => S().num * 4, at = i => (bar * steps() + i) / 4, near = (a, b) => Math.abs(a - b) < 1e-3;

// the song for a beat: as you left it, or fresh. Muted drums are left out of the rows, which is what the player goes by
function pull(id, fresh) {
  const b = beatOf(id), k = fresh ? null : BOX.b[id]; let s = null, m = [], l = b.lean.slice();
  if (k && k.s) try { s = C.tidy(Object.assign(dup(k.s), { drumRows: song(b).drumRows })); if (s.num != b.num || s.bars != 2 || s.spb != 4) s = null; else { m = (Array.isArray(k.m) ? k.m : []).filter(x => PADS.some(p => p[0] == x)); if (Array.isArray(k.l) && k.l.length == 2 && k.l.every(x => typeof x == 'number' && Math.abs(x) <= .1)) l = k.l.slice(); } } catch (e) { s = null; }
  return { b, s: s || song(b), m, l };
}
const sync = s => { s.drumRows = DRUMS.map(d => kit()[d[0]]).filter((x, i) => !mute.has(DRUMS[i][0])); s.lanes.bass.mute = mute.has('bass'); s.lanes.piano.mute = mute.has('keys'); return s; };
function take(x) { B = x.b; st = B.st; mute = new Set(x.m); lean = x.l; sync(x.s); const ps = x.s.lanes.bass.notes.map(n => n.p); if (!scale().includes(pitch) || !ps.includes(pitch)) pitch = ps[0] || 24 + STYLES[st].key; }
async function pick(id, fresh) {
  const me = ++ask, x = pull(id, fresh), was = C.playing(), s = x.s; msg = '';
  if (was) { say('Loading sounds…'); await C.loadSong(s); if (me != ask || !C.lent()) return; }
  if (!fresh) past = []; take(x); C.playing() ? C.relend(s) : C.lend(s); BOX.st = st; BOX.cur[st] = B.id; keep(); if (fresh) save(); draw(); C.loadSong(s);
}
// one change, one Undo
const mark = () => { past.push(JSON.stringify({ s: S(), m: [...mute], l: lean })); if (past.length > 40) past.shift(); };
const did = q => { sync(S()); C.touch(); save(); draw(q); };
function undo() { const j = past.pop(); if (!j) return; const x = JSON.parse(j); take({ b: B, s: x.s, m: x.m, l: x.l }); C.relend(x.s); save(); draw('#sbUndo'); }

// ---------- placing sounds
function tapStep(i) {
  const t = at(i), s = S(), q = `[data-step="${i}"]`; C.unlock(); mark();
  if (kit()[pad]) {
    const k = kit()[pad], h = s.hits.find(h => h.k == k && near(h.t, t));
    if (h) s.hits = s.hits.filter(x => x !== h); else { s.hits.push(mkHit(t, k, VEL[vel], leanOf(pad, lean))); if (!C.playing()) C.hearDrum(k, VEL[vel]); }
  } else {
    const L = s.lanes[pad == 'bass' ? 'bass' : 'piano'], mono = pad == 'bass', end = s.num * s.bars, old = L.notes.filter(n => near(n.t, t));
    const next = Math.min(end, ...L.notes.filter(n => n.t > t + .01).map(n => n.t)), room = next - t, d = r3(Math.min(len / 4 - (len / 4 < room - .01 ? .03 : 0), room));
    const same = old.length && (!mono || old[0].p == pitch && near(old[0].d, d) && !!old[0].lg == slide);
    L.notes = L.notes.filter(n => !old.includes(n));
    if (!same) {
      for (const n of L.notes) if (n.t < t && n.t + n.d > t) n.d = r3(t - n.t); // one note at a time, as on a real 808 bass line
      const add = (mono ? [pitch] : chordAt(B, bar * steps() + i)).map(p => Object.assign({ t, d, p, v: mono ? 100 : { X: 92, x: 80, o: 64 }[vel] }, mono && slide ? { lg: 1 } : {}));
      L.notes = L.notes.concat(add).sort((a, b) => a.t - b.t || a.p - b.p); if (!C.playing()) for (const n of add) C.hearNote(L.inst, n.p, .35, n.v);
    }
  }
  did(q);
}
// new parts picked from this style's own beats, one sound at a time, so what comes out still belongs to the style
function mix() {
  mark(); const s = S(), any = a => a[Math.floor(Math.random() * a.length)], pool = BEATS.filter(b => b.st == st), n = s.num * 4, fit = r => r.split('|').map(b => (b + b).slice(0, n)).join('|'), none = ('.'.repeat(n) + '|').repeat(2).slice(0, -1);
  const from = any(pool.filter(b => b.num == s.num)); s.hits = DRUMS.flatMap(([k]) => { const b = any(k == 'kick' || k == 'clap' ? pool.filter(b => b.d[k]) : pool); return drumHits(k, b.d[k] ? fit(b.d[k]) : none, kit(), lean, s.num); });
  // one beat keeps its backbeat on the snare and hardly claps; parts from two beats must not leave the bar without one
  if (!s.hits.some(h => (h.k == kit().clap || h.k == kit().snare) && h.v > 100)) s.hits = s.hits.filter(h => h.k != kit().clap).concat(drumHits('clap', fit('....X.......X...|....X.......X...'), kit(), lean, s.num));
  s.lanes.bass.notes = bassNotes(from); s.lanes.piano.notes = compNotes(from);
  did('#sbMix'); say('A new mix of this style\'s parts. Undo brings the last one back.');
}

// ---------- the screen
const say = t => { msg = t; const m = $('#sbMsg'); if (m) m.textContent = t; };
const scale = () => { const r = STYLES[st].key, a = []; for (let p = 28; a.length < 14; p++) if ([0, 2, 3, 5, 7, 8, 10].includes((p - r + 120) % 12)) a.push(p); return a; };
const seg = (id, lab, list, val) => `<span class="seg big" id="${id}" role="group" aria-label="${lab}">${list.map(([v, n]) => `<button data-v="${v}" class="${v === val ? 'on' : ''}" aria-pressed="${v === val}">${n}</button>`).join('')}</span>`;
const items = k => kit()[k] ? S().hits.filter(h => h.k == kit()[k]) : S().lanes[k == 'bass' ? 'bass' : 'piano'].notes;
function strip(k) { // the whole two bars of a sound, small, inside its pad
  const N = S().num * 8, bass = k == 'bass', ps = bass ? items(k).map(n => n.p) : [], lo = Math.min(...ps), hi = Math.max(...ps, lo + 1), seen = {};
  return `<svg viewBox="0 0 ${N} 10" preserveAspectRatio="none" aria-hidden="true"><path d="M${N / 2} 0v10" class="mid"/>${items(k).map(n => { const x = r3(n.t * 4); if (!bass && seen[x]) return ''; seen[x] = 1; const y = bass ? 7 - 7 * (n.p - lo) / (hi - lo) : n.v > 100 || n.d ? 0 : n.v > 80 ? 2 : n.v > 50 ? 4 : 6; return `<rect x="${x + .1}" y="${r3(y)}" width="${n.d ? r3(Math.max(.8, n.d * 4 - .2)) : .8}" height="${bass ? 3 : 10 - y}"/>`; }).join('')}</svg>`;
}
function stepHTML(i) {
  const t = at(i), a = items(pad), n = a.find(x => near(x.t, t)), tie = !n && a.find(x => x.d && x.t < t && x.t + x.d > t + .02), beat = Math.floor(i / 4) + 1, sub = i % 4;
  const lab = n ? pad == 'bass' ? nn(n.p) : '' : sub ? '' : beat, how = n ? pad == 'bass' ? nn(n.p) + (n.lg ? ', slides' : '') : n.v > 100 ? 'hard' : n.v > 55 ? 'on' : 'soft' : tie ? 'still ringing' : 'empty';
  return `<button class="sbstep b${(beat - 1) % 5}${n ? ' on' : ''}${tie ? ' tie' : ''}${n && n.lg ? ' sl' : ''}" data-step="${i}" style="--v:${n ? r3(.42 + .58 * Math.min(1, n.v / 100)) : 0}" aria-pressed="${!!n}" aria-label="Beat ${beat}, sixteenth ${sub + 1}: ${how}">${lab}</button>`;
}
const ms = x => { const v = Math.round(Math.abs(x) * 60000 / S().bpm); return v < 2 ? 'On the grid' : v + ' ms ' + (x < 0 ? 'early' : 'late'); };
const pc = x => x ? Math.round(x * 100) + '%' : 'Off';
const DIALS = [ // id, name, low, high, step, read, write, say
  ['decay', 'Boom', .15, 2.5, .05, s => s.k808.decay, (s, v) => { s.k808.decay = v; }, v => v.toFixed(2) + ' s', 8], ['depth', 'Drop', 0, 1, .01, s => s.k808.depth, (s, v) => { s.k808.depth = v; }, pc, 8], ['punch', 'Punch', 0, 1, .01, s => s.k808.punch, (s, v) => { s.k808.punch = v; }, pc, 8],
  ['pump', 'Pump', 0, 1, .01, s => s.fx.piano.sc, (s, v) => { s.fx.piano.sc = v; s.fx.bass.sc = r3(v * .8); }, pc, 8],
  ['swing', 'Swing', .5, .75, .01, s => s.swing, (s, v) => { s.swing = v; }, v => v == .5 ? 'Straight' : Math.round(v * 100) + '%'],
  ['ls', 'Snare and clap', -.08, .08, .002, () => lean[0], (s, v) => setLean(s, 0, v), ms], ['lh', 'Hats and shaker', -.08, .08, .002, () => lean[1], (s, v) => setLean(s, 1, v), ms]];
function setLean(s, i, v) { lean[i] = v = Math.abs(v) < .003 ? 0 : r3(v); for (const [k] of DRUMS) { if (k == 'kick' || k == 'rim' || (k == 'snare' || k == 'clap') != !i) continue; for (const h of s.hits) if (h.k == kit()[k]) { if (v) h.o = v; else delete h.o; } } }
const dials = snd => `<div class="dials">${DIALS.filter(d => !!d[8] == snd).map(([id, n, a, b, e, get, , f]) => `<label class="dial"><span>${n} <output id="so_${id}">${f(get(S()))}</output></span><input type="range" id="sd_${id}" min="${a}" max="${b}" step="${e}" value="${get(S())}"></label>`).join('')}</div>`;

function draw(focus) {
  const s = S(), N = steps(), drum = !!kit()[pad], sx = $('.sbbeats') ? $('.sbbeats').scrollLeft : 0; lit = -1;
  box.innerHTML = `<img class="badge" src="art/labels/sandbox808.svg" alt=""><h2>808 sandbox</h2><p class="hint">Two styles, one drum machine. Play a beat, then change anything.</p>
  <div class="sbstyles" role="group" aria-label="Style">${Object.keys(STYLES).map(k => `<button data-st="${k}" class="${k == st ? 'on' : ''}" aria-pressed="${k == st}">${STYLES[k].name}</button>`).join('')}</div>
  <p class="sbsay">${esc(STYLES[st].say)}</p>
  <div class="sbbeats" role="group" aria-label="Beat">${BEATS.filter(b => b.st == st).map(b => `<button class="chip${b == B ? ' on' : ''}" data-b="${b.id}" aria-pressed="${b == B}">${esc(b.name)}${b.num != 4 ? ` <small>${b.num}/4</small>` : ''}</button>`).join('')}</div>
  <p class="hint">${esc(B.say)}</p>
  <div class="sbpads" role="group" aria-label="Sounds">${PADS.map(([k]) => `<button class="sbpad${k == pad ? ' on' : ''}${mute.has(k) ? ' mu' : ''}" data-pad="${k}" aria-pressed="${k == pad}"><span>${padName(k)}${mute.has(k) ? ' <small>muted</small>' : ''}</span>${strip(k)}</button>`).join('')}</div>
  <div class="sbhead"><b>${padName(pad)}</b>${seg('sbBar', 'Bar', [[0, 'Bar 1'], [1, 'Bar 2']], bar)}<button class="chip${mute.has(pad) ? ' on' : ''}" id="sbMute" aria-pressed="${mute.has(pad)}">${mute.has(pad) ? 'Muted' : 'Mute'}</button></div>
  <div class="sbsteps" role="group" aria-label="Steps">${Array.from({ length: N }, (_, i) => stepHTML(i)).join('')}</div>
  ${drum ? `<div class="row sbopt">${seg('sbVel', 'How hard the next hit is', [['o', 'Soft'], ['x', 'Mid'], ['X', 'Hard']], vel)}<button class="chip" id="sbClear">Clear</button></div>`
    : `<div class="row sbopt"><label>Length ${seg('sbLen', 'Length in sixteenths', [1, 2, 3, 4, 6].map(n => [n, n]), len)}</label>${pad == 'bass' ? `<button class="chip${slide ? ' on' : ''}" id="sbSlide" aria-pressed="${slide}">Slide</button>` : ''}<button class="chip" id="sbClear">Clear</button></div>`}
  ${pad == 'bass' ? `<div class="sbkeys" role="group" aria-label="Note">${scale().map(p => `<button data-p="${p}" class="${p == pitch ? 'on' : ''}${(p - STYLES[st].key) % 12 ? '' : ' root'}" aria-pressed="${p == pitch}">${nn(p)}</button>`).join('')}</div><p class="hint">Pick a note, then tap a step. Slide glides into it from the note before. Tap the same note again to take it out.</p>` : pad == 'keys' ? '<p class="hint">A step plays the chord that belongs there in this beat. Tap it again to take it out.</p>' : ''}
  <h3>The 808</h3>
  <div class="row">${seg('sbSnd', '808 bass sound', [['slide808', 'Round'], ['square808', 'Square']], s.lanes.bass.inst)}<button class="chip" id="sbHear">Hear it</button></div>
  ${dials(true)}
  <h3>The groove</h3>
  ${dials(false)}
  <div class="row"><button class="chip${s.sw16 == 1 ? ' on' : ''}" id="sbKick" aria-pressed="${s.sw16 == 1}">Swing the kick too</button></div>
  <div class="tools"><button class="btn mus" id="sbMix">${ic('dice')} Mix it up</button><button class="btn" id="sbUndo"${past.length ? '' : ' disabled'}>Undo</button><button class="btn" id="sbReset">Start this beat over</button></div>
  <div class="msg" id="sbMsg" role="status">${esc(msg)}</div>
  <div class="sbdock strike"><span class="tempo"><button id="sbDn" aria-label="Slower">${ic('minus')}</button><output id="sbBpm" aria-label="Tempo">${s.bpm}</output><button id="sbUp" aria-label="Faster">${ic('plus')}</button></span><button class="play" id="sbPlay"></button><button class="btn" id="sbOpen">Open in Studio</button></div>`;
  $('.sbbeats').scrollLeft = sx; playIco(); wire(); if (focus) { const e = $(focus); if (e && !e.disabled) e.focus({ preventScroll: true }); }
}
function wire() {
  const all = (q, fn) => { for (const b of box.querySelectorAll(q)) b.onclick = () => fn(b); }, on = (q, fn) => { const e = $(q); if (e) e.onclick = fn; }, segs = (id, fn) => all(`#${id} button`, b => { fn(b.dataset.v); msg = ''; draw(`#${id} [data-v="${b.dataset.v}"]`); });
  all('[data-st]', async b => { if (b.dataset.st == st) return; await pick(BOX.cur[b.dataset.st]); const e = $(`[data-st="${st}"]`); if (e) e.focus({ preventScroll: true }); });
  all('[data-b]', async b => { if (b.dataset.b == B.id) return; await pick(b.dataset.b); const e = $(`[data-b="${B.id}"]`); if (e) e.focus({ preventScroll: true }); });
  all('[data-pad]', b => { C.unlock(); pad = b.dataset.pad; msg = ''; hearPad(); draw(`[data-pad="${pad}"]`); });
  all('[data-step]', b => { msg = ''; tapStep(+b.dataset.step); });
  all('[data-p]', b => { pitch = +b.dataset.p; C.hearNote(S().lanes.bass.inst, pitch, .5, 100); draw(`[data-p="${pitch}"]`); });
  segs('sbBar', v => { bar = +v; }); segs('sbVel', v => { vel = v; }); segs('sbLen', v => { len = +v; });
  all('#sbSnd button', b => { mark(); S().lanes.bass.inst = b.dataset.v; did(`#sbSnd [data-v="${b.dataset.v}"]`); hear8(); });
  on('#sbHear', hear8); on('#sbSlide', () => { slide = !slide; draw('#sbSlide'); });
  on('#sbMute', () => { mark(); mute.has(pad) ? mute.delete(pad) : mute.add(pad); did('#sbMute'); });
  on('#sbClear', () => { if (!items(pad).length) return; mark(); if (kit()[pad]) S().hits = S().hits.filter(h => h.k != kit()[pad]); else S().lanes[pad == 'bass' ? 'bass' : 'piano'].notes = []; msg = padName(pad) + ' is clear in both bars. Undo brings it back.'; did('#sbClear'); });
  on('#sbKick', () => { mark(); S().sw16 = S().sw16 == 1 ? 2 : 1; did('#sbKick'); });
  for (const [id, , , , , get, put, f, snd] of DIALS) { const r = $('#sd_' + id); let dn = 0; r.oninput = () => { if (!dn) { mark(); dn = 1; $('#sbUndo').disabled = false; } put(S(), +r.value); $('#so_' + id).textContent = f(get(S())); C.touch(); }; r.onchange = () => { dn = 0; save(); if (snd && id != 'pump' && !C.playing()) hear8(); }; }
  const tempo = d => { const v = Math.max(80, Math.min(160, S().bpm + d)); if (v == S().bpm) return; mark(); C.edit(() => { S().bpm = v; }); save(); $('#sbBpm').textContent = v; $('#sbUndo').disabled = false; $('#so_ls').textContent = ms(lean[0]); $('#so_lh').textContent = ms(lean[1]); };
  on('#sbDn', () => tempo(-2)); on('#sbUp', () => tempo(2));
  on('#sbPlay', play); on('#sbMix', mix); on('#sbUndo', undo);
  on('#sbReset', async () => { mark(); await pick(B.id, true); say('Back to how it came. Undo brings your changes back.'); });
  on('#sbOpen', openIt);
}
const hear8 = () => { C.unlock(); C.hearNote(S().lanes.bass.inst, pitch, .9, 100); };
function hearPad() { if (kit()[pad]) C.hearDrum(kit()[pad], 95); else if (pad == 'bass') hear8(); else for (const p of chordAt(B, bar * steps())) C.hearNote(S().lanes.piano.inst, p, .3, 80); }
function playIco() { const b = $('#sbPlay'), on = C.playing(); if (!b || b.dataset.on === String(on)) return; b.dataset.on = on; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${on ? '<rect x="6" y="5" width="12" height="14" rx="1" fill="#012a28"/>' : '<path d="M7 4l14 8-14 8z" fill="#012a28"/>'}</svg>`; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); }
async function play() {
  C.unlock(); if (C.playing()) { C.stop(); frame(); return; } const me = ++ask; say('Loading sounds…');
  const bad = await C.loadSong(S()); if (me != ask || !C.lent()) return; say(bad ? 'Some sounds couldn\'t be loaded, so they stay silent. Check you\'re online.' : ''); C.start(); cancelAnimationFrame(raf); frame();
}
// light the step that sounds, while its bar is the one on screen
function frame() {
  if (!C.lent()) return; playIco(); const on = C.playing(), i = on ? Math.floor(C.pos() * 4 + 1e-6) : -1;
  if (i != lit) { lit = i; const N = steps(), j = i < 0 || Math.floor(i / N) != bar ? -1 : i % N; box.querySelectorAll('.sbstep').forEach((e, n) => e.classList.toggle('now', n == j)); }
  if (on) raf = requestAnimationFrame(frame);
}
async function openIt() {
  const s = dup(S()), was = C.playing(), off = [...mute].filter(k => kit()[k]); for (const k of ['sec', 'order', 'omute', 'cur', 'songPlay']) delete s[k];
  s.hits = s.hits.filter(h => s.drumRows.includes(h.k)); if (!s.drumRows.length) s.drumRows = Object.values(kit());
  if (await C.openBeat(s, 'drums')) { if (was) C.start(); if (off.length) C.note('Muted drums stayed behind in the sandbox.'); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && C.lent()) { cancelAnimationFrame(raf); frame(); } });
function show(v) {
  ask++; cancelAnimationFrame(raf); if (v != 'sandbox808') return;
  msg = ''; past = []; const x = pull(BOX.cur[st]), s = x.s; take(x); C.lend(s); draw(); C.loadSong(s); C.load([], Object.values(kit()));
}
window.cadence808 = { BEATS, STYLES, song, show };
})();
