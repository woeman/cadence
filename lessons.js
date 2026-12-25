// Cadence lessons: style builds, soloing practice and ear training.
// Everything here is original or generated: no copyrighted tunes or lyrics.
// It plays through the studio's own sounds via window.cadenceCore (set up at the end of js/licks.js).
(() => {
'use strict';
const C = window.cadenceCore; if (!C) return;
const $ = s => document.querySelector(s);
const ctx = C.ctx;
const NN = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const KN = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B']; // key names
// a lesson's key name: the keys with few enough sharps to read, so C♯ minor and not D♭ minor
const keyN = (L, k) => k == 1 && L.scales.includes('minp') ? 'C♯' : k == 8 && ['aeo', 'dor'].some(s => L.scales.includes(s)) ? 'G♯' : KN[k];
const nname = p => NN[((p % 12) + 12) % 12] + (Math.floor(p / 12) - 1);
const pcn = p => NN[((p % 12) + 12) % 12];
const rnd = a => a[Math.floor(Math.random() * a.length)];
const mod = (a, n) => ((a % n) + n) % n;

// ---------- saved choices
let PF; try { PF = JSON.parse(localStorage.getItem('cadence.lessons')); } catch (e) {}
PF = Object.assign({ keys: {}, done: {}, solo: {}, ear: {} }, PF && typeof PF == 'object' ? PF : {});
for (const k of ['keys', 'done', 'solo', 'ear']) if (!PF[k] || typeof PF[k] != 'object') PF[k] = {};
PF.solo = Object.assign({ l: 'blues', s: null, key: null, view: 'keys', lead: 'sax', cr: false, mode: 'echo', bpm: null }, PF.solo);
PF.ear = Object.assign({ d: 'note', lv: {}, snd: 'piano', dir: 'up', ref: false, best: {} }, PF.ear);
if (!PF.ear.lv || typeof PF.ear.lv != 'object') PF.ear.lv = {};
if (!PF.ear.best || typeof PF.ear.best != 'object') PF.ear.best = {};
const save = () => { try { localStorage.setItem('cadence.lessons', JSON.stringify(PF)); } catch (e) {} };

// ---------- sounds: the first name the studio knows wins, so better sounds slot in as the library grows
const SND = {
  kick: ['kick'], kick808: ['k808'], clap: ['clap', 'snare'], snare: ['snare'], ghost: ['ghost'], stick: ['stick'],
  chh: ['chh'], ohh: ['ohh'], hat: ['hat'], ride: ['ride'], crash: ['crash'], tom: ['tom'],
  ubass: ['bass'], ebass: ['ebass', 'fingerbass', 'bass'], sbass: ['synthbass', 'moogbass', 'subbass', 'bass'], hbass: ['housebass', 'synthbass', 'bass'],
  hkick: ['house_kick', 'kick'], hclap: ['909_clap', 'clap', 'snare'], hchh: ['909_chh', 'chh'], hohh: ['909_ohh', 'ohh'],
  piano: ['piano'], epiano: ['epiano', 'rhodes', 'piano'], clav: ['clav', 'epiano', 'piano'], organ: ['organ', 'b3full', 'epiano', 'piano'],
  pad: ['pad', 'warmpad', 'strings', 'epiano', 'piano'], guitar: ['eguitar', 'gtrchorus', 'jazzgtr', 'guitar', 'piano'], sax: ['sax'], vibes: ['vibes'],
};
const drum = c => c.find(k => C.hasDrum(k)) || c[c.length - 1];
const inst = c => c.find(k => C.hasInst(k)) || 'piano';

// ---------- chords and scales
const QT = { M: [0, 4, 7], m: [0, 3, 7], '5': [0, 7, 12], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], '9': [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], dim: [0, 3, 6], aug: [0, 4, 8], sus4: [0, 5, 7], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9] };
const QN = { M: '', m: 'm', '5': '5', '7': '7', m7: 'm7', maj7: 'maj7', '9': '9', m9: 'm9', dim: 'dim', aug: 'aug', sus4: 'sus4', m7b5: 'm7♭5', dim7: 'dim7' };
const SC = {
  minp: ['Minor pentatonic', [0, 3, 5, 7, 10], 'Five notes that never clash. Start here, and land on the root when the phrase ends.'],
  blues: ['Blues scale', [0, 3, 5, 6, 7, 10], 'Minor pentatonic plus the ♭5. Slide through the ♭5, don\'t stop on it.'],
  majp: ['Major pentatonic', [0, 2, 4, 7, 9], 'Sweet and open. Lean on the 3rd for a happy sound.'],
  dor: ['Dorian', [0, 2, 3, 5, 7, 9, 10], 'Minor with a bright 6th. That 6th is the colour note, so let it ring.'],
  mix: ['Mixolydian', [0, 2, 4, 5, 7, 9, 10], 'Major with a ♭7, made for 7th and 9th chords. Mix in the minor 3rd for grit.'],
  aeo: ['Natural minor', [0, 2, 3, 5, 7, 8, 10], 'The plain minor scale. The ♭6 gives it a darker edge.'],
  maj: ['Major', [0, 2, 4, 5, 7, 9, 11], 'The major scale. Stress the notes of each chord as it comes round.'],
  chord: ['Chord tones', null, 'Only the notes of the chord playing now. They move with the changes, so you hear the harmony.'],
};

