// Cadence tribute maker: pick an artist, get a new beat in the style of their music.
// Each artist is a recipe: tempo, metre, drum feel, chord colours, how the bass and the comping move,
// and which sounds from the library to use. Every pattern, chord order and line is generated fresh
// from that recipe; nothing is copied from any record, melody or sample.
//
// The note rule (the same one the lick maker uses): notes come from the scale of the chord playing;
// strong beats (the start of the bar and of each group) land on chord tones; a chromatic note is only
// ever a half-step approach on a weak step into the next chord's root, and only in jazz recipes.
(() => {
const C = window.cadenceCore; if (!C) return;
const $ = s => document.querySelector(s);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
// velocities in Cadence run 1 to 127, like MIDI
const jit = (v, a = .06) => Math.round(115 * Math.max(.05, Math.min(1.1, v + (Math.random() * 2 - 1) * a)));
const NN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- chords and the scale that goes with each
const Q = {
  M: [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], '6': [0, 4, 7, 9],
  m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], m6: [0, 3, 7, 9],
  '7': [0, 4, 7, 10], '9': [0, 4, 7, 10, 14], '13': [0, 4, 7, 10, 14, 21], sus: [0, 5, 7, 10, 14],
};
const QN = { M: '', m: 'm', maj7: 'maj7', maj9: 'maj9', add9: 'add9', '6': '6', m7: 'm7', m9: 'm9', m11: 'm11', m6: 'm6', '7': '7', '9': '9', '13': '13', sus: '9sus4' };
const MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], MIX = [0, 2, 4, 5, 7, 9, 10];
// funk recipes keep to five-note scales: nothing that rubs
const PENT = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10], dom: [0, 2, 4, 7, 9, 10] };
const kind = q => /^m(?!aj)/.test(q) ? 'min' : ['7', '9', '13', 'sus'].includes(q) ? 'dom' : 'maj';
function chordOf(key, off, q, pent, kn) {
  const root = (key + off) % 12, k = kind(q);
  const tones = [...new Set(Q[q].map(i => i % 12))];
  let scale = pent ? PENT[k] : k == 'min' ? (q == 'm6' ? DOR : DOR) : k == 'dom' ? (q == 'sus' ? MIX : MIX) : MAJ;
  scale = [...new Set([...scale, ...tones])].sort((a, b) => a - b); // chord tones are always in
  return { root, q, tones, scale, name: C.spell(root, kn || NN[key]) + QN[q] };
}
const pcOk = (p, ch, set) => set.includes(((p - ch.root) % 12 + 12) % 12);
const near = (p, ch, set, lo, hi) => { let best = null, bd = 99; for (let x = lo; x <= hi; x++) if (pcOk(x, ch, set)) { const d = Math.abs(x - p) + (x < p ? .1 : 0); if (d < bd) { bd = d; best = x; } } return best; };
const fold = (p, lo, hi) => { while (p < lo) p += 12; while (p > hi) p -= 12; return p; };

