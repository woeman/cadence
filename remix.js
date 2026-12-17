// Cadence remix maker: old public-domain tunes in new styles.
// Every melody here is written from the composer's own score, or from the traditional tune as sung before
// any modern recording or arrangement. The chords under each tune are simple harmonies that fit it. The
// drums, bass, chords and fills are generated fresh for each remix, and they keep to the makers' shared
// scale rule (window.cadenceTight): strong beats on chord tones, everything else in the chord's scale.
//
// Tune data: melody bars split by |. A note is pitch:beats (beats are quarter notes; a note with no :beats
// keeps the length of the one before). r is a rest, - holds the note before (across a bar line too).
// Chords: one bar each, split evenly unless a chord has :beats.
(() => {
const C = window.cadenceCore; if (!C) return;
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- the tunes
const GS_V1 = 'C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:2 A4:1';
const GS_V2 = 'C5:2 D5:1 | E5:1.5 F5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | -:3';
const GS_R = 'G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:2 A4:1 | A4:1.5 G#4:.5 A4:1 | B4:2 G#4:1 | E4:3';
const GS_R2 = 'G5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | G4:1.5 A4:.5 B4:1 | C5:1.5 B4:.5 A4:1 | G#4:1.5 F#4:.5 G#4:1 | A4:3 | -:3';
const MK_A = 'B3:.5 C#4 D4 E4 F#4 D4 F#4:1 | F4:.5 C#4 F4:1 E4:.5 C4 E4:1 | B3:.5 C#4 D4 E4 F#4 D4 F#4 B4 | A4:.5 F#4 D4 F#4 A4:2';
const MK_B = 'F#4:.5 G#4 A#4 B4 C#5 A#4 C#5:1 | D5:.5 A#4 D5:1 C#5:.5 A#4 C#5:1 | F#4:.5 G#4 A#4 B4 C#5 A#4 C#5:1 | D5:.5 A#4 D5:1 C#5:2';
const DS_V = 'A4:1 A4:.5 A4 A4:1 A4:.5 A4 | A4:1 D4 F4 A4 | G4:1 G4:.5 G4 G4:1 G4:.5 G4 | G4:1 C4 E4 G4 | A4:1 A4:.5 A4 A4:1 A4:.5 A4 | A4:1 B4 C5 D5 | C5:1 A4 G4 E4 | D4:2 D4:2';
const DS_C = 'A4:2 A4:2 | A4:1 D4 F4 A4 | G4:2 G4:2 | G4:1 C4 E4 G4 | A4:2 A4:2 | A4:1 B4 C5 D5 | C5:1 A4 G4 E4 | D4:4';
const EN = 'E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.5 C5:.25 D5 D#5';
const EN_2 = 'E5:.25 C5 D5 E5:.5 B4:.25 D5:.5';
const SW_A = 'E5:2 A4:.5 B4 C5 D5 | E5:1.5 C5:.5 E5:1.5 C5:.5';
const SW_B = 'B4:1 C5 D5 E5:.5 F5 | G5:1.5 F5:.5 E5:1 F5:.5 G5 | A5:1.5 G5:.5 F5:1 G5:.5 A5';
const BB_T = 'A4:.25 A#4 A4 G#4 A4 A#4 A4 G#4';
const TL_A = 'G4:1 G4:.5 G4 G4:1 G4:.5 G4 | C5:1 D5 E5 G4:.5 G4 | G4:1 G4:.5 G4 C5:1 E5:.5 E5 | D5:1 B4 G4 G4:.5 G4 | G4:1 G4:.5 G4 G4:1 G4:.5 G4 | C5:1 D5 E5 C5:.5 E5 | G5:2 G5:.5 F5 E5 D5';
const TL_M = 'E5:1 E5:.5 E5 E5:1 E5:.5 E5 | E5:1 A5 E5 A5 | E5:1 A5 E5 D5 | C5:1 B4 A4 E5:.5 E5 | E5:1 E5:.5 E5 E5:1 E5:.5 E5 | E5:1 A5 E5 A5 | E5:1 A5 G5 F#5 | G5:1 F#5 G5 G4:.5 G4';
const SL_C = 'B4:1 G4:2 B4:1 | G4:1.5 G4:.5 E4:.5 D4:1.5 | G4:.25 G4:.75 G4 G4:.25 B4:.5 D5 D5:1 | D5:4 | E5:.25 D5:.75 B4:2 D5:1 | G4:1.5 G4:.5 E4:.5 D4:1.5 | G4:.25 G4:.75 G4 G4:.25 B4 B4:.75 A4:1 | G4:4';
const SL_V = '-:2 r:1 B4:1 | D5:.5 G4:1 E4:.5 G4:1 G4:.5 G4 | G4:.5 G4 G4:1 E4:.5 D4:1.5 | G4:.25 G4:.75 G4 G4:.25 B4 D5:.75 D5:1 | D5:3 D5:1 | E5:.25 D5:.75 B4:1 B4 G4 | G4:.5 G4 G4:.75 G4:.25 E4:1 D4 | G4:.25 G4:.75 G4 G4:.25 B4 B4:.75 A4:1';
const AIR = 'F#5:4 | F#5:.5 B5:.25 G5 E5 D5 C#5 D5 C#5:1 A4 | A5:2.25 F#5:.25 C5 B4 E5 D#5 A5 G5 | G5:2.25 E5:.25 B4 A4 D5 C#5 G5 F#5 | F#5:1.5 G#5:.25 A5 D5:.5 E5:.25 F#5:.5 E5:.25 E5 D5 | C#5:.25 B4:.5 D5:.75 C#5:.25 B4 A4:2';
const AIR_CH = 'D:2 Bm:2 | G:1 E7:1 A:1 A7:1 | D7:1 Am:1 B7:2 | Em:2 A7:2 | D:1 A:1 Bm:1 E7:1 | A:1 D:1 E7:1 A:1';
const RD = 'B4:1 B4 B4 | B4 A4 G4 | G4 F#4 E4 | E4 G4 B4 | E5 E5 E5 | E5 D5 C5 | C5 B4 A4 | A4 B4 C5 | B4 C5 B4 | D#5 C5 B4 | B4 A4 G4 | G4 F#4 E4 | F#4 F#4 F#4 | F#4 G4 F#4 | E4 E4 E4 | E4:2 r:1';
const RD_CH = 'Em | Em | Em | Em | Em | Em | Am | Am | B7 | B7 | Em | Em | B7 | B7 | Em | Em';
const FE_1 = 'E5:.25 D#5 E5 B4 D5 C5 A4:.5 r:.25 C4:.25 E4 A4', FE_2 = 'B4:.5 r:.25 E4:.25 G#4 B4 C5:.5 r:.25 E4:.25 E5 D#5';
const FE_4 = 'B4:.5 r:.25 E4:.25 C5 B4 A4:1 E5:.25 D#5', FE_8 = 'B4:.5 r:.25 E4:.25 C5 B4 A4:.5 r:.25 B4:.25 C5 D5';
const TF_A = 'A5:.25 G5 A5:2 r:.5 G5:.25 F5 E5 D5 | C#5:1 D5:2 r:1 | A4:.25 G4 A4:2 r:.5 E4:.25 F4 C#4:.5 | D4:3 r:1';
const TF_R = 'D4:.25 E4 C#4 D4 E4 C#4 D4 E4 F4 G4 E4 F4 G4 E4 F4 G4 | A4:.25 Bb4 G4 A4 Bb4 G4 A4 Bb4 A4:1 r:1';
const TF_R2 = 'D5:.25 E5 C#5 D5 E5 C#5 D5 E5 F5 G5 E5 F5 G5 E5 F5 G5 | A5:.25 Bb5 G5 A5 Bb5 G5 A5 Bb5 A5:1 r:1';
const BR_1 = 'G5:1 F#5:.5 E5 D#5:1 E5:.5 F#5 | B4:1 C#5:.5 D#5 E5:1 D5:.5 C5', BR_3 = 'B4:1 A4:.5 G4 F#4:1 G4:.5 A4 | B4:.5 A4 G4 F#4 E4:1 E5:.5 F#5';
const OJ_A = 'E5:1 F#5 G5 F#5 | E5:.5 F#5 E5 D5 C#5:2 | E5:1 F#5 G5 F#5 | E5:4 | E5:1 F#5 G5 F#5 | E5:.5 F#5 E5 D5 C#5:2 | C#5:.5 B4 A4 C#5 B4 A4 G4:1 | A4:4';
const OJ_B = 'A4:1 A4:.5 B4 C#5 B4 C#5 D5 | E5:.5 F#5 E5 D5 C#5 B4 A4:1 | A4:1 A4:.5 B4 C#5 B4 A4:1 | G4:4 | A4:1 A4:.5 B4 C#5 B4 C#5 D5 | E5:.5 F#5 E5 D5 C#5 B4 A4:1 | C#5:.5 B4 A4 C#5 B4 A4 G4:1 | A4:4';
const j = (...a) => a.join(' | ');

const TUNES = [
  { id: 'greensleeves', name: 'Greensleeves', by: 'Traditional English tune, 1500s', src: 'the old ballad tune as printed in early ballad and hymn books',
    key: 9, minor: true, num: 3, den: 4, bpm: 88, mood: ['dreamy', 'chill'], styles: ['dnb', 'lofi', 'bossa'],
    pick: 'A4:1', mel: j(GS_V1, GS_V2, GS_R, GS_R2),
    ch: 'Am | C | G | Em | Am | F | E7 | E7 | Am | C | G | Em | Am | E7 | Am | Am | C | G | G | Em | Am | F | E7 | E7 | C | G | G | Em | Am | E7 | Am | Am' },
  { id: 'mountainking', name: 'In the Hall of the Mountain King', by: 'Edvard Grieg, 1875', src: 'from Grieg\'s score for Peer Gynt',
    key: 11, minor: true, num: 4, den: 4, bpm: 104, mood: ['dark', 'upbeat'], styles: ['psych54', 'afro128', 'odd78', 'slapfunk'],
    mel: j(MK_A, MK_A, MK_B, MK_B),
    ch: 'Bm | C#7 C | Bm | Bm | Bm | C#7 C | Bm | Bm | F# | F#7 | F# | F#7 | F# | F#7 | F# | F#7' },
  { id: 'gymnopedie', name: 'Gymnopédie No. 1', by: 'Erik Satie, 1888', src: 'from Satie\'s piano score',
    key: 2, minor: false, num: 3, den: 4, bpm: 72, mood: ['chill', 'dreamy'], styles: ['bossa', 'lofi', 'neosoul'],
    mel: 'r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | F#4:3 | -:3 | -:3 | -:3 | r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | C#5:3 | F#5:3 | E4:3 | -:3 | -:3 | A4:1 B4 C5 | E5 D5 B4 | D5 C5 B4 | D5:3 | -:2 D5:1 | E5 F5 G5 | A5 C5 D5 | E5 D5 B4 | D5:3 | -:2 D5:1 | G5:3 | F#5:3 | B4:1 A4 B4 | C#5 D5 E5 | C#5 D5 E5 | F#4:3 | C5:3 | D5:3',
    ch: 'Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | F#m | Bm | Em | Em | Dm | Am | Em7 | Em7 | Dsus | D7 | Dm7 | Dsus | Em7 | Dsus | D7 | Em | F#m | Bm | A | F#m7 | Em7 | Am7 | D' },
  { id: 'ode', name: 'Ode to Joy', by: 'Ludwig van Beethoven, 1824', src: 'the tune from the last movement of his Ninth Symphony',
    key: 2, minor: false, num: 4, den: 4, bpm: 116, mood: ['upbeat'], styles: ['bossa', 'gospelhouse', 'afrobeat'],
    mel: 'F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4:1.5 E4:.5 E4:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2 | E4:1 E4 F#4 D4 | E4:1 F#4:.5 G4 F#4:1 D4 | E4:1 F#4:.5 G4 F#4:1 E4 | D4:1 E4 A3:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2',
    ch: 'D | A | D | A | D | A | D | A:2 D:2 | A:2 D:2 | A:2 D:2 | A7 | D:2 A:2 | D | A | D | A:2 D:2' },
  { id: 'scarborough', name: 'Scarborough Fair', by: 'Traditional English ballad', src: 'the traditional ballad tune as collected from folk singers, not any later arrangement',
    key: 2, minor: true, num: 3, den: 4, bpm: 96, mood: ['chill', 'dark'], styles: ['trip78', 'psych54', 'funk118', 'dub'],
    mel: 'D4:2 D4:1 | A4:1 G4 A4 | E4:1.5 F4:.5 E4:1 | D4:3 | A4:2 C5:1 | D5:2 C5:1 | A4:1 B4 G4 | A4:2 A4:1 | D5:2 D4:1 | F4:2 G4:1 | A4:1 G4 F4 | D4:2 D4:1 | A4:2 A4:1 | G4:2 F4:1 | E4:1 D4 C4 | D4:3',
    ch: 'Dm | Dm | C | Dm | F | Dm | G | Am | Bb | Dm | Dm | Bb | Dm | G7 | C | Dm' },
  { id: 'sailor', name: 'Drunken Sailor', by: 'Traditional sea shanty', src: 'the traditional shanty tune',
    key: 2, minor: true, num: 4, den: 4, bpm: 120, mood: ['upbeat'], styles: ['surf', 'afrobeat', 'boogaloo'],
    mel: j(DS_V, DS_C), ch: 'Dm | Dm | C | C | Dm | Dm | C | Dm | Dm | Dm | C | C | Dm | Dm | C | Dm' },
  { id: 'entertainer', name: 'The Entertainer', by: 'Scott Joplin, 1902', src: 'from Joplin\'s piano rag',
    key: 0, minor: false, num: 4, den: 4, bpm: 84, mood: ['upbeat'], styles: ['boogaloo', 'deephouse', 'neosoul'],
    pick: 'D4:.25 D#4:.25',
    mel: j(EN, EN_2 + ' C5:1.5 D4:.25 D#4', 'E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.75 A4:.25 G4', 'F#4:.25 A4 C5 E5:.5 D5:.25 C5 A4 D5:1.5 D4:.25 D#4',
      EN, EN_2 + ' C5:1.5 C5:.25 D5', 'E5:.25 C5 D5 E5:.5 C5:.25 D5 C5 E5 C5 D5 E5:.5 C5:.25 D5 C5', EN_2 + ' C5:2'),
    ch: 'C:2 F:1 C:1 | C:1 G7:1 C:2 | C:2 F:1 C:1 | D7:2 G7:2 | C:2 F:1 C:1 | C:1 G7:1 C:2 | C:2 F:1 C:1 | C:1 G7:1 C:2' },
  { id: 'swanlake', name: 'Swan Lake theme', by: 'Pyotr Ilyich Tchaikovsky, 1876', src: 'the oboe theme from Tchaikovsky\'s ballet score',
    key: 11, minor: true, tr: 2, num: 4, den: 4, bpm: 72, mood: ['dark', 'dreamy'], styles: ['synthwave', 'triphop', 'dnb'],
    mel: j(SW_A, 'E5:1.5 A4:.5 C5:.5 A4 F4 C5 | A4:2.5 D5:.5 C5 B4', SW_A, 'E5:1.5 A4:.5 C5:.5 A4 F4 C5 | A4:3 A4:1',
      SW_B, 'B5:1.5 A5:.5 E5 C5 B4 A4', SW_B, 'Bb5:1.5 F5:.5 D5:1 F5:.5 Bb5 | B5:1.5 F#5:.5 B5:1.5 E5:.5',
      SW_A, 'E5:1.5 A4:.5 C5:.5 G#4 F4 C5 | A4:2.5 B4:.5 C5 D5', 'E5:2 A4:.5 B4 C5 D5 | E5:1.5 C5:.5 E5:1.5 A4:.5 | E5:1.5 A4:.5 C5:.5 G#4 F4 C5 | A4:4'),
    ch: 'Am | Am | F | Am | Am | Am | F | Am | G | Em | Dm:2 F:2 | Am | G | Em | Dm:2 F:2 | Bb | E7 | Am | Am | E7 | Am | Am | Am | E7 | Am' },
  { id: 'dansemacabre', name: 'Danse Macabre', by: 'Camille Saint-Saëns, 1874', src: 'the waltz from Saint-Saëns\'s tone poem, starting with the violin\'s famous tritone',
    key: 7, minor: true, tr: -2, num: 3, den: 4, bpm: 120, mood: ['dark'], styles: ['dub', 'triphop', 'trap'],
    mel: 'F5:.5 F5 F5 r B4 r | F5:.5 F5 F5 r B4 r | F5:.5 r B4 r F5 r | B4:.5 r F5 r E5 r | A5:.5 r A4 C5 A4 B4 | C5:1 B4:.5 C5 A4 C5 | B4:.5 A4 A4 C5 A4 B4 | C5:1 B4:.5 C5 A4 C5 | Bb4:.5 r Bb4 D5 Bb4 C5 | D5:1 C5:.5 D5 Bb4 D5 | C5:.5 Bb4 Bb4 D5 Bb4 C5 | D5:.5 r Bb4 D5 C5 Bb4 | A5:.5 r:1.5 E4:1 | A4:2 A4:1 | G4:2 G4:1 | F#4:2 F#4:1 | F4:2 F4:1 | E4:1 F#4 A4 | G#4 F#4 E4 | F#4:2 F#4:1 | G#4:1 r E4 | A4:2 A4:1 | G4:2 G4:1 | F#4:2 F#4:1 | F4:2 F4:1 | E4:1 A4 C5 | B4 G#4 E4 | G#4:2 F#4:1',
    ch: 'Bm7b5 | Bm7b5 | Bm7b5 | E7 | Am | Am | Am | Am | Bb | Bb | Bb | Bb | Am | Am | Am7 | D7 | Dm | D7 | E7 | D7 | E7 | Am | Am7 | D7 | Dm | Am | E7 | E7' },
  { id: 'canon', name: 'Canon in D', by: 'Johann Pachelbel, around 1690', src: 'the violin lines from Pachelbel\'s Canon over its famous ground bass',
    key: 2, minor: false, num: 4, den: 4, bpm: 62, mood: ['dreamy', 'upbeat'], styles: ['deephouse', 'lofi', 'synthwave'],
    mel: 'F#5:2 E5:2 | D5:2 C#5:2 | B4:2 A4:2 | B4:2 C#5:2 | D5:2 C#5:2 | B4:2 A4:2 | G4:2 F#4:2 | G4:2 E4:2 | D4:1 F#4 A4 G4 | F#4 D4 F#4 E4 | D4 B3 D4 A4 | G4 B4 A4 G4 | D5:.5 C#5 D5 D4 C#4 A4 E4 F#4 | D4 D5 C#5 B4 C#5 F#4 A4 B4 | G4 F#4 E4 G4 F#4 E4 D4 C#5 | B4 A4 G4 F#4 E4 G4 F#4 E4',
    ch: Array(4).fill('D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2').join(' | ') },
  { id: 'bumblebee', name: 'Flight of the Bumblebee', by: 'Nikolai Rimsky-Korsakov, 1900', src: 'the buzzing violin line from Rimsky-Korsakov\'s opera The Tale of Tsar Saltan',
    key: 9, minor: true, num: 4, den: 4, bpm: 150, mood: ['upbeat'], styles: ['jungle', 'slapfunk', 'surf'],
    mel: j('E6:.25 D#6 D6 C#6 D6 C#6 C6 B5 C6 B5 A#5 A5 G#5 G5 F#5 F5', 'E5:.25 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 A#4 A4 G#4 G4 F#4 F4',
      'E4:.25 F4 E4 D#4 E4 F4 E4 D#4 E4 F4 E4 D#4 E4 F4 E4 D#4', BB_T + ' A4 A#4 A4 G#4 G4 C5 B4 A#4', BB_T + ' A4 A#4 B4 C5 C#5 D5 D#5 E5',
      'D5:.25 D#5 D5 C#5 D5 D#5 D5 C#5 D5 D#5 D5 C#5 C5 F5 E5 D#5', 'D5:.25 D#5 D5 C#5 C5 F5 E5 D#5 D5 C#5 C5 B4 A#4 A4 G#4 G4', 'A4:1 r:1 A3:1 r:1'),
    ch: 'E7 | E7 | E7 | Am | Am:2 E7:2 | Dm | Dm:2 E7:2 | Am' },
  { id: 'saints', name: 'When the Saints Go Marching In', by: 'Traditional spiritual', src: 'the traditional tune',
    key: 7, minor: false, num: 4, den: 4, bpm: 112, mood: ['upbeat'], styles: ['afrobeat', 'dub', 'gospelhouse'],
    pick: 'G4:1 B4 C5',
    mel: 'D5:4 | -:1 G4 B4 C5 | D5:4 | -:1 G4 B4 C5 | D5:2 B4 | G4:2 B4 | A4:4 | -:2 B4:1 A4 | G4:3 G4:1 | B4:2 D5 | D5:1 C5:3 | -:2 B4:1 C5 | D5:2 B4 | G4:2 A4 | G4:4 | -:1 r:3',
    ch: 'G | G | G | G | G | G | A7 | D7 | G | G7 | C | Cm | G | A7:2 D7:2 | G | G' },
  { id: 'moonlight', name: 'Moonlight Sonata, first movement', by: 'Ludwig van Beethoven, 1801', src: 'the top line from Beethoven\'s piano score',
    key: 1, minor: true, num: 4, den: 4, bpm: 56, mood: ['dark', 'chill'], styles: ['trap', 'triphop', 'ambientdnb'],
    mel: 'r:3 G#4:.75 G#4:.25 | G#4:3 G#4:.75 G#4:.25 | G#4:2 A4:2 | G#4:2 F#4:1 B4:1 | E4:1 r:3 | r:3 G4:.75 G4:.25 | G4:3 G4:.75 G4:.25 | G4:3 F#4:1 | F#4:2 G4:1 E4:1 | F#4:2 F#4:2 | B3:1 r:2 B4:1 | C5:3 A#4:1 | B4:3 B4:1 | C5:3 A#4:1 | B4:2 B4:2',
    ch: 'C#m | G#7 | C#m:2 F#m:2 | B7 | E | Em | G | C:1 Em:1 F#7:2 | B7:2 Em:2 | B7 | B7 | B7 | B7 | B7 | B7' },
  { id: 'habanera', name: 'Habanera from Carmen', by: 'Georges Bizet, 1875', src: 'the aria tune from Bizet\'s opera score (the tune only, no words)',
    key: 2, minor: true, tr: 5, num: 4, den: 4, bpm: 100, mood: ['dark', 'upbeat'], styles: ['buleria', 'reggaeton', 'dub'],
    mel: 'r:2 A5:1 G#5 | G5:.6667 G5:.6667 G5:.6666 F#5:1 F5 | E5:1 E5:.5 E5 D#5:1 D5 | C5:.3333 D5:.3333 C5:.3334 B4:.5 C5 D5:1 C5 | B4:2 A5:1 G#5 | G5:.6667 G5:.6667 G5:.6666 F#5:1 F5 | E5:1 E5:.5 E5 D#5:1 D5 | C5:.3333 D5:.3333 C5:.3334 B4:.5 C5 D5:1 C5 | B4:2 C5:.5 B4 G#4:1 | A4:4',
    ch: 'Am | Am | E7 | Am | E7 | Am | E7 | Am | E7 | Am' },
  { id: 'air', name: 'Air on the G String', by: 'Johann Sebastian Bach, around 1730', src: 'the violin line from the Air of Bach\'s Orchestral Suite No. 3',
    key: 2, minor: false, num: 4, den: 4, bpm: 60, mood: ['chill', 'dreamy'], styles: ['neosoul', 'lofi', 'deephouse'],
    mel: j(AIR, AIR), ch: j(AIR_CH, AIR_CH) },
  { id: 'williamtell', name: 'William Tell Overture, finale', by: 'Gioachino Rossini, 1829', src: 'the galop from Rossini\'s overture',
    key: 4, minor: false, tr: 4, num: 4, den: 4, bpm: 150, mood: ['upbeat'], styles: ['surf', 'jungle', 'boogaloo'],
    pick: 'G4:.5 G4:.5',
    mel: j(TL_A, 'C5:1 E5 C5 E5:.5 E5', TL_M, TL_A, 'C5:1 E5 C5:2'),
    ch: 'C | C | C | G7 | C | C | G7 | C | Am | Am | Am:2 E7:2 | Am | Am | Am | Am:2 D7:2 | G | C | C | C | G7 | C | C | G7 | C' },
  { id: 'clairdelune', name: 'Clair de Lune', by: 'Claude Debussy, 1905', src: 'the opening of Debussy\'s piano piece',
    key: 1, minor: false, num: 9, den: 8, bpm: 60, mood: ['dreamy', 'chill'], styles: ['ambientdnb', 'lofi', 'neosoul'],
    mel: 'r:.5 Ab5:4 | F5:.5 Eb5 F5 Eb5:3 | A5:4.5 | Eb5:.5 Db5 Eb5 Db5:.75 F5:1.5 Db5:.75 | Ab5:4.5 | Db5:.5 C5 Db5 C5:3 | Gb5:4.5 | C5:.5 Bb4 C5 Bb4 Eb5 Bb4 Ab4:1.5',
    ch: 'Dbmaj7 | Dbmaj7 | Gbm | Db | Dbmaj7 | Bbm7 | Ebm7 | Ab7' },
  { id: 'swinglow', name: 'Swing Low, Sweet Chariot', by: 'Traditional spiritual', src: 'the traditional spiritual melody',
    key: 7, minor: false, num: 4, den: 4, bpm: 84, mood: ['chill', 'upbeat'], styles: ['gospelhouse', 'neosoul', 'dub'],
    mel: j(SL_C, SL_V, SL_C),
    ch: 'G | G | G | D7 | G | G | Em:2 A7:1 D7:1 | G | G | G | A7:2 D7:2 | G | D7 | G | C:2 D7:2 | G:2 A7:1 D7:1 | G | G | G | D7 | G | G | Em:2 A7:1 D7:1 | G' },
  { id: 'romance', name: 'Romance d\'Amour', by: 'Anonymous Spanish guitar piece, 1800s', src: 'the minor first half of the anonymous guitar Romance, as in the old guitar books',
    key: 4, minor: true, num: 3, den: 4, bpm: 90, mood: ['dreamy', 'dark'], styles: ['bossa78', 'trip78', 'buleria', 'psych'],
    mel: j(RD, RD), ch: j(RD_CH, RD_CH) },
  { id: 'furelise', name: 'Für Elise', by: 'Ludwig van Beethoven, 1810', src: 'from Beethoven\'s piano piece, the A minor theme and its middle phrase',
    key: 9, minor: true, num: 6, den: 8, bpm: 72, mood: ['dreamy', 'dark'], styles: ['afro128', 'psych54', 'bossa', 'psych'], pick: 'E5:.25 D#5:.25',
    mel: j(FE_1, FE_2, FE_1, FE_4, FE_1, FE_2, FE_1, FE_8, 'E5:.75 G4:.25 F5 E5 D5:.75 F4:.25 E5 D5', 'C5:.75 E4:.25 D5 C5 B4:.5 r:.25 E4:.25 E5 D#5', FE_1, FE_2, FE_1, 'B4:.5 r:.25 E4:.25 C5 B4 A4:1.5'),
    ch: 'Am | E:1.5 Am:1.5 | Am | E:1.5 Am:1.5 | Am | E:1.5 Am:1.5 | Am | E:1.5 Am:1.5 | C:1.5 G:1.5 | Am:1.5 E:1.5 | Am | E:1.5 Am:1.5 | Am | E:1.5 Am:1.5' },
  { id: 'toccata', name: 'Toccata and Fugue in D minor', by: 'Johann Sebastian Bach, early 1700s', src: 'the opening of Bach\'s organ Toccata, BWV 565',
    key: 2, minor: true, num: 4, den: 4, bpm: 80, mood: ['dark'], styles: ['psych', 'dub', 'synthwave'],
    mel: j(TF_A, TF_R, TF_R2, TF_A), ch: 'Dm | A7:1 Dm:3 | Dm | Dm | Dm | Gm:2 A7:2 | Dm | Gm:2 A7:2 | Dm | A7:1 Dm:3 | Dm | Dm' },
  { id: 'bourree', name: 'Bourrée in E minor', by: 'Johann Sebastian Bach, around 1710', src: 'the Bourrée from Bach\'s lute suite, BWV 996',
    key: 4, minor: true, num: 4, den: 4, bpm: 96, mood: ['upbeat', 'dark'], styles: ['slapfunk', 'dnb', 'afrobeat'], pick: 'E5:.5 F#5:.5',
    mel: j(BR_1, BR_3, BR_1, 'B4:1 A4:.5 G4 F#4:1.5 G4:.5 | G4:4', BR_1, BR_3, BR_1, 'D#5:1 E5:.5 F#5 G5:1 F#5:.5 E5 | E5:4'),
    ch: 'Em:2 B7:2 | B7:2 Em:2 | G:2 D:2 | Em | Em:2 B7:2 | B7:2 Em:2 | G:2 D7:2 | G | Em:2 B7:2 | B7:2 Em:2 | G:2 D:2 | Em | Em:2 B7:2 | B7:2 Em:2 | B7:2 Em:2 | Em' },
  { id: 'oldjoe', name: 'Old Joe Clark', by: 'Traditional American fiddle tune', src: 'the traditional fiddle tune, in its old Mixolydian mode',
    key: 9, minor: false, scale: 'mixo', num: 4, den: 4, bpm: 100, mood: ['upbeat'], styles: ['surf', 'boogaloo', 'gospelhouse'],
    mel: j(OJ_A, OJ_B), ch: 'A | A | A | A | A | A | A:2 G:2 | A | A | A | A | G | A | A | A:2 G:2 | A' },
];

// ---------- the styles. Drum patterns are one bar per string: X loud, x normal, o soft, g ghost, . rest.
// Bass: R root, O octave, 5 fifth, 3 third, 7 seventh, n a scale step from the last note, a a step into the
// next chord, x a dead note, - hold, . rest. Chords: X long, x short, - hold, . rest; o is one arpeggio note.
const KIT = {
  studio: { kick: ['st_kick', 'kick'], snare: ['st_snare', 'snare'], ghost: ['ghost', 'st_snare'], hat: ['st_chh', 'chh'], open: ['st_ohh', 'ohh'], ride: ['st_ride', 'ride'], crash: ['st_crash', 'crash'], tom: ['st_tomhi', 'tom'], rim: ['st_xstick', 'stick'] },
  room: { kick: ['rm_kick', 'kick'], snare: ['rm_snare', 'snare'], ghost: ['ghost', 'rm_snare'], hat: ['rm_chh', 'chh'], open: ['rm_ohh', 'ohh'], ride: ['rm_ride', 'ride'], crash: ['rm_crash', 'crash'], tom: ['rm_tomlo', 'tom'], rim: ['rm_xstick', 'stick'] },
  lofi: { kick: ['lf_kick', 'kick'], snare: ['lf_snare', 'snare'], ghost: ['lf_snare', 'ghost'], hat: ['lf_chh', 'chh'], open: ['lf_ohh', 'ohh'], rim: ['lf_xstick', 'stick'], ride: ['lf_ride', 'ride'], crash: ['lf_crash', 'crash'] },
  trap: { kick: ['808_kick', '808_punch', 'kick'], snare: ['trap_snare', '808_snare', 'snare'], clap: ['808_clap', 'clap'], hat: ['808_chh', 'chh'], open: ['808_ohh', 'ohh'], rim: ['808_rim', 'rim'], crash: ['808_cym', 'crash'] },
  house: { kick: ['house_kick', '909_kick', 'kick'], clap: ['909_clap', 'clap'], hat: ['909_chh', 'chh'], open: ['909_ohh', 'ohh'], shaker: ['shaker_syn', 'shaker'], ride: ['909_ride', 'ride'], tamb: ['tamb', 'shaker'], crash: ['909_crash', 'crash'] },
  indie: { kick: ['sw_kick', 'kick'], snare: ['sw_snare', 'snare'], ghost: ['sw_snare', 'ghost'], hat: ['sw_chh', 'chh'], open: ['sw_ohh', 'ohh'], ride: ['sw_ride', 'ride'], crash: ['sw_crash', 'crash'], tom: ['sw_tomlo', 'tom'], rim: ['sw_rim', 'stick'], tamb: ['tamb', 'shaker'] },
  synth: { kick: ['909_kick', '808_kick', 'kick'], snare: ['808_snare', '909_snare', 'snare'], clap: ['808_clap', 'clap'], hat: ['808_chh', 'chh'], open: ['808_ohh', 'ohh'], tom: ['808_tomlo', 'tom'], crash: ['808_cym', 'crash'] },
};
const perc = (k, x) => Object.assign({}, KIT[k], x);
const PSYFX = { piano: { sc: .5, rev: .5, flt: -.3 }, lead: { dly: .35, dt: .75, fb: .42, rev: .35, flt: -.3 }, drums: { cmp: .8, flt: -.2, rev: .12 }, bass: { cmp: .6, flt: -.35 } };
const PADROLES = ['hat', 'shaker', 'ride', 'open', 'conga', 'rim'];

const STYLES = [
  { id: 'dnb', name: 'Liquid drum and bass', short: 'Liquid DnB', genre: 'dnb', bpm: [170, 174], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.studio,
    drums: [{ kick: 'X.........X.....', snare: '....X.......X...', ghost: '.......g.g....g.', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X.X.......X.....', snare: '....X.......X...', ghost: '..g....g......g.', hat: 'x.xox.x.x.xox.x.', open: '..............x.' },
      { kick: 'X.........X..X..', snare: '....X.......X...', ghost: '.g.....g.g......', ride: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X.........X.....', snare: '....X.....g.XgXg' },
    bass: { snd: ['sub', 'bass808'], pats: [['R---------R-----', '----------5---a-'], ['R-------------R-', '------5---R---a-'], ['R---------R-----', 'O-----5---R-----']], vol: 1 },
    harm: { snd: ['warmpad', 'breathpad', 'shimmer'], mode: 'pad', color: '9th', vol: .5 },
    mel: { snd: ['rhodessoft', 'rhodes'], lo: 62, hi: 86, vol: .85 }, tex: { id: ['tx_rain', 'tx_air'], every: 8, v: .4 }, riser: 'fx_riser4', rev: .35,
    why: 'Liquid drum and bass at {bpm} bpm: a rolling two-step break with soft ghost snares, a deep sub on the roots and airy pads holding the chords. The tune floats over it at half speed on Rhodes, so the drums feel fast while the melody stays calm.' },
  { id: 'ambientdnb', name: 'Ambient drum and bass', short: 'Ambient DnB', genre: 'dnb', bpm: [166, 172], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.studio, half: true,
    drums: [{ kick: 'X.........X.....', snare: '....X.......X...', hat: '..o...o...o...o.' },
      { kick: 'X.......X.X.....', snare: '....X.......X...', ride: 'x...x...x...x...', ghost: '.........g......' },
      { kick: 'X.........X.....', snare: '....X.......X..g', hat: 'o.o.o.o.o.o.o.o.' }],
    fill: { kick: 'X.........X.....', snare: '....X.......XgXg' },
    bass: { snd: ['sub', 'bass808'], pats: [['R---------------', '--------5-------'], ['R-------R-------', 'R-------5-------']], vol: .95 },
    harm: { snd: ['spacebed', 'glasspad', 'shimmer'], mode: 'pad', color: '9th', vol: .5 },
    mel: { snd: ['fmbell', 'vibsoft', 'celesta'], lo: 64, hi: 88, vol: .7 }, tex: { id: ['tx_ocean', 'tx_air'], every: 8, v: .45 }, riser: 'fx_swell', rev: .5,
    why: 'Ambient drum and bass at {bpm} bpm: a light, airy break, a sub that barely moves and a wide pad bed, with the tune on bells at half speed. Most of it is space, so the melody can breathe.' },
  { id: 'jungle', name: 'Jungle', short: 'Jungle', genre: 'dnb', bpm: [168, 176], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.studio,
    drums: [{ kick: 'X.X.......XX....', snare: '....X..X.X..X..X', ghost: '.......g......g.', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.X.......X.....', snare: '....X.g..g..X.g.', ghost: '..g....g....g..g', ride: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X..X......X..X..', snare: '....X.......X..X', ghost: '.g.g..g..g....g.', hat: 'xoxoxoxoxoxoxoxo' }],
    fill: { kick: 'X.....X.........', snare: 'X.gXg.XgX.gXgXgX' },
    bass: { snd: ['reese', 'wobble'], pats: [['R-------R-------', 'R---------R---a-'], ['R---------------', 'O-------5-------']], vol: .9 },
    harm: { snd: ['chordstab', 'strings'], mode: 'comp', pats: [['X-----------....', '........X-------'], ['X---------------', '----------------']], color: '7th', vol: .5 },
    mel: { snd: ['sawlead', 'brightlead'], lo: 64, hi: 91, vol: .7 }, crash: 'fx_impact', rev: .25,
    why: 'Jungle at {bpm} bpm: chopped-up breakbeats with snares jumping all over the bar, a grinding Reese bass under the roots and stabbed chords. The tune rides on top on a saw lead.' },
  { id: 'lofi', name: 'Lo-fi hip hop', short: 'Lo-fi', genre: 'hiphop', bpm: [78, 88], num: 4, den: 4, group: [2, 2], spb: 4, feel: .65, swing: .6, kit: KIT.lofi,
    drums: [{ kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.....X...X..X..', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x...', rim: '..............g.' },
      { kick: 'X..X......X.....', snare: '....X......gX...', hat: 'x.o.x.o.x.o.x.o.' }],
    fill: { kick: 'X......X..X.....', snare: '....X......gX.g.' },
    bass: { snd: ['ebassdark', 'bass'], pats: [['R-----.R--...5--', 'R-----....5-R---'], ['R-------..R---..', '5-------R----a--']], vol: .85 },
    harm: { snd: ['rhodesdark', 'rhodessoft', 'felt'], mode: 'comp', pats: [['X-------...X----', '--------X-------'], ['X---------------', '..........X-----']], color: '9th', vol: .65 },
    mel: { snd: ['felt', 'rhodessoft', 'vibsoft'], lo: 60, hi: 84, vol: .85 }, tex: { id: ['tx_vinyl', 'tx_tape'], every: 4, v: .5 }, rev: .3,
    why: 'Lo-fi hip hop at {bpm} bpm: lazy, swung drums, dusty Rhodes chords with ninths on top, a round soft bass and vinyl crackle underneath. The tune sits on a soft piano so it feels like a memory.' },
  { id: 'trap', name: 'Slow heavy trap', short: 'Trap', genre: 'hiphop', bpm: [136, 144], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.trap, half: true,
    drums: [{ kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X......X..X.....', snare: '........X.......', hat: 'x.x.x.xxx.x.x.x.', open: '..............x.' },
      { kick: 'X.........X..X..', snare: '........X.......', clap: '........X.......', hat: 'x.x.x.x.x.xxxxx.' }],
    fill: { kick: 'X.........X.....', snare: '........X...X.XX', hat: 'xxxxxxxxxxxxxxxx' },
    bass: { snd: ['bass808', 'sub'], pats: [['R---------R-----', 'R-------------..'], ['R-------...R----', 'R-----------R-..']], vol: 1, lo: 26, hi: 43 },
    harm: { snd: ['choir', 'slowstrings', 'darkdrone'], mode: 'pad', color: 'triad', vol: .45 },
    mel: { snd: ['grand', 'piano'], lo: 60, hi: 84, vol: .85 }, crash: 'fx_impact', rev: .3,
    why: 'Slow, heavy trap at {bpm} bpm with a half-time feel: the snare lands on beat 3, the hats tick in eighths with little rolls, and a long 808 booms on every chord. Dark choir pads hold the harmony and the tune stays on piano.' },
  { id: 'triphop', name: 'Trip-hop', short: 'Trip-hop', genre: 'hiphop', bpm: [84, 92], num: 4, den: 4, group: [2, 2], spb: 4, swing: .55, kit: KIT.room,
    drums: [{ kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.....XX..X.....', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.', ghost: '...........g....' },
      { kick: 'X......X.X......', snare: '....X.......X...', ride: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X......X..X.....', snare: '....X.......X.gX' },
    bass: { snd: ['ebassdark', 'sub'], pats: [['R-------..R-----', 'R-------5-------'], ['R-----..R-------', 'R---------5-----']], vol: .9 },
    harm: { snd: ['strings', 'tapepad', 'darkdrone'], mode: 'pad', color: 'triad', vol: .45 },
    mel: { snd: ['violin', 'harmon', 'melodica'], lo: 60, hi: 86, vol: .75 }, tex: { id: ['tx_vinyl', 'tx_tape'], every: 4, v: .45 }, rev: .45,
    why: 'Trip-hop at {bpm} bpm: a slow, heavy break, a dark bass that hangs on each root, strings holding the chords and dusty vinyl underneath. The tune sings over the top like a film score.' },
  { id: 'slapfunk', name: 'Funk with slap bass', short: 'Slap funk', genre: 'funk', bpm: [100, 108], num: 4, den: 4, group: [2, 2], spb: 4, feel: .65, swing: .52, kit: KIT.indie,
    drums: [{ kick: 'X..X..X...X..X..', snare: '....X......g.gX.', ghost: '.g.....g........', hat: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X.X...X..X......', snare: '....X..g....X...', ghost: '..g......g...g..', hat: 'xoxoxoxoxoxoxox.', open: '..............x.' },
      { kick: 'X..X.X....X..X..', snare: '....X.......X...', ghost: '.g..g..g.g......', hat: 'x.xox.xox.xox.xo' }],
    fill: { kick: 'X..X..X...X.....', snare: '....X.......XgXX' },
    bass: null,
    harm: { snd: ['gtrmute', 'wurli'], mode: 'comp', pats: [['..x.x..x..x.x..x', '..x.x..x..x...x.'], ['.x..x.x..x..x.x.', '.x..x.x..x..xx..']], color: '9th', vol: .6 },
    stabs: { snd: ['wurli', 'rhodes'], pats: [['x.....x.........', '................'], ['........x.x.....', '................']], vol: .55 },
    mel: { snd: ['ebass', 'ebassst'], lo: 35, hi: 60, vol: 1, on: 'bass' }, rev: .15,
    why: 'Funk at {bpm} bpm with the tune itself played on punchy electric bass, short and hard like slap. A clav chops the chords between the beats, trumpet stabs punch the gaps and the drums keep busy sixteenths.' },
  { id: 'boogaloo', name: 'Funk boogaloo', short: 'Boogaloo', genre: 'funk', bpm: [108, 116], num: 4, den: 4, group: [2, 2], spb: 4, feel: .65, swing: .56, kit: perc('studio', { tamb: ['tamb', 'shaker'], cowbell: ['cowbell'] }),
    drums: [{ kick: 'X..X..X...X.....', snare: '....X.......X...', ghost: '..g....g.g....g.', hat: 'x.x.x.x.x.x.x.x.', tamb: '....x.......x...' },
      { kick: 'X.....X.X..X....', snare: '....X..g....X...', ghost: '.g........g.....', hat: 'xxxxxxxxxxxxxxxx', tamb: '....x.......x...' },
      { kick: 'X..X..X...X..X..', snare: '....X.......X..g', hat: 'x.x.x.x.x.x.x.x.', cowbell: 'x...x...x...x...' }],
    fill: { kick: 'X..X..X.........', snare: '....X.....gXgXgX' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R..O.R.5..R..7.R', 'R.xR..O.5..R.7O.'], ['R...O.R.5..7.R..', 'R..x.O.R5.7..OR.']], vol: .9 },
    harm: { snd: ['wurli', 'rhodes'], mode: 'comp', pats: [['..x...x...x...x.', '..x...x...x.x...'], ['X--.x..x.X--.x..', 'X--.x..x.X------']], color: '7th', vol: .55 },
    mel: { snd: ['tenor', 'sax', 'trumpet'], lo: 56, hi: 80, vol: .8 }, rev: .2,
    why: 'Funk boogaloo at {bpm} bpm: a strutting backbeat with tambourine, a bouncing electric bass that jumps between root, octave and fifth, and a soul organ chopping the offbeats. The tune is on tenor sax.' },
  { id: 'neosoul', name: 'Neo-soul', short: 'Neo-soul', genre: 'funk', bpm: [76, 86], num: 4, den: 4, group: [2, 2], spb: 4, feel: .65, swing: .62, kit: KIT.lofi,
    drums: [{ kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X.....X...X..X..', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x...', rim: '..........g.....' },
      { kick: 'X..X......X.....', snare: '....X......gX...', hat: 'x.o.x.o.x.o.x.o.' }],
    fill: { kick: 'X......X..X.....', snare: '....X......gX.gg' },
    bass: { snd: ['ebassdark', 'ebass'], pats: [['R-----.R--...5--', 'R-------..R---a-'], ['R-------..R-5-..', 'R-----5---R---a-']], vol: .85 },
    harm: { snd: ['rhodes', 'rhodessoft'], mode: 'comp', pats: [['X-------...X----', 'X-----..X-----..'], ['X---------------', '..........X-----']], color: '9th', vol: .65 },
    mel: { snd: ['saxsoft', 'sax', 'vibsoft'], lo: 58, hi: 82, vol: .75 }, rev: .3,
    why: 'Neo-soul at {bpm} bpm: lazy drums that lean back behind the beat, lush Rhodes chords with ninths, and a warm bass that slides into each change. The tune is on a soft alto sax.' },
  { id: 'bossa', name: 'Bossa nova', short: 'Bossa', genre: 'latin', bpm: [124, 134], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: perc('studio', { shaker: ['shaker', 'cabasa'] }),
    drums: [{ kick: 'X..X....X..X....', rim: 'x..x..x...x..x..', shaker: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X..X....X..X....', rim: '..x..x...x..x...', shaker: 'xoxoxoxoxoxoxoxo' }],
    fill: { kick: 'X..X....X.......', rim: 'x..x..x...x.x.x.' },
    bass: { snd: ['dbpizz', 'acbass'], pats: [['R-----5-R-----5-', 'R-----5---R---5-'], ['R-----5-O-----5-', 'R-----5-R-----a-']], vol: .9 },
    harm: { snd: ['jazzgtr', 'gtrchorus'], mode: 'comp', pats: [['x..x..x...x..x..', '..x..x...x..x...'], ['x.x..x.x..x..x..', 'x.x..x.x..x.....']], color: '7th', vol: .6 },
    mel: { snd: ['flute', 'saxsoft'], lo: 62, hi: 86, vol: .75 }, rev: .25,
    why: 'Bossa nova at {bpm} bpm: a soft rim click in the two-bar bossa pattern, a shaker, double bass on root and fifth, and nylon-style guitar chords with sevenths pushing just ahead of the beat. The tune is on flute.' },
  { id: 'reggaeton', name: 'Reggaeton', short: 'Reggaeton', genre: 'latin', bpm: [92, 98], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.trap,
    drums: [{ kick: 'X...X...X...X...', snare: '...x..x....x..x.', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X...X...X...X...', snare: '...x..x....x..x.', rim: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X...X...X...X...', snare: '...x..x...xxxxxx' },
    bass: { snd: ['bass808', 'sub'], pats: [['R--R----R--R----', 'R--R----R--R----'], ['R-------R-------', 'R--R----R-------']], vol: .95, lo: 28, hi: 45 },
    harm: { snd: ['pluck', 'marimba', 'polysynth'], mode: 'comp', pats: [['x..x..x.x..x..x.', 'x..x..x.x..x..x.'], ['X-------X-------', 'X-------X-------']], color: 'triad', vol: .5 },
    mel: { snd: ['brightlead', 'violin', 'sawlead'], lo: 62, hi: 86, vol: .7 }, crash: 'fx_impact', rev: .2,
    why: 'Reggaeton at {bpm} bpm: the dembow beat (kick on every beat, snare on the "and" of 2 and 4), a booming 808 on the roots and plucked chords in the same bouncing rhythm. The tune sits on a bright lead.' },
  { id: 'afrobeat', name: 'Afrobeat', short: 'Afrobeat', genre: 'latin', bpm: [108, 116], num: 4, den: 4, group: [2, 2], spb: 4, swing: .52, kit: perc('studio', { shaker: ['shaker'], cowbell: ['cowbell', 'agogo'], conga: ['conga', 'congamute'] }),
    drums: [{ kick: 'X.....X...X.....', snare: '....X.......X...', ghost: '..g..g.g......g.', hat: 'xoxoxoxoxoxoxoxo', cowbell: 'x..x..x...x.x...', conga: '..x.x.....x.x.x.' },
      { kick: 'X..X......X..X..', snare: '....X.......X...', ghost: '.g......g.g.....', shaker: 'x.x.x.x.x.x.x.x.', cowbell: 'x..x..x...x.x...', conga: '..x.x..x..x.x...' }],
    fill: { kick: 'X.....X.........', snare: '....X.......XgXg', conga: 'x.x.x.x.x.x.x.x.' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R..R..5.O..R.5..', 'R.R...5.R..O.5..'], ['R.....R.5..R..O.', 'R..5..R.O..5.R..']], vol: .9 },
    harm: { snd: ['gtrmute', 'gtrchorus'], mode: 'comp', pats: [['.x.x.x.x.x.x.x.x', '.x.x.x.x.x.x.x.x'], ['x.xx.x.xx.x.xx.x', 'x.xx.x.xx.x.xx.x']], color: '7th', vol: .45 },
    mel: { snd: ['trumpet', 'tenor', 'sax'], lo: 58, hi: 82, vol: .8 }, rev: .2,
    why: 'Afrobeat at {bpm} bpm: a busy kit with a cowbell pattern and congas weaving around it, a bass that loops a short riff on each chord, and a muted guitar scratching sixteenths. The tune is on horns.' },
  { id: 'dub', name: 'Dub reggae', short: 'Dub', genre: 'latin', bpm: [70, 78], num: 4, den: 4, group: [2, 2], spb: 4, swing: .55, kit: KIT.room,
    drums: [{ kick: '........X.......', rim: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: '........X.......', snare: '........X.......', hat: 'x.xox.x.x.xox.x.', open: '..............x.' },
      { kick: '........X.......', rim: '........X.....g.', hat: 'x.o.x.o.x.o.x.o.' }],
    fill: { kick: '........X.......', snare: '........X...XgXg' },
    bass: { snd: ['ebassdark', 'sub'], pats: [['R-----..R-5-....', 'O---5---R-------'], ['R---..R-5---..R-', 'R---..O-5---R---']], vol: 1 },
    harm: { snd: ['gtrmute', 'wurli'], mode: 'comp', pats: [['..x...x...x...x.', '..x...x...x...x.']], color: 'triad', vol: .45 },
    mel: { snd: ['harmonica', 'melodica'], lo: 60, hi: 84, vol: .75 }, rev: .55,
    why: 'Dub reggae at {bpm} bpm: the one-drop beat (kick and rim together on beat 3), a deep bass carrying the weight, organ skanks on the offbeats and lots of reverb. The tune is on melodica, the classic dub sound.' },
  { id: 'deephouse', name: 'Deep house', short: 'Deep house', genre: 'house', bpm: [120, 124], num: 4, den: 4, group: [2, 2], spb: 4, swing: .52, kit: KIT.house, build: true,
    drums: [{ kick: 'X...X...X...X...', clap: '....x.......x...', open: '..x...x...x...x.', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X...X...X...X...', clap: '....x.......x...', open: '..x...x...x...x.', shaker: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X...X...X...X...', clap: '....x.......x..o', hat: '.xx..xx..xx..xx.', open: '..x...x...x...x.' }],
    fill: { kick: 'X...X...X...X...', clap: '....x.......xxxx' },
    bass: { snd: ['housebass', 'moogbass'], pats: [['..R-..O-..R-..5-', '..R-..O-..R-.a--'], ['R-..R..O..R-..5.', 'R-..R..O..5-..R.']], vol: .9 },
    harm: { snd: ['rhodes', 'wurli', 'chordstab'], mode: 'comp', pats: [['x..x..x.........', '..x..x....x.....'], ['..x...x...x...x.', '..x...x...x.x...']], color: '9th', vol: .55 },
    mel: { snd: ['rhodes', 'vibsoft', 'pluck'], lo: 62, hi: 86, vol: .75 }, riser: 'fx_riser4', rev: .3,
    why: 'Deep house at {bpm} bpm that builds: the first part is kick and hats, then claps and the full groove arrive. Jazzy chord stabs with ninths, an offbeat bass that never fights the kick, and the tune on Rhodes.' },
  { id: 'gospelhouse', name: 'Gospel house', short: 'Gospel house', genre: 'house', bpm: [122, 126], num: 4, den: 4, group: [2, 2], spb: 4, swing: .54, kit: KIT.house,
    drums: [{ kick: 'X...X...X...X...', clap: '....X.......X...', open: '..x...x...x...x.', tamb: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'xoxoxoxoxoxoxoxo', open: '..x...x...x...x.' }],
    fill: { kick: 'X...X...X...X...', clap: '....X.....x.XxXx' },
    bass: { snd: ['housebass', 'ebass'], pats: [['R-..R-.O..R-..5.', 'R-..R-.O..5-..R.'], ['..R-..R-..R-..5-', '..R-..O-..R-.a--']], vol: .9 },
    harm: { snd: ['gospel', 'b3full'], mode: 'comp', pats: [['X--.X--.x.X-..x.', 'X--.X--.x.X-....'], ['X-------X-------', 'X-----x.X-------']], color: '7th', vol: .5 },
    mel: { snd: ['grand', 'piano'], lo: 60, hi: 86, vol: .85 }, riser: 'fx_riser2', rev: .3,
    why: 'Gospel house at {bpm} bpm: four on the floor with big claps on 2 and 4 and a tambourine, a church organ shouting the chords, and a pumping bass. The tune is on grand piano.' },
  { id: 'synthwave', name: 'Dark synthwave', short: 'Synthwave', genre: 'house', bpm: [96, 106], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.synth,
    drums: [{ kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.......X.X.....', snare: '....X.......X...', clap: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X.......X.......', tom: '........x.x.x.x.', snare: '....X...........' },
    bass: { snd: ['moogbass', 'acid'], pats: [['R.R.R.R.R.R.R.R.', 'R.R.R.R.O.O.R.R.'], ['R.O.R.O.R.O.R.O.', 'R.O.R.O.5.O.R.O.']], vol: .85 },
    harm: { snd: ['polysynth', 'junopad', 'supersaw'], mode: 'pad', color: 'triad', vol: .45 },
    mel: { snd: ['sawlead', 'squarelead'], lo: 60, hi: 86, vol: .7 }, crash: 'crash', riser: 'fx_riser2', rev: .4,
    why: 'Dark synthwave at {bpm} bpm: a gated drum machine, a synth bass pulsing in eighths, and wide 80s poly synth chords. The tune is on a saw lead, like a night drive.' },
  { id: 'surf', name: 'Surf rock', short: 'Surf rock', genre: 'rock', bpm: [156, 168], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.room,
    drums: [{ kick: 'X.....X.X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.......X.X.....', snare: '....X.......X...', ride: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X.......X.......', tom: '........x.x.x.x.', snare: 'X.X.X.X.........' },
    bass: { snd: ['ebassst', 'ebass'], pats: [['R.R.5.5.O.O.5.5.', 'R.R.R.R.5.5.O.O.'], ['R.R.R.R.R.R.5.5.', 'R.R.R.R.O.O.5.5.']], vol: .85 },
    harm: { snd: ['gtrtrem', 'hofner'], mode: 'comp', pats: [['X-..x-..X-..x-..', 'X-..x-..X-..x-..'], ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.']], color: 'triad', vol: .5 },
    mel: { snd: ['gretsch', 'gtrdrive'], lo: 52, hi: 81, vol: .85 }, crash: 'crash', rev: .45,
    why: 'Surf rock at {bpm} bpm: a driving beat, a bass chugging eighths, a tremolo guitar on the chords, and the tune on a twangy hollowbody with plenty of reverb.' },
  { id: 'odd78', name: 'Folk rock in 7/8', short: '7/8', genre: 'rock', bpm: [264, 280], num: 7, den: 8, group: [2, 2, 3], spb: 2, swing: .5, kit: KIT.room,
    drums: [{ kick: 'X.....X..x....', snare: '....X.......X.', hat: 'x.x.x.x.x.x.x.' },
      { kick: 'X.....X.......', snare: '....X.......X.', hat: 'x.o.x.o.x.o.o.', ghost: '..........g...' }],
    fill: { kick: 'X.....X.......', snare: '....X...X.XgXX' },
    bass: { snd: ['ebass', 'ebassdark'], pats: [['R---O---5-R-5-', 'R---O---R-5---'], ['R-R-O-O-5-5-R-', 'R-R-O-O-5---a-']], vol: .9 },
    harm: { snd: ['hofner', 'gtrchorus'], mode: 'comp', pats: [['X---X---X-x-x-', 'X---X---X-----']], color: 'triad', vol: .5 },
    mel: { snd: ['harmonica', 'flute', 'violin'], lo: 60, hi: 86, vol: .8 }, crash: 'crash', rev: .25,
    why: 'Folk rock in 7/8, counted 2+2+3: each bar is one eighth shorter than normal, so the tune trips forward. The kick and snare mark the three groups, the bass lands on each group, and a driven guitar strums the chords. The tune is on fiddle.' },
  { id: 'odd54', name: 'Breakbeat in 5/4', short: '5/4', genre: 'rock', bpm: [132, 140], num: 5, den: 4, group: [3, 2], spb: 4, swing: .54, kit: KIT.studio,
    drums: [{ kick: 'X.....X.....X.......', snare: '........X.......X...', ghost: '...g.......g.....g..', hat: 'x.o.x.o.x.o.X.o.x.o.' },
      { kick: 'X.X...X.....X.x.....', snare: '........X.......X..g', ghost: '.....g.....g........', hat: 'x.xox.x.x.xoX.x.x.xo', open: '..............x.....' },
      { kick: 'X.....X..X..X.....X.', snare: '........X.......X...', ghost: '..g....g.......g....', ride: 'x.x.x.x.x.x.X.x.x.x.' }],
    fill: { kick: 'X.....X.....X.......', snare: '........X...XgXgXXXX' },
    bass: { snd: ['ebass', 'bass'], pats: [['R-----R---5-R---O-a-', 'R-----R---5-R-----a-'], ['R--R--5-----R--O--5-', 'R--R--5-----R-----a-']], vol: .9 },
    harm: { snd: ['rhodes', 'rhodessoft', 'vibsoft'], mode: 'comp', pats: [['X-----x-----X---x---', 'X-----x-----X-------'], ['..x...x...x...x...x.', '..x...x...x...x.....']], color: '9th', vol: .5 },
    mel: { snd: ['tenorst', 'tenor', 'sax'], lo: 60, hi: 86, vol: .8 }, crash: 'crash', rev: .25,
    why: 'Breakbeat in 5/4 at {bpm} bpm, counted 3+2: a tight break that kicks on 1 and 4 and cracks the snare on 3 and 5, a bass that jumps to each half of the bar and Rhodes stabs on top. The tune is cut to fit five beats, and its long notes are chopped into rhythm so it rides the odd bar.' },
  { id: 'odd98', name: 'Balkan brass in 9/8', short: '9/8', genre: 'rock', bpm: [270, 290], num: 9, den: 8, group: [2, 2, 2, 3], spb: 2, swing: .5, kit: perc('room', { tamb: ['tamb', 'shaker'] }),
    drums: [{ kick: 'X.......X.........', snare: '....X.......X.....', hat: 'x.x.x.x.x.x.X.x.x.', tamb: 'x.o.x.o.x.o.x.o.o.' },
      { kick: 'X.......X...x.....', snare: '....X.......X...g.', hat: 'x.x.x.x.x.x.X.xox.', open: '................x.' }],
    fill: { kick: 'X.......X.........', snare: '....X...X.X.XgXgXX' },
    bass: { snd: ['tuba', 'ebass', 'bass'], pats: [['R---5---R---5-----', 'R---5---O---5---a-'], ['R-R-5---R-R-5---a-', 'R---5-5-R---O-5-a-']], vol: .9 },
    harm: { snd: ['jazzgtr', 'gtrchorus', 'piano'], mode: 'comp', pats: [['X---x---X---x---x-', 'X---x---X---x-----']], color: 'triad', vol: .5 },
    mel: { snd: ['clarinet', 'trumpet', 'violin', 'sax'], lo: 60, hi: 86, vol: .85 }, crash: 'crash', rev: .25,
    why: 'Balkan brass in 9/8 at {bpm} bpm, counted 2+2+2+3: three quick steps and one long one in every bar, so the groove limps and then lunges. Kick and snare mark the groups, a tambourine rattles the eighths, a tuba walks root and fifth and the tune is on clarinet.' },
  { id: 'psych', name: 'Psychedelic synth pop', short: 'Psych', genre: 'house', bpm: [100, 108], num: 4, den: 4, group: [2, 2], spb: 4, swing: .54, kit: KIT.indie, orn: .2,
    drums: [{ kick: 'X.....x.X.....x.', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.oo', tamb: '....x.......x...' },
      { kick: 'X.....x.X..x....', snare: '....X.......X..g', hat: 'x.o.x.o.x.o.x.o.', open: '..............x.' },
      { kick: 'X.x...x.X.....x.', snare: '....X.......X...', ghost: '.......g......g.', hat: 'x.o.x.oox.o.x.o.' }],
    fill: { kick: 'X.....x.X.......', snare: '....X.......XgXX', tom: '........X.X.X...' },
    bass: { snd: ['ebassdark', 'synbass2', 'ebass'], pats: [['R-----O-R---5-a-', 'R-----O-n---5---'], ['R--.R--.R-5-O-a-', 'R--.R--.R-5-n---']], vol: .95 },
    harm: { snd: ['tapepad', 'strmachine', 'warmpad'], mode: 'pad', color: '9th', vol: .5 },
    mel: { snd: ['polysynth', 'monolead', 'sawlead'], lo: 62, hi: 86, vol: .62, chords: true }, riser: 'fx_riser4', rev: .35,
    fx: PSYFX, feel: .65,
    why: 'Psychedelic synth pop at {bpm} bpm, in the warm, woozy style of modern psych bands: dry, squashed drums, a round bass that walks between octaves, a wobbly tape pad holding ninth chords and pumping against the kick, and the tune itself played as stacked chords on a detuned poly synth through a dotted-eighth echo.' },
  { id: 'psych54', name: 'Psych pop in 5/4', short: '5/4 psych', genre: 'house', bpm: [96, 104], num: 5, den: 4, group: [3, 2], spb: 4, swing: .54, kit: KIT.indie, orn: .2, feel: .6, intro: 'keys',
    drums: [{ kick: 'X.....x.....X...x...', snare: '........X.......X...', hat: 'x.o.x.o.x.o.x.o.x.o.', tamb: '........x.......x...' },
      { kick: 'X..x..x.....X.x.....', snare: '........X.......X..g', hat: 'x.o.x.o.x.o.x.o.x...', open: '..................x.' }],
    fill: { kick: 'X.....x.....X.......', snare: '........X...XgXgXXXX', tom: '............X.X.X...' },
    bass: { snd: ['ebassdark', 'synbass2'], pats: [['R-----O-.-R-5---n-a-', 'R-----O-.-R-5-----a-'], ['R--.R-----5-O---5-a-', 'R--.R-----5-O-----a-']], vol: .85 },
    harm: { snd: ['tapepad', 'strmachine', 'warmpad'], mode: 'pad', color: '9th', vol: .5 },
    mel: { snd: ['polysynth', 'monolead'], lo: 62, hi: 86, vol: .6, chords: true }, rev: .35, fx: PSYFX,
    why: 'Psychedelic synth pop in 5/4 at {bpm} bpm, counted 3+2: a dry, squashed groove that kicks on 1 and 4, a tape pad breathing ninth chords against the kick, a round bass and the tune as stacked poly-synth chords through an echo.' },
  { id: 'afro128', name: 'Afro groove in 12/8', short: '12/8 Afro', genre: 'latin', bpm: [300, 320], num: 12, den: 8, group: [3, 3, 3, 3], spb: 2, swing: .5, orn: .3, feel: .6, intro: 'drums',
    kit: perc('indie', { cowbell: ['agogo', 'cowbell'], conga: ['conga', 'tumba'], shaker: ['shaker', 'cabasa'] }),
    drums: [{ kick: 'X.....x.....X.....x.....', snare: '......X...........X.....', cowbell: 'x...x...x.x...x...x...x.', conga: '....x.x.....x...x.x.....', shaker: 'x.o.o.x.o.o.x.o.o.x.o.o.' },
      { kick: 'X.....x...x.X.....x.....', snare: '......X.........g.X.....', cowbell: 'x...x...x.x...x...x...x.', conga: '..x.x.x...x.x...x.x.x...', shaker: 'x.o.o.x.o.o.x.o.o.x.o.o.', hat: '......x...........x.....' }],
    fill: { kick: 'X.....x.....X...........', snare: '......X.....X.X.X.XgXgXX' },
    bass: { snd: ['ebass', 'ebassdark'], pats: [['R-----5-----R---O-5-a---', 'R-----5---R-O-----5-a---'], ['R---R-5-----R---5-O-a---', 'R---R-5-----O---5---a---']], vol: .8 },
    harm: { snd: ['gtrmute', 'wurli'], mode: 'comp', pats: [['x...x.x...x...x.x...x.x.'], ['..x...x...x...x...x...x.']], color: '9th', vol: .5 },
    mel: { snd: ['vibsoft', 'tenorst', 'flute'], lo: 60, hi: 86, vol: .75 }, rev: .25,
    fx: { piano: { rev: .3, flt: .15 }, lead: { dly: .25, dt: 1.5, fb: .35, rev: .3 }, drums: { cmp: .5, rev: .15 }, bass: { cmp: .5, flt: -.3 } },
    why: 'An Afro groove in 12/8 at {bpm} eighths a minute: the West African bell pattern rides over four swinging beats of three, congas answer in the gaps, a shaker keeps the triplets turning, muted guitar chops the chords and the bass bounces between root and octave. The tune is on soft vibes with a long echo.' },
  { id: 'bossa78', name: 'Bossa nova in 7/8', short: '7/8 bossa', genre: 'latin', bpm: [250, 270], num: 7, den: 8, group: [2, 2, 3], spb: 2, swing: .5, orn: .25, feel: .55, intro: 'keys',
    kit: perc('indie', { shaker: ['shaker', 'cabasa'] }),
    drums: [{ kick: 'X...x...X...x.', rim: 'x..x..x...x...', shaker: 'x.o.x.o.x.o.o.' },
      { kick: 'X...x...X.....', rim: '..x...x..x..x.', shaker: 'x.o.x.o.x.o.o.', ride: '........x.....' }],
    fill: { kick: 'X...x...X.....', snare: '........x.x.XX' },
    bass: { snd: ['dbpizz', 'acbass'], pats: [['R---5---R---5-', 'R---5---5---a-'], ['R-----5-R---5-', 'R-----5-O---a-']], vol: .85 },
    harm: { snd: ['jazzgtr', 'gtrchorus'], mode: 'comp', pats: [['x.x..x.x..x.x.', '.x..x.x..x..x.']], color: '9th', vol: .55 },
    mel: { snd: ['saxsoft', 'flute'], lo: 60, hi: 84, vol: .75 }, rev: .3,
    fx: { piano: { rev: .35, flt: -.1 }, lead: { rev: .35, dly: .15, dt: .75, fb: .3 }, drums: { cmp: .3, flt: -.15, rev: .2 }, bass: { flt: -.3 } },
    why: 'Bossa nova folded into 7/8 at {bpm} eighths a minute, counted 2+2+3: the rim click and the guitar keep the bossa push, but every bar ends one eighth early, so the tune keeps leaning forward. Double bass on root and fifth, a soft shaker, and the tune on a breathy alto sax.' },
  { id: 'trip78', name: 'Trip-hop in 7/8', short: '7/8 trip-hop', genre: 'hiphop', bpm: [168, 180], num: 7, den: 8, group: [4, 3], spb: 2, swing: .52, orn: .2, feel: .7, intro: 'drums',
    kit: KIT.room,
    drums: [{ kick: 'X.....x..x....', snare: '........X.....', ghost: '.....g.....g..', hat: 'x.x.x.x.x.x.x.' },
      { kick: 'X..x..x.......', snare: '........X...g.', ghost: '..g........g..', hat: 'x.x.x.x.x.x.xx', open: '......x.......' }],
    fill: { kick: 'X.....x.......', snare: '........X.XgXX' },
    bass: { snd: ['ebassdark', 'synbass2'], pats: [['R-------R---a-', 'R-------5-----'], ['R-----.-R-5-a-', 'R-------O-----']], vol: .85 },
    harm: { snd: ['rhodesdark', 'taperhodes', 'rhodes'], mode: 'comp', pats: [['X-------x-----', 'X-----------x-']], color: '9th', vol: .5 },
    mel: { snd: ['harmonica', 'vibsoft', 'cello'], lo: 55, hi: 82, vol: .75 }, rev: .4,
    fx: { piano: { rev: .45, flt: -.25, dly: .2, dt: 1, fb: .3 }, lead: { rev: .4, dly: .3, dt: .75, fb: .45 }, drums: { cmp: .85, flt: -.35, rev: .2 }, bass: { cmp: .5, flt: -.4 } },
    why: 'Trip-hop in 7/8 at {bpm} eighths a minute, counted 4+3: a heavy, muffled break with the snare landing late in the bar, a deep dark bass, a dusty Rhodes through a long echo, and the tune on harmonica swimming in reverb.' },
  { id: 'jf74', name: 'Jazz-funk in 7/4', short: '7/4', genre: 'funk', bpm: [104, 112], num: 7, den: 4, group: [4, 3], spb: 4, feel: .65, swing: .56, kit: KIT.indie, orn: .5,
    drums: [{ kick: 'X..X......X.....X.....X.....', snare: '....X.......X.......X.......', ghost: '.g....g..g....g..g....g..g..', hat: 'xoxoxoxoxoxoxoxoxoxoxoxoxoxo' },
      { kick: 'X.....X...X.....X..X..X.....', snare: '....X.......X.......X.....X.', ghost: '..g..g...g...g..g...g....g..', hat: 'x.xox.xox.xox.xoX.xox.xox.xo', open: '..............x.............' }],
    fill: { kick: 'X.....X.........X...........', snare: '....X.......X...XgXgX.XgXXXX' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R--R-O-.R-5-.-a-R--O-5-.R-a-'], ['R-.R-.O-5-.-R-.-R-.-5-O-.Ra-']], vol: .9 },
    harm: { snd: ['rhodes', 'wurli'], mode: 'comp', pats: [['..x.x..x..x.x..x..x.x...x..x'], ['X-----..x.x.....X-----..x.x.']], color: '9th', vol: .5 },
    mel: { snd: ['tenorst', 'tenor', 'sax'], lo: 56, hi: 82, vol: .8 }, crash: 'crash', rev: .2,
    why: 'Jazz-funk in 7/4 at {bpm} bpm, counted 4+3: tight sixteenth hats, ghost-note snare, a slap bass that pops octaves and pickups, and Rhodes chords with ninths chopping the offbeats. Horns take the tune with grace notes and turns, then blow a solo over the changes.' },
  { id: 'funk118', name: 'Funk in 11/8', short: '11/8', genre: 'funk', bpm: [250, 270], num: 11, den: 8, group: [3, 3, 3, 2], spb: 2, feel: .65, swing: .5, kit: KIT.indie, orn: .45,
    drums: [{ kick: 'X..X.....X..X..X......', snare: '......X.....X.....X...', ghost: '..g.g.....g....g.g..g.', hat: 'x.x.x.x.x.x.x.x.x.x.x.' },
      { kick: 'X.....X..X..X.......X.', snare: '......X.........X.X...', ghost: '.g..g.....g.g.....g...', hat: 'x.xox.x.xox.x.xox.x.xo', open: '.................x....' }],
    fill: { kick: 'X.....X.....X.........', snare: '......X.....X.XgXgXXXX' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R-.R-.O-.5-.R-.n-.5-a-'], ['R---.R5-.-O---.R-.5-a-']], vol: .9 },
    harm: { snd: ['gtrmute', 'wurli'], mode: 'comp', pats: [['..x...x.x...x.x...x.x.'], ['.x.x..x..x...x..x.x...']], color: '9th', vol: .55 },
    mel: { snd: ['tenorst', 'sax', 'tenor'], lo: 58, hi: 84, vol: .8 }, crash: 'crash', rev: .2,
    why: 'Funk in 11/8 at {bpm} bpm, counted 3+3+3+2, so the bar trips over its own feet every time round. Kick and snare lock to the groups, ghost notes fill the gaps, slap bass pops and a clav chops the chords. The sax plays the tune with jazz ornaments, then takes a solo.' },
  { id: 'buleria', name: 'Flamenco bulería in 12/8', short: '12/8 bulería', genre: 'latin', bpm: [296, 316], num: 12, den: 8, group: [3, 3, 2, 2, 2], spb: 2, swing: .5, orn: .35,
    kit: perc('room', { clap: ['clap', '808_clap', '909_clap'], kick: ['rm_kick', 'kick'], snare: ['rm_snare', 'snare'] }),
    drums: [{ clap: 'X.....X.....X...X...X...', kick: 'X.....x.....X.......x...', snare: '......X.........X...X...', ghost: '..g.g...g.g...g...g...g.' },
      { clap: 'X.x.x.X.x.x.X.x.X.x.X.x.', kick: 'X.....X.....X...X.......', snare: '............X.......X...' }],
    fill: { clap: 'X.....X.....X...X...X...', snare: '......X.....X.X.XXX.X.XX' },
    bass: { snd: ['dbpizz', 'acbass'], pats: [['R-----5-----R---5---R---'], ['R-----R-----5---O---a---']], vol: .85 },
    harm: { snd: ['nylon', 'dustynylon', 'jazzgtr'], mode: 'comp', pats: [['X.x.x.X.x.x.X.x.X.x.X.x.'], ['X-----X-----X---X---X---']], color: 'triad', vol: .55 },
    mel: { snd: ['trumpet', 'harmonica', 'violin'], lo: 60, hi: 86, vol: .85 }, rev: .3,
    why: 'Flamenco bulería at {bpm} bpm: a 12-beat cycle clapped 3+3+2+2+2, with palmas cracking the accents, a cajón-style kick and slap answering, nylon guitar strumming rasgueado and a double bass on the roots. Try it with the Flamenco mode for the real Phrygian sound.' },
];
const ODD = ['odd54', 'odd78', 'odd98', 'jf74', 'funk118', 'buleria', 'psych54', 'afro128', 'bossa78', 'trip78'];
// every tune gets the psych synth-pop take too
for (const t of TUNES) if (!t.styles.includes('psych')) t.styles.push('psych');
const SBY = Object.fromEntries(STYLES.map(s => [s.id, s]));
const TBY = Object.fromEntries(TUNES.map(t => [t.id, t]));
const GENRES = [['dnb', 'Drum and bass'], ['hiphop', 'Hip hop'], ['funk', 'Funk and soul'], ['latin', 'Latin and world'], ['house', 'House and synth'], ['rock', 'Rock and odd time']];
const MOODS = [['chill', 'Chill'], ['dreamy', 'Dreamy'], ['dark', 'Dark'], ['upbeat', 'Upbeat']];

// ---------- small tools
function hashS(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) || 1; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const VEL = { X: 1, x: .8, o: .55, g: .3 };
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NN = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const pcOf = p => ((p % 12) + 12) % 12;
const fold = (p, lo, hi) => { while (p < lo) p += 12; while (p > hi) p -= 12; return p; };
const r4 = x => Math.round(x * 10000) / 10000;
const MAJ = [0, 2, 4, 5, 7, 9, 11];
function midi(s) { const m = /^([A-G])(#|b)?(-?\d)$/.exec(s); if (!m) throw new Error('bad note ' + s); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] == '#' ? 1 : m[2] == 'b' ? -1 : 0); }

// melody: bars of events {p (null for a rest), d, tie (holds the note before)}, in quarter notes
function parseMel(str, tr) {
  let d = 1;
  return str.split('|').map(b => b.trim().split(/\s+/).filter(Boolean).map(tok => {
    const [n, l] = tok.split(':'); if (l != null) d = +l;
    if (n == 'r') return { p: null, d };
    if (n == '-') return { p: null, d, tie: true };
    return { p: midi(n) + (tr || 0), d };
  }));
}
// chords: one bar each; a chord with :beats takes that many quarters, the rest share what is left
const QT = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], dim: [0, 3, 6], sus: [0, 5, 7], '6': [0, 4, 7, 9] };
function chordName(s, tr) {
  const m = /^([A-G])(#|b)?(.*)$/.exec(s); if (!m || !QT[m[3]]) throw new Error('bad chord ' + s);
  return { root: pcOf(PC[m[1]] + (m[2] == '#' ? 1 : m[2] == 'b' ? -1 : 0) + (tr || 0)), q: m[3] };
}
function parseCh(str, tr, barLen) {
  return str.split('|').map(b => { const toks = b.trim().split(/\s+/).filter(Boolean).map(t => { const [n, l] = t.split(':'); return { c: chordName(n, tr), l: l == null ? null : +l }; });
    const fixed = toks.reduce((a, t) => a + (t.l || 0), 0), free = toks.filter(t => t.l == null).length;
    let x = 0; return toks.map(t => { const len = t.l == null ? (barLen - fixed) / free : t.l, seg = { c: t.c, s: x, len }; x += len; return seg; }); });
}
const barLen = t => t.num * 4 / t.den;

// the scale the band uses over a chord: the tune's key with the chord's own notes in place of their neighbours,
// cut down to what the shared rule also allows, so nothing the band plays can rub
// ---------- modes: any tune can be played in another mode. Each note keeps its step of the scale and takes the new
// mode's version of it (the third of a major tune becomes a minor third in Dorian); notes outside the tune's own scale
// stay as written. Chords built from the scale are rebuilt from the new mode; borrowed chords such as V7 keep their kind.
const MODES = { minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], flamenco: [0, 1, 4, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], major: MAJ };
const MODEN = [['asis', 'As written'], ['minor', 'Minor'], ['dorian', 'Dorian'], ['phrygian', 'Phrygian'], ['flamenco', 'Flamenco'], ['mixo', 'Mixolydian']];
const MODEW = { minor: 'minor', dorian: 'Dorian', phrygian: 'Phrygian', flamenco: 'flamenco Phrygian', mixo: 'Mixolydian', major: 'major' };
const srcMode = t => t.scale || (t.minor ? 'minor' : 'major');
function modeOf(t, m) {
  const sm = srcMode(t), dm = MODES[m] ? m : sm, src = MODES[sm], dst = MODES[dm];
  let parent = null; for (let P = 0; P < 12 && parent == null; P++) { const M = MAJ.map(x => (P + x) % 12); if (dst.every(x => M.includes((t.key + x) % 12))) parent = P; }
  return { src, dst, name: dm, same: dm == sm, parent, minor: dst.includes(3) && !dst.includes(4), ks: dst.map(i => (t.key + i) % 12) };
}
function remapP(p, key, M) { const off = pcOf(p - key), i = M.src.indexOf(off); return i < 0 ? p : p + M.dst[i] - off; }
function remapChord(c, key, M) {
  const ro = pcOf(c.root - key), i = M.src.indexOf(ro); if (i < 0) return c;
  const nr = M.dst[i], root = pcOf(key + nr);
  if (!QT[c.q].every(x => M.src.includes(pcOf(ro + x)))) return { root, q: c.q }; // a borrowed chord keeps its kind
  const at = k => pcOf(M.dst[(i + k) % 7] - nr), third = at(2), fifth = at(4), sev = at(6), seventh = /7|6/.test(c.q);
  let q = third == 3 ? (fifth == 6 ? (seventh ? 'm7b5' : 'dim') : seventh && sev == 10 ? 'm7' : 'm') : seventh ? (sev == 11 ? 'maj7' : '7') : '';
  if (c.q == 'sus') q = 'sus';
  return { root, q };
}
const TQ = { '': 'M', m: 'm7', '7': 'd7', m7: 'm7', maj7: 'M7', m7b5: 'h7', dim: 'h7', sus: 'sus', '6': 'six9' };
function chordInfo(c, ks, T, tonic, minor) {
  const base = QT[c.q].map(i => (c.root + i) % 12);
  let sc = ks.map(x => base.find(b => Math.abs(b - x) == 1 || Math.abs(b - x) == 11) ?? x);
  sc = [...new Set([...sc, ...base])];
  const tc = { pc: c.root, q: TQ[c.q] || 'M' };
  if (T) { const ts = T.scale(tc, tonic, minor); sc = sc.filter(x => ts.includes(x) || base.includes(x)); }
  // colour notes the styles may add: a 7th from the scale, and a 9th
  const in_ = i => sc.includes((c.root + i) % 12);
  let seventh = null, ninth = null;
  if (/7/.test(c.q)) seventh = c.q == 'maj7' ? 11 : 10;
  else if (c.q == 'm' && in_(10)) seventh = 10;
  else if (c.q == '' && in_(11) && !(T && !T.tones({ pc: c.root, q: 'M7' }).every(x => sc.includes(x)))) seventh = 11;
  else if (c.q == '' && in_(10)) seventh = 10;
  if (c.q != 'm7b5' && c.q != 'dim' && in_(2)) ninth = 14;
  return { root: c.root, q: c.q, base, sc: sc.sort((a, b) => a - b), seventh, ninth, tc, name: NN[c.root] + (c.q == '' ? '' : c.q == 'm7b5' ? 'm7♭5' : c.q) };
}

// ---------- fitting a tune into a style's bar
// mt: how many of the style's quarter notes one of the tune's quarter notes becomes (1/2, 1, 2 or 4). Old tunes are
// written slow, so the tune is pushed to a brisk pace (about 1.8 times its own tempo, between 135 and 175 quarters a
// minute, never past 200), and only takes a speed whose notes all land on the style's grid, so nothing smears off
// the beat. The speed comes from the middle of the style's tempo range, so every spin of a tune and style plays the same notes.
// Then g tune bars fill h style bars; if they do not quite fit, the longest note in each bar is held a little longer
// (or cut a little shorter), so every downbeat of the tune lands on a downbeat.
function pace(t, s) {
  const q = (s.bpm[0] + s.bpm[1]) / 2 * 4 / s.den, target = t.pace || Math.max(135, Math.min(175, t.bpm * 1.8)), dq = s.den / 4;
  const ds = [...parseMel(t.mel, 0).flat(), ...(t.pick ? parseMel(t.pick, 0)[0] : [])].map(e => e.d);
  const snaps = mt => ds.filter(d => { const x = d * mt * dq * s.spb; return Math.abs(x - Math.round(x)) < 1e-3; }).length >= ds.length * .95;
  let best = null;
  for (const mt of [4, 2, 1, .5]) { if (!snaps(mt) || (mt < 1 && q / mt > 200)) continue; const c = Math.abs(Math.log2(q / mt / target)); if (!best || c < best.c - 1e-9) best = { mt, c }; }
  return best ? best.mt : 1;
}
function fit(t, s, bpm) {
  const mt = pace(t, s), Lb = barLen(t) * mt, Ls = s.num * 4 / s.den;
  let best = null;
  for (let g = 1; g <= 4; g++) for (let h = 1; h <= 4 * g; h++) { const T = h * Ls, cost = Math.abs(T - g * Lb) / (g * Lb) + (T < g * Lb ? .1 : 0) + (g - 1) * .5; if (!best || cost < best.cost) best = { g, h, cost }; }
  return { mt, g: best.g, h: best.h, Ls, Lb };
}
// one tune bar, its events and chord segments, stretched by delta quarters (tune quarters)
function bend(ev, segs, len, delta) {
  if (Math.abs(delta) < 1e-9) return { ev: ev.map(e => Object.assign({}, e)), map: x => x };
  let k = -1, best = -1; ev.forEach((e, i) => { if ((e.p != null || e.tie) && e.d >= best - 1e-9 && e.d + delta > 1e-6) { best = e.d; k = i; } });
  if (k < 0 && delta < 0) { // no note is long enough to give that much: leave out one short note that just repeats or passes
    let i = -1; for (let j = ev.length - 2; j >= 1; j--) if (Math.abs(ev[j].d + delta) < 1e-6) { if (i < 0) i = j; if (ev[j].p == null || ev[j].p == ev[j - 1].p || ev[j].p == ev[j + 1].p) { i = j; break; } }
    if (i > 0) { let st = 0; for (let j = 0; j < i; j++) st += ev[j].d; const en = st + ev[i].d;
      return { ev: ev.filter((e, j) => j != i).map(e => Object.assign({}, e)), map: x => x <= st ? x : x >= en ? x + delta : st }; } }
  if (k < 0) { const f = (len + delta) / len; return { ev: ev.map(e => Object.assign({}, e, { d: e.d * f })), map: x => x * f }; }
  let st = 0; for (let i = 0; i < k; i++) st += ev[i].d; const en = st + ev[k].d, f = (ev[k].d + delta) / ev[k].d;
  return { ev: ev.map((e, i) => Object.assign({}, e, i == k ? { d: e.d + delta } : {})), map: x => x <= st ? x : x >= en ? x + delta : st + (x - st) * f };
}

// ---------- building a remix
function pick(list, ok, R) { const good = list.filter(ok); return good.length ? good[Math.floor(R() * Math.min(good.length, 2))] || good[0] : null; }
function build(tid, sid, opt) {
  opt = opt || {}; const t = TBY[tid], s = SBY[sid]; if (!t || !s) return null;
  const seed = opt.seed >>> 0 || 1, R = rng((seed ^ hashS(tid + '/' + sid)) >>> 0 || 1), rnd = a => a[Math.floor(R() * a.length)], chance = p => R() < p;
  const jit = (v, a = .06) => Math.max(1, Math.min(127, Math.round(115 * Math.max(.05, Math.min(1.1, v + (R() * 2 - 1) * a)))));
  const T = window.cadenceTight, okI = i => C.hasInst(i), okD = k => C.hasDrum(k);
  const bpm = Math.round(s.bpm[0] + R() * (s.bpm[1] - s.bpm[0] + .99) - .49);
  const F = fit(t, s, bpm), dq = s.den / 4; // dq: style beats per quarter note
  const spBar = s.num * s.spb, dt = 1 / s.spb, BW = spBar * dt;
  const M = modeOf(t, opt.mode), tonic = M.parent, ks = M.ks, minorK = M.minor;
  // the tune, bar by bar, laid out in quarter notes of the style (moved into the chosen mode)
  const mb = parseMel(t.mel, t.tr), cb = parseCh(t.ch, t.tr, barLen(t));
  if (!M.same) { for (const b of mb) for (const e of b) if (e.p != null) e.p = remapP(e.p, t.key, M); for (const b of cb) for (const x of b) x.c = remapChord(x.c, t.key, M); }
  if (cb.length != mb.length) throw new Error(t.id + ': ' + mb.length + ' melody bars, ' + cb.length + ' chord bars');
  const mel = [], chs = []; let at = 0;
  for (let b = 0; b < mb.length; b += F.g) {
    const nb = Math.min(F.g, mb.length - b), target = F.h * F.Ls / F.mt, per = (target - nb * barLen(t)) / nb; // tune quarters to add per bar
    const scale = (nb == F.g) ? 1 : 1; // a short last group still gets the same stretch per bar
    for (let i = 0; i < nb; i++) {
      const L = barLen(t), x = bend(mb[b + i], cb[b + i], L, per * scale);
      let y = 0; for (const e of x.ev) { mel.push(Object.assign({}, e, { t: at + y * F.mt, d: e.d * F.mt })); y += e.d; }
      for (const c of cb[b + i]) chs.push({ c: c.c, t: at + x.map(c.s) * F.mt, e: at + x.map(c.s + c.len) * F.mt });
      at += (L + per * scale) * F.mt;
    }
  }
  const totalQ = Math.ceil(at / F.Ls - 1e-6) * F.Ls; if (chs.length) chs[chs.length - 1].e = totalQ;
  // join held notes and drop rests
  const notes = []; for (const e of mel) { if (e.tie) { const l = notes[notes.length - 1]; if (l) l.d = e.t + e.d - l.t; continue; } if (e.p != null) notes.push({ t: e.t, d: e.d, p: e.p }); }
  // a pickup sits at the end of the intro
  const pick_ = t.pick ? parseMel(t.pick, t.tr)[0].map(e => e.p == null || M.same ? e : Object.assign(e, { p: remapP(e.p, t.key, M) })) : []; const pq = pick_.reduce((a, e) => a + e.d, 0) * F.mt;
  const introBars = Math.max(2, Math.ceil(pq / F.Ls - 1e-9) + 1), introQ = introBars * F.Ls;
  { let y = introQ - pq; for (const e of pick_) { if (e.p != null) notes.push({ t: y - introQ, d: e.d * F.mt, p: e.p }); y += e.d * F.mt; } }
  // everything from here on is in style beats, from the start of the intro
  const B = q => r4((q + introQ) * dq);
  let melN = notes.map(n => ({ t: B(n.t), d: r4(n.d * dq), p: n.p })).sort((a, b) => a.t - b.t);
  // after the tune, a solo over its chords (up to 16 bars), then the first part of the tune comes back
  const tuneBars = Math.round(totalQ / F.Ls), soloBars = opt.solo === false ? 0 : Math.min(16, Math.max(F.h, Math.round(Math.min(16, tuneBars) / F.h) * F.h));
  // the first part of the tune again to finish (the head out), with a harmony line under it
  const nParts = (() => { const groups = F.h, per = Math.max(groups, Math.floor(16 / groups) * groups); let n = Math.ceil(tuneBars / per); while (n > (soloBars ? 5 : 7)) n--; return n; })();
  const each = Math.ceil(tuneBars / nParts / F.h) * F.h, headBars = soloBars ? Math.min(each, tuneBars) : 0;
  const soloAt = introBars + tuneBars, headAt = soloAt + soloBars;
  const bars = introBars + tuneBars + soloBars + headBars, N = bars * spBar, stepOf = b => Math.max(0, Math.min(N - 1, Math.round(b * s.spb)));
  // chord for every step (the intro takes the tune's first chords)
  const info = new Map(), ci = c => { const k = c.root + c.q; if (!info.has(k)) info.set(k, chordInfo(c, ks, T, tonic, minorK)); return info.get(k); };
  const chAt = new Array(N);
  for (const c of chs) { const a = stepOf(B(c.t)), z = Math.min(N, Math.round(B(c.e) * s.spb)); for (let i = a; i < z; i++) chAt[i] = ci(c.c); }
  { const first = chs[0] ? ci(chs[0].c) : null; const iz = introBars * spBar; for (let i = 0; i < iz; i++) chAt[i] = chAt[iz + (i % Math.max(1, Math.min(iz, 2 * spBar)))] || first; }
  { const iz = introBars * spBar, L = tuneBars * spBar; for (const a of [soloAt * spBar, headAt * spBar]) for (let i = a; i < N; i++) chAt[i] = chAt[iz + ((i - a) % L)]; }
  for (let i = 0; i < N; i++) if (!chAt[i]) chAt[i] = chAt[i - 1] || ci(chs[0].c);
  // the tune, made to snap. Every note sits on the grid; a note held two beats or more becomes rhythm (a 3+3+2
  // restrike, or a quick run up or down into the next note); short notes are played short; the beats of the
  // style's groups are accented; and in the grooving styles some downbeats are pushed an eighth early. All of it
  // hangs on the tune and the style alone, so Spin again keeps the same tune.
  { const P = rng(hashS(t.id + '/' + s.id)), Q = dq, g = dt, sn = x => r4(Math.round(x / g) * g), q = (s.bpm[0] + s.bpm[1]) / 2 * 4 / s.den;
    const W = spBar * dt, gstarts = []; { let x = 0; for (const k of s.group) { gstarts.push(x); x += k; } }
    const onGroup = x => gstarts.some(y => Math.abs(((x % W) + W) % W - y) < 1e-6), onBeat = x => Math.abs(x / Q - Math.round(x / Q)) < 1e-6;
    // a run steps through the key's scale, with the chord's own notes in place of any key note a half step off them
    const scAt = x => { const ch = chAt[Math.max(0, Math.min(N - 1, Math.round(x / g)))], out_ = ch.base.filter(b => !ks.includes(b));
      return ks.filter(pc => !out_.some(b => { const d = Math.abs(b - pc); return d == 1 || d == 11; })).concat(out_); };
    const stepTo = (p, dir, sc) => { let x = p + dir; for (let k = 0; k < 4 && !sc.includes(pcOf(x)); k++) x += dir; return x; };
    const a = []; for (const n of melN) { const st = sn(n.t), en = Math.max(st + g, sn(n.t + n.d)); if (a.length && Math.abs(a[a.length - 1].t - st) < 1e-6) continue; a.push({ t: st, e: en, p: n.p }); }
    for (let i = 0; i < a.length - 1; i++) a[i].e = Math.max(a[i].t + g, Math.min(a[i].e, a[i + 1].t));
    const vel = x => onGroup(x) ? .95 : onBeat(x) ? .84 : .76;
    const gate = len => len <= Q / 2 + 1e-6 ? .68 : len <= Q + 1e-6 ? .72 : .88;
    const add = (x, len, p, v, k) => out.push({ t: r4(x), d: r4(Math.max(g * .5, len * (k == 'run' ? .85 : gate(len)))), p, v, k });
    const rs = q >= 140 ? Q / 2 : Q / 4, out = [];
    for (let i = 0; i < a.length; i++) {
      const n = a[i], nx = a[i + 1], held = n.e - n.t;
      if (!nx || held < 2 * Q - 1e-6 || P() < .15) { add(n.t, held, n.p, vel(n.t), 'tune'); continue; }
      const kRun = held >= 3 * Q ? 4 : 3, runAt = sn(nx.t - kRun * rs);
      if (nx.p != n.p && runAt - n.t >= Q - 1e-6 && P() < .5) {
        add(n.t, runAt - n.t, n.p, vel(n.t), 'tune');
        const dir = nx.p > n.p ? -1 : 1, ps = []; let x = nx.p;
        for (let j = 0; j < kRun; j++) { x = stepTo(x, dir, scAt(nx.t - (j + 1) * rs)); ps.unshift(x); }
        ps.forEach((p, j) => add(runAt + j * rs, rs, p, .62 + .06 * j, 'run'));
      } else { // restrike the held note: on the bar's own groups in an odd meter, else 3+3+2
        const odd = new Set(s.group).size > 1, bs = Math.floor(n.t / W) * W;
        const hs = odd ? [0, ...[0, 1, 2].flatMap(k => gstarts.map(y => r4(bs + k * W + y - n.t))).filter(x => x > 1e-6)].filter((x, j, A) => A.indexOf(x) == j).sort((a, b) => a - b)
          : [...new Set([0, sn(held * 3 / 8), sn(held * 6 / 8)])];
        hs.splice(0, hs.length, ...hs.filter(x => x < held - 1e-6));
        hs.forEach((x, j) => add(n.t + x, (hs[j + 1] ?? held) - x, n.p, j ? .8 : vel(n.t), j ? 'chop' : 'tune'));
      }
    }
    // pushes: a tune note on a bar's downbeat comes in an eighth early, if the note before has room to give
    const pushP = { dnb: .2, hiphop: .3, funk: .4, latin: .45, house: .35, rock: .15 }[s.genre] || 0, push = Q / 2;
    for (let i = 1; i < out.length; i++) { const n = out[i], pv = out[i - 1];
      if (n.k != 'tune' || Math.abs(n.t / W - Math.round(n.t / W)) > 1e-6 || n.t - push - pv.t < Q - 1e-6 || P() >= pushP) continue;
      n.t = r4(n.t - push); n.d = r4(n.d + push); n.v = .97; pv.d = r4(Math.min(pv.d, n.t - pv.t)); }
    // ornaments, placed the way a player would: at most one every couple of bars, on notes that can carry one. A turn
    // (upper, main, lower, main) at the tail of a long note, leading on to the next; a quick mordent on a repeated note;
    // a grace note from the neighbouring scale step into a note reached by a leap; and a trill on the tune's last note.
    // They run at about 60 ms a note whatever the tempo, softer than the tune, and the tune's own notes stay on the grid.
    const bm = (s.bpm[0] + s.bpm[1]) / 2, gb = r4(Math.min(g * .5, .062 * bm / 60)), extra = [];
    const orn = Math.min(.9, 1.6 * (s.orn ?? ({ funk: .35, latin: .3, hiphop: .25, house: .2, dnb: .2, rock: .2 }[s.genre] || .15)));
    const O = (t_, d_, p, v) => extra.push({ t: r4(t_), d: r4(d_), p, v, k: 'orn' });
    let lastBar = -9;
    for (let i = 0; i < out.length; i++) { const n = out[i], pv = out[i - 1], nx = out[i + 1]; if (n.k != 'tune' && n.k != 'chop') continue;
      const bar = Math.floor(n.t / W + 1e-6); if (nx && bar - lastBar < 2) continue;
      const span = (nx ? nx.t : n.t + n.d) - n.t, up = stepTo(n.p, 1, scAt(n.t)), dn = stepTo(n.p, -1, scAt(n.t)), r = P(); let done = false;
      if (!nx && n.d >= Q) { // a trill that settles on the last note
        const k = Math.max(4, Math.floor(n.d * .4 / gb) & ~1), d0 = n.d; n.d = r4(gb * .9);
        for (let j = 1; j < k; j++) O(n.t + j * gb, gb * .9, j % 2 ? up : n.p, .5 + .04 * (j % 2));
        O(n.t + k * gb, d0 - k * gb, n.p, .8); done = true;
      } else if (nx && span >= 1.5 * Q - 1e-6 && nx.p != n.p && r < orn) { // a turn into the next note
        const st = nx.t - 4 * gb; n.d = r4(Math.min(n.d, st - n.t - gb * .2));
        [up, n.p, dn, n.p].forEach((p, j) => O(st + j * gb, gb * .9, p, .5 + .05 * j)); done = true;
      } else if (pv && pv.p == n.p && span >= Q - 1e-6 && n.d >= 4 * gb && r < orn) { // a mordent on a repeated note
        const d0 = n.d; n.d = r4(gb * .9); O(n.t + gb, gb * .9, up, .62); O(n.t + 2 * gb, d0 - 2 * gb, n.p, n.v * .92); done = true;
      } else if (pv && Math.abs(n.p - pv.p) >= 3 && Math.abs(n.t / Q - Math.round(n.t / Q)) < 1e-6 && n.t - pv.t >= Q * .5 - 1e-6 && r < orn * .8) { // a grace note into a leap
        pv.d = r4(Math.min(pv.d, n.t - gb - pv.t)); O(n.t - gb, gb * .9, n.p > pv.p ? dn : up, .52); done = true;
      }
      if (done) lastBar = bar;
    }
    out.push(...extra); out.sort((a, b) => a.t - b.t);
    melN = out; }
  // colour notes rub against the tune: drop a 7th or 9th that sits a half step from a tune note in the same chord
  const segs = []; for (let i = 0; i < N; i++) if (i == 0 || chAt[i] !== chAt[i - 1]) segs.push({ i, ch: chAt[i] }); else segs[segs.length - 1].z = i;
  for (const sg of segs) { sg.z = (sg.z ?? sg.i) + 1; const a = sg.i * dt, z = sg.z * dt, pcs = melN.filter(n => n.t < z && n.t + n.d > a).map(n => pcOf(n.p));
    const rub = i => i != null && pcs.some(p => { const x = Math.abs(p - (sg.ch.root + i) % 12); return x == 1 || x == 11; });
    sg.col = []; if (s.harm && s.harm.color != 'triad' && !rub(sg.ch.seventh) && sg.ch.seventh != null) sg.col.push(sg.ch.seventh);
    if (s.harm && s.harm.color == '9th' && !rub(sg.ch.ninth) && sg.ch.ninth != null) sg.col.push(sg.ch.ninth); }
  const segAt = new Array(N); for (const sg of segs) for (let i = sg.i; i < sg.z; i++) segAt[i] = sg;
  const strongSet = new Set(); { let x = 0; for (const g of s.group) { strongSet.add(x * s.spb); x += g; } }
  const isStrong = i => strongSet.has(i % spBar);

  // sections: the intro, then the tune in parts of up to 16 bars (cut where the tune's bar groups end)
  const tuneEnd = soloAt, cuts = [0, introBars]; { for (let b = introBars + each; b < tuneEnd; b += each) cuts.push(b); cuts.push(tuneEnd); if (soloBars) cuts.push(headAt, bars); }
  // how much is going on in each section: the first time through the tune is lighter, the solo and head out are the fullest
  const energy = si => si == 0 ? 0 : si == 1 && cuts.length > 3 ? 1 : cuts[si] >= soloAt ? 3 : 2;
  const breakBar = soloBars ? headAt - 1 : -1, lastBar_ = bars - 1;
  const secOf = bar => { for (let i = cuts.length - 2; i >= 0; i--) if (bar >= cuts[i]) return i; return 0; };

  // ---------- the solo: phrases of call and response over the tune's chords, made fresh from the tune and style (the
  // same every spin). Each group of the bar gets a rhythm cell, busier as the solo climbs; a cell is sometimes repeated
  // from the bar before, like a player working a motif. Group downbeats land on chord tones, other notes walk the scale,
  // the last note before a downbeat often leans in from a half step away, and the solo ends on a long root.
  function solo(tune) {
    const P = rng(hashS(t.id + '/' + s.id + '/solo')), g = dt, sb = introBars + tuneBars, out = [];
    const lo = s.mel.lo + 3, hi = s.mel.hi - 3, sc = i => { const ch = chAt[Math.min(N - 1, i)], x = ch.base.filter(b => !ks.includes(b)); return ks.filter(pc => !x.some(b => { const d = Math.abs(b - pc); return d == 1 || d == 11; })).concat(x); };
    const near = (p, set, dir) => { let best = p, bd = 99; for (let q = lo; q <= hi; q++) if (set.includes(pcOf(q))) { const d = Math.abs(q - p) + (dir && Math.sign(q - p) == -dir ? .6 : 0); if (d < bd) { bd = d; best = q; } } return best; };
    const step = (p, dir, set) => { let x = p + dir; for (let k = 0; k < 4 && !set.includes(pcOf(x)); k++) x += dir; return x; };
    const range_ = (a, z, k) => { const r = []; for (let x = a; x < z; x += k) r.push(x); return r; };
    const cells = L => { const c = { long: [0], half: L % 2 ? [0, L - 2] : [0, L / 2], eighths: range_(0, L, 2), synco: range_(0, L, 3), offs: range_(2, L, 4), sixteenths: range_(0, L, 1), burst: [0, ...range_(Math.max(2, L - 3), L, 1)] }; return c; };
    const pick = (d, L) => { const c = cells(L), w = d < 1.3 ? ['long', 'half', 'half', 'synco'] : d < 1.8 ? ['half', 'eighths', 'synco', 'offs'] : d < 2.3 ? ['eighths', 'synco', 'offs', 'burst', 'eighths'] : ['sixteenths', 'burst', 'eighths', 'sixteenths', 'synco']; return c[w[Math.floor(P() * w.length)]]; };
    let p = Math.round(tune.reduce((a, x) => a + x, 0) / Math.max(1, tune.length)); p = Math.max(lo, Math.min(hi, p)); let dir = 1, last = [];
    const gs = []; { let x = 0; for (const k of s.group) { gs.push([x * s.spb, k * s.spb]); x += k; } }
    for (let b = 0; b < soloBars; b++) {
      const ph = b % 4, rise = b / soloBars, d = [1.3, 1.7, 1.9, 2.5][ph] + rise * .7, cur = [];
      if (b == soloBars - 1) { const i0 = (sb + b) * spBar, ch = chAt[i0]; out.push({ t: r4(i0 * g), d: r4(spBar * g * .9), p: near(p, [ch.root], 0), v: .9 }); break; }
      gs.forEach(([a, L], gi) => {
        let cell = (ph % 2 && last[gi] && P() < .5) ? last[gi] : pick(d, L);
        if ((ph == 1 || ph == 3) && gi == gs.length - 1 && P() < .55) cell = []; // a breath at the end of the phrase
        cur[gi] = cell;
        cell.forEach((o, k) => {
          const i = (sb + b) * spBar + a + o, nxO = k + 1 < cell.length ? cell[k + 1] : L, len = (nxO - o) * g, ch = chAt[Math.min(N - 1, i)], S_ = sc(i);
          if (p >= hi - 2) dir = -1; else if (p <= lo + 2) dir = 1; else if (P() < .22) dir = -dir;
          const toDown = k == cell.length - 1 && nxO == L && L - o == 1;
          if (o == 0) p = near(p + dir * 2, ch.base, dir);
          else if (toDown && P() < .6) { const ni = Math.min(N - 1, i + 1), tg = near(p + dir * 2, chAt[ni].base, dir); p = tg + (P() < .5 ? -1 : 1); }
          else { p = step(p, dir, S_); if (P() < .2) p = step(p, dir, S_); }
          p = Math.max(lo, Math.min(hi, p));
          const v = o == 0 ? .9 : (o % 2 ? (s.genre == 'funk' && P() < .25 ? .48 : .66) : .76);
          out.push({ t: r4(i * g), d: r4(Math.max(g * .5, len * (len <= g + 1e-6 ? .85 : len <= 2 * g + 1e-6 ? .8 : .9))), p, v });
        });
      });
      last = cur;
    }
    return out;
  }

  // sounds
  const pickI = list => list.find(okI) ? (chance(.7) ? list.find(okI) : rnd(list.filter(okI))) : null;
  const melSnd = s.mel.snd.find(okI) || 'piano';
  const lanes = { piano: { inst: 'piano', vol: .6, mute: false, notes: [] }, bass: { inst: 'bass', vol: .85, mute: false, notes: [] }, lead: { inst: 'sax', vol: .7, mute: false, notes: [] } };
  const melLane = s.mel.on == 'bass' ? 'bass' : 'lead';
  lanes[melLane].inst = melSnd; lanes[melLane].vol = s.mel.vol;

  // a harmony line under the tune: the nearest chord tone a third to a sixth below, else the scale step a third below
  const harm = (t_, d_, p, v) => { if (s.mel.on == 'bass') return; const ch = chAt[stepOf(t_)]; let h = null; for (let x = p - 3; x >= p - 9; x--) if (ch.base.includes(pcOf(x))) { h = x; break; }
    if (h == null) { h = p - 3; while (!ch.sc.includes(pcOf(h)) && h > p - 5) h--; }
    lanes[melLane].notes.push({ t: r4(t_), d: r4(d_), p: h, v: jit(Math.min(.8, v * .72), .04), orn: 1 }); };
  // the tune, moved by octaves into the sound's best range
  { let best = 0, bc = 1e9; for (let k = -4; k <= 4; k++) { const sh = 12 * k; let c = 0; for (const n of melN) { const p = n.p + sh; if (p < s.mel.lo) c += s.mel.lo - p; if (p > s.mel.hi) c += p - s.mel.hi; } c += Math.abs(k) * .01; if (c < bc) { bc = c; best = sh; } }
    for (const n of melN) { lanes[melLane].notes.push(Object.assign({ t: n.t, d: r4(Math.max(.03, n.d * (s.mel.on == 'bass' ? .8 : 1))), p: n.p + best, v: jit(n.v, .04) }, n.k == 'orn' ? { orn: 1 } : {})); }
    if (s.mel.chords) for (const n of melN) { if (n.k == 'orn' || n.d < 1.5 * dt) continue; const ch = chAt[stepOf(n.t)], p = n.p + best, got = [];
      for (let x = p - 2; x >= p - 12 && got.length < 2; x--) if (ch.base.includes(pcOf(x)) || (got.length && segAt[stepOf(n.t)].col.some(c => pcOf(ch.root + c) == pcOf(x)))) got.push(x);
      for (const h of got) lanes[melLane].notes.push({ t: n.t, d: r4(n.d), p: h, v: jit(Math.min(.85, n.v * .8), .04), orn: 1 }); }
    if (soloBars) for (const n of solo(melN.map(x => x.p + best))) lanes[melLane].notes.push(Object.assign(n, { v: jit(n.v, .04) }));
    if (headBars) { const a = introBars * BW, z = (introBars + headBars) * BW, sh = (headAt - introBars) * BW;
      for (const n of melN) { if (n.t < a - 1e-6 || n.t >= z - 1e-6) continue; const t_ = r4(n.t + sh), p = n.p + best;
        lanes[melLane].notes.push(Object.assign({ t: t_, d: r4(Math.min(n.d, z + sh - t_)), p, v: jit(Math.min(1.05, n.v * 1.04), .04) }, n.k == 'orn' ? { orn: 1 } : {}));
        if (n.k != 'orn' && n.d >= 1.5 * dt) harm(t_, Math.min(n.d, z + sh - t_), p, n.v); } }
    // later times through the tune get the harmony too, so the arrangement keeps building
    if (cuts.length > 4) for (const n of melN) { const b = Math.floor(n.t / BW + 1e-6), si = secOf(b); if (si > 1 && energy(si) == 2 && n.k != 'orn' && n.d >= 1.5 * dt) harm(n.t, n.d, n.p + best, n.v); } }

  // drums. How the track opens differs between tracks: pads and hats, the drums alone, bass and drums, or keys alone
  const introMode = s.intro || ['pads', 'drums', 'bassline', 'keys'][hashS(tid + '/' + sid + '/' + seed) % 4];
  const hits = [], rows = [], kmap = {};
  for (const role in s.kit) { const k = s.kit[role].find(okD); if (k) kmap[role] = k; }
  if (!kmap.ghost) kmap.ghost = kmap.snare || kmap.rim;
  const use = k => { if (k && !rows.includes(k)) rows.push(k); return k; };
  const hit = (step, k, v) => { if (k) hits.push({ t: r4(step * dt), k: use(k), v: jit(v, .05) }); };
  const secVar = cuts.slice(0, -1).map(() => Math.floor(R() * s.drums.length));
  const fills = new Set(cuts.slice(2).map(b => b - 1)); fills.add(bars - 1);
  for (let b = 0; b < bars; b++) {
    const si = secOf(b), intro = b < introBars, build_ = s.build && si == 1 && b < cuts[2] - (cuts[2] - cuts[1]) / 2;
    let pat = s.drums[(secVar[si] + ((b - cuts[si]) % 4 == 3 && chance(.4) ? 1 : 0)) % s.drums.length];
    const en = energy(si);
    if (((fills.has(b) && chance(.85)) || (en == 3 && (b - cuts[si]) % 4 == 3 && chance(.5))) && !intro) pat = Object.assign({}, pat, s.fill);
    if (intro && b == introBars - 1 && introMode != 'pads' && s.fill) pat = Object.assign({}, pat, s.fill); // a fill into the tune
    if (b == breakBar || b == lastBar_) { // a stop before the head out, and a last hit to end on
      if (kmap.kick) hit(b * spBar, kmap.kick, 1); if (b == lastBar_ && kmap.crash) hit(b * spBar, kmap.crash, .9);
      if (b == breakBar && (kmap.snare || kmap.clap)) for (let i = spBar - 2; i < spBar; i++) hit(b * spBar + i, kmap.snare || kmap.clap, .7 + .15 * (i - spBar + 2));
      continue; }
    for (const role in pat) {
      if (intro) { const lastI = b == introBars - 1;
        if (introMode == 'pads' && !(PADROLES.includes(role) || (lastI && role == 'kick' && chance(.5)))) continue;
        if (introMode == 'bassline' && !['kick', 'hat', 'shaker', 'ride', 'rim', 'tamb', 'cowbell'].includes(role)) continue;
        if (introMode == 'keys' && !(lastI && ['kick', 'snare', 'tom', 'clap'].includes(role))) continue; }
      if (build_ && !['kick', 'hat', 'shaker', 'open'].includes(role)) continue;
      if (en == 1 && ['ghost', 'open', 'ride', 'tamb', 'cowbell'].includes(role)) continue;
      const k = kmap[role]; if (!k) continue; const str = pat[role];
      for (let i = 0; i < spBar && i < str.length; i++) { const c = str[i]; if (!VEL[c]) continue;
        if ((role == 'hat' || role == 'shaker') && c != 'X' && chance(.05)) continue;
        if (role == 'ghost' && chance(.25)) continue;
        // hats and shakers breathe: strong on the beat, soft and uneven between; ghost notes vary a lot
        const cym = role == 'hat' || role == 'shaker' || role == 'tamb', ib = i % s.spb;
        const vv = cym && c != 'X' ? (ib == 0 ? .92 : ib * 2 == s.spb ? .74 : .58) * (.94 + R() * .12) : role == 'ghost' ? .7 + R() * .5 : 1;
        hit(b * spBar + i, k, VEL[c] * vv * (intro ? .8 : 1)); }
      // a ghost note or two of its own, different each spin
      if (role == 'ghost' && !intro && chance(.3)) { const i = Math.floor(R() * spBar); if (str[i] == '.') hit(b * spBar + i, k, .28); }
    }
    if (cuts.includes(b) && b >= introBars && (s.crash || kmap.crash)) hit(b * spBar, s.crash && okD(s.crash) ? s.crash : kmap.crash, .8);
  }
  if (s.riser && okD(s.riser)) hit((introBars - 1) * spBar, s.riser, .6);
  if (s.tex) { const k = s.tex.id.find(okD); if (k) for (let b = 0; b < bars; b += s.tex.every) hit(b * spBar, k, s.tex.v); }
  if (!rows.length) rows.push('kick');

  // bass (a style whose tune is on the bass has none)
  const BL = s.bass && s.bass.lo || 28, BH = s.bass && s.bass.hi || 52;
  const rootP = ch => fold(ch.root + 36, BL + 3, BL + 14);
  const near = (p, set, lo, hi) => { let best = null, bd = 99; for (let x = lo; x <= hi; x++) if (set.includes(pcOf(x))) { const d = Math.abs(x - p) + (x > p ? .1 : 0); if (d < bd) { bd = d; best = x; } } return best ?? p; };
  const runs = str => { const out = []; for (let i = 0; i < str.length; i++) { const c = str[i]; if (c == '-' || c == '.') continue; let j = i + 1; while (j < str.length && str[j] == '-' && chAt[j] === chAt[i]) j++; out.push({ i, c, len: j - i }); } return out; };
  const line = pats => { let out = ''; for (let b = 0; b < bars; b++) out += pats[b % pats.length].padEnd(spBar, '.').slice(0, spBar); return out; };
  if (s.bass) {
    lanes.bass.inst = pickI(s.bass.snd) || 'bass'; lanes.bass.vol = +(s.bass.vol * .72).toFixed(2);
    let str = line(rnd(s.bass.pats)).split('');
    for (let i = 1; i < N; i++) if (chAt[i] !== chAt[i - 1] && str[i] == '-') str[i] = 'R'; // a new chord gets its root
    if (introMode == 'pads') for (let i = 0; i < introBars * spBar; i++) if (i % spBar) str[i] = str[i] == '-' ? '-' : '.'; // the intro bass just holds roots
    str = str.join('');
    let prev = null;
    for (const ev of runs(str)) {
      const ch = chAt[ev.i], rp = rootP(ch), st = isStrong(ev.i), nx = chAt.slice(ev.i + 1).find(c => c !== ch) || ch;
      const tones = [...ch.base, ...(segAt[ev.i].col.includes(ch.seventh) && ch.seventh != null ? [(ch.root + ch.seventh) % 12] : [])];
      let p, v = st ? .95 : .82, d = ev.len * dt * .92;
      switch (ev.c) {
        case 'R': p = rp; break;
        case 'O': p = rp + 12; break;
        case '5': p = ch.base.includes((ch.root + 7) % 12) ? rp + 7 : near(rp + 7, ch.base, BL, BH); break;
        case '3': p = near(rp + 4, ch.base.filter(x => x != ch.root), rp, rp + 5); break;
        case '7': p = ch.seventh != null ? rp + ch.seventh : rp + 12; break;
        case 'x': p = prev ?? rp; v = .3; d = dt * .5; break;
        case 'n': { const base = prev ?? rp, c = []; for (let x = base - 3; x <= base + 3; x++) if (x != base && ch.sc.includes(pcOf(x))) c.push(x); p = c.length ? rnd(c) : base; break; }
        case 'a': { const tg = fold(rootP(nx), (prev ?? rp) - 6, (prev ?? rp) + 6), c = []; for (let x = tg - 2; x <= tg + 2; x++) if (x != tg && ch.sc.includes(pcOf(x))) c.push(x); p = c.length ? rnd(c) : rp; break; }
        default: p = rp;
      }
      p = fold(p, BL, BH);
      if (st && !tones.includes(pcOf(p))) p = near(p, ch.base, BL, BH);
      else if (!ch.sc.includes(pcOf(p))) p = near(p, ch.sc, BL, BH);
      lanes.bass.notes.push({ t: r4(ev.i * dt), d: r4(d), p, v: jit(v, .04) }); prev = p;
    }
  }
  // chords
  const voice = (sg, center) => { const ch = sg.ch, pcs = [...new Set([...ch.base, ...sg.col.map(i => (ch.root + i) % 12)])];
    const pool = []; for (let x = 50; x <= 79; x++) if (pcs.includes(pcOf(x))) pool.push(x);
    // pick one of each pitch class, as close to the centre as possible, root left to the bass when there are four or more
    const want = pcs.length >= 4 ? pcs.filter(x => x != ch.root) : pcs;
    return want.map(pc => pool.filter(x => pcOf(x) == pc).sort((a, b) => Math.abs(a - center) - Math.abs(b - center))[0]).filter(x => x != null).sort((a, b) => a - b); };
  if (s.harm) {
    lanes.piano.inst = pickI(s.harm.snd) || 'piano'; lanes.piano.vol = s.harm.vol;
    let center = 62 + Math.floor(R() * 5) - 2;
    if (s.harm.mode == 'pad') {
      for (const sg of segs) { const vc = voice(sg, center); center = (center * 2 + vc.reduce((a, b) => a + b, 0) / vc.length) / 3;
        for (const p of vc) lanes.piano.notes.push({ t: r4(sg.i * dt), d: r4((sg.z - sg.i) * dt * .98), p, v: jit(.62, .04) }); }
    } else {
      const str = line(rnd(s.harm.pats));
      for (const ev of runs(str)) { if (ev.i < spBar && chance(.5)) continue; // the intro starts sparse
        const sg = segAt[ev.i], vc = voice(sg, center); center = (center * 2 + vc.reduce((a, b) => a + b, 0) / vc.length) / 3;
        const short = ev.c == 'x', d = short ? Math.min(ev.len, 2) * dt * .7 : ev.len * dt * .95;
        const gtr = /gtr|hofner|gretsch|nylon/.test(lanes.piano.inst), up = ev.i % 2 == 1, sb_ = (s.bpm[0] + s.bpm[1]) / 2 / 60 * (s.den / 4);
        (up ? vc.slice().reverse() : vc).forEach((p, j) => lanes.piano.notes.push(Object.assign({ t: r4(ev.i * dt), d: r4(d), p, v: jit((short ? .7 : .75) * (up ? .85 : 1), .05) }, gtr && j ? { o: r4(Math.min(.1, j * .012 * sb_)) } : {}))); }
      // chords that change where the pattern has no hit still sound
      for (const sg of segs) if (sg.i >= introBars * spBar && !lanes.piano.notes.some(n => Math.abs(n.t - sg.i * dt) < 1e-6) && !str.slice(sg.i, Math.min(sg.z, sg.i + s.spb)).replace(/[.\-]/g, '').length) {
        const vc = voice(sg, center); for (const p of vc) lanes.piano.notes.push({ t: r4(sg.i * dt), d: r4(Math.min(sg.z - sg.i, 2 * s.spb) * dt * .8), p, v: jit(.6, .04) }); }
    }
  }
  // stabs on the lead lane (when the tune is on the bass)
  if (s.stabs) { lanes.lead.inst = pickI(s.stabs.snd) || 'trpstab'; lanes.lead.vol = s.stabs.vol;
    const str = line(rnd(s.stabs.pats));
    for (const ev of runs(str)) { if (ev.i < introBars * spBar) continue; const sg = segAt[ev.i], vc = voice(sg, 70);
      for (const p of vc) lanes.lead.notes.push({ t: r4(ev.i * dt), d: r4(dt * 1.4), p, v: jit(.72, .05) }); } }

  // the intro: who plays depends on how this track opens
  if ((introMode == 'drums' || introMode == 'keys') && melLane != 'bass') lanes.bass.notes = lanes.bass.notes.filter(n => n.t >= introBars * BW - 1e-6);
  if (introMode == 'drums' || introMode == 'bassline') lanes.piano.notes = lanes.piano.notes.filter(n => n.t >= introBars * BW - 1e-6);
  // the band stops with the drums on the break, and holds the last chord to finish
  for (const k of ['bass', 'piano', 'lead']) { if (k == melLane) continue;
    const inB = (n, b) => n.t >= b * BW - 1e-6 && n.t < (b + 1) * BW - 1e-6, at0 = (n, b) => Math.abs(n.t - b * BW) < 1e-6;
    lanes[k].notes = lanes[k].notes.filter(n => !((inB(n, breakBar) || inB(n, lastBar_)) && !(at0(n, breakBar) || at0(n, lastBar_))));
    for (const n of lanes[k].notes) { if (at0(n, lastBar_)) n.d = r4(BW * .97); else if (at0(n, breakBar)) n.d = r4(Math.min(n.d, BW * .45)); } }
  // last pass through the makers' shared scale rule, so every maker judges notes the same way
  const tcOf = i => chAt[i].tc, o = { chordAt: x => tcOf(stepOf(x)), strong: x => isStrong(stepOf(x)) && Math.abs(x * s.spb - Math.round(x * s.spb)) < 1e-6, beat: 1 / dq * 1, style: 'funk', key: tonic, minor: minorK,
    next: x => { const i = stepOf(x), c = chAt[i]; for (let j = i + 1; j < N; j++) if (chAt[j] !== c) return { t: j * dt, c: chAt[j].tc }; return null; } };
  if (T && s.bass) { lanes.bass.notes.sort((a, b) => a.t - b.t); T.fix(lanes.bass.notes, o, BL, BH); for (const n of lanes.bass.notes) delete n.fixed; }

  // cut everything into the sections
  const ids = 'ABCDEFGH', W = spBar * dt;
  const cut = (arr, a, z) => arr.filter(x => x.t >= a * W - 1e-6 && x.t < z * W - 1e-6).map(x => Object.assign({}, x, { t: r4(x.t - a * W) }, x.d != null ? { d: r4(Math.min(x.d, z * W - x.t)) } : {}));
  const sec = []; for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], z = cuts[i + 1];
    sec.push({ id: ids[i], name: i == 0 ? 'Intro' : soloBars && a == headAt ? 'Head out' : soloBars && a == soloAt ? 'Solo' : cuts.length > (soloBars ? 5 : 3) ? 'Tune part ' + i : 'The tune', bars: z - a, hits: cut(hits, a, z), notes: { piano: cut(lanes.piano.notes, a, z), bass: cut(lanes.bass.notes, a, z), lead: cut(lanes.lead.notes, a, z) } }); }
  const S = { v: 1, bpm, num: s.num, den: s.den, group: s.group.slice(), spb: s.spb, swing: s.swing, bars: sec[0].bars, rev: s.rev ?? .25, click: false, drumVol: .9, lanes, drumRows: rows, hits: sec[0].hits,
    sec, cur: 0, order: sec.map(x => x.id), songPlay: true };
  for (const k in lanes) lanes[k].notes = sec[0].notes[k];
  // the part being practised goes out front
  const part = opt.part && opt.part != 'listen' ? partOf(s, opt.part) : null;
  if (part) { for (const k in lanes) lanes[k].vol = +(lanes[k].vol * .8).toFixed(2); S.drumVol = .75; if (part == 'drums') S.drumVol = 1; else lanes[PL[part]].vol = 1; S.part = part; }
  const why = (`Remix of ${t.name}, public domain${M.same ? '' : `, moved into ${NN[t.key]} ${MODEW[M.name]}`}. ${t.by}: ${t.src}. ` + s.why.replace('{bpm}', bpm) + (F.mt > 1 ? ' ' : ' ') + 'Tap Spin again for new drums, chords and fills over the same tune.').slice(0, 900);
  if (s.fx) S.fx = JSON.parse(JSON.stringify(s.fx));
  if (s.feel != null) S.feel = s.feel;
  S.why = why; S.label = `Remix of ${t.name}, public domain`; S.remix = { tune: t.id, style: s.id, seed, mode: M.same ? 'asis' : M.name }; 
  return { S, t, s, M, fit: F, chords: [...new Set(segs.map(x => x.ch.name))], melody: melN, chAt, segs, o, spb: s.spb, N };
}
// which track a practised part plays on, in this style
const PL = { bass: 'bass', keys: 'piano', gtr: 'piano', lead: 'lead', drums: 'drums' }, PW = { bass: 'bass', keys: 'keys', gtr: 'guitar', lead: 'melody', drums: 'drums' };
const GTR = ['jazzgtr', 'gtrchorus', 'gtrmute', 'gtrtrem', 'gtrdrive', 'hofner', 'gretsch'];
function partOf(s, p) {
  if (p == 'drums') return 'drums';
  if (p == 'melody') return s.mel.on == 'bass' ? 'bass' : 'lead';
  if (p == 'bass') return 'bass';
  if (p == 'chords') return s.harm && GTR.includes(s.harm.snd[0]) ? 'gtr' : 'keys';
  return null;
}

// ---------- the screen: filters, then each tune with its style chips. One tap on a style makes the remix.
let PF = { mood: 'all', genre: 'all', part: 'listen', mode: 'asis', last: null };
try { Object.assign(PF, JSON.parse(localStorage.getItem('cadence.remix') || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem('cadence.remix', JSON.stringify(PF)); } catch (e) { } };
const PARTS = [['listen', 'Just listen'], ['melody', 'Melody'], ['bass', 'Bass'], ['chords', 'Chords'], ['drums', 'Drums']];
const css = document.createElement('style');
css.textContent = `#remix .fams{margin-bottom:4px}
.rmx-list{display:grid;gap:8px;margin:8px 0}
.rmx-tune{border:1.5px solid rgba(245,219,174,.3);border-radius:14px;padding:10px 12px;background:rgba(0,0,0,.25);min-width:0}
.rmx-tune.on{border-color:var(--emb);box-shadow:inset 0 0 0 2px var(--emb)}
.rmx-tune h3{margin:0;font-size:17px;line-height:1.25;overflow-wrap:anywhere;text-transform:none;letter-spacing:0}
.rmx-tune small{display:block;color:var(--ash);font-size:13px;margin:2px 0 8px;overflow-wrap:anywhere}
.rmx-sty{display:flex;flex-wrap:wrap;gap:6px}.rmx-sty .chip{min-height:40px;padding:0 12px}
.rmx-sty .chip.last{border-color:var(--emb)}
.rmx-odd{margin-top:6px;align-items:center}.rmx-oddl{font-size:13px;color:var(--ash);font-weight:700;margin-right:2px}
.rmx-lbl{font-size:13px;color:var(--ash);margin:8px 2px 4px;font-weight:700}
.rmx-note{font-size:14px;color:var(--ash);margin:10px 2px 0;line-height:1.4}
.rmx-none{color:var(--ash);margin:12px 2px}`;
document.head.append(css);

const chipS = (t, x) => `<button class="chip${PF.last && PF.last.tune == t.id && PF.last.style == x ? ' last' : ''}" data-t="${t.id}" data-s="${x}" aria-label="Make ${esc(t.name)} as ${esc(SBY[x].name)}">${esc(SBY[x].short)}</button>`;
const chips = (list, cur, attr) => list.map(([v, l]) => `<button class="chip${v == cur ? ' on' : ''}" data-${attr}="${v}" aria-pressed="${v == cur}">${esc(l)}</button>`).join('');
function shown() {
  return TUNES.filter(t => (PF.mood == 'all' || t.mood.includes(PF.mood)) && (PF.genre == 'all' || t.styles.concat(ODD).some(x => SBY[x].genre == PF.genre)));
}
function render() {
  const el = $('#remix'); if (!el) return;
  const list = shown();
  el.innerHTML = `<h2>Remix maker</h2><p class="hint">Old tunes in new styles. Tap a style under a tune and it opens in the Studio. Spin again there gives a fresh take on the same style.</p>
  <div class="fams" role="group" aria-label="Mood">${chips([['all', 'All moods'], ...MOODS], PF.mood, 'mood')}</div>
  <div class="fams" role="group" aria-label="Style family">${chips([['all', 'All styles'], ...GENRES], PF.genre, 'genre')}</div>
  <p class="rmx-lbl" id="rmxModeL">Mode</p>
  <div class="fams" role="group" aria-labelledby="rmxModeL">${chips(MODEN, PF.mode, 'mode')}</div>
  <p class="rmx-lbl" id="rmxPartL">What are you practising?</p>
  <div class="fams" role="group" aria-labelledby="rmxPartL">${chips(PARTS, PF.part, 'part')}</div>
  <div class="msg" id="rmxMsg" role="status"></div>
  <div class="rmx-list">${list.length ? list.map(t => `<div class="rmx-tune${PF.last && PF.last.tune == t.id ? ' on' : ''}"><h3>${esc(t.name)}</h3><small>${esc(t.by)} · public domain</small>
    <div class="rmx-sty">${(PF.genre == 'all' ? t.styles : [...t.styles.filter(x => SBY[x].genre == PF.genre), ...t.styles.filter(x => SBY[x].genre != PF.genre)]).map(x => chipS(t, x)).join('')}</div>
    <div class="rmx-sty rmx-odd" role="group" aria-label="${esc(t.name)} in odd time"><span class="rmx-oddl">Odd time</span>${ODD.filter(x => !t.styles.includes(x)).map(x => chipS(t, x)).join('')}</div></div>`).join('')
    : '<p class="rmx-none">No tunes match both. Try All moods.</p>'}</div>
  <div class="tools"><button class="btn" data-go="home">Back</button></div>
  <p class="rmx-note">Every tune here is public domain, played from the composer's own score or the traditional tune, never from a modern recording or arrangement. The drums, bass, chords and fills are made fresh each time.</p>`;
  for (const b of el.querySelectorAll('[data-mood]')) b.onclick = () => { PF.mood = b.dataset.mood; save(); render(); };
  for (const b of el.querySelectorAll('[data-genre]')) b.onclick = () => { PF.genre = b.dataset.genre; save(); render(); };
  for (const b of el.querySelectorAll('[data-mode]')) b.onclick = () => { PF.mode = b.dataset.mode; save(); render(); };
  for (const b of el.querySelectorAll('[data-part]')) b.onclick = () => { PF.part = b.dataset.part; save(); render(); };
  for (const b of el.querySelectorAll('[data-t]')) b.onclick = () => make(b.dataset.t, b.dataset.s, b);
  for (const row of el.querySelectorAll('.fams')) { const on = row.querySelector('.on'); if (on && on.scrollIntoView) try { on.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { } }
}
const modeTxt = g => g.M.same ? '' : ` in ${NN[g.t.key]} ${MODEW[g.M.name]}`;
const newSeed = () => (Math.floor(Math.random() * 4294967295) >>> 0) || 1;
async function open(g, tab, keep) {
  if (keep) { // a spin keeps what you muted
    const old = C.song && C.song(); if (old) { for (const k in g.S.lanes) if (old.lanes[k]) g.S.lanes[k].mute = !!old.lanes[k].mute; if (old.drumMute) g.S.drumMute = true; }
  }
  try { await C.load(Object.values(g.S.lanes).map(l => l.inst), g.S.drumRows); } catch (e) { }
  return C.openBeat(g.S, tab);
}
async function make(tid, sid, b) {
  C.unlock(); const g = build(tid, sid, { seed: newSeed(), part: PF.part, mode: PF.mode }); if (!g) return;
  g.S.remix.part = PF.part; PF.last = { tune: tid, style: sid }; save();
  const msg = $('#rmxMsg'); if (b) b.disabled = true; if (msg) msg.textContent = 'Loading sounds…';
  const tab = g.S.part ? (g.S.part == 'drums' ? 'drums' : PL[g.S.part]) : (g.s.mel.on == 'bass' ? 'bass' : 'lead');
  const ok = await open(g, tab);
  if (b) b.disabled = false; if (msg) msg.textContent = '';
  if (ok) C.note(`${g.S.label}${modeTxt(g)}, as ${g.s.name.toLowerCase()} at ${g.S.bpm} bpm.` + (g.S.part ? ` Your ${PW[g.S.part]} is out front. Tap Mute my ${PW[g.S.part]} and play along.` : ' Tap Spin again for a new take.'));
  return ok;
}
async function spin() {
  const old = C.song && C.song(); if (!old || !old.remix || !TBY[old.remix.tune] || !SBY[old.remix.style]) return false;
  const part = old.remix.part || 'listen', g = build(old.remix.tune, old.remix.style, { seed: newSeed(), part, mode: old.remix.mode });
  g.S.remix.part = part;
  const ok = await open(g, C.tab ? C.tab() : 'drums', true);
  if (ok) C.note(`New take on ${g.t.name}${modeTxt(g)}, ${g.s.name.toLowerCase()} at ${g.S.bpm} bpm. Same tune, new drums, chords and fills.`);
  return ok;
}
function show(v) { if (v == 'remix') render(); }
window.cadenceRemix = { show, TUNES, STYLES, ODD, build, spin, make, parseMel, barLen, fit };
})();