// ---------- the lessons. Steps count in grid steps (spb per beat); a pattern string has one character per step,
// '|' between bars, and repeats to fill. X x o g are hit strengths. Pitches are worked out from the key at build time.
const VEL = { X: 112, x: 95, o: 72, g: 42 };
const LESSONS = [
  { id: 'house', name: 'House', blurb: 'Four on the floor, 124 bpm', key: 9, bpm: 124, num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, bars: 2,
    ch: [[0, 'm9', 4], [5, 'm9', 4]], scales: ['minp', 'aeo', 'chord'],
    layers: [
      { id: 'kick', name: 'Kick', why: 'Four on the floor: a kick on every beat. It\'s the heartbeat everything else hangs off.', dr: [[SND.hkick, 'x...x...x...x...']] },
      { id: 'clap', name: 'Clap', why: 'A clap on 2 and 4 gives you the backbeat to nod along to.', dr: [[SND.hclap, '....x.......x...']] },
      { id: 'ohat', name: 'Open hat', why: 'Open hats on the "and" between kicks make the pump that pulls you forward.', dr: [[SND.hohh, '..o...o...o...o.']] },
      { id: 'chat', name: 'Closed hats', why: 'Quiet 16th hats fill the gaps and set how fast the groove feels.', dr: [[SND.hchh, '.o.o.o.o.o.o.o.o']] },
      { id: 'bass', name: 'Bass', lane: 'bass', c: SND.hbass, why: 'The bass plays on the "and", in the gaps between kicks, so the two never fight.',
        bass: [[[2, 0, 2, 96], [6, 0, 2, 90], [10, 12, 2, 84], [14, 7, 2, 90]]] },
      { id: 'keys', name: 'Chord stabs', lane: 'piano', c: SND.epiano, lo: 55, why: 'Short 9th chords off the beat. The space between them is what makes them hit.',
        comp: [[[3, 2, 82], [6, 2, 74], [11, 3, 80]]] },
    ] },
  { id: 'funk', name: 'Funk', blurb: 'Sixteenths and the one, 100 bpm', key: 4, bpm: 100, num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, bars: 2,
    ch: [[0, '9', 8]], scales: ['minp', 'mix', 'blues', 'chord'],
    layers: [
      { id: 'kick', name: 'Kick', why: 'The kick hits 1 hard, then lands on 16ths off the beat. That push is the funk.', dr: [[SND.kick, 'x.....x...x.....|x.x.......x..x..']] },
      { id: 'snare', name: 'Snare', why: 'Snare on 2 and 4, dead on time. The backbeat never moves.', dr: [[SND.snare, '....x.......x...']] },
      { id: 'ghost', name: 'Ghost notes', why: 'Ghost notes are soft snare taps between the backbeats. You feel them more than hear them.', dr: [[SND.ghost, '.g.....g.g....g.|.g....g..g..g..g']] },
      { id: 'hats', name: 'Hats', why: '16th hats, louder on the 8ths and soft in between, keep the hands moving.', dr: [[SND.chh, 'ogogogogogogogog']] },
      { id: 'bass', name: 'Bass', lane: 'bass', c: SND.ebass, why: 'Root on the 1 with the kick, then octave, ♭7 and 5th. That\'s the whole funk bass toolkit.',
        bass: [[[0, 0, 3, 100], [3, 12, 1, 82], [4, 10, 1, 78], [6, 0, 2, 90], [9, 7, 1, 80], [10, 10, 2, 88], [13, 12, 1, 80], [14, 0, 2, 92]],
               [[0, 0, 3, 100], [3, 12, 1, 82], [6, 0, 1, 85], [8, 7, 1, 80], [9, 9, 1, 78], [10, 10, 1, 85], [12, 12, 2, 90], [14, 10, 1, 80], [15, 7, 1, 78]]] },
      { id: 'keys', name: 'Chord chops', lane: 'piano', c: SND.clav, lo: 52, shell: true, why: 'Choppy 9th chords on the 16ths, like a rhythm guitar. Short is everything.',
        comp: [[[2, 1, 80], [5, 1, 72], [7, 1, 84], [10, 1, 76], [13, 1, 80], [15, 1, 70]]] },
      { id: 'horn', name: 'Horn hit', lane: 'lead', c: SND.sax, base: 60, why: 'A short horn line at the end of bar 2 answers the groove and sets up the 1.',
        mel: [null, [[8, 7, 1, 92], [10, 10, 1, 90], [11, 12, 2, 96], [14, 12, 1, 84]]] },
    ] },
  { id: 'blues', name: 'Blues shuffle', blurb: '12-bar blues with a swing, 88 bpm', key: 9, bpm: 88, num: 4, den: 4, group: [2, 2], spb: 2, swing: .66, bars: 12,
    ch: [[0, '7', 16], [5, '7', 8], [0, '7', 8], [7, '7', 4], [5, '7', 4], [0, '7', 4], [7, '7', 4]], scales: ['minp', 'blues', 'mix', 'chord'],
    layers: [
      { id: 'ride', name: 'Shuffle ride', why: 'The ride plays the shuffle: long-short, long-short. The swing lives here.', dr: [[SND.ride, 'xoxoxoxo']] },
      { id: 'beat', name: 'Kick and snare', why: 'Kick on 1 and 3, snare on 2 and 4. A plain beat lets the shuffle breathe.', dr: [[SND.kick, 'x...x...'], [SND.snare, '..x...x.']] },
      { id: 'bass', name: 'Boogie bass', lane: 'bass', c: SND.ubass, why: 'The boogie line walks up the chord and back: root, 3rd, 5th, 6th, ♭7. It moves with every chord.',
        bass: [[[0, 0, 1, 96], [1, 4, 1, 80], [2, 7, 1, 88], [3, 9, 1, 80], [4, 10, 1, 90], [5, 9, 1, 80], [6, 7, 1, 86], [7, 4, 1, 78]]] },
      { id: 'keys', name: 'Piano comp', lane: 'piano', c: SND.piano, lo: 55, why: 'Short 7th chords on 2 and 4 sit with the snare and spell out the changes.',
        comp: [[[2, 1, 80], [6, 1, 80]]] },
      { id: 'riff', name: 'Sax riff', lane: 'lead', c: SND.sax, base: 57, rel: 'chord', why: 'One riff moved with the chords: on the I, the IV and the V. Same idea, three places.',
        mel: [[[0, 12, 1, 96], [1, 10, 1, 88], [2, 7, 1, 90], [3, 3, 1, 84], [4, 4, 1, 80], [5, 0, 3, 96]], null, null, null,
              [[0, 12, 1, 96], [1, 10, 1, 88], [2, 7, 1, 90], [3, 3, 1, 84], [4, 4, 1, 80], [5, 0, 3, 96]], null, null, null,
              [[0, 12, 1, 96], [1, 10, 1, 88], [2, 7, 1, 90], [3, 3, 1, 84], [4, 4, 1, 80], [5, 0, 3, 96]], null, null, null] },
    ] },
  { id: 'rock', name: 'Rock', blurb: 'Drive and power chords, 124 bpm', key: 4, bpm: 124, num: 4, den: 4, group: [2, 2], spb: 2, swing: .5, bars: 2,
    ch: [[0, '5', 4], [8, '5', 2], [10, '5', 2]], scales: ['minp', 'aeo', 'blues'],
    layers: [
      { id: 'kick', name: 'Kick', why: 'Kick on 1, 3 and the "and" of 3. Simple and heavy.', dr: [[SND.kick, 'x...x.x.']] },
      { id: 'snare', name: 'Snare', why: 'A big snare on 2 and 4. In rock it\'s the loudest thing in the room.', dr: [[SND.snare, '..x...x.']] },
      { id: 'hats', name: 'Hats', why: 'Straight 8th hats, loud on the beat. No swing at all.', dr: [[SND.chh, 'xoxoxoxo']] },
      { id: 'crash', name: 'Crash', why: 'A crash on the 1 of the loop marks the top of the phrase.', dr: [[SND.crash, 'x.......|........']] },
      { id: 'bass', name: 'Root eighths', lane: 'bass', c: SND.ebass, why: 'Root notes on every 8th, locked to the hats. Rock bass is about drive, not notes.',
        bass: [[[0, 0, 1, 100], [1, 0, 1, 82], [2, 0, 1, 90], [3, 0, 1, 82], [4, 0, 1, 96], [5, 0, 1, 82], [6, 0, 1, 90], [7, 0, 1, 82]]] },
      { id: 'gtr', name: 'Power chords', lane: 'piano', c: SND.guitar, lo: 47, why: 'Power chords are just root, 5th and octave. No 3rd, so they sound huge and fit anything.',
        comp: [[[0, 1, 100], [1, 1, 70], [2, 1, 84], [3, 1, 70], [4, 1, 94], [5, 1, 70], [6, 1, 84], [7, 1, 70]]] },
    ] },
  { id: 'reggae', name: 'Reggae', blurb: 'One drop and skank, 76 bpm', key: 7, bpm: 76, num: 4, den: 4, group: [2, 2], spb: 2, swing: .58, bars: 2,
    ch: [[0, 'M', 4], [5, 'M', 4]], scales: ['majp', 'maj', 'chord'],
    layers: [
      { id: 'drop', name: 'One drop', why: 'Kick and rim together on beat 3, and nothing on beat 1. That empty 1 is the feel.', dr: [[SND.kick, '....x...'], [SND.stick, '....x...']] },
      { id: 'hats', name: 'Hats', why: 'Hats on the 8ths with a lazy swing.', dr: [[SND.chh, 'xoxoxoxo']] },
      { id: 'skank', name: 'Skank', lane: 'piano', c: SND.organ, lo: 55, why: 'The skank is short chords on every "and". Off the beat, always.',
        comp: [[[1, .5, 82], [3, .5, 76], [5, .5, 82], [7, .5, 76]]] },
      { id: 'bass', name: 'Bass', lane: 'bass', c: SND.ebass, why: 'A round, deep line that leaves holes. In reggae the bass carries the tune.',
        bass: [[[0, 0, 3, 98], [3, 4, 1, 80], [4, 7, 2, 88], [6, 9, 1, 80], [7, 7, 1, 78]]] },
      { id: 'fill', name: 'Fill', why: 'Two snare hits at the end of bar 2 tell everyone the loop is coming round.', dr: [[SND.snare, '........|......gx']] },
    ] },
  { id: 'dnb', name: 'Drum and bass', blurb: 'Fast drums, slow chords, 172 bpm', key: 5, bpm: 172, num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, bars: 2,
    ch: [[0, 'm9', 4], [8, 'maj7', 4]], scales: ['minp', 'aeo', 'chord'],
    layers: [
      { id: 'beat', name: 'Two-step beat', why: 'Kick on 1 and the "and" of 3, snare on 2 and 4. It feels half as fast as the tempo.', dr: [[SND.kick, 'x.........x.....'], [SND.snare, '....x.......x...']] },
      { id: 'ghost', name: 'Ghost snares', why: 'Quiet snares between the main hits give the break its rolling feel.', dr: [[SND.ghost, '.......g.g....g.|.g.....g......gg']] },
      { id: 'hats', name: 'Hats', why: '8th hats keep the speed steady under everything.', dr: [[SND.chh, 'o.o.o.o.o.o.o.o.']] },
      { id: 'sub', name: 'Sub bass', lane: 'bass', c: SND.sbass, why: 'Long, deep bass notes fill the space under the busy drums.',
        bass: [[[0, 0, 10, 100], [10, 12, 3, 88], [13, 0, 3, 90]], [[0, 0, 14, 100], [14, 7, 2, 86]]] },
      { id: 'pad', name: 'Pad chords', lane: 'piano', c: SND.pad, lo: 53, why: 'Long, soft chords on top. Fast drums with slow chords: that contrast is the style.',
        comp: [[[0, 16, 64]]] },
      { id: 'lead', name: 'Vibes line', lane: 'lead', c: SND.vibes, base: 60, why: 'A slow three-note line that falls each bar. Leave space and let the drums talk.',
        mel: [[[4, 15, 3, 84], [8, 12, 3, 80], [12, 10, 4, 78]], [[4, 8, 3, 82], [8, 7, 3, 80], [12, 3, 4, 76]]] },
    ] },
  { id: 'jazz', name: 'Jazz swing', blurb: 'A ii–V–I with a walking bass, 132 bpm', key: 0, bpm: 132, num: 4, den: 4, group: [2, 2], spb: 2, swing: .64, bars: 4,
    ch: [[2, 'm7', 4], [7, '7', 4], [0, 'maj7', 8]], scales: ['chord', 'maj', 'majp'],
    layers: [
      { id: 'ride', name: 'Ride', why: 'Ding, ding-a, ding, ding-a. The swing is in that skip.', dr: [[SND.ride, 'x.xox.xo']] },
      { id: 'hat', name: 'Hi-hat foot', why: 'The hi-hat pedal on 2 and 4 is the jazz backbeat.', dr: [[SND.hat, '..x...x.']] },
      { id: 'walk', name: 'Walking bass', lane: 'bass', c: SND.ubass, why: 'One note a beat: chord tones on the strong beats, and a half step into the next chord.',
        bass: [[[0, 0, 2, 94], [2, '3', 2, 84], [4, '5', 2, 88], [6, 'a', 2, 82]], [[0, 0, 2, 94], [2, '3', 2, 84], [4, '5', 2, 88], [6, 'a', 2, 82]],
               [[0, 0, 2, 94], [2, '3', 2, 84], [4, '5', 2, 88], [6, 9, 2, 82]], [[0, 12, 2, 92], [2, '7', 2, 84], [4, '5', 2, 86], [6, 'a', 2, 82]]] },
      { id: 'comp', name: 'Piano shells', lane: 'piano', c: SND.piano, lo: 52, shell: true, why: 'Just the 3rd and 7th of each chord, on 1 and the "and" of 2. That rhythm is called the Charleston.',
        comp: [[[0, 1, 80], [3, 1, 76]]] },
      { id: 'guide', name: 'Guide tones', lane: 'lead', c: SND.vibes, base: 60, why: 'The 7th of each chord slides a half step down to the 3rd of the next: {0} to {11}, then {5} to {4}.',
        mel: [[[0, 12, 8, 80]], [[0, 11, 4, 80], [4, 17, 4, 78]], [[0, 16, 8, 82]], [[0, 11, 8, 76]]] },
    ] },
  { id: 'odd', name: 'Funk in 7/8', blurb: 'Counted 2+2+3, odd but it grooves', key: 2, bpm: 216, num: 7, den: 8, group: [2, 2, 3], spb: 2, swing: .5, bars: 2,
    ch: [[0, 'm7', 7], [5, '7', 7]], scales: ['dor', 'minp', 'chord'],
    layers: [
      { id: 'beat', name: 'Kick and snare', why: 'Count 1-2, 1-2, 1-2-3. The kick starts the long group, and the snare answers in each half.', dr: [[SND.kick, 'x.......x..x..'], [SND.snare, '....x.......x.']] },
      { id: 'hats', name: 'Hats', why: 'Hats lean on the start of each group, so you can hear the 2+2+3.', dr: [[SND.chh, 'x.o.x.o.x.o.o.']] },
      { id: 'bass', name: 'Bass', lane: 'bass', c: SND.ebass, why: 'Root on 1, then octave, ♭7 and 5th marking out the groups, so the odd bar feels natural.',
        bass: [[[0, 0, 3, 100], [4, 12, 1, 84], [6, 10, 2, 86], [8, 7, 2, 92], [11, 0, 1, 80], [12, '3', 2, 84]]] },
      { id: 'keys', name: 'Chords', lane: 'piano', c: SND.epiano, lo: 52, shell: true, why: 'Chords on the start of each group: short, short, long.',
        comp: [[[0, 1, 84], [4, 1, 78], [8, 4, 84]]] },
      { id: 'hook', name: 'Sax hook', lane: 'lead', c: SND.sax, base: 60, why: 'The hook uses the Dorian 6th ({9} over {0} minor), the note that makes this mode sound bright.',
        mel: [[[0, 7, 2, 90], [2, 10, 1, 84], [3, 12, 2, 92], [8, 10, 2, 84], [10, 7, 3, 86]], [[0, 5, 2, 88], [2, 7, 1, 84], [3, 9, 2, 90], [8, 7, 4, 86]]] },
    ] },
];
const LBY = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const LANE = { piano: [43, 79], bass: [28, 55], lead: [53, 88] };
const above = (pc, lo) => lo + mod(pc - lo, 12); // lowest pitch of this pitch class at or above lo