// ---------- the artists. Drum patterns are one bar per string: X loud, x normal, o soft, g ghost, . rest.
// Bass and comping strings are one bar each. Bass: R root, O octave, 5 fifth, 3 third, 7 seventh,
// n a scale step from the last note, a an approach into the next chord, x a dead note, - hold, . rest.
// Comping: X chord, x short stab, - hold, . rest. Lead: o note, - hold, . rest.
const R = [
  { id: 'bukem', name: 'LTJ Bukem', style: 'Liquid drum and bass', blurb: 'Rolling breaks at 172, warm jazz chords, deep sub and airy pads',
    bpm: [170, 174], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, bars: 8, keys: [5, 0, 2, 9, 4, 10],
    progs: [[[0, 'm9', 2], [5, '9', 2], [0, 'm9', 2], [5, '9', 2]], [[0, 'maj9', 2], [5, 'maj9', 2], [0, 'maj9', 2], [5, 'maj9', 2]],
      [[0, 'm9', 2], [8, 'maj9', 2], [3, 'maj9', 2], [10, 'sus', 2]], [[2, 'm9', 2], [7, '13', 2], [0, 'maj9', 4]], [[9, 'm9', 2], [5, 'maj9', 2], [0, 'maj9', 2], [7, 'sus', 2]]],
    kit: { kick: ['st_kick', 'kick'], snare: ['st_snare', 'snare'], hat: ['st_chh', 'chh'], open: ['st_ohh', 'ohh'], ride: ['st_ride', 'ride'] },
    drums: [
      { kick: 'X.........X.....', snare: '....X.......X...', ghost: '.......g.g....g.', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X.X.......X.....', snare: '....X.......X...', ghost: '..g....g......g.', hat: 'x.xox.x.x.xox.x.', open: '..............x.' },
      { kick: 'X.........X..X..', snare: '....X.......X...', ghost: '.g.....g.g......', ride: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X......X..X.....', snare: '....X.......X..g', ghost: '..g......g......', hat: 'xoxoxoxoxoxoxoxo' }],
    bass: [['R---------R-----', '----------5---a-'], ['R-------------R-', '------5---R---a-'], ['R---------R-----', 'O-----5---R-----']],
    comp: [['X---------------', '----------------'], ['X---------------', '--------x---x---'], ['X-----------x---', '--------X-------']],
    lead: [{ snd: ['flute', 'squarelead2'], lo: 65, hi: 86, bars: ['o-------....o-o-', 'o---------------', '........o---o---', 'o-----o-o-------', '................'] },
      { snd: ['breathpad', 'warmpad', 'glasspad', 'shimmer'], lo: 60, hi: 76, pad: true, bars: ['o---------------', 'o-------o-------'] }],
    snd: { piano: ['rhodessoft', 'rhodes', 'piano'], bass: ['sub', 'bass808', 'bass'] }, vol: { piano: .7, bass: 1, lead: .55 },
    texture: { id: ['tx_rain', 'tx_vinyl', 'tx_air'], every: 4, v: .45 },
    why: 'Liquid drum and bass in the style of LTJ Bukem: a two-step break at {bpm} bpm with soft ghost snares rolling between the backbeats, long jazzy {chords} chords on Rhodes, a deep sub that hits with the kick, and {lead} floating over the top. The drums feel fast, the harmony feels slow, and that gap is the whole mood.' },

  { id: 'herbie', name: 'Herbie Hancock', style: 'Jazz-funk', blurb: 'Clav riffs, a squelchy synth bass and tight sixteenth grooves',
    bpm: [96, 104], num: 4, den: 4, group: [2, 2], spb: 4, swing: .53, bars: 4, keys: [3, 5, 7, 10, 0, 2], pent: true,
    progs: [[[0, '7', 4]], [[0, 'm7', 2], [5, '7', 2]], [[0, '9', 2], [10, '9', 2]], [[0, 'm7', 1], [0, 'm7', 1], [5, '9', 1], [5, '9', 1]]],
    kit: { kick: ['st_kick', 'kick'], snare: ['st_snare', 'snare'], hat: ['st_chh', 'chh'], open: ['st_ohh', 'ohh'] },
    drums: [
      { kick: 'X..X..X...X..X..', snare: '....X......g.gX.', ghost: '.g.....g........', hat: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X.X...X..X......', snare: '....X..g....X...', ghost: '..g......g...g..', hat: 'xoxoxoxoxoxoxox.', open: '..............x.' },
      { kick: 'X..X.X....X..X..', snare: '....X.......X...', ghost: '.g..g..g.g......', hat: 'x.xox.xox.xox.xo' }],
    bass: [['R..O.R7.5..R.x.R', 'R..O.R7.5.R..O5.'], ['R.xR..O.5.x7..O.', 'R.xR..O.5..R.7O.'], ['R...O.R.5..7.R..', 'R..x.O.R5.7..OR.']],
    comp: [['..x.x..x..x.x..x', '..x.x..x..x...x.'], ['.x..x.x..x..x.x.', '.x..x.x..x..xx..']],
    lead: [{ snd: ['rhodesbark', 'rhodes'], lo: 62, hi: 82, bars: ['o.o..o-.........', '........o.o.o---', '................', 'o.oo..o.........'] },
      { snd: ['sawlead', 'monolead', 'trumpet'], lo: 62, hi: 84, bars: ['o-o-o.....o-----', '................', '....o.o.o-o-....'] }],
    snd: { piano: ['funkclav', 'clav'], bass: ['moogbass', 'fmbass', 'ebass'] }, vol: { piano: .7, bass: .95, lead: .65 },
    why: 'Jazz-funk in the style of Herbie Hancock: a clav chopping short stabs between the beats, a fat synth bass that answers the kick, and busy sixteenth hats at {bpm} bpm over {chords}. Every bass note on the strong beats is a chord tone and the riffs stay in the five-note scale, so nothing rubs.' },

  { id: 'dilla', name: 'J Dilla', style: 'Lo-fi hip hop', blurb: 'Lazy drums that lean late, dusty Rhodes and a round soft bass',
    bpm: [84, 92], num: 4, den: 4, group: [2, 2], spb: 4, swing: .58, bars: 4, keys: [2, 5, 7, 9, 0, 3],
    progs: [[[2, 'm9', 1], [7, '13', 1], [0, 'maj9', 2]], [[0, 'm9', 2], [5, 'm9', 2]], [[5, 'maj9', 2], [4, 'm7', 1], [9, 'm7', 1]], [[0, 'maj9', 2], [3, 'maj9', 2]]],
    kit: { kick: ['lf_kick', 'kick'], snare: ['lf_snare', 'snare'], hat: ['lf_chh', 'chh'], rim: ['lf_xstick', 'stick'] },
    drums: [
      { kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.....X...X..X..', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x...', rim: '..............g.' },
      { kick: 'X..X......X.....', snare: '....X......gX...', hat: 'x.o.x.o.x.o.x.o.' }],
    bass: [['R-----.R--...5--', 'R-----....5-R---'], ['R-------..R---..', '5-------R----a--']],
    comp: [['X-------...X----', '--------X-------'], ['X---------------', '..........X-----']],
    lead: [{ snd: ['vibsoft', 'vibes'], lo: 62, hi: 84, bars: ['o---..o-o-------', '................', '........o-o-o---'] },
      { snd: ['harmon', 'flute'], lo: 62, hi: 82, bars: ['o-----o-o-------', '................', '................'] }],
    snd: { piano: ['rhodesdark', 'rhodes', 'felt'], bass: ['ebassdark', 'ebass', 'bass'] }, vol: { piano: .72, bass: .9, lead: .5 },
    texture: { id: ['tx_vinyl', 'tx_tape'], every: 4, v: .5 },
    why: 'Lo-fi hip hop in the style of J Dilla: the drums swing lazy at {bpm} bpm and the snare lands late, behind the beat, while the hats drift and rise and fall in loudness, so nothing sounds like a machine. Under that, warm {chords} chords and a round bass that sits back with the snare. For more of his drunk feel, slide Human toward Loose in Setup.' },

  { id: 'heard', name: 'Larry Heard', style: 'Deep house', blurb: 'Four on the floor, jazzy chord stabs, a soulful bass and warm pads',
    bpm: [118, 122], num: 4, den: 4, group: [2, 2], spb: 4, swing: .52, bars: 4, keys: [0, 5, 9, 2, 7],
    progs: [[[0, 'm9', 2], [5, '9', 2]], [[0, 'maj9', 1], [2, 'm9', 1], [4, 'm7', 1], [5, 'maj9', 1]], [[9, 'm9', 2], [5, 'maj9', 2]], [[0, 'm11', 2], [10, 'maj9', 2]]],
    kit: { kick: ['house_kick', '909_kick', 'kick'], clap: ['909_clap', 'clap'], hat: ['909_chh', 'chh'], open: ['909_ohh', 'ohh'], shaker: ['shaker_syn', 'shaker'] },
    drums: [
      { kick: 'X...X...X...X...', clap: '....x.......x...', open: '..x...x...x...x.', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X...X...X...X...', clap: '....x.......x...', open: '..x...x...x...x.', shaker: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X...X...X...X...', clap: '....x.......x..o', hat: '.xx..xx..xx..xx.', open: '..x...x...x...x.' }],
    bass: [['..R-..O-..R-..5-', '..R-..O-..R-.a--'], ['R-..R..O..R-..5.', 'R-..R..O..5-..R.'], ['..R...R...5...R.', '..R...R...O..5..']],
    comp: [['x..x..x.........', '..x..x....x.....'], ['..x...x...x...x.', '..x...x...x.x...'], ['X-----..X-----..', 'X-----..........']],
    lead: [{ snd: ['warmpad', 'strmachine', 'junopad'], lo: 60, hi: 76, pad: true, bars: ['o---------------', 'o-------o-------'] },
      { snd: ['rhodes', 'vibes'], lo: 64, hi: 84, bars: ['o-o.....o---....', '................', '....o.o-o-......'] }],
    snd: { piano: ['rhodes', 'chordstab', 'houseorg'], bass: ['housebass', 'moogbass', 'ebass'] }, vol: { piano: .65, bass: .95, lead: .5 },
    why: 'Deep house in the style of Larry Heard: a kick on every beat at {bpm} bpm, claps on 2 and 4, open hats on the offbeats, jazzy {chords} chords stabbed between the kicks, and a bass that mostly plays off the beat so it never fights the kick.' },

  { id: 'brubeck', name: 'Dave Brubeck', style: 'Cool jazz in 5/4', blurb: 'A piano vamp in 3 + 2, swinging ride and a cool alto line',
    bpm: [160, 176], num: 5, den: 4, group: [3, 2], spb: 2, swing: .63, bars: 4, keys: [2, 7, 0, 5, 10], chrom: true,
    progs: [[[0, 'm7', 1], [5, 'm7', 1], [0, 'm7', 1], [7, '7', 1]], [[2, 'm7', 1], [7, '7', 1], [0, 'maj7', 2]], [[0, 'm6', 2], [10, '7', 2]], [[0, 'maj7', 1], [9, 'm7', 1], [2, 'm7', 1], [7, '7', 1]]],
    kit: { ride: ['ride', 'st_ride'], hat: ['hat', 'st_pedal'], kick: ['kick', 'st_kick'], snare: ['ghost', 'st_snare'] },
    drums: [
      { ride: 'x.xxx.xx.x', hat: '..x...x...', kick: 'o.........', snare: '.....g...g' },
      { ride: 'x.xxx.x.xx', hat: '..x...x...', kick: 'o.....o...', snare: '...g.....g' }],
    bass: [['R.n.n.5.a.', 'R.3.5.n.a.'], ['R.5.n.R.a.', 'R.n.3.5.a.']],
    comp: [['X--.X-X-..', '.x.X--X-..'], ['X-.x-.X-.x', 'X----.X---'], ['.X-.X-..X-', 'X-..X-X-..']],
    lead: [{ snd: ['sax', 'saxsoft', 'tenor'], lo: 60, hi: 80, bars: ['o-o.o-o-..', '....o.o.o-', 'o---------', '..........', 'o.o-o.o---'] }],
    snd: { piano: ['grand', 'piano'], bass: ['bass', 'dbpizz'] }, vol: { piano: .7, bass: .95, lead: .75 }, voicing: 'rootless',
    why: 'Cool jazz in 5/4 in the style of Dave Brubeck: every bar counts 3 + 2, so the piano vamp leans on beats 1 and 4, the ride swings at {bpm} bpm and the bass walks through {chords}. The walking line lands chord tones on 1 and 4 and slips a half step into each new chord.' },

  { id: 'booker', name: 'Booker T. & the M.G.\'s', style: 'Memphis soul', blurb: 'Organ riffs, a tight backbeat, round electric bass and guitar stabs',
    bpm: [100, 112], num: 4, den: 4, group: [2, 2], spb: 4, swing: .55, bars: 4, keys: [5, 7, 0, 10, 2], pent: true,
    progs: [[[0, '7', 2], [5, '7', 2]], [[0, '7', 1], [5, '7', 1], [0, '7', 1], [7, '7', 1]], [[0, 'm7', 2], [5, '7', 2]]],
    kit: { kick: ['rm_kick', 'kick'], snare: ['rm_snare', 'snare'], hat: ['rm_chh', 'chh'], open: ['rm_ohh', 'ohh'] },
    drums: [
      { kick: 'X......X.X......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.X......XX.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.', open: '..............x.' }],
    bass: [['R..5O..R..7.5.R.', 'R..5O..R..5.R...'], ['R-..R-5.O...5.R.', 'R-..R-5.O..R7.5.']],
    comp: [['X---..X-....X---', '..X-..X-....X---'], ['X-..X-....X-X-..', 'X-..X-..........']],
    lead: [{ snd: ['gtrmute', 'hofner', 'gretsch'], lo: 60, hi: 79, bars: ['....o.o.....o.o.', '....o.......o...', 'o.o.o-..........'] }],
    snd: { piano: ['soulorg', 'b3full', 'jazzorg'], bass: ['ebass', 'ebassst', 'bass'] }, vol: { piano: .62, bass: .95, lead: .6 },
    why: 'Memphis soul in the style of Booker T. & the M.G.\'s: a dead-straight backbeat at {bpm} bpm, an organ holding and punching {chords}, a round electric bass on roots, fifths and octaves, and a muted guitar picking on the backbeat. Simple parts, locked tight.' },

  { id: 'marley', name: 'Bob Marley and the Wailers', style: 'Roots reggae', blurb: 'One-drop drums, a guitar skank on the offbeat and a deep melodic bass',
    bpm: [72, 80], num: 4, den: 4, group: [2, 2], spb: 4, swing: .56, bars: 4, keys: [7, 9, 0, 2, 4],
    progs: [[[0, 'M', 2], [5, 'M', 2]], [[0, 'm', 2], [10, 'M', 2]], [[9, 'm', 1], [5, 'M', 1], [0, 'M', 1], [7, 'M', 1]], [[0, 'm7', 2], [5, 'm7', 2]]],
    kit: { kick: ['rm_kick', 'kick'], rim: ['rm_xstick', 'stick'], hat: ['rm_chh', 'chh'] },
    drums: [
      { kick: '........X.......', rim: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: '........X.......', rim: '........X.......', hat: 'x.xox.x.x.xox.x.' }],
    bass: [['....R-5-O-..5.3.', 'R-......R-5-3-..'], ['..R-R-5...O-5...', 'R---....5-3-R-..']],
    comp: [['....x.......x...', '....x.......x...'], ['....x.......x.x.', '....x.......x...']],
    lead: [{ snd: ['melodica', 'harmonica', 'flute'], lo: 62, hi: 82, bars: ['................', 'o-----o-o-------', '................', '....o.o.o---o---'] }],
    snd: { piano: ['gtrchorus', 'gtrmute', 'combo'], bass: ['ebassdark', 'ebass', 'bass'] }, vol: { piano: .55, bass: 1, lead: .55 },
    why: 'Roots reggae in the style of Bob Marley and the Wailers: a one-drop beat at {bpm} bpm, with nothing on beat 1 and the kick and rim together on 3, a guitar skank on the offbeats, and a deep bass that sings its own tune over {chords}.' },

  { id: 'daft', name: 'Daft Punk', style: 'French house', blurb: 'Pumping four on the floor, chunky octave bass and filtered disco chords',
    bpm: [122, 126], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, bars: 4, keys: [9, 4, 2, 7, 0], pent: true,
    progs: [[[0, 'm7', 1], [8, 'maj7', 1], [10, '7', 1], [5, 'm7', 1]], [[0, 'm9', 2], [5, 'm9', 2]], [[5, 'maj7', 1], [7, '7', 1], [4, 'm7', 1], [9, 'm7', 1]]],
    kit: { kick: ['909_kick', 'kick'], clap: ['909_clap', 'clap'], hat: ['909_chh', 'chh'], open: ['909_ohh', 'ohh'] },
    drums: [
      { kick: 'X...X...X...X...', clap: '....X.......X...', open: '..x...x...x...x.', hat: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X...X...X...X...', clap: '....X.......X...', open: '..x...x...x...x.' }],
    bass: [['R.O.R.O.R.O.R.O.', 'R.O.R.O.5.O.R.O.'], ['R.ORx.O.R.OR..O.', 'R.ORx.O.5.O5..O.']],
    comp: [['..X-..X-..X-..X-', '..X-..X-..X-..X-'], ['X..X..X...X..X..', 'X..X..X...X.....']],
    lead: [{ snd: ['sawlead', 'brightlead'], lo: 64, hi: 84, bars: ['o.o.o...o.o.o-..', '................', 'o-o-o-o-........', '................'] }],
    snd: { piano: ['chordstab', 'polysynth', 'rhodesdirt'], bass: ['moogbass', 'fmbass'] }, vol: { piano: .6, bass: .9, lead: .55 },
    why: 'French house in the style of Daft Punk: a 909 kick on every beat at {bpm} bpm, claps on 2 and 4, a bass bouncing between octaves, and chords on {chords} looping like a filtered disco record. It stays in the five-note scale so the riff never clashes.' },

  { id: 'evans', name: 'Bill Evans', style: 'Jazz waltz', blurb: 'A lyrical piano trio in 3/4 with soft ride and a singing bass',
    bpm: [140, 160], num: 3, den: 4, group: [3], spb: 2, swing: .62, bars: 4, keys: [0, 5, 10, 3, 7], chrom: true,
    progs: [[[2, 'm7', 1], [7, '7', 1], [0, 'maj7', 1], [9, 'm7', 1]], [[0, 'maj7', 1], [9, 'm7', 1], [2, 'm9', 1], [7, '13', 1]], [[5, 'maj7', 1], [4, 'm7', 1], [2, 'm7', 1], [7, '7', 1]]],
    kit: { ride: ['ride', 'st_ride'], hat: ['hat', 'st_pedal'], kick: ['kick', 'st_kick'] },
    drums: [{ ride: 'x.xxx.', hat: '..x.x.', kick: 'o.....' }, { ride: 'x.x.xx', hat: '..x.x.' }],
    bass: [['R---5-', 'R-n-a-'], ['R-3-5-', 'R-5-a-'], ['R-----', 'R-n-5-']],
    comp: [['..X-x.', '.X--X-'], ['X---x.', '..X---']],
    lead: [{ snd: ['grandsoft', 'grand', 'piano'], lo: 64, hi: 84, bars: ['o---o-', 'o-o-o-', 'o-----', '..o-o-'] }],
    snd: { piano: ['grand', 'piano'], bass: ['bass', 'dbpizz'] }, vol: { piano: .62, bass: .95, lead: .7 }, voicing: 'rootless',
    why: 'A jazz waltz in the style of Bill Evans: three beats to the bar at {bpm} bpm, soft rootless voicings in the left hand on {chords}, a right-hand melody that lands on chord tones at the start of each bar, and a bass that sings rather than just walks.' },
];
const BY = Object.fromEntries(R.map(r => [r.id, r]));

// ---------- building one tribute
const pickInst = l => l.find(i => C.hasInst(i)) || 'piano';
const pickDrum = l => l.find(k => C.hasDrum(k)) || null;
const VEL = { X: 1, x: .8, o: .55, g: .28 };

function voice(ch, prev, rootless) {
  let pcs = ch.tones.map(i => (ch.root + i) % 12);
  if (rootless && pcs.length > 3) pcs = pcs.filter(p => p != ch.root);
  pcs = [...new Set(pcs)].slice(0, 5);
  let best = null, bd = 1e9;
  for (let r = 0; r < pcs.length; r++) {
    const order = pcs.slice(r).concat(pcs.slice(0, r));
    for (const base of [48, 50, 52, 54, 56]) {
      const v = []; let p = base - 1;
      for (const pc of order) { p += 1; while (p % 12 != pc) p++; v.push(p); }
      if (v[v.length - 1] > 77) continue;
      const mean = v.reduce((a, b) => a + b, 0) / v.length, d = Math.abs(mean - prev);
      if (d < bd) { bd = d; best = v; }
    }
  }
  return best || [60, 64, 67];
}

function build(id, opts = {}) {
  const r = BY[id]; if (!r) return null;
  const key = opts.key >= 0 ? opts.key : rnd(r.keys);
  const bpm = Math.round(r.bpm[0] + Math.random() * (r.bpm[1] - r.bpm[0]));
  const prog = rnd(r.progs), steps = r.num * r.spb, N = steps * r.bars, dt = 1 / r.spb;
  // chord for every step
  const chAt = [], names = [], kn = prog.some(([o, q]) => !o && kind(q) == 'min') && { 1: 'C♯', 8: 'G♯' }[key] || NN[key]; // C♯ minor, not D♭ minor
  for (const [off, q, b] of prog) { const ch = chordOf(key, off, q, r.pent, kn); names.push(ch.name); for (let i = 0; i < b * steps; i++) chAt.push(ch); }
  while (chAt.length < N) chAt.push(chAt[chAt.length - 1]);
  // strong steps: bar start and each group start
  const strong = new Set(); { let s = 0; for (const g of r.group) { strong.add(s); s += g * r.spb; } }
  const isStrong = i => strong.has(i % steps);
  const lanes = { piano: { inst: pickInst(r.snd.piano), vol: r.vol.piano, mute: false, notes: [] }, bass: { inst: pickInst(r.snd.bass), vol: r.vol.bass, mute: false, notes: [] }, lead: { inst: 'piano', vol: r.vol.lead, mute: false, notes: [] } };

  // a pattern string for the whole loop: one bar picked from each template, cycling bars
  const line = (tpl, alt) => { let s = ''; for (let b = 0; b < r.bars; b++) s += tpl[b % tpl.length]; return alt ? s : s; };
  const runs = s => { const out = []; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c == '-' || c == '.') continue; let j = i + 1; while (j < s.length && s[j] == '-' && chAt[j] === chAt[i]) j++; out.push({ i, c, len: j - i }); } return out; };

  // drums
  const dv = rnd(r.drums), hits = [], rows = [];
  const kmap = {}; for (const role in r.kit) { const k = pickDrum(r.kit[role]); if (k) kmap[role] = k; }
  kmap.ghost = kmap.ghost || kmap.snare;
  for (const role in dv) { const k = kmap[role]; if (!k) continue; if (!rows.includes(k)) rows.push(k);
    for (let b = 0; b < r.bars; b++) { let pat = dv[role];
      // a little fill in the last bar
      if (b == r.bars - 1 && (role == 'ghost' || role == 'snare') && chance(.6) && steps >= 8) { const a = pat.split(''); const j = steps - 1 - Math.floor(Math.random() * 3); if (a[j] == '.') a[j] = 'g'; pat = a.join(''); }
      for (let i = 0; i < steps; i++) { const c = pat[i]; if (!VEL[c]) continue;
        if (role == 'hat' && c != 'X' && chance(.06)) continue; // breathe
        const t = (b * steps + i) * dt;
        hits.push({ t: +t.toFixed(4), k, v: jit(VEL[c] * (role == 'ghost' ? .9 : 1), .05) }); } } }
  if (r.texture && opts.texture !== false) { const k = pickDrum(r.texture.id); if (k) { rows.push(k); for (let b = 0; b < r.bars; b += r.texture.every) hits.push({ t: b * steps * dt, k, v: Math.round(r.texture.v * 115) }); } }

  // bass
  const bt = rnd(r.bass), bs = line(bt), BL = 28, BH = 55;
  let prev = null;
  const rootP = ch => fold(ch.root + 36, 31, 42);
  for (const ev of runs(bs)) { const ch = chAt[ev.i], rp = rootP(ch), st = isStrong(ev.i); let p, v = st ? .95 : .82, d = ev.len * dt * .95;
    const nextCh = chAt.slice(ev.i + 1).find(c => c !== ch) || chAt[0];
    const tone = iv => { const t = ch.tones.find(x => x % 12 == iv % 12); return t == null ? null : rp + (iv % 12); };
    switch (ev.c) {
      case 'R': p = rp; break;
      case 'O': p = rp + 12; break;
      case '5': p = tone(7) ?? near(rp + 7, ch, ch.tones, BL, BH); break;
      case '3': p = tone(ch.tones.includes(3) ? 3 : 4) ?? near(rp + 4, ch, ch.tones, BL, BH); break;
      case '7': p = ch.tones.includes(10) ? rp + 10 : ch.tones.includes(11) ? rp + 11 : rp + 12; break;
      case 'x': p = prev ?? rp; v = .28; d = dt * .5; break;
      case 'n': { const base = prev ?? rp; const c = []; for (let x = base - 3; x <= base + 3; x++) if (x != base && pcOk(x, ch, ch.scale)) c.push(x); p = c.length ? rnd(c) : base; break; }
      case 'a': { const tgt = fold(rootP(nextCh), (prev ?? rp) - 6, (prev ?? rp) + 6);
        if (r.chrom && !st) p = tgt + (chance(.5) ? 1 : -1);
        else { const c = []; for (let x = tgt - 2; x <= tgt + 2; x++) if (x != tgt && pcOk(x, ch, ch.scale)) c.push(x); p = c.length ? rnd(c) : tgt - 0; if (p == null) p = rp; }
        break; }
      default: p = rp; }
    p = fold(p, BL, BH);
    // the rule: strong steps on chord tones; anything else in the scale unless it is a jazz approach
    if (st && !pcOk(p, ch, ch.tones)) p = near(p, ch, ch.tones, BL, BH);
    else if (!pcOk(p, ch, ch.scale) && !(r.chrom && ev.c == 'a' && !st)) p = near(p, ch, ch.scale, BL, BH);
    lanes.bass.notes.push({ t: +(ev.i * dt).toFixed(4), d: +d.toFixed(4), p, v: jit(v, .04) }); prev = p; }

  // comping
  const cs = line(rnd(r.comp)); let center = 62;
  for (const ev of runs(cs)) { const ch = chAt[ev.i], vc = voice(ch, center, r.voicing == 'rootless' || chance(.4)); center = vc.reduce((a, b) => a + b, 0) / vc.length;
    const short = ev.c == 'x', d = short ? Math.min(ev.len, Math.max(1, r.spb / 2)) * dt * .8 : ev.len * dt * .96, v = short ? .7 : .78;
    for (const p of vc) lanes.piano.notes.push({ t: +(ev.i * dt).toFixed(4), d: +d.toFixed(4), p, v: jit(v, .05) }); }

  // lead
  const L = rnd(r.lead); lanes.lead.inst = pickInst(L.snd);
  const lbars = []; for (let b = 0; b < r.bars; b++) lbars.push(b == 0 ? L.bars[0] : rnd(L.bars));
  const ls = lbars.join(''), lr = runs(ls); let lp = Math.round((L.lo + L.hi) / 2);
  lr.forEach((ev, n) => { const ch = chAt[ev.i], st = isStrong(ev.i), nx = lr[n + 1];
    const last = !nx || nx.i - (ev.i + ev.len) >= r.spb || chAt[nx.i] !== ch;
    let p;
    if (L.pad || st || last || ev.len >= r.spb * 2) { const c = []; for (let x = L.lo; x <= L.hi; x++) if (pcOk(x, ch, ch.tones) && x % 12 != ch.root || (pcOk(x, ch, ch.tones) && !L.pad)) c.push(x);
      c.sort((a, b) => Math.abs(a - lp) - Math.abs(b - lp)); p = c.length ? c[Math.floor(Math.random() * Math.min(3, c.length))] : lp; }
    else { const c = []; for (let x = lp - 4; x <= lp + 4; x++) if (x >= L.lo && x <= L.hi && x != lp && pcOk(x, ch, ch.scale)) c.push(x); p = c.length ? rnd(c) : lp; }
    if (!pcOk(p, ch, ch.scale)) p = near(p, ch, ch.scale, L.lo, L.hi);
    lp = p;
    lanes.lead.notes.push({ t: +(ev.i * dt).toFixed(4), d: +(ev.len * dt * .92).toFixed(4), p, v: jit(st ? .82 : .72, .05) }); });

  // last pass through the makers' shared scale rule (window.cadenceTight), so every maker judges notes the same way
  const T = window.cadenceTight;
  if (T) { const QM = { M: 'M', m: 'm7', maj7: 'M7', maj9: 'M9', add9: 'M9', '6': 'six9', m7: 'm7', m9: 'm9', m11: 'm11', m6: 'm6', '7': 'd7', '9': 'd9', '13': 'd13', sus: 'sus' };
    const tc = ch => ({ pc: ch.root, q: QM[ch.q] || 'M' }), stepOf = t => Math.min(N - 1, Math.max(0, Math.round(t * r.spb)));
    const o = { chordAt: t => tc(chAt[stepOf(t)]), strong: t => isStrong(stepOf(t)), beat: 1, style: r.chrom ? 'walk' : 'funk',
      next: t => { const i = stepOf(t), c = chAt[i]; for (let j = 1; j <= N; j++) { const k = (i + j) % N; if (chAt[k] !== c) return { t: (i + j) * dt, c: tc(chAt[k]) }; } return null; } };
    T.fix(lanes.bass.notes, o, BL, BH); T.fix(lanes.lead.notes, o, L.lo, L.hi);
    for (const k of ['bass', 'lead']) for (const n of lanes[k].notes) delete n.fixed; }
  const uniq = [...new Set(names)], chordsTxt = uniq.length == 1 ? uniq[0] : uniq.slice(0, -1).join(', ') + ' and ' + uniq[uniq.length - 1];
  const leadName = C.instName(lanes.lead.inst).toLowerCase();
  const why = r.why.replace('{bpm}', bpm).replace('{chords}', chordsTxt).replace('{lead}', (L.pad ? 'a ' : 'a ') + leadName) + ' Inspired by their sound, made fresh: no melody, riff or sample is copied from any record.';
  const S = { v: 1, bpm, num: r.num, den: r.den, group: r.group.slice(), spb: r.spb, swing: r.swing, bars: r.bars, rev: .25, click: false, drumVol: 1, lanes, drumRows: rows.length ? rows : ['kick'], hits, why, feel: .5, fs: FEEL[r.id] || 'straight' };
  return { S, r, key, chords: uniq, info: `${r.style} in the style of ${r.name}: ${kn} at ${bpm} bpm` };
}

// how each artist's band sits on the beat (the studio's FEELS): J Dilla's drums and bass lean well behind
const FEEL = { bukem: 'dnb', herbie: 'funk', dilla: 'dilla', heard: 'house', brubeck: 'swing', booker: 'soul', marley: 'reggae', daft: 'house', evans: 'swing' };

// ---------- the screen
let PF = { a: 'bukem', key: -1, tex: true };
try { Object.assign(PF, JSON.parse(localStorage.getItem('cadence.tribute') || '{}')); } catch (e) { }
if (!BY[PF.a]) PF.a = 'bukem';
const save = () => { try { localStorage.setItem('cadence.tribute', JSON.stringify(PF)); } catch (e) { } };
const css = document.createElement('style');
css.textContent = `.trb-list{display:grid;gap:8px;margin:12px 0}
.trb-list .row2{padding:10px 12px}.trb-list .row2[aria-pressed="true"]{border-color:var(--emb);box-shadow:inset 4px 0 0 var(--emb)}
.trb-list [aria-pressed="true"] .gl{background:var(--emb);box-shadow:inset 0 0 0 2px var(--emb),inset 0 0 0 3px rgba(1,60,57,.55)}
.trb-note{font-size:14px;color:var(--ash);margin:12px 0 0;line-height:1.4}`;
document.head.append(css);

function render() {
  const el = $('#tribute'), r = BY[PF.a];
  el.innerHTML = `<img class="badge" src="art/labels/tribute.svg" alt=""><h2>Tribute maker</h2><p class="hint">Pick an artist and tap Make it. You get a new beat in the style of their music: the tempo, the drum feel, the chords and the sounds. Every one is different, so keep going until one grabs you.</p>
  <div class="trb-list" id="trbList">${R.map(x => `<button class="row2" data-a="${x.id}" aria-pressed="${x.id == PF.a}"><i class="gl" aria-hidden="true"><svg class="ic"><use href="#i-star"/></svg></i><span>${esc(x.name)}<small>${esc(x.style)} · ${esc(x.blurb)}</small></span></button>`).join('')}</div>
  <div class="row"><label>Key <select id="trbKey"><option value="-1">Any</option>${NN.map((n, i) => `<option value="${i}"${i == PF.key ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
  ${r.texture ? `<button class="chip${PF.tex ? ' on' : ''}" id="trbTex" aria-pressed="${!!PF.tex}">Background texture</button>` : ''}</div>
  <div class="tools"><button class="btn red" id="trbGo">Make it</button><button class="btn" data-go="home">Home</button></div>
  <div class="msg" id="trbMsg" role="status"></div>
  <p class="trb-note">These are tributes: beats inspired by each artist's sound. The drums, chords and lines are all generated fresh. Nothing is copied from their records.</p>`;
  for (const b of el.querySelectorAll('[data-a]')) b.onclick = () => { PF.a = b.dataset.a; save(); render(); const s = el.querySelector(`[data-a="${PF.a}"]`); if (s) s.focus(); };
  $('#trbKey').onchange = e => { PF.key = +e.target.value; save(); };
  if ($('#trbTex')) $('#trbTex').onclick = () => { PF.tex = !PF.tex; save(); render(); };
  $('#trbGo').onclick = make;
}
async function make() {
  const r = BY[PF.a], b = $('#trbGo'); C.unlock();
  const g = build(PF.a, { key: PF.key, texture: PF.tex });
  if (!g) return;
  b.disabled = true; $('#trbMsg').textContent = 'Loading sounds…';
  try { await C.load(Object.values(g.S.lanes).map(l => l.inst), g.S.drumRows); } catch (e) { }
  if (!b.isConnected || $('#tribute').hidden) { b.disabled = false; return; } // left, or picked again, while it loaded
  b.disabled = false; $('#trbMsg').textContent = '';
  await C.openBeat(g.S, 'bass');
}
function show(v) { if (v == 'tribute') render(); }
window.cadenceTribute = { show, R, build, chordOf, pcOk };
})();