// turn a lesson into timed events in a key
function build(L, key) {
  key = key == null ? L.key : key; const kn = keyN(L, key);
  const sb = L.num * L.spb, T = L.bars * L.num, sp = L.spb;
  const ch = []; let t = 0;
  while (t < T - 1e-9) for (const [d, q, b] of L.ch) { if (t >= T - 1e-9) break; const pc = mod(key + d, 12), rn = C.spell(pc, kn); ch.push({ t0: t, t1: Math.min(T, t + b), pc, q, rn, name: rn + QN[q] }); t += b; }
  const at = x => ch.find(c => x >= c.t0 - 1e-9 && x < c.t1 - 1e-9) || ch[ch.length - 1];
  const next = x => ch.find(c => c.t0 > x + 1e-9) || ch[0];
  const ivOf = (iv, c) => {
    const q = QT[c.q];
    if (iv === '3') return q.includes(3) ? 3 : q.includes(5) ? 5 : 4;
    if (iv === '5') return q.includes(6) ? 6 : q.includes(8) ? 8 : 7;
    if (iv === '7') return q.includes(11) ? 11 : q.includes(10) ? 10 : q.includes(9) ? 9 : 10;
    return iv;
  };
  const fit = (p, [lo, hi]) => { while (p > hi) p -= 12; while (p < lo) p += 12; return p; };
  const layers = L.layers.map(ly => {
    const ev = [];
    if (ly.dr) for (const [cands, pat] of ly.dr) {
      const k = drum(cands), bars = pat.split('|');
      for (let b = 0; b < L.bars; b++) { const s = bars[b % bars.length]; for (let i = 0; i < s.length; i++) if (VEL[s[i]]) ev.push({ t: (b * sb + i) / sp, f: 'd', k, v: VEL[s[i]] }); }
    }
    const i = ly.lane ? inst(ly.c) : null;
    const each = (tpl, fn) => { for (let b = 0; b < L.bars; b++) { const bar = tpl[b % tpl.length]; if (bar) for (const n of bar) fn(n, b); } };
    if (ly.bass) each(ly.bass, ([st, iv, du, v], b) => {
      const tt = (b * sb + st) / sp, c = at(tt); let p;
      if (iv === 'a') { const nc = next(tt), r = above(nc.pc, ly.lo || 28); p = r - 1; if (mod(p, 12) === c.pc) p = r + 1; }
      else p = above(c.pc, ly.lo || 28) + ivOf(iv, c);
      ev.push({ t: tt, f: 'n', i, p: fit(p, LANE.bass), d: du / sp, v });
    });
    if (ly.comp) each(ly.comp, ([st, du, v], b) => {
      const tt = (b * sb + st) / sp;
      for (const p of voicing(at(tt), ly.lo || 52, ly.shell)) ev.push({ t: tt, f: 'n', i, p, d: du / sp, v });
    });
    if (ly.mel) each(ly.mel, ([st, iv, du, v], b) => {
      const tt = (b * sb + st) / sp, root = above(ly.rel === 'chord' ? at(b * L.num).pc : key, ly.base || 60);
      ev.push({ t: tt, f: 'n', i, p: fit(root + iv, LANE.lead), d: du / sp, v });
    });
    for (const e of ev) e.ln = ly.lane || 'drums';
    return { id: ly.id, name: ly.name, why: ly.why.replace(/\{(\d+)\}/g, (_, n) => C.spell(key + +n, kn)), lane: ly.lane || 'drums', inst: i, ev };
  });
  return { L, key, kn, bpm: L.bpm, num: L.num, den: L.den, group: L.group, spb: sp, swing: L.swing, bars: L.bars, len: T, ch, at, layers };
}
function voicing(c, lo, shell) {
  let iv = QT[c.q];
  if (shell) { const s = iv.filter(x => x !== 0 && x !== 7 && x !== 12); if (s.length >= 2) iv = s; }
  const r = above(c.pc, lo); let ps = iv.map(x => r + x);
  while (Math.max(...ps) > LANE.piano[1] && Math.min(...ps) - 12 >= LANE.piano[0]) ps = ps.map(p => p - 12);
  return ps;
}

// ---------- a small looping player of its own, so a lesson can solo and mute single layers
let out = C.channel(.9); const hush = () => { out.hush(); out = C.channel(.9); };
const PL = { on: false, t0: 0, cur: 0, timer: 0, src: null, raf: 0 };
// how each lesson's band sits on the beat (the studio's FEELS)
const LFEEL = { house: 'house', funk: 'funk', blues: 'blues', rock: 'rock', reggae: 'reggae', dnb: 'dnb', jazz: 'swing', odd: 'funk' };
const warp = (t, sw) => { if (sw <= .5) return t; const b = Math.floor(t + 1e-9), f = t - b; return b + (f < .5 ? f * 2 * sw : sw + (f - .5) * 2 * (1 - sw)); };
// samples load per sound, so fetch what a lesson uses before it starts
// a style lesson's notes are all written down (fs: its feel), so only their recordings load; a solo wanders, so it gets whole instruments
const preload = (evs, fs) => fs ? C.loadNotes(evs, fs) : C.load ? C.load([...new Set(evs.filter(e => e.f != 'd').map(e => e.i))], [...new Set(evs.filter(e => e.f == 'd').map(e => e.k))]) : Promise.resolve(0);
function play(src) {
  stopPlay(); C.unlock(); C.awake('lesson', true); PL.src = src; PL.on = true; PL.timer = 0; PL.t0 = ctx.currentTime + .12; PL.cur = PL.t0;
  C.bus.drums.gain.value = src.drumVol || 1; if (C.fxFlat) C.fxFlat(); // lessons play dry, without the studio's track effects
  const go = () => { if (!PL.on || PL.src !== src) return; PL.t0 = ctx.currentTime + .12; PL.cur = PL.t0; tick(); PL.timer = setInterval(tick, 25); };
  preload(src.events(0), src.written && src.fs).then(go, go); frame();
}
function stopPlay() { if (!PL.on) return; PL.on = false; hush(); C.awake('lesson', false); clearInterval(PL.timer); cancelAnimationFrame(PL.raf); C.setBus(); if (PL.src && PL.src.onStop) PL.src.onStop(); }
function tick() {
  if (!PL.on) return; const s = PL.src, sb = 60 / s.bpm, L = s.len * sb, end = ctx.currentTime + .15;
  let k = Math.floor((PL.cur - PL.t0) / L);
  while (PL.t0 + k * L < end) {
    const base = PL.t0 + k * L;
    const evs = s.events(k), fa = s.fs && C.hum ? .5 : 0; // a natural feel: each part leans and wanders a little, like a band
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i]; let w = base + warp(e.t, s.swing) * sb, v = e.v;
      if (fa) { if (w < PL.cur - .25 || w >= end + .25) continue; const h = C.hum(s.fs, fa, e, i, k, sb); w = Math.min(Math.max(w + h[0], base), base + L - 1e-4); v = h[1]; }
      if (w < PL.cur || w >= end) continue;
      if (e.f == 'd') C.playDrum(e.k, w, v);
      else C.playNote(e.i, e.p, w, (warp(e.t + e.d, s.swing) - warp(e.t, s.swing)) * sb * .98, v, out);
    }
    k++;
  }
  PL.cur = end;
}
const beatPos = () => PL.on && PL.timer ? (ctx.currentTime - PL.t0) * PL.src.bpm / 60 : -1; // beats since the start
function setTempo(bpm) { if (!PL.on || !PL.timer) { if (PL.src) PL.src.bpm = bpm; return; } const p = beatPos(), c = (PL.cur - PL.t0) * PL.src.bpm / 60; PL.src.bpm = bpm; PL.t0 = ctx.currentTime - p * 60 / bpm; PL.cur = PL.t0 + c * 60 / bpm; } // carry on after the notes already laid down
function frame() { if (!PL.on) return; const p = beatPos(); if (p >= 0 && PL.src.onFrame) PL.src.onFrame(p); PL.raf = requestAnimationFrame(frame); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; stopPlay(); micStop(); const m = $('#soMic'); if (m) { m.classList.remove('on'); m.setAttribute('aria-pressed', false); }
  if (EQ.q && EQ.q.d === 'sing') { earView(); $('#eaMsg').textContent = 'The mic went off when you left Cadence. Start a new round.'; } });

// beat lights: one dot a beat, bigger at the start of each group
function lightsHTML(B) { const gs = new Set(); let a = 0; for (const g of B.group) { gs.add(a); a += g; } return Array.from({ length: B.num }, (_, i) => `<i class="${i == 0 ? 'one' : gs.has(i) ? 'grp' : ''}"></i>`).join(''); }
function lightUp(el, B, p) { if (!el) return; const b = p < 0 ? -1 : Math.floor(p) % B.num; [...el.children].forEach((x, i) => x.classList.toggle('on', i === b)); }
const chordNow = (B, p) => B.at(mod(p, B.len));

// ---------- style lessons
const ST = { id: null, B: null, step: 0, solo: null, mute: new Set(), bpm: null, sel: null };
function stylesView() { stopPlay(); if (ST.id) return styleLesson(); const el = $('#styles');
  el.innerHTML = `<img class="badge" src="art/labels/styles.svg" alt=""><h2>Style lessons</h2><p class="hint">Build a track in a style one layer at a time. Each step adds one part and says what it does. Solo or mute any layer to hear it on its own.</p>
  <div class="lsn-list">${LESSONS.map(L => `<button class="row2" data-lsn="${L.id}"><i class="gl" aria-hidden="true">${PF.done[L.id] ? '<svg class="ic"><use href="#i-check"/></svg>' : L.layers.length}</i><span>${L.name}<small>${L.blurb}</small></span></button>`).join('')}</div>
  <div class="tools"><button class="btn" data-go="home">Home</button></div>`;
  for (const b of el.querySelectorAll('[data-lsn]')) b.onclick = () => { C.unlock(); const L = LBY[b.dataset.lsn]; ST.id = L.id; ST.B = build(L, PF.keys[L.id]); preload(ST.B.layers.flatMap(l => l.ev), LFEEL[L.id]); ST.step = 0; ST.solo = null; ST.mute = new Set(); ST.bpm = L.bpm; ST.sel = 0; styleLesson(); scrollTo(0, 0); };
}
function styleSrc() {
  const B = ST.B;
  return { written: true, bpm: ST.bpm, len: B.len, swing: B.swing, fs: LFEEL[B.L.id], events: () => {
    const on = B.layers.filter((l, i) => i <= ST.step && (ST.solo ? l.id === ST.solo : !ST.mute.has(l.id)));
    return on.flatMap(l => l.ev);
  }, onFrame: p => { lightUp($('#stLights'), B, p); const c = chordNow(B, p), bar = Math.floor(mod(p, B.len) / B.num) + 1, e = $('#stWhere'); if (e) e.textContent = `Bar ${bar} of ${B.bars} · ${c.name}`; },
  onStop: () => { const b = $('#stPlay'); if (b) b.textContent = 'Play'; lightUp($('#stLights'), B, -1); } };
}
function styleLesson() {
  const B = ST.B, L = B.L, el = $('#styles'), n = B.layers.length, last = ST.step >= n - 1, cur = B.layers[ST.sel != null ? ST.sel : ST.step];
  const keyName = B.kn + (B.ch[0].pc === B.key && ['m9', 'm7', 'm'].includes(B.ch[0].q) ? ' minor' : '');
  el.innerHTML = `<img class="badge" src="art/labels/styles.svg" alt=""><h2>${L.name}</h2><p class="hint">${L.blurb}. ${L.num}/${L.den}${L.num == 7 ? ' (2+2+3)' : ''} in ${keyName}.</p>
  <div class="lsn-bar"><button class="btn red" id="stPlay">${PL.on ? 'Stop' : 'Play'}</button><span class="lsn-lights" id="stLights" aria-hidden="true">${lightsHTML(B)}</span><span class="lsn-where" id="stWhere">${B.bars} bars · ${B.ch[0].name}</span></div>
  <div class="lsn-now lsn-card" role="status"><small>Step ${ST.step + 1} of ${n}</small><b>${cur.name}</b>${cur.why}</div>
  <ol class="lsn-layers">${B.layers.map((l, i) => i > ST.step ? '' : `<li class="${i == (ST.sel != null ? ST.sel : ST.step) ? 'sel' : ''}${ST.solo && ST.solo !== l.id || !ST.solo && ST.mute.has(l.id) ? ' off' : ''}">
    <button class="lname" data-i="${i}"><b>${l.name}</b><small>${l.lane == 'drums' ? 'Drums' : C.instName(l.inst)}</small></button>
    <button class="chip sm${ST.solo === l.id ? ' on' : ''}" data-solo="${l.id}" aria-pressed="${ST.solo === l.id}">Solo</button>
    <button class="chip sm${ST.mute.has(l.id) ? ' on' : ''}" data-mute="${l.id}" aria-pressed="${ST.mute.has(l.id)}">Mute</button></li>`).join('')}
    ${last ? '' : `<li class="more-l">${n - ST.step - 1} more to add</li>`}</ol>
  <div class="tools"><button class="btn" id="stBack"${ST.step ? '' : ' disabled'}>Back a step</button>${last ? '<span class="lsn-done">All layers in. Try muting one to hear what it was doing.</span>' : '<button class="btn red" id="stNext">Add the next layer</button>'}</div>
  <h3>Tempo and key</h3>
  <div class="row"><label>Tempo <input type="range" id="stBpm" min="${Math.round(L.bpm * .6)}" max="${Math.round(L.bpm * 1.25)}" value="${ST.bpm}"></label><output id="stBpmO">${ST.bpm} bpm</output></div>
  <div class="row"><label>Key <select id="stKey">${KN.map((k, i) => `<option value="${i}"${i == B.key ? ' selected' : ''}>${keyN(L, i)}</option>`).join('')}</select></label></div>
  <div class="tools"><button class="btn" id="stOpen">Open in the Studio</button><button class="btn" id="stAll">All styles</button></div>
  <div class="msg" id="stMsg" role="status"></div>`;
  $('#stPlay').onclick = () => { if (PL.on) { stopPlay(); } else { play(styleSrc()); $('#stPlay').textContent = 'Stop'; } };
  if ($('#stNext')) $('#stNext').onclick = () => { ST.step++; ST.sel = ST.step; ST.solo = null; if (ST.step >= n - 1) { PF.done[L.id] = 1; save(); } if (!PL.on) { play(styleSrc()); } styleLesson(); };
  $('#stBack').onclick = () => { if (!ST.step) return; ST.step--; ST.sel = ST.step; if (ST.solo && B.layers.findIndex(l => l.id === ST.solo) > ST.step) ST.solo = null; styleLesson(); };
  for (const b of el.querySelectorAll('.lname')) b.onclick = () => { ST.sel = +b.dataset.i; styleLesson(); };
  for (const b of el.querySelectorAll('[data-solo]')) b.onclick = () => { const id = b.dataset.solo; ST.solo = ST.solo === id ? null : id; ST.sel = B.layers.findIndex(l => l.id === id); styleLesson(); };
  for (const b of el.querySelectorAll('[data-mute]')) b.onclick = () => { const id = b.dataset.mute; ST.mute.has(id) ? ST.mute.delete(id) : ST.mute.add(id); styleLesson(); };
  $('#stBpm').oninput = e => { ST.bpm = +e.target.value; $('#stBpmO').textContent = ST.bpm + ' bpm'; setTempo(ST.bpm); };
  $('#stKey').onchange = e => { const k = +e.target.value; PF.keys[L.id] = k; save(); const was = PL.on; stopPlay(); ST.B = build(L, k); styleLesson(); if (was) { play(styleSrc()); $('#stPlay').textContent = 'Stop'; } };
  $('#stAll').onclick = () => { stopPlay(); ST.id = null; stylesView(); scrollTo(0, 0); };
  $('#stOpen').onclick = async () => {
    const on = B.layers.filter((l, i) => i <= ST.step && (ST.solo ? l.id === ST.solo : !ST.mute.has(l.id)));
    stopPlay(); if (await C.openBeat(toStudio(B, on, ST.bpm), 'drums')) C.note(`${L.name} is in the Studio with the layers you had on. Every part is yours to edit.`);
  };
  if (PL.on) { const s = styleSrc(); PL.src.events = s.events; PL.src.onFrame = s.onFrame; PL.src.onStop = s.onStop; }
}
// a built lesson as a studio beat: parts on the Piano, Bass and Lead tracks, drums as rows; long forms become song sections
function toStudio(B, layers, bpm) {
  const lanes = { piano: { inst: 'piano', vol: .8, mute: false, notes: [] }, bass: { inst: 'bass', vol: .9, mute: false, notes: [] }, lead: { inst: 'sax', vol: .8, mute: false, notes: [] } };
  const rows = [], hits = [];
  for (const l of layers) for (const e of l.ev) {
    if (e.f == 'd') { hits.push({ t: e.t, k: e.k, v: e.v }); if (!rows.includes(e.k)) rows.push(e.k); }
    else { lanes[l.lane].inst = l.inst; lanes[l.lane].notes.push({ t: e.t, d: e.d, p: e.p, v: e.v }); }
  }
  const s = { v: 1, bpm: bpm || B.bpm, num: B.num, den: B.den, group: B.group.slice(), spb: B.spb, swing: B.swing, bars: B.bars, rev: .2, click: false, drumVol: 1, lanes, drumRows: rows.length ? rows : ['kick', 'snare', 'chh'], hits, feel: .5, fs: LFEEL[B.L.id] || 'straight' };
  if (B.bars > 8) {
    const per = 4, nsec = Math.ceil(B.bars / per), ids = 'ABCDEFGH', W = per * B.num;
    const cut = (a, i) => a.filter(x => x.t >= i * W - 1e-9 && x.t < (i + 1) * W - 1e-9).map(x => Object.assign({}, x, { t: x.t - i * W }));
    s.sec = Array.from({ length: nsec }, (_, i) => ({ id: ids[i], name: 'Bars ' + (i * per + 1) + '–' + Math.min(B.bars, (i + 1) * per), bars: per, hits: cut(hits, i), notes: { piano: cut(lanes.piano.notes, i), bass: cut(lanes.bass.notes, i), lead: cut(lanes.lead.notes, i) } }));
    s.bars = per; s.hits = s.sec[0].hits; for (const k in lanes) lanes[k].notes = s.sec[0].notes[k];
    s.cur = 0; s.order = s.sec.map(x => x.id); s.songPlay = true;
  }
  return s;
}

// ---------- shared: an on-screen keyboard and a fretboard that light up a scale
function keysHTML(lo, hi, mark) {
  const isB = p => [1, 3, 6, 8, 10].includes(p % 12), whites = []; for (let p = lo; p <= hi; p++) if (!isB(p)) whites.push(p);
  const w = 100 / whites.length; let h = '', wi = 0;
  for (let p = lo; p <= hi; p++) { const m = mark(p);
    if (!isB(p)) { h += `<button class="w ${m.c || ''}" data-p="${p}" aria-label="${nname(p)}" style="width:${w}%"><span>${m.l || ''}</span></button>`; wi++; }
    else h += `<button class="b ${m.c || ''}" data-p="${p}" aria-label="${nname(p)}" style="left:${wi * w - w * .32}%;width:${w * .64}%"><span>${m.l || ''}</span></button>`; }
  return `<div class="lk">${h}</div>`;
}
function neckHTML(strings, frets, mark) {
  let h = '<div class="lfb"><div class="lfn"><span></span>' + Array.from({ length: frets + 1 }, (_, f) => `<span>${[3, 5, 7, 9, 12, 15].includes(f) ? f : ''}</span>`).join('') + '</div>';
  for (const s of strings.slice().reverse()) {
    h += `<div class="lfs"><span class="sn">${pcn(s)}</span>`;
    for (let f = 0; f <= frets; f++) { const p = s + f, m = mark(p); h += `<button class="${f ? '' : 'open '}${m.c || ''}" data-p="${p}" aria-label="${nname(p)}"><span>${m.l || ''}</span></button>`; }
    h += '</div>';
  }
  return h + '</div>';
}

// ---------- soloing practice
const SO = { B: null, phrases: new Map(), taps: [], heard: [], score: 0, tries: 0, gb: -1, lastEval: -1, keep: null, chord: null };
const soloL = () => LBY[PF.solo.l] || LESSONS[0];
function soloScale() { const L = soloL(); return L.scales.includes(PF.solo.s) ? PF.solo.s : L.scales[0]; }
const LEADS = { sax: ['Sax', SND.sax, 57, 81], vibes: ['Vibes', SND.vibes, 60, 84], piano: ['Piano', SND.piano, 55, 79] }; // each range starts and ends on a white key
function soloRange() { const l = LEADS[PF.solo.lead] || LEADS.sax; return [l[2], l[3]]; }
function scaleSet(c) { const s = soloScale(), B = SO.B; if (s == 'chord') return new Set(QT[(c || B.ch[0]).q].map(x => mod((c || B.ch[0]).pc + x, 12))); return new Set(SC[s][1].map(x => mod(B.key + x, 12))); }
const soloN = (p, c) => soloScale() == 'chord' ? C.spell(p, (c || SO.B.ch[0]).rn) : C.spell(p, SO.B.kn);
function markFn(c) {
  const sc = scaleSet(c), root = soloScale() == 'chord' ? (c || SO.B.ch[0]).pc : SO.B.key, ct = c ? new Set(QT[c.q].map(x => mod(c.pc + x, 12))) : new Set();
  return p => { const pc = mod(p, 12); if (!sc.has(pc)) return {}; return { c: 'sc' + (pc === root ? ' rt' : '') + (ct.has(pc) ? ' ct' : ''), l: soloN(p, c) }; };
}
function soloView() {
  stopPlay(); micStop();
  const L = soloL(), key = PF.solo.key != null && PF.solo.l === PF.solo.kl ? PF.solo.key : L.key; SO.B = build(L, key); SO.phrases.clear();
  const bpm = PF.solo.bpm && PF.solo.l === PF.solo.kl ? PF.solo.bpm : L.bpm; SO.B.bpm = bpm;
  const sk = soloScale(), el = $('#solo');
  el.innerHTML = `<img class="badge" src="art/labels/solo.svg" alt=""><h2>Soloing practice</h2><p class="hint">Pick a backing track and a scale, press Play, then play along on the keys or the neck. The lit notes all fit. Notes with a ring are in the chord playing now.</p>
  <h3>Backing track</h3><div class="row" id="soL">${LESSONS.map(x => `<button class="chip${x.id == L.id ? ' on' : ''}" data-l="${x.id}" aria-pressed="${x.id == L.id}">${x.name}</button>`).join('')}</div>
  <div class="row"><label>Key <select id="soKey">${KN.map((k, i) => `<option value="${i}"${i == key ? ' selected' : ''}>${keyN(L, i)}</option>`).join('')}</select></label><label>Tempo <input type="range" id="soBpm" min="${Math.round(L.bpm * .5)}" max="${Math.round(L.bpm * 1.2)}" value="${bpm}"></label><output id="soBpmO">${bpm}</output></div>
  <h3>Scale</h3><div class="row" id="soS">${L.scales.map(s => `<button class="chip${s == sk ? ' on' : ''}" data-s="${s}" aria-pressed="${s == sk}">${s == 'chord' ? 'Chord tones' : SO.B.kn + ' ' + (s == 'dor' || s == 'mix' ? SC[s][0] : SC[s][0].toLowerCase())}</button>`).join('')}</div>
  <p class="lsn-tip" id="soTip">${SC[sk][2]}</p>
  <div class="lsn-bar"><button class="btn red" id="soPlay">Play</button><span class="lsn-lights" id="soLights" aria-hidden="true">${lightsHTML(SO.B)}</span><span class="lsn-where" id="soWhere"><b>${SO.B.ch[0].name}</b></span></div>
  <div class="row"><span class="seg big" id="soView"><button data-v="keys">Keys</button><button data-v="bass">Bass neck</button><button data-v="gtr">Guitar neck</button></span></div>
  <div id="soPad"></div>
  <div class="row" id="soLeadRow"><label>Sound <span class="seg big" id="soLead">${Object.entries(LEADS).map(([k, v]) => `<button data-v="${k}">${v[0]}</button>`).join('')}</span></label></div>
  <h3>Call and response</h3>
  <p class="hint">The ${C.instName(inst(LEADS[PF.solo.lead] ? LEADS[PF.solo.lead][1] : SND.sax)).toLowerCase()} plays a short phrase for a bar, then you get a bar to reply. <b>Echo it</b> means copy it back. <b>Answer it</b> means make up your own reply.</p>
  <div class="row"><button class="chip${PF.solo.cr ? ' on' : ''}" id="soCR" aria-pressed="${!!PF.solo.cr}">Call and response</button><button class="chip" id="soMic" aria-pressed="false">Use the mic</button></div>
  <div class="row" id="soCRrow"><span class="seg big" id="soMode"><button data-v="echo">Echo it</button><button data-v="answer">Answer it</button></span><button class="chip" id="soKeep" aria-pressed="false">Repeat this phrase</button></div>
  <div class="lsn-cr lsn-card" id="soCRbox" role="status" hidden><b id="soTurn">Press Play</b><span id="soFeed"></span><small id="soScore"></small></div>
  <div class="tools"><button class="btn" data-go="home">Home</button></div>`;
  const seg = (id, key, cb) => { for (const b of $(id).children) { const on = PF.solo[key] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = () => { PF.solo[key] = b.dataset.v; save(); cb(); }; } };
  seg('#soView', 'view', () => soloView());
  seg('#soLead', 'lead', () => soloView());
  seg('#soMode', 'mode', () => { SO.score = 0; SO.tries = 0; soloView(); });
  $('#soLeadRow').hidden = PF.solo.view === 'bass';
  for (const b of $('#soL').children) b.onclick = () => { PF.solo.l = b.dataset.l; PF.solo.s = null; PF.solo.key = null; PF.solo.bpm = null; save(); soloView(); };
  for (const b of $('#soS').children) b.onclick = () => { PF.solo.s = b.dataset.s; save(); soloView(); };
  $('#soKey').onchange = e => { PF.solo.key = +e.target.value; PF.solo.kl = L.id; save(); soloView(); };
  $('#soBpm').oninput = e => { const v = +e.target.value; PF.solo.bpm = v; PF.solo.kl = L.id; $('#soBpmO').textContent = v; SO.B.bpm = v; setTempo(v); };
  $('#soBpm').onchange = save;
  $('#soPlay').onclick = () => { if (PL.on) stopPlay(); else { SO.gb = -1; SO.lastEval = -1; SO.taps = []; SO.heard = []; SO.phrases.clear(); play(soloSrc()); $('#soPlay').textContent = 'Stop'; } };
  $('#soCR').onclick = () => { PF.solo.cr = !PF.solo.cr; save(); SO.phrases.clear(); SO.score = 0; SO.tries = 0; soloView(); };
  $('#soKeep').onclick = () => { SO.keep = SO.keep ? null : SO.phrases.get(SO.gb - mod(SO.gb, 2)) || null; for (const g of [...SO.phrases.keys()]) if (g * SO.B.num > beatPos() + 1) SO.phrases.delete(g); $('#soKeep').classList.toggle('on', !!SO.keep); $('#soKeep').setAttribute('aria-pressed', !!SO.keep); };
  $('#soMic').onclick = async () => { if (MIC.on) { micStop(); } else await micStart(soloMicNote, $('#soFeed')); $('#soMic').classList.toggle('on', MIC.on); $('#soMic').setAttribute('aria-pressed', MIC.on); };
  $('#soCRrow').hidden = $('#soCRbox').hidden = !PF.solo.cr; SO.chord = null; SO.keep = null;
  if (PF.solo.cr) soloScoreText();
  soloPad();
}
function soloPad(c) {
  const v = PF.solo.view, pad = $('#soPad'); if (!pad) return; const m = markFn(c);
  if (v == 'bass') pad.innerHTML = neckHTML([28, 33, 38, 43], 12, m);
  else if (v == 'gtr') pad.innerHTML = neckHTML([40, 45, 50, 55, 59, 64], 12, m);
  else { const [lo, hi] = soloRange(); pad.innerHTML = keysHTML(lo, hi, m); }
  pad.onpointerdown = e => { const b = e.target.closest('[data-p]'); if (!b) return; e.preventDefault(); C.unlock(); const p = +b.dataset.p;
    const i = v == 'bass' ? inst(SND.ebass) : v == 'gtr' ? inst(SND.guitar) : inst((LEADS[PF.solo.lead] || LEADS.sax)[1]);
    C.playNote(i, p, ctx.currentTime + .005, v == 'bass' ? .7 : .55, 92, out); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 180); soloHeard(p); };
}
function soloHeard(p) { if (PL.on) SO.taps.push({ b: beatPos(), p }); }
function soloMicNote(p) { soloHeard(p); const b = document.querySelector(`#soPad [data-p="${p}"]`); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 180); } }
// a short phrase in the scale over the chord at the start of a call bar: starts and ends on chord tones, moves mostly by step
function phrase(B, gb) {
  if (SO.keep) return SO.keep;
  const c = B.at((gb % B.bars) * B.num), [lo, hi] = soloRange(), sc = scaleSet(c), ct = new Set(QT[c.q].map(x => mod(c.pc + x, 12)));
  const pool = []; for (let p = Math.max(lo, 60); p <= Math.min(hi, 79); p++) if (sc.has(mod(p, 12))) pool.push(p);
  const unit = B.den == 8 ? 1 : .5, slots = []; for (let t = 0; t < B.num - 1e-9; t += unit) slots.push(t);
  const n = Math.min(slots.length - 1, 3 + Math.floor(Math.random() * 3));
  const pos = [0]; while (pos.length < n) { const t = rnd(slots.slice(1, -1)); if (!pos.includes(t)) pos.push(t); } pos.sort((a, b) => a - b);
  const cts = pool.map((p, i) => ct.has(mod(p, 12)) ? i : -1).filter(i => i >= 0 && i > 1 && i < pool.length - 2);
  let i = cts.length ? rnd(cts) : Math.floor(pool.length / 2); const notes = [];
  pos.forEach((t, k) => {
    if (k) i = Math.max(0, Math.min(pool.length - 1, i + rnd([-2, -1, -1, 1, 1, 2])));
    if (k == pos.length - 1) { let best = i, bd = 99; pool.forEach((p, j) => { if (ct.has(mod(p, 12)) && Math.abs(j - i) < bd) { bd = Math.abs(j - i); best = j; } }); i = best; }
    const nx = k < pos.length - 1 ? pos[k + 1] : Math.min(B.num, t + 1.5);
    notes.push({ t, p: pool[i], d: Math.max(.25, Math.min(1, nx - t) * .9) });
  });
  return notes;
}
function soloSrc() {
  const B = SO.B, back = B.layers.filter(l => l.lane !== 'lead'), bev = back.flatMap(l => l.ev), li = inst((LEADS[PF.solo.lead] || LEADS.sax)[1]);
  return { bpm: B.bpm, len: B.len, swing: B.swing, fs: B.L && LFEEL[B.L.id], drumVol: .8, events: k => {
    if (!PF.solo.cr) return bev;
    const ev = bev.slice();
    for (let b = 0; b < B.bars; b += 2) { const gb = k * B.bars + b; let ph = SO.phrases.get(gb); if (!ph) { ph = phrase(B, gb); SO.phrases.set(gb, ph); }
      if (SO.phrases.size > 24) for (const g of [...SO.phrases.keys()]) if (g < gb - 8) SO.phrases.delete(g);
      for (const n of ph) ev.push({ t: b * B.num + n.t, f: 'n', i: li, p: n.p, d: n.d, v: 96 }); }
    return ev;
  }, onFrame: p => soloFrame(p), onStop: () => { const b = $('#soPlay'); if (b) b.textContent = 'Play'; lightUp($('#soLights'), B, -1); const t = $('#soTurn'); if (t) t.textContent = 'Press Play'; } };
}
function soloFrame(p) {
  const B = SO.B; lightUp($('#soLights'), B, p);
  const c = chordNow(B, p), nc = B.at(mod(c.t1, B.len)), w = $('#soWhere');
  if (SO.chord !== c) { SO.chord = c; if (w) w.innerHTML = `<b>${c.name}</b>${nc !== c ? ' then ' + nc.name : ''}`; soloPad(c); }
  if (!PF.solo.cr) return;
  const gb = Math.floor(p / B.num), call = gb % 2 == 0, t = $('#soTurn');
  if (gb !== SO.gb) { SO.gb = gb; if (t) { t.textContent = call ? 'Listen…' : (PF.solo.mode == 'echo' ? 'Your turn: echo it' : 'Your turn: answer it'); t.classList.toggle('you', !call); } if (!call) SO.taps = SO.taps.filter(x => x.b >= gb * B.num - .25); }
  // a reply is marked a moment after the next call starts, so a late last note still counts
  if (call && gb >= 2 && SO.lastEval < gb && p - gb * B.num > .3) { SO.lastEval = gb; soloMark(gb - 1); }
}
function soloMark(rb) {
  const B = SO.B, ph = SO.phrases.get(rb - 1), f = $('#soFeed'); if (!ph || !f) return;
  const mine = SO.taps.filter(x => x.b >= rb * B.num - .25 && x.b < (rb + 1) * B.num + .3).map(x => x.p); SO.taps = [];
  const c = B.at(((rb) % B.bars) * B.num), ct = QT[c.q].map(x => mod(c.pc + x, 12));
  if (!mine.length) { f.textContent = 'Nothing heard that time. Tap the notes or turn on the mic.'; return; }
  if (PF.solo.mode == 'echo') {
    const hit = lcs(ph.map(n => mod(n.p, 12)), mine.map(p => mod(p, 12))); const all = hit == ph.length, ok = all && mine.length <= ph.length + 1; SO.tries++; if (ok) SO.score++;
    f.textContent = (ok ? 'Spot on. ' : all ? 'All the notes, but with extra ones. ' : `${hit} of ${ph.length} notes in order. `) + 'It was ' + ph.map(n => soloN(n.p, B.at(((rb - 1) % B.bars) * B.num))).join(' ') + '.';
  } else {
    const end = mod(mine[mine.length - 1], 12), ok = ct.includes(end); SO.tries++; if (ok) SO.score++;
    f.textContent = `${mine.length} note${mine.length > 1 ? 's' : ''}. ` + (ok ? `You ended on ${C.spell(end, c.rn)}, a chord tone. That's what makes a reply sound settled.` : `Try ending on a chord tone of ${c.name}: ${ct.map(x => C.spell(x, c.rn)).join(', ')}.`);
  }
  soloScoreText();
}
function soloScoreText() { const s = $('#soScore'); if (s) s.textContent = SO.tries ? `${SO.score} of ${SO.tries} ${PF.solo.mode == 'echo' ? 'echoed exactly' : 'ended on a chord tone'}` : ''; }
function lcs(a, b) { const d = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[a.length][b.length]; }

// ---------- microphone pitch tracking (YIN on a half-rate copy of the signal, good from low E on a bass up to about 1 kHz)
const MIC = { on: false, ask: 0, wait: false, stream: null, src: null, an: null, buf: null, timer: 0, cb: null, hist: [], last: -1, since: 0 };
function detect(raw, sr) {
  const n = raw.length >> 1, x = new Float32Array(n), fs = sr / 2; let r = 0;
  for (let i = 0; i < n; i++) { x[i] = (raw[2 * i] + raw[2 * i + 1]) * .5; r += x[i] * x[i]; }
  if (Math.sqrt(r / n) < .006) return 0;
  const W = Math.min(1024, n >> 1), maxT = Math.min(n - W - 2, Math.floor(fs / 38)), minT = Math.max(2, Math.floor(fs / 1200));
  const d = new Float32Array(maxT + 2), cm = new Float32Array(maxT + 2);
  for (let t = 1; t <= maxT + 1; t++) { let s = 0; for (let i = 0; i < W; i++) { const v = x[i] - x[i + t]; s += v * v; } d[t] = s; }
  let run = 0; cm[0] = 1; for (let t = 1; t <= maxT + 1; t++) { run += d[t]; cm[t] = run ? d[t] * t / run : 1; }
  let tau = -1; for (let t = minT; t <= maxT; t++) if (cm[t] < .15) { while (t + 1 <= maxT && cm[t + 1] < cm[t]) t++; tau = t; break; }
  if (tau < 0) return 0;
  const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1], den = a + c - 2 * b, sh = den ? Math.max(-1, Math.min(1, (a - c) / (2 * den))) : 0;
  return fs / (tau + sh);
}
const midiOf = f => 69 + 12 * Math.log2(f / 440);
async function micStart(onNote, msgEl, onPitch) {
  micStop(); C.unlock(); const ask = MIC.ask; // micStop moves this on, so a mic allowed after you left is let go
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('none');
    C.micMode(true); MIC.wait = true;
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (ask !== MIC.ask) { for (const t of st.getTracks()) t.stop(); return false; }
    MIC.stream = st; MIC.wait = false;
  } catch (e) { if (ask !== MIC.ask) return false; MIC.wait = false; C.micMode(false); if (msgEl) msgEl.textContent = 'The microphone is blocked or missing. Allow it for this site in your browser settings, then try again.'; return false; }
  MIC.src = ctx.createMediaStreamSource(MIC.stream); MIC.an = ctx.createAnalyser(); MIC.an.fftSize = 4096; MIC.src.connect(MIC.an);
  MIC.buf = new Float32Array(MIC.an.fftSize); MIC.on = true; C.awake('mic', true); MIC.hist = []; MIC.last = -1; MIC.since = 0;
  MIC.timer = setInterval(() => {
    MIC.an.getFloatTimeDomainData(MIC.buf); const f = detect(MIC.buf, ctx.sampleRate), m = f ? midiOf(f) : null;
    MIC.hist.push(m); if (MIC.hist.length > 3) MIC.hist.shift();
    const ok = MIC.hist.filter(v => v != null); const med = ok.length >= 2 ? ok.slice().sort((a, b) => a - b)[ok.length >> 1] : null;
    if (onPitch) onPitch(med);
    // a new note once the same pitch holds for two reads in a row
    const q = med != null ? Math.round(med) : -1;
    if (q < 0) { MIC.last = -1; MIC.since = 0; return; }
    if (q === MIC.cand) MIC.since++; else { MIC.cand = q; MIC.since = 1; }
    if (MIC.since === 2 && q !== MIC.last) { MIC.last = q; if (onNote) onNote(q); }
  }, 40);
  if (msgEl) msgEl.textContent = 'Listening. Headphones help, so the mic hears you and not the backing.';
  return true;
}
function micStop() { MIC.ask++; if (MIC.wait) { MIC.wait = false; C.micMode(false); } if (!MIC.on) return; MIC.on = false; C.awake('mic', false); clearInterval(MIC.timer); try { MIC.src.disconnect(); } catch (e) {} for (const t of MIC.stream.getTracks()) t.stop(); MIC.stream = null; C.micMode(false); }

// ---------- ear training
const DRILLS = {
  note: { name: 'Name the note', levels: [['3', 'C, E, G'], ['7', 'White keys'], ['12', 'All 12']], how: 'A note plays. Tap its name. Perfect pitch grows by learning each note\'s colour: start with three, add more once they\'re easy.' },
  int: { name: 'Intervals', levels: [['easy', '4 intervals'], ['most', '8 intervals'], ['all', 'All 12']], how: 'Two notes play. Name the distance between them. Sing the first note in your head, then feel the jump.' },
  chord: { name: 'Chords', levels: [['tri', 'Triads'], ['sev', '7th chords'], ['all', 'All']], how: 'A chord plays. Name its type. Listen for bright (major) or dark (minor) first, then the extra colour.' },
  sing: { name: 'Sing or play it', levels: [['hear', 'Hear it first'], ['mem', 'From memory']], how: 'Sing or play the note shown into the mic. Hold it in tune until it lights up. Any octave counts. From memory is the perfect pitch test.' },
};
const INTS = [[1, 'm2', 'Minor 2nd'], [2, 'M2', 'Major 2nd'], [3, 'm3', 'Minor 3rd'], [4, 'M3', 'Major 3rd'], [5, 'P4', '4th'], [6, 'TT', 'Tritone'], [7, 'P5', '5th'], [8, 'm6', 'Minor 6th'], [9, 'M6', 'Major 6th'], [10, 'm7', 'Minor 7th'], [11, 'M7', 'Major 7th'], [12, '8ve', 'Octave']];
const INTLV = { easy: [4, 5, 7, 12], most: [2, 3, 4, 5, 7, 9, 10, 12], all: INTS.map(x => x[0]) };
const CHLV = { tri: ['M', 'm', 'dim', 'aug'], sev: ['maj7', '7', 'm7', 'm7b5'], all: ['M', 'm', 'dim', 'aug', 'sus4', 'maj7', '7', 'm7', 'm7b5'] };
const CHNAME = { M: 'Major', m: 'Minor', dim: 'Diminished', aug: 'Augmented', sus4: 'Sus4', maj7: 'Major 7', '7': 'Dominant 7', m7: 'Minor 7', m7b5: 'Half-diminished' };
const NOTESETS = { '3': [0, 4, 7], '7': [0, 2, 4, 5, 7, 9, 11], '12': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
const EAR_SND = { piano: ['Piano', SND.piano, 48, 72], vibes: ['Vibes', SND.vibes, 60, 84], sax: ['Sax', SND.sax, 56, 80], bass: ['Bass', SND.ubass, 31, 52], mix: ['Mixed'] };
const EQ = { round: 0, n: 0, score: 0, streak: 0, q: null, first: true, done: false, hold: 0, timer: 0, t0: 0 };
const ROUND = 10;
const earLv = () => { const d = DRILLS[PF.ear.d], v = PF.ear.lv[PF.ear.d]; return d.levels.some(l => l[0] === v) ? v : d.levels[0][0]; };
function earSound() { const k = PF.ear.snd === 'mix' ? rnd(['piano', 'vibes', 'sax', 'bass']) : (EAR_SND[PF.ear.snd] ? PF.ear.snd : 'piano'); const s = EAR_SND[k]; return { i: inst(s[1]), lo: s[2], hi: s[3] }; }
function earView() {
  stopPlay(); micStop(); clearInterval(EQ.timer); EQ.n = 0; EQ.done = false; EQ.q = null;
  const d = PF.ear.d, D = DRILLS[d], lv = earLv(), el = $('#ear');
  el.innerHTML = `<img class="badge" src="art/labels/ear.svg" alt=""><h2>Ear training</h2><p class="hint">Ten questions a round. Your best score for each drill is kept on this phone.</p>
  <div class="row" id="eaD">${Object.entries(DRILLS).map(([k, v]) => `<button class="chip${k == d ? ' on' : ''}" data-d="${k}" aria-pressed="${k == d}">${v.name}</button>`).join('')}</div>
  <p class="lsn-tip">${D.how}</p>
  <div class="row"><span class="seg big" id="eaLv">${D.levels.map(([k, n]) => `<button data-v="${k}" class="${k == lv ? 'on' : ''}" aria-pressed="${k == lv}">${n}</button>`).join('')}</span></div>
  ${d == 'sing' ? '' : `<div class="row">${d == 'chord' ? '' : `<label>Sound <select id="eaSnd">${Object.entries(EAR_SND).map(([k, v]) => `<option value="${k}"${k == PF.ear.snd ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>`}
   ${d == 'int' ? `<span class="seg big" id="eaDir">${[['up', 'Up'], ['down', 'Down'], ['both', 'Together'], ['mix', 'Mix']].map(([k, n]) => `<button data-v="${k}" class="${k == PF.ear.dir ? 'on' : ''}">${n}</button>`).join('')}</span>` : ''}
   ${d == 'note' ? `<button class="chip${PF.ear.ref ? ' on' : ''}" id="eaRef" aria-pressed="${!!PF.ear.ref}">Play a C first</button>` : ''}</div>`}
  <div class="lsn-q lsn-card" id="eaQ"><p class="ebig" id="eaBig">Ready?</p><p class="msg" id="eaMsg" role="status"></p><div id="eaAns"></div><div class="lsn-tuner" id="eaTun" hidden><i id="eaNeedle"></i><span id="eaHeard"></span></div><p class="eprog" id="eaProg">${bestText()}</p></div>
  <div class="tools"><button class="btn red" id="eaGo">Start a round</button><button class="btn" id="eaAgain" hidden>Play it again</button><button class="btn" id="eaNext" hidden>Next</button><button class="btn" data-go="home">Home</button></div>`;
  for (const b of $('#eaD').children) b.onclick = () => { PF.ear.d = b.dataset.d; save(); earView(); };
  for (const b of $('#eaLv').children) b.onclick = () => { PF.ear.lv[d] = b.dataset.v; save(); earView(); };
  if ($('#eaSnd')) $('#eaSnd').onchange = e => { PF.ear.snd = e.target.value; save(); };
  if ($('#eaDir')) for (const b of $('#eaDir').children) b.onclick = () => { PF.ear.dir = b.dataset.v; save(); for (const x of $('#eaDir').children) x.classList.toggle('on', x === b); };
  if ($('#eaRef')) $('#eaRef').onclick = () => { PF.ear.ref = !PF.ear.ref; save(); $('#eaRef').classList.toggle('on', PF.ear.ref); $('#eaRef').setAttribute('aria-pressed', PF.ear.ref); };
  $('#eaGo').onclick = () => { C.unlock(); EQ.n = 0; EQ.score = 0; EQ.streak = 0; EQ.done = false; $('#eaGo').hidden = true; if (d == 'sing') { micStart(null, $('#eaMsg'), earPitch).then(ok => { if (ok) earNext(); else if (!EQ.q) { $('#eaGo').hidden = false; } }); } else earNext(); };
  $('#eaAgain').onclick = () => earPlay();
  $('#eaNext').onclick = () => earNext();
}
const bestKey = () => PF.ear.d + ':' + earLv();
function bestText() { const b = PF.ear.best[bestKey()]; return b != null ? `Best: ${b} of ${ROUND}` : ''; }
function earNext() {
  clearInterval(EQ.timer);
  if (EQ.n >= ROUND) return earEnd();
  EQ.n++; EQ.first = true; const d = PF.ear.d, lv = earLv(), S = earSound(), q = { d };
  if (d == 'note') { const set = NOTESETS[lv]; let pc; do pc = rnd(set); while (EQ.q && EQ.q.pc === pc && set.length > 1); q.pc = pc; q.i = S.i;
    const opts = []; for (let p = S.lo; p <= S.hi; p++) if (mod(p, 12) === pc) opts.push(p); q.p = rnd(opts); q.ans = String(pc); q.opts = set.map(x => [String(x), NN[x]]); q.say = NN[pc]; }
  else if (d == 'int') { const iv = rnd(INTLV[lv]); const lo = S.lo, hi = S.hi - iv; const a = lo + Math.floor(Math.random() * Math.max(1, hi - lo)); const dir = PF.ear.dir == 'mix' ? rnd(['up', 'down', 'both']) : PF.ear.dir;
    q.ps = dir == 'down' ? [a + iv, a] : [a, a + iv]; q.both = dir == 'both'; q.i = S.i; q.ans = String(iv); q.opts = INTLV[lv].map(x => [String(x), INTS.find(y => y[0] === x)[1]]); q.say = INTS.find(y => y[0] === iv)[2]; }
  else if (d == 'chord') { const t = rnd(CHLV[lv]); const i = inst(rnd([SND.piano, SND.epiano, SND.vibes])); const r = 48 + Math.floor(Math.random() * 12); q.ps = QT[t].map(x => r + x); q.i = i; q.ans = t; q.opts = CHLV[lv].map(x => [x, CHNAME[x]]); q.say = CHNAME[t]; }
  else { const pc = Math.floor(Math.random() * 12); q.pc = pc; q.ans = String(pc); q.say = NN[pc]; q.i = inst(SND.piano); q.p = 60 + pc; }
  EQ.q = q; $('#eaNext').hidden = true; $('#eaAgain').hidden = d == 'sing' && lv == 'mem'; $('#eaMsg').textContent = '';
  $('#eaProg').textContent = `Question ${EQ.n} of ${ROUND} · ${EQ.score} right${EQ.streak > 1 ? ' · ' + EQ.streak + ' in a row' : ''}`;
  if (d == 'sing') {
    $('#eaBig').textContent = (lv == 'mem' ? 'From memory: ' : 'Sing or play: ') + q.say; $('#eaAns').innerHTML = ''; $('#eaTun').hidden = false; EQ.hold = 0; EQ.t0 = Date.now();
    if (lv == 'hear') { earPlay(); EQ.t0 += 1800; }
    EQ.timer = setInterval(() => { if (EQ.q !== q || EQ.answered) return; if (Date.now() - EQ.t0 > 12000) earSingDone(false); }, 200);
    EQ.answered = false; return;
  }
  $('#eaBig').textContent = d == 'note' ? 'Which note?' : d == 'int' ? 'Which interval?' : 'Which chord?';
  $('#eaAns').innerHTML = `<div class="egrid${q.opts.length > 6 && d != 'chord' ? ' four' : ''}">${q.opts.map(([v, n]) => `<button class="btn" data-a="${v}">${n}</button>`).join('')}</div>`;
  for (const b of $('#eaAns').querySelectorAll('[data-a]')) b.onclick = () => earAnswer(b);
  earPlay();
}
function earPlay() {
  const q = EQ.q; if (!q) return; C.unlock(); let t = ctx.currentTime + .06;
  if (q.d == 'note') { if (PF.ear.ref) { C.playNote(inst(SND.piano), 60, t, .7, 80, out); t += 1.1; } C.playNote(q.i, q.p, t, 1.2, 92, out); }
  else if (q.d == 'int') { if (q.both) q.ps.forEach(p => C.playNote(q.i, p, t, 1.4, 88, out)); else { C.playNote(q.i, q.ps[0], t, .8, 90, out); C.playNote(q.i, q.ps[1], t + .85, 1.1, 90, out); } }
  else if (q.d == 'chord') { q.ps.forEach((p, k) => C.playNote(q.i, p, t + k * .015, 1.6, 84, out)); }
  else { EQ.deaf = t + 1.8; C.playNote(q.i, q.p, t, 1.2, 90, out); } // don't let the phone's own note answer for you
}
function earAnswer(b) {
  const q = EQ.q; if (!q || b.disabled) return; const ok = b.dataset.a === q.ans;
  if (ok) { b.classList.add('good'); if (EQ.first) { EQ.score++; EQ.streak++; } $('#eaMsg').textContent = EQ.first ? rnd(['Yes, ', 'Right, ', 'Got it: ']) + q.say + '.' : 'That\'s it: ' + q.say + '.';
    for (const x of $('#eaAns').querySelectorAll('button')) x.disabled = true; $('#eaProg').textContent = `Question ${EQ.n} of ${ROUND} · ${EQ.score} right${EQ.streak > 1 ? ' · ' + EQ.streak + ' in a row' : ''}`;
    clearTimeout(EQ.adv); EQ.adv = setTimeout(() => { if (EQ.q === q) earNext(); }, EQ.first ? 900 : 1400); }
  else { b.classList.add('bad'); b.disabled = true; if (EQ.first) EQ.streak = 0; EQ.first = false; $('#eaMsg').textContent = `Not ${b.textContent}. Listen again and try another.`; earPlay(); }
}
function earPitch(m) {
  const q = EQ.q, needle = $('#eaNeedle'), heard = $('#eaHeard'); if (!needle) return;
  if (m == null || ctx.currentTime < EQ.deaf) { heard.textContent = '…'; needle.style.left = '50%'; needle.className = ''; EQ.hold = 0; return; }
  const r = Math.round(m), cents = Math.round((m - r) * 100); heard.textContent = `${nname(r)} ${cents > 0 ? '+' : ''}${cents}`;
  if (!q || q.d !== 'sing' || EQ.answered) return;
  const right = mod(r, 12) === q.pc, inTune = Math.abs(cents) <= 30;
  needle.style.left = (50 + Math.max(-50, Math.min(50, right ? cents : (mod(r - q.pc + 6, 12) - 6) * 100 / 6))) + '%';
  needle.className = right && inTune ? 'good' : right ? 'near' : '';
  if (right && inTune) { EQ.hold += 40; if (EQ.hold >= 480) earSingDone(true); } else EQ.hold = Math.max(0, EQ.hold - 40);
}
function earSingDone(ok) {
  const q = EQ.q; EQ.answered = true; clearInterval(EQ.timer);
  if (ok) { EQ.score++; EQ.streak++; $('#eaMsg').textContent = `In tune: ${q.say}. ${((Date.now() - EQ.t0) / 1000).toFixed(1)} seconds.`; }
  else { EQ.streak = 0; $('#eaMsg').textContent = `Time's up. Here's ${q.say}.`; C.playNote(q.i, q.p, ctx.currentTime + .05, 1.2, 90, out); }
  $('#eaProg').textContent = `Question ${EQ.n} of ${ROUND} · ${EQ.score} right`;
  clearTimeout(EQ.adv); EQ.adv = setTimeout(() => { if (EQ.q === q) earNext(); }, ok ? 1100 : 2200);
}
function earEnd() {
  micStop(); EQ.done = true; EQ.q = null; const k = bestKey(), prev = PF.ear.best[k], best = prev == null || EQ.score > prev;
  if (best) { PF.ear.best[k] = EQ.score; save(); }
  $('#eaBig').textContent = `${EQ.score} of ${ROUND}`; $('#eaAns').innerHTML = ''; $('#eaTun').hidden = true;
  $('#eaMsg').textContent = best && prev != null ? 'A new best for this drill.' : EQ.score >= 9 ? 'Strong round. Try the next level up.' : EQ.score >= 6 ? 'Good. Another round will lock it in.' : 'Keep at it. Short daily rounds work better than long ones.';
  $('#eaProg').textContent = bestText(); $('#eaGo').hidden = false; $('#eaGo').textContent = 'Another round'; $('#eaAgain').hidden = true; $('#eaNext').hidden = true;
}

// ---------- styles for the lesson screens
const css = document.createElement('style');
css.textContent = `
.lsn-list{display:grid;gap:8px}
.lsn-card:not(:empty){border:1.5px dashed rgba(217,162,59,.45);border-radius:var(--r);background:rgba(0,0,0,.2)}
.lsn-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 12px}
.lsn-bar .btn{min-width:84px}
.lsn-lights{display:flex;gap:5px;align-items:center}
.lsn-lights i{width:10px;height:10px;border-radius:50%;background:rgba(245,219,174,.22)}
.lsn-lights i.grp{width:13px;height:13px}.lsn-lights i.one{width:16px;height:16px}
.lsn-lights i.on{background:var(--fl);box-shadow:0 0 8px var(--emb)}
.lsn-where{font-weight:700;color:var(--ash);font-size:15px}.lsn-where b{color:var(--fl);font-size:20px;margin-right:4px}
.lsn-now{padding:10px 12px;margin:0 0 10px;font-size:16px;line-height:1.35}
.lsn-now small{display:block;color:var(--emb);font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px}
.lsn-now b{display:block;font-size:19px;color:var(--fl);margin:2px 0}
.lsn-layers{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.lsn-layers li{display:flex;align-items:center;gap:6px;border:1.5px solid var(--line);border-radius:var(--r);padding:4px 6px 4px 4px;background:rgba(0,0,0,.18)}
.lsn-layers li.sel{border-color:var(--emb)}.lsn-layers li.off{opacity:.5}
.lsn-layers .lname{flex:1;min-width:0;min-height:44px;text-align:left;background:none;border:0;color:var(--bone);padding:2px 6px}
.lsn-layers .lname b{display:block;font-size:16px}.lsn-layers .lname small{color:var(--ash);font-size:13px}
.chip.sm{padding:0 10px;font-size:14px}
.lsn-layers li.more-l{justify-content:center;color:var(--ash);border-style:dashed;min-height:40px;font-weight:600}
.lsn-done{align-self:center;color:var(--ash);font-weight:600;font-size:15px}
.lsn-tip{margin:0 0 12px;font-size:15px;color:var(--bone);border-left:3px solid var(--emb);padding-left:10px}
.lk{position:relative;display:flex;height:132px;margin:4px 0 10px;touch-action:none;user-select:none;-webkit-user-select:none;border:1.5px solid #011f1d;border-radius:0 0 6px 6px;overflow:hidden}
.lk button{border:0;padding:0;display:flex;align-items:flex-end;justify-content:center;font:700 11px/1 "Archivo Narrow",sans-serif;-webkit-tap-highlight-color:transparent}
.lk .w{flex:none;height:100%;background:linear-gradient(#f5dbae,#e9c991);color:#5a4a2c;border-right:1px solid #8a7550;padding-bottom:7px}
.lk .b{position:absolute;top:0;height:60%;background:linear-gradient(#0a3a37,#011f1d);color:var(--bone);border-radius:0 0 4px 4px;z-index:1;padding-bottom:5px;box-shadow:0 3px 0 #000}
.lk .w.sc{background:linear-gradient(var(--fl),var(--emb));color:var(--coal)}.lk .b.sc{background:linear-gradient(#b4842f,#7a5a1f);color:#fff}
.lk .sc.rt{background:linear-gradient(#e86a4c,var(--red));color:#fff}
.lk .sc.ct span{outline:2px solid currentColor;outline-offset:2px;border-radius:50%;padding:2px}
.lk button.hit{filter:brightness(1.35)}
.lfb{margin:4px 0 10px;overflow-x:auto;touch-action:pan-x;user-select:none;-webkit-user-select:none}
.lfn,.lfs{display:grid;grid-template-columns:22px 30px repeat(12,minmax(26px,1fr));min-width:360px}
.lfn span{font:700 11px/1.6 "Archivo Narrow",sans-serif;color:var(--ash);text-align:center}
.lfs{position:relative}
.lfs::before{content:"";position:absolute;left:52px;right:0;top:50%;border-top:1.5px solid rgba(245,219,174,.45);pointer-events:none}
.lfs .sn{font:700 13px/34px "Archivo Narrow",sans-serif;color:var(--ash);text-align:center}
.lfs button{height:34px;border:0;border-right:2px solid rgba(245,219,174,.3);background:transparent;padding:0;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;position:relative;z-index:1}
.lfs button.open{border-right:5px solid var(--bone)}
.lfs button span{font:700 11px/1 "Archivo Narrow",sans-serif;min-width:22px;height:22px;border-radius:50%;display:grid;place-items:center}
.lfs button.sc span{background:var(--emb);color:var(--coal)}.lfs button.rt span{background:var(--red);color:#fff}
.lfs button.ct span{box-shadow:0 0 0 2px var(--bone)}
.lfs button.hit span{background:var(--bone);color:var(--coal)}
.lsn-cr{display:flex;flex-direction:column;gap:4px;padding:10px 12px;margin:4px 0}
.lsn-cr b{font-size:20px;color:var(--ash)}.lsn-cr b.you{color:var(--fl)}
.lsn-cr span{font-size:15px}.lsn-cr small{color:var(--ash);font-weight:600}
.lsn-q{padding:12px;margin:6px 0}.lsn-q>:last-child{margin-bottom:0}
.ebig{font:400 30px/1.1 "Rubik Distressed","Archivo Narrow",sans-serif;color:var(--fl);margin:0 0 4px}
.eprog{color:var(--ash);font-weight:600;margin:8px 0 0}.eprog:empty{display:none}
.egrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.egrid.four{grid-template-columns:repeat(4,1fr)}.egrid:has(>:nth-child(4):last-child){grid-template-columns:1fr 1fr}#eaAns:not(:empty){margin-top:8px}
.egrid .btn{padding:0 4px}
.egrid .btn.good{background:var(--emb);border-color:var(--emb);color:var(--coal)}.egrid .btn.bad{background:var(--red);border-color:var(--red);color:#fff;opacity:.8}
.lsn-tuner{position:relative;height:46px;border-radius:var(--r);background:linear-gradient(90deg,rgba(192,64,43,.25),rgba(242,200,104,.35) 35%,rgba(242,200,104,.6) 50%,rgba(242,200,104,.35) 65%,rgba(192,64,43,.25));margin:6px 0}
.lsn-tuner::after{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:2px dashed var(--bone)}
.lsn-tuner i{position:absolute;left:50%;top:4px;bottom:4px;width:6px;margin-left:-3px;border-radius:3px;background:var(--ash);transition:left .08s}
.lsn-tuner i.near{background:var(--fl)}.lsn-tuner i.good{background:#7fe08a;box-shadow:0 0 10px #7fe08a}
.lsn-tuner span{position:absolute;right:8px;top:12px;font-weight:700}
`;
document.head.append(css);

// ---------- hooked into the app's screens
function show(v) {
  if (v !== 'styles' && v !== 'solo') stopPlay();
  if (v !== 'solo' && v !== 'ear') micStop();
  if (v !== 'styles') ST.id = null;
  if (v !== 'ear') { if (EQ.q) hush(); clearInterval(EQ.timer); clearTimeout(EQ.adv); EQ.q = null; }
  if (v === 'styles') stylesView(); else if (v === 'solo') soloView(); else if (v === 'ear') earView();
}
window.cadenceLessons = { show, LESSONS, build, toStudio, detect, lcs, phrase: (id, key, gb) => { SO.B = build(LBY[id], key); return phrase(SO.B, gb || 0); }, answer: () => EQ.q && EQ.q.ans, stop: () => { stopPlay(); micStop(); }, playing: () => PL.on,
  // the looping player and beat lights, for playalong.js
  player: { play, stop: stopPlay, pos: beatPos, setTempo, warp, lightsHTML, lightUp, VEL } };
})();
