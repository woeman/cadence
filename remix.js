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
const j = (...a) => a.join(' | ');

const TUNES = [
  { id: 'greensleeves', name: 'Greensleeves', by: 'Traditional English tune, 1500s', src: 'the old ballad tune as printed in early ballad and hymn books',
    key: 9, minor: true, num: 3, den: 4, bpm: 88, mood: ['dreamy', 'chill'], styles: ['dnb', 'lofi', 'bossa'],
    pick: 'A4:1', mel: j(GS_V1, GS_V2, GS_R, GS_R2),
    ch: 'Am | C | G | Em | Am | F | E7 | E7 | Am | C | G | Em | Am | E7 | Am | Am | C | G | G | Em | Am | F | E7 | E7 | C | G | G | Em | Am | E7 | Am | Am' },
  { id: 'mountainking', name: 'In the Hall of the Mountain King', by: 'Edvard Grieg, 1875', src: 'from Grieg\'s score for Peer Gynt',
    key: 11, minor: true, num: 4, den: 4, bpm: 104, mood: ['dark', 'upbeat'], styles: ['slapfunk', 'trap', 'jungle'],
    mel: j(MK_A, MK_A, MK_B, MK_B),
    ch: 'Bm | C#7 C | Bm | Bm | Bm | C#7 C | Bm | Bm | F# | F#7 | F# | F#7 | F# | F#7 | F# | F#7' },
  { id: 'gymnopedie', name: 'Gymnopédie No. 1', by: 'Erik Satie, 1888', src: 'from Satie\'s piano score',
    key: 2, minor: false, num: 3, den: 4, bpm: 72, mood: ['chill', 'dreamy'], styles: ['lofi', 'neosoul', 'ambientdnb'],
    mel: 'r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | F#4:3 | -:3 | -:3 | -:3 | r:1 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | C#5:3 | F#5:3 | E4:3 | -:3 | -:3 | A4:1 B4 C5 | E5 D5 B4 | D5 C5 B4 | D5:3 | -:2 D5:1 | E5 F5 G5 | A5 C5 D5 | E5 D5 B4 | D5:3 | -:2 D5:1 | G5:3 | F#5:3 | B4:1 A4 B4 | C#5 D5 E5 | C#5 D5 E5 | F#4:3 | C5:3 | D5:3',
    ch: 'Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | Gmaj7 | Dmaj7 | F#m | Bm | Em | Em | Dm | Am | Em7 | Em7 | Dsus | D7 | Dm7 | Dsus | Em7 | Dsus | D7 | Em | F#m | Bm | A | F#m7 | Em7 | Am7 | D' },
  { id: 'ode', name: 'Ode to Joy', by: 'Ludwig van Beethoven, 1824', src: 'the tune from the last movement of his Ninth Symphony',
    key: 2, minor: false, num: 4, den: 4, bpm: 116, mood: ['upbeat'], styles: ['bossa', 'gospelhouse', 'afrobeat'],
    mel: 'F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4:1.5 E4:.5 E4:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2 | E4:1 E4 F#4 D4 | E4:1 F#4:.5 G4 F#4:1 D4 | E4:1 F#4:.5 G4 F#4:1 E4 | D4:1 E4 A3:2 | F#4:1 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2',
    ch: 'D | A | D | A | D | A | D | A:2 D:2 | A:2 D:2 | A:2 D:2 | A7 | D:2 A:2 | D | A | D | A:2 D:2' },
  { id: 'scarborough', name: 'Scarborough Fair', by: 'Traditional English ballad', src: 'the traditional ballad tune as collected from folk singers, not any later arrangement',
    key: 2, minor: true, num: 3, den: 4, bpm: 96, mood: ['chill', 'dark'], styles: ['dub', 'triphop', 'lofi'],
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
    key: 7, minor: true, tr: -2, num: 3, den: 4, bpm: 120, mood: ['dark'], styles: ['triphop', 'synthwave', 'trap'],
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
    key: 2, minor: true, tr: 5, num: 4, den: 4, bpm: 100, mood: ['dark', 'upbeat'], styles: ['reggaeton', 'triphop', 'dub'],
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
  { id: 'newbritain', name: 'Amazing Grace', by: 'Anonymous, Virginia Harmony, 1831', src: 'the soprano of the hymntune New Britain, Virginia Harmony 1831, as printed by the Mutopia Project',
    key: 7, minor: false, num: 3, den: 4, bpm: 76, mood: ['chill', 'dreamy'], styles: ['lofi', 'neosoul', 'ambientdnb'],
    pick: 'D4:1',
    mel: 'G4:2 B4:.5 G4:.5 | B4:2 A4:1 | G4:2 E4:1 | D4:2 D4:1 | G4:2 B4:.5 G4:.5 | B4:2 A4:1 | D5:3 | B4:1 D5:1.5 B4:.5 | D5:.5 B4:.5 G4:2 | D4:1 E4:1.5 G4:.5 | G4:.5 E4:.5 D4:2 | D4:1 G4:2 | B4:.5 G4:.5 B4:2 | A4:1 G4:2 | G4:2 r:1',
    ch: 'G | G | Em | D | G | G | D | G | G | D | G | G | G | D | G' },
  { id: 'silentnight', name: 'Silent Night', by: 'Franz Gruber, 1818', src: 'the soprano of Gruber\'s Stille Nacht as printed by the Mutopia Project',
    key: 10, minor: false, num: 6, den: 8, bpm: 66, mood: ['chill', 'dreamy'], styles: ['lofi', 'neosoul', 'ambientdnb'],
    mel: 'F4:.75 G4:.25 F4:.5 D4:1.5 | F4:.75 G4:.25 F4:.5 D4:1.5 | C5:1 C5:.5 A4:1.5 | Bb4:1 Bb4:.5 F4:1.5 | G4:1 G4:.5 Bb4:.75 A4:.25 G4:.5 | F4:.75 G4:.25 F4:.5 D4:1.5 | G4:1 G4:.5 Bb4:.75 A4:.25 G4:.5 | F4:.75 G4:.25 F4:.5 D4:1.5 | C5:1 C5:.5 Eb5:.75 C5:.25 A4:.5 | Bb4:1.5 D5:1.5 | Bb4:.75 F4:.25 D4:.5 F4:.75 Eb4:.25 C4:.5 | Bb4:3',
    ch: 'Bb | Bb | F | Bb | Eb | Bb | Eb | Bb | F | Bb | F | Bb' },
  { id: 'popweasel', name: 'Pop Goes the Weasel', by: 'Traditional, printed 1922', src: 'the tune as printed in John N. Richards, Dramatized Rhythm Plays, 1922',
    key: 7, minor: false, num: 6, den: 8, bpm: 112, mood: ['upbeat'], styles: ['surf', 'afrobeat', 'boogaloo'],
    pick: 'D4:.5',
    mel: 'G4:1 G4:.5 A4:1 A4:.5 | B4:.5 D5:.5 B4:.5 G4:1 D4:.5 | G4:1 G4:.5 A4:1 A4:.5 | B4:1.5 G4:1 r:.5 | G4:1 G4:.5 A4:1 A4:.5 | B4:.5 D5:.5 B4:.5 G4:1 r:.5 | E5:.5 r:.5 r:.5 A4:1 C5:.5 | B4:1.5 G4:1 r:.5 | G5:1.5 E5:1 G5:.5 | F#5:.5 A5:.5 F#5:.5 D5:1 r:.5 | G5:1 G5:.5 E5:1 A5:.5 | F#5:1.5 D5:1 r:.5 | C5:1 B4:.5 C5:1 D5:.5 | E5:1 F#5:.5 G5:1 r:.5 | E5:.5 r:.5 r:.5 A4:1 C5:.5 | B4:1.5 G4:1 r:.5',
    ch: 'G | G | G | G | G | G | C | G | G | D | G | D | C | G | C | G' },
  { id: 'furelise', name: 'Für Elise', by: 'Ludwig van Beethoven, 1810', src: 'the opening of Beethoven\'s piano piece, from the Breitkopf and Härtel edition of 1888 as printed by the Mutopia Project',
    key: 9, minor: true, num: 3, den: 8, bpm: 72, mood: ['chill', 'dreamy'], styles: ['lofi', 'neosoul', 'triphop'],
    pick: 'E5:.25 D#5:.25',
    mel: 'E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 r:.25 C4:.25 E4:.25 A4:.25 | B4:.5 r:.25 E4:.25 G#4:.25 B4:.25 | C5:.5 r:.25 E4:.25 E5:.25 D#5:.25 | E5:.25 D#5:.25 E5:.25 B4:.25 D5:.25 C5:.25 | A4:.5 r:.25 C4:.25 E4:.25 A4:.25 | B4:.5 r:.25 E4:.25 C5:.25 B4:.25 | A4:1 r:.5',
    ch: 'Am | Am | E7 | Am | Am | Am | E7 | Am' },
  { id: 'fifth', name: 'Symphony No. 5, opening', by: 'Ludwig van Beethoven, 1808', src: 'the violin line from the opening of Beethoven\'s Fifth Symphony, from the Breitkopf and Härtel edition of 1862-65 as printed by the Mutopia Project',
    key: 0, minor: true, num: 2, den: 4, bpm: 108, mood: ['dark', 'upbeat'], styles: ['trap', 'jungle', 'synthwave'],
    mel: 'r:.5 G4:.5 G4:.5 G4:.5 | Eb4:2 | r:.5 F4:.5 F4:.5 F4:.5 | D4:2 | D4:2 | r:2 | r:2 | r:.5 Eb5:.5 Eb5:.5 Eb5:.5 | C5:2',
    ch: 'Cm | Cm | G | G | G | Cm | Cm | Cm | Cm' },
  { id: 'winter', name: 'Winter, first movement', by: 'Antonio Vivaldi, 1725', src: 'the solo violin line from the first movement of Vivaldi\'s Winter, as printed by the Mutopia Project',
    key: 5, minor: true, num: 4, den: 4, bpm: 84, mood: ['dark', 'upbeat'], styles: ['dnb', 'synthwave', 'jungle'],
    mel: 'Bb5:.5 Bb5 Bb5 Bb5 Bb5 Bb5 Bb5 Bb5 | Bb5:.5 Bb5 Bb5 Bb5 Bb5 Bb5 Bb5 Bb5 | Ab5:.5 Ab5 Ab5 Ab5 Ab5 Ab5 Ab5 Ab5 | Db5:.5 Db5 Db5 Db5 Db5 Db5 Db5 Db5 | Eb5:.5 Eb5 Eb5 Eb5 Eb5 Eb5 Eb5 Eb5 | D5:.5 D5 D5 D5 D5 D5 D5 D5 | Eb5:.5 Eb5 Eb5 Eb5 Eb5 Eb5 Eb5 Eb5 | D5:.5 D5 D5 D5 D5 D5 D5 D5 | C5:.125 C6:.125 C6:.125 G5:.125 G5:.125 Eb5:.125 Eb5:.125 C5:.125 C5:.125 C6:.125 C6:.125 G5:.125 G5:.125 Eb5:.125 Eb5:.125 C5:.125 C5:.125 C6:.125 Bb5:.125 Ab5:.125 G5:.125 F5:.125 Eb5:.125 D5:.125 C5:.125 C6:.125 Bb5:.125 Ab5:.125 G5:.125 F5:.125 Eb5:.125 D5:.125 | C5:.125 G4:.125 C5:.125 Eb5:.125 C5:.125 G4:.125 C5:.125 Eb5:.125 C5:.125 G4:.125 C5:.125 Eb5:.125 C5:.125 G4:.125 C5:.125 Eb5:.125 C4:2',
    ch: 'Fm | Fm | Db | Db | Eb | D | Eb | D | Fm | Fm' },
  { id: 'gnossienne', name: 'Gnossienne No. 1', by: 'Erik Satie, 1890', src: 'the top line of Satie\'s piano piece, from the Salabert edition of 1913 as printed by the Mutopia Project',
    key: 5, minor: true, num: 4, den: 4, bpm: 66, mood: ['dreamy', 'chill'], styles: ['lofi', 'neosoul', 'ambientdnb'],
    mel: 'r:1 C5:.5 Eb5:.5 D5:1 C5:1 | B4:2 B4:2 | r:1 C5:.5 Eb5:.5 D5:1 C5:1 | F5:2 F5:2 | r:1 C5:.5 Eb5:.5 D5:1 C5:1 | B4:2 G4:2',
    ch: 'Fm | Fm | Fm | Fm | Fm | Cm' },
  { id: 'turca', name: 'Rondo alla Turca', by: 'Wolfgang Amadeus Mozart, published 1784', src: 'the right-hand opening of Mozart\'s Rondo alla Turca, as printed by the Mutopia Project',
    key: 9, minor: true, num: 2, den: 4, bpm: 120, mood: ['upbeat'], styles: ['surf', 'boogaloo', 'afrobeat'],
    pick: 'B4:.25 A4:.25 G#4:.25 A4:.25',
    mel: 'C5:.5 r:.5 D5:.25 C5:.25 B4:.25 C5:.25 | E5:.5 r:.5 F5:.25 E5:.25 D#5:.25 E5:.25 | B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 | C6:1 A5:.5 C6:.5',
    ch: 'Am | E7 | Am | Am' },
  { id: 'spring', name: 'Spring, first movement', by: 'Antonio Vivaldi, 1725', src: 'the solo violin line from the first movement of Vivaldi\'s Spring, as printed by the Mutopia Project',
    key: 4, minor: false, num: 4, den: 4, bpm: 108, mood: ['upbeat', 'dreamy'], styles: ['bossa', 'deephouse', 'surf'],
    pick: 'E5:.5',
    mel: 'G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 A5:.25 B5:.25 A5:.5 G#5:.5 F#5:.5 D#5:.5 B4:.5 E5:.5 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 A5:.25 B5:.25 A5:.5 G#5:.5 F#5:1 r:.5 E5:.5',
    ch: 'E | E | B | E | E | B' },
  { id: 'nachtmusik', name: 'Eine kleine Nachtmusik, opening', by: 'Wolfgang Amadeus Mozart, 1787', src: 'the first violin line from the opening of Mozart\'s Eine kleine Nachtmusik, as printed by the Mutopia Project',
    key: 7, minor: false, num: 4, den: 4, bpm: 126, mood: ['upbeat'], styles: ['surf', 'afrobeat', 'gospelhouse'],
    mel: 'G5:1 r:.5 D5:.5 G5:1 r:.5 D5:.5 | G5:.5 D5:.5 G5:.5 B5:.5 D6:1 r:1 | C6:1 r:.5 A5:.5 C6:1 r:.5 A5:.5 | C6:.5 A5:.5 F#5:.5 A5:.5 D5:1 r:1 | G5:.5 r:.5 G5:1.5 B5:.5 A5:.5 G5:.5',
    ch: 'G | G | C | D7 | G' },
  { id: 'nocturne', name: 'Nocturne in E-flat, Op. 9 No. 2', by: 'Frédéric Chopin, 1833', src: 'the top line of Chopin\'s nocturne, from the G. Schirmer edition of 1881 as printed by the Mutopia Project',
    key: 3, minor: false, num: 12, den: 8, bpm: 66, mood: ['dreamy', 'chill'], styles: ['lofi', 'neosoul', 'bossa'],
    pick: 'Bb4:.5',
    mel: 'G5:1.5 G5:.5 F5:.5 G5:.5 F5:1.5 Eb5:1 Bb4:.5 | G5:1 C5:.5 C6:1 G5:.5 Bb5:1.5 Ab5:1 G5:.5 | F5:1.5 G5:1 D5:.5 Eb5:1.5 C5:1.5',
    ch: 'Eb | Ab | Eb' },
  { id: 'summer', name: 'Summer, first movement', by: 'Antonio Vivaldi, 1725', src: 'the solo violin line from the first movement of Vivaldi\'s Summer, as printed by the Mutopia Project',
    key: 7, minor: true, num: 3, den: 8, bpm: 72, mood: ['dark', 'chill'], styles: ['triphop', 'dub', 'lofi'],
    mel: 'r:.5 Bb5:.5 A5:.5 | r:.5 Bb4:.5 A4:.5 | r:.5 C5:.25 D5:.25 Eb5:.5 | r:.5 A4:.25 Bb4:.25 C5:.5 | Bb5:1 r:.5 | C5:.5 Bb4:.5 A4:.5 | C6:1 r:.5 | D5:.5 C5:.5 Bb4:.5 | D6:1 r:.5 | Eb5:.5 D5:.5 C5:.5 | F#4:1.5 | Bb5:.5 A5:.5 G5:.5 | F#5:.5 Eb5:.5 D5:.5 | C5:1.5 | C5:1.5',
    ch: 'Gm | Gm | Cm | Gm | Gm | Cm | Cm | Gm | Gm | Cm | D | Gm | D | Cm | Cm' },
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
  synth: { kick: ['909_kick', '808_kick', 'kick'], snare: ['808_snare', '909_snare', 'snare'], clap: ['808_clap', 'clap'], hat: ['808_chh', 'chh'], open: ['808_ohh', 'ohh'], tom: ['808_tomlo', 'tom'], crash: ['808_cym', 'crash'] },
};
const perc = (k, x) => Object.assign({}, KIT[k], x);
const PADROLES = ['hat', 'shaker', 'ride', 'open', 'conga', 'rim'];

const STYLES = [
  { id: 'dnb', name: 'Liquid drum and bass', short: 'Liquid DnB', genre: 'dnb', bpm: [170, 174], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.studio,
    drums: [{ kick: 'X.........X.....', snare: '....X.......X...', ghost: '.......g.g....g.', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X.X.......X.....', snare: '....X.......X...', ghost: '..g....g......g.', hat: 'x.xox.x.x.xox.x.', open: '..............x.' },
      { kick: 'X.........X..X..', snare: '....X.......X...', ghost: '.g.....g.g......', ride: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X.........X.....', snare: '....X.....g.XgXg' },
    bass: { snd: ['sub', 'bass808'], pats: [['R---------R-----', '----------5---a-'], ['R-------------R-', '------5---R---a-'], ['R---------R-----', 'O-----5---R-----']], vol: 1 },
    harm: { snd: ['rhodessoft', 'rhodes'], mode: 'pad', color: '9th', vol: .45 },
    mel: { snd: ['vibsoft', 'vibhard'], lo: 62, hi: 86, vol: .7 }, tex: { id: ['tx_rain', 'tx_air'], every: 8, v: .4 }, riser: 'fx_riser4', rev: .35,
    why: 'Liquid drum and bass at {bpm} bpm: a rolling two-step break with soft ghost snares, a deep sub on the roots and airy pads holding the chords. The tune floats over it at half speed on Rhodes, so the drums feel fast while the melody stays calm.' },
  { id: 'ambientdnb', name: 'Ambient drum and bass', short: 'Ambient DnB', genre: 'dnb', bpm: [166, 172], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.studio, half: true,
    drums: [{ kick: 'X.........X.....', snare: '....X.......X...', hat: '..o...o...o...o.' },
      { kick: 'X.......X.X.....', snare: '....X.......X...', ride: 'x...x...x...x...', ghost: '.........g......' },
      { kick: 'X.........X.....', snare: '....X.......X..g', hat: 'o.o.o.o.o.o.o.o.' }],
    fill: { kick: 'X.........X.....', snare: '....X.......XgXg' },
    bass: { snd: ['sub', 'bass808'], pats: [['R---------------', '--------5-------'], ['R-------R-------', 'R-------5-------']], vol: .95 },
    harm: { snd: ['strings', 'rhodessoft'], mode: 'pad', color: '9th', vol: .4 },
    mel: { snd: ['vibsoft', 'rhodessoft'], lo: 64, hi: 88, vol: .65 }, tex: { id: ['tx_ocean', 'tx_air'], every: 8, v: .45 }, riser: 'fx_swell', rev: .5,
    why: 'Ambient drum and bass at {bpm} bpm: a light, airy break, a sub that barely moves and a wide pad bed, with the tune on bells at half speed. Most of it is space, so the melody can breathe.' },
  { id: 'jungle', name: 'Jungle', short: 'Jungle', genre: 'dnb', bpm: [168, 176], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.studio,
    drums: [{ kick: 'X.X.......XX....', snare: '....X..X.X..X..X', ghost: '.......g......g.', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.X.......X.....', snare: '....X.g..g..X.g.', ghost: '..g....g....g..g', ride: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X..X......X..X..', snare: '....X.......X..X', ghost: '.g.g..g..g....g.', hat: 'xoxoxoxoxoxoxoxo' }],
    fill: { kick: 'X.....X.........', snare: 'X.gXg.XgX.gXgXgX' },
    bass: { snd: ['reese', 'wobble'], pats: [['R-------R-------', 'R---------R---a-'], ['R---------------', 'O-------5-------']], vol: .9 },
    harm: { snd: ['rhodesbark', 'strings'], mode: 'comp', pats: [['X-----------....', '........X-------'], ['X---------------', '----------------']], color: '7th', vol: .5 },
    mel: { snd: ['vibhard', 'rhodesbark'], lo: 64, hi: 91, vol: .65 }, crash: 'fx_impact', rev: .25,
    why: 'Jungle at {bpm} bpm: chopped-up breakbeats with snares jumping all over the bar, a grinding Reese bass under the roots and stabbed Rhodes chords. The tune rides on top on hard-mallet vibes.' },
  { id: 'lofi', name: 'Lo-fi hip hop', short: 'Lo-fi', genre: 'hiphop', bpm: [78, 88], num: 4, den: 4, group: [2, 2], spb: 4, swing: .6, kit: KIT.lofi,
    drums: [{ kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.....X...X..X..', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x...', rim: '..............g.' },
      { kick: 'X..X......X.....', snare: '....X......gX...', hat: 'x.o.x.o.x.o.x.o.' }],
    fill: { kick: 'X......X..X.....', snare: '....X......gX.g.' },
    bass: { snd: ['ebassdark', 'ebass'], pats: [['R-----.R--...5--', 'R-----....5-R---'], ['R-------..R---..', '5-------R----a--']], vol: .85 },
    harm: { snd: ['rhodesdark', 'rhodessoft', 'felt'], mode: 'comp', pats: [['X-------...X----', '--------X-------'], ['X---------------', '..........X-----']], color: '9th', vol: .65 },
    mel: { snd: ['felt', 'rhodessoft', 'vibsoft'], lo: 60, hi: 84, vol: .85 }, tex: { id: ['tx_vinyl', 'tx_tape'], every: 4, v: .5 }, rev: .3,
    why: 'Lo-fi hip hop at {bpm} bpm: lazy, swung drums, dusty Rhodes chords with ninths on top, a round soft bass and vinyl crackle underneath. The tune sits on a soft piano so it feels like a memory.' },
  { id: 'trap', name: 'Slow heavy trap', short: 'Trap', genre: 'hiphop', bpm: [136, 144], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.trap, half: true,
    drums: [{ kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X......X..X.....', snare: '........X.......', hat: 'x.x.x.xxx.x.x.x.', open: '..............x.' },
      { kick: 'X.........X..X..', snare: '........X.......', clap: '........X.......', hat: 'x.x.x.x.x.xxxxx.' }],
    fill: { kick: 'X.........X.....', snare: '........X...X.XX', hat: 'xxxxxxxxxxxxxxxx' },
    bass: { snd: ['bass808', 'sub'], pats: [['R---------R-----', 'R-------------..'], ['R-------...R----', 'R-----------R-..']], vol: 1, lo: 26, hi: 43 },
    harm: { snd: ['strings', 'rhodesdark'], mode: 'pad', color: 'triad', vol: .4 },
    mel: { snd: ['grand', 'piano'], lo: 60, hi: 84, vol: .85 }, crash: 'fx_impact', rev: .3,
    why: 'Slow, heavy trap at {bpm} bpm with a half-time feel: the snare lands on beat 3, the hats tick in eighths with little rolls, and a long 808 booms on every chord. Dark strings hold the harmony and the tune stays on piano.' },
  { id: 'triphop', name: 'Trip-hop', short: 'Trip-hop', genre: 'hiphop', bpm: [84, 92], num: 4, den: 4, group: [2, 2], spb: 4, swing: .55, kit: KIT.room,
    drums: [{ kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.....XX..X.....', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.', ghost: '...........g....' },
      { kick: 'X......X.X......', snare: '....X.......X...', ride: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X......X..X.....', snare: '....X.......X.gX' },
    bass: { snd: ['ebassdark', 'sub'], pats: [['R-------..R-----', 'R-------5-------'], ['R-----..R-------', 'R---------5-----']], vol: .9 },
    harm: { snd: ['strings', 'rhodesdark'], mode: 'pad', color: 'triad', vol: .4 },
    mel: { snd: ['violin', 'vibsoft'], lo: 60, hi: 86, vol: .6 }, tex: { id: ['tx_vinyl', 'tx_tape'], every: 4, v: .45 }, rev: .45,
    why: 'Trip-hop at {bpm} bpm: a slow, heavy break, a dark bass that hangs on each root, strings holding the chords and dusty vinyl underneath. The tune sings over the top on a slurred solo violin, like a film score.' },
  { id: 'slapfunk', name: 'Funk with slap bass', short: 'Slap funk', genre: 'funk', bpm: [100, 108], num: 4, den: 4, group: [2, 2], spb: 4, swing: .52, kit: KIT.studio,
    drums: [{ kick: 'X..X..X...X..X..', snare: '....X......g.gX.', ghost: '.g.....g........', hat: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X.X...X..X......', snare: '....X..g....X...', ghost: '..g......g...g..', hat: 'xoxoxoxoxoxoxox.', open: '..............x.' },
      { kick: 'X..X.X....X..X..', snare: '....X.......X...', ghost: '.g..g..g.g......', hat: 'x.xox.xox.xox.xo' }],
    fill: { kick: 'X..X..X...X.....', snare: '....X.......XgXX' },
    bass: null,
    harm: { snd: ['gtrmute', 'wurli'], mode: 'comp', pats: [['..x.x..x..x.x..x', '..x.x..x..x...x.'], ['.x..x.x..x..x.x.', '.x..x.x..x..xx..']], color: '9th', vol: .6 },
    stabs: { snd: ['rhodesbark', 'vibhard'], pats: [['x.....x.........', '................'], ['........x.x.....', '................']], vol: .55 },
    mel: { snd: ['ebass', 'ebassst'], lo: 35, hi: 60, vol: 1, on: 'bass' }, rev: .15,
    why: 'Funk at {bpm} bpm with the tune itself played on punchy electric bass, short and hard like slap. A muted guitar chops the chords between the beats, barking Rhodes stabs punch the gaps and the drums keep busy sixteenths.' },
  { id: 'boogaloo', name: 'Funk boogaloo', short: 'Boogaloo', genre: 'funk', bpm: [108, 116], num: 4, den: 4, group: [2, 2], spb: 4, swing: .56, kit: perc('studio', { tamb: ['tamb', 'shaker'], cowbell: ['cowbell'] }),
    drums: [{ kick: 'X..X..X...X.....', snare: '....X.......X...', ghost: '..g....g.g....g.', hat: 'x.x.x.x.x.x.x.x.', tamb: '....x.......x...' },
      { kick: 'X.....X.X..X....', snare: '....X..g....X...', ghost: '.g........g.....', hat: 'xxxxxxxxxxxxxxxx', tamb: '....x.......x...' },
      { kick: 'X..X..X...X..X..', snare: '....X.......X..g', hat: 'x.x.x.x.x.x.x.x.', cowbell: 'x...x...x...x...' }],
    fill: { kick: 'X..X..X.........', snare: '....X.....gXgXgX' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R..O.R.5..R..7.R', 'R.xR..O.5..R.7O.'], ['R...O.R.5..7.R..', 'R..x.O.R5.7..OR.']], vol: .9 },
    harm: { snd: ['wurli', 'gtrmute'], mode: 'comp', pats: [['..x...x...x...x.', '..x...x...x.x...'], ['X--.x..x.X--.x..', 'X--.x..x.X------']], color: '7th', vol: .55 },
    mel: { snd: ['vibhard', 'jazzgtr'], lo: 58, hi: 84, vol: .65 }, rev: .2,
    why: 'Funk boogaloo at {bpm} bpm: a strutting backbeat with tambourine, a bouncing electric bass that jumps between root, octave and fifth, and a Wurlitzer chopping the offbeats. The tune is on hard-mallet vibes.' },
  { id: 'neosoul', name: 'Neo-soul', short: 'Neo-soul', genre: 'funk', bpm: [76, 86], num: 4, den: 4, group: [2, 2], spb: 4, swing: .62, kit: KIT.lofi,
    drums: [{ kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X.....X...X..X..', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x...', rim: '..........g.....' },
      { kick: 'X..X......X.....', snare: '....X......gX...', hat: 'x.o.x.o.x.o.x.o.' }],
    fill: { kick: 'X......X..X.....', snare: '....X......gX.gg' },
    bass: { snd: ['ebassdark', 'ebass'], pats: [['R-----.R--...5--', 'R-------..R---a-'], ['R-------..R-5-..', 'R-----5---R---a-']], vol: .85 },
    harm: { snd: ['rhodes', 'rhodessoft'], mode: 'comp', pats: [['X-------...X----', 'X-----..X-----..'], ['X---------------', '..........X-----']], color: '9th', vol: .65 },
    mel: { snd: ['vibsoft', 'gtrchorus'], lo: 60, hi: 84, vol: .62 }, rev: .3,
    why: 'Neo-soul at {bpm} bpm: lazy drums that lean back behind the beat, lush Rhodes chords with ninths, and a warm bass that slides into each change. The tune is on soft-mallet vibes.' },
  { id: 'bossa', name: 'Bossa nova', short: 'Bossa', genre: 'latin', bpm: [124, 134], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: perc('studio', { shaker: ['shaker', 'cabasa'] }),
    drums: [{ kick: 'X..X....X..X....', rim: 'x..x..x...x..x..', shaker: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X..X....X..X....', rim: '..x..x...x..x...', shaker: 'xoxoxoxoxoxoxoxo' }],
    fill: { kick: 'X..X....X.......', rim: 'x..x..x...x.x.x.' },
    bass: { snd: ['dbpizz', 'ebassdark'], pats: [['R-----5-R-----5-', 'R-----5---R---5-'], ['R-----5-O-----5-', 'R-----5-R-----a-']], vol: .9 },
    harm: { snd: ['jazzgtr', 'gtrchorus'], mode: 'comp', pats: [['x..x..x...x..x..', '..x..x...x..x...'], ['x.x..x.x..x..x..', 'x.x..x.x..x.....']], color: '7th', vol: .6 },
    mel: { snd: ['flute', 'vibsoft'], lo: 62, hi: 86, vol: .55 }, rev: .25,
    why: 'Bossa nova at {bpm} bpm: a soft rim click in the two-bar bossa pattern, a shaker, double bass on root and fifth, and nylon-style guitar chords with sevenths pushing just ahead of the beat. The tune is on a slurred flute.' },
  { id: 'reggaeton', name: 'Reggaeton', short: 'Reggaeton', genre: 'latin', bpm: [92, 98], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.trap,
    drums: [{ kick: 'X...X...X...X...', snare: '...x..x....x..x.', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X...X...X...X...', snare: '...x..x....x..x.', rim: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X...X...X...X...', snare: '...x..x...xxxxxx' },
    bass: { snd: ['bass808', 'sub'], pats: [['R--R----R--R----', 'R--R----R--R----'], ['R-------R-------', 'R--R----R-------']], vol: .95, lo: 28, hi: 45 },
    harm: { snd: ['marimba', 'gtrmute'], mode: 'comp', pats: [['x..x..x.x..x..x.', 'x..x..x.x..x..x.'], ['X-------X-------', 'X-------X-------']], color: 'triad', vol: .5 },
    mel: { snd: ['vibhard', 'violin'], lo: 62, hi: 86, vol: .62 }, crash: 'fx_impact', rev: .2,
    why: 'Reggaeton at {bpm} bpm: the dembow beat (kick on every beat, snare on the "and" of 2 and 4), a booming 808 on the roots and marimba chords in the same bouncing rhythm. The tune sits on hard-mallet vibes.' },
  { id: 'afrobeat', name: 'Afrobeat', short: 'Afrobeat', genre: 'latin', bpm: [108, 116], num: 4, den: 4, group: [2, 2], spb: 4, swing: .52, kit: perc('studio', { shaker: ['shaker'], cowbell: ['cowbell', 'agogo'], conga: ['conga', 'congamute'] }),
    drums: [{ kick: 'X.....X...X.....', snare: '....X.......X...', ghost: '..g..g.g......g.', hat: 'xoxoxoxoxoxoxoxo', cowbell: 'x..x..x...x.x...', conga: '..x.x.....x.x.x.' },
      { kick: 'X..X......X..X..', snare: '....X.......X...', ghost: '.g......g.g.....', shaker: 'x.x.x.x.x.x.x.x.', cowbell: 'x..x..x...x.x...', conga: '..x.x..x..x.x...' }],
    fill: { kick: 'X.....X.........', snare: '....X.......XgXg', conga: 'x.x.x.x.x.x.x.x.' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R..R..5.O..R.5..', 'R.R...5.R..O.5..'], ['R.....R.5..R..O.', 'R..5..R.O..5.R..']], vol: .9 },
    harm: { snd: ['gtrmute', 'gtrchorus'], mode: 'comp', pats: [['.x.x.x.x.x.x.x.x', '.x.x.x.x.x.x.x.x'], ['x.xx.x.xx.x.xx.x', 'x.xx.x.xx.x.xx.x']], color: '7th', vol: .45 },
    mel: { snd: ['vibhard', 'jazzgtr'], lo: 60, hi: 84, vol: .62 }, rev: .2,
    why: 'Afrobeat at {bpm} bpm: a busy kit with a cowbell pattern and congas weaving around it, a bass that loops a short riff on each chord, and a muted guitar scratching sixteenths. The tune is on hard-mallet vibes.' },
  { id: 'dub', name: 'Dub reggae', short: 'Dub', genre: 'latin', bpm: [70, 78], num: 4, den: 4, group: [2, 2], spb: 4, swing: .55, kit: KIT.room,
    drums: [{ kick: '........X.......', rim: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: '........X.......', snare: '........X.......', hat: 'x.xox.x.x.xox.x.', open: '..............x.' },
      { kick: '........X.......', rim: '........X.....g.', hat: 'x.o.x.o.x.o.x.o.' }],
    fill: { kick: '........X.......', snare: '........X...XgXg' },
    bass: { snd: ['ebassdark', 'sub'], pats: [['R-----..R-5-....', 'O---5---R-------'], ['R---..R-5---..R-', 'R---..O-5---R---']], vol: 1 },
    harm: { snd: ['gtrmute', 'rhodesdark'], mode: 'comp', pats: [['..x...x...x...x.', '..x...x...x...x.']], color: 'triad', vol: .45 },
    mel: { snd: ['rhodesdark', 'vibsoft'], lo: 60, hi: 84, vol: .6 }, rev: .55,
    why: 'Dub reggae at {bpm} bpm: the one-drop beat (kick and rim together on beat 3), a deep bass carrying the weight, muted guitar skanks on the offbeats and lots of reverb and echo. The tune is on a dark Rhodes.' },
  { id: 'deephouse', name: 'Deep house', short: 'Deep house', genre: 'house', bpm: [120, 124], num: 4, den: 4, group: [2, 2], spb: 4, swing: .52, kit: KIT.house, build: true,
    drums: [{ kick: 'X...X...X...X...', clap: '....x.......x...', open: '..x...x...x...x.', hat: 'x.o.x.o.x.o.x.o.' },
      { kick: 'X...X...X...X...', clap: '....x.......x...', open: '..x...x...x...x.', shaker: 'xoxoxoxoxoxoxoxo' },
      { kick: 'X...X...X...X...', clap: '....x.......x..o', hat: '.xx..xx..xx..xx.', open: '..x...x...x...x.' }],
    fill: { kick: 'X...X...X...X...', clap: '....x.......xxxx' },
    bass: { snd: ['housebass', 'moogbass'], pats: [['..R-..O-..R-..5-', '..R-..O-..R-.a--'], ['R-..R..O..R-..5.', 'R-..R..O..5-..R.']], vol: .9 },
    harm: { snd: ['rhodes', 'rhodessoft'], mode: 'comp', pats: [['x..x..x.........', '..x..x....x.....'], ['..x...x...x...x.', '..x...x...x.x...']], color: '9th', vol: .55 },
    mel: { snd: ['vibhard', 'vibsoft'], lo: 62, hi: 86, vol: .6 }, riser: 'fx_riser4', rev: .3,
    why: 'Deep house at {bpm} bpm that builds: the first part is kick and hats, then claps and the full groove arrive. Jazzy Rhodes stabs with ninths, an offbeat bass that never fights the kick, and the tune on vibes.' },
  { id: 'gospelhouse', name: 'Gospel house', short: 'Gospel house', genre: 'house', bpm: [122, 126], num: 4, den: 4, group: [2, 2], spb: 4, swing: .54, kit: KIT.house,
    drums: [{ kick: 'X...X...X...X...', clap: '....X.......X...', open: '..x...x...x...x.', tamb: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'xoxoxoxoxoxoxoxo', open: '..x...x...x...x.' }],
    fill: { kick: 'X...X...X...X...', clap: '....X.....x.XxXx' },
    bass: { snd: ['housebass', 'ebass'], pats: [['R-..R-.O..R-..5.', 'R-..R-.O..5-..R.'], ['..R-..R-..R-..5-', '..R-..O-..R-.a--']], vol: .9 },
    harm: { snd: ['rhodesbark', 'rhodes'], mode: 'comp', pats: [['X--.X--.x.X-..x.', 'X--.X--.x.X-....'], ['X-------X-------', 'X-----x.X-------']], color: '7th', vol: .5 },
    mel: { snd: ['grand', 'piano'], lo: 60, hi: 86, vol: .85 }, riser: 'fx_riser2', rev: .3,
    why: 'Gospel house at {bpm} bpm: four on the floor with big claps on 2 and 4 and a tambourine, a hard-played Rhodes shouting the chords, and a pumping bass. The tune is on grand piano.' },
  { id: 'synthwave', name: 'Dark synthwave', short: 'Synthwave', genre: 'house', bpm: [96, 106], num: 4, den: 4, group: [2, 2], spb: 4, swing: .5, kit: KIT.synth,
    drums: [{ kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      { kick: 'X.......X.X.....', snare: '....X.......X...', clap: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' }],
    fill: { kick: 'X.......X.......', tom: '........x.x.x.x.', snare: '....X...........' },
    bass: { snd: ['moogbass', 'acid'], pats: [['R.R.R.R.R.R.R.R.', 'R.R.R.R.O.O.R.R.'], ['R.O.R.O.R.O.R.O.', 'R.O.R.O.5.O.R.O.']], vol: .85 },
    harm: { snd: ['polysynth', 'junopad', 'supersaw'], mode: 'pad', color: 'triad', vol: .45 },
    mel: { snd: ['gtrchorus', 'vibhard'], lo: 60, hi: 86, vol: .6 }, crash: 'crash', riser: 'fx_riser2', rev: .4,
    why: 'Dark synthwave at {bpm} bpm: a gated drum machine, a synth bass pulsing in eighths, and wide 80s poly synth chords. The tune is on a chorused clean guitar, like a night drive.' },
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
    bass: { snd: ['ebass', 'ebassst'], pats: [['R---O---5-R-5-', 'R---O---R-5---'], ['R-R-O-O-5-5-R-', 'R-R-O-O-5---a-']], vol: .9 },
    harm: { snd: ['hofner', 'gtrchorus'], mode: 'comp', pats: [['X---X---X-x-x-', 'X---X---X-----']], color: 'triad', vol: .45 },
    mel: { snd: ['violin', 'flute'], lo: 60, hi: 86, vol: .6 }, crash: 'crash', rev: .25,
    why: 'Folk rock in 7/8, counted 2+2+3: each bar is one eighth shorter than normal, so the tune trips forward. The kick and snare mark the three groups, the bass lands on each group, and a hollowbody guitar strums the chords. The tune is on a slurred violin.' },
  { id: 'odd54', name: 'Breakbeat in 5/4', short: '5/4', genre: 'rock', bpm: [132, 140], num: 5, den: 4, group: [3, 2], spb: 4, swing: .54, kit: KIT.studio,
    drums: [{ kick: 'X.....X.....X.......', snare: '........X.......X...', ghost: '...g.......g.....g..', hat: 'x.o.x.o.x.o.X.o.x.o.' },
      { kick: 'X.X...X.....X.x.....', snare: '........X.......X..g', ghost: '.....g.....g........', hat: 'x.xox.x.x.xoX.x.x.xo', open: '..............x.....' },
      { kick: 'X.....X..X..X.....X.', snare: '........X.......X...', ghost: '..g....g.......g....', ride: 'x.x.x.x.x.x.X.x.x.x.' }],
    fill: { kick: 'X.....X.....X.......', snare: '........X...XgXgXXXX' },
    bass: { snd: ['ebass', 'ebassst'], pats: [['R-----R---5-R---O-a-', 'R-----R---5-R-----a-'], ['R--R--5-----R--O--5-', 'R--R--5-----R-----a-']], vol: .9 },
    harm: { snd: ['wurli', 'rhodes'], mode: 'comp', pats: [['X-----x-----X---x---', 'X-----x-----X-------'], ['..x...x...x...x...x.', '..x...x...x...x.....']], color: '9th', vol: .5 },
    mel: { snd: ['vibhard', 'rhodesbark'], lo: 60, hi: 86, vol: .62 }, crash: 'crash', rev: .25,
    why: 'Breakbeat in 5/4 at {bpm} bpm, counted 3+2: a tight break that kicks on 1 and 4 and cracks the snare on 3 and 5, a bass that jumps to each half of the bar and Wurlitzer stabs, with the tune on hard-mallet vibes. The tune is cut to fit five beats, and its long notes are chopped into rhythm so it rides the odd bar.' },
  { id: 'odd98', name: 'Balkan brass in 9/8', short: '9/8', genre: 'rock', bpm: [270, 290], num: 9, den: 8, group: [2, 2, 2, 3], spb: 2, swing: .5, kit: perc('room', { tamb: ['tamb', 'shaker'] }),
    drums: [{ kick: 'X.......X.........', snare: '....X.......X.....', hat: 'x.x.x.x.x.x.X.x.x.', tamb: 'x.o.x.o.x.o.x.o.o.' },
      { kick: 'X.......X...x.....', snare: '....X.......X...g.', hat: 'x.x.x.x.x.x.X.xox.', open: '................x.' }],
    fill: { kick: 'X.......X.........', snare: '....X...X.X.XgXgXX' },
    bass: { snd: ['tuba', 'ebass'], pats: [['R---5---R---5-----', 'R---5---O---5---a-'], ['R-R-5---R-R-5---a-', 'R---5-5-R---O-5-a-']], vol: .9 },
    harm: { snd: ['jazzgtr', 'gtrchorus', 'piano'], mode: 'comp', pats: [['X---x---X---x---x-', 'X---x---X---x-----']], color: 'triad', vol: .5 },
    mel: { snd: ['clarinet', 'violin'], lo: 60, hi: 86, vol: .6 }, crash: 'crash', rev: .25,
    why: 'Balkan brass in 9/8 at {bpm} bpm, counted 2+2+2+3: three quick steps and one long one in every bar, so the groove limps and then lunges. Kick and snare mark the groups, a tambourine rattles the eighths, a tuba walks root and fifth and the tune is on a slurred clarinet.' },
];
const ODD = ['odd54', 'odd78', 'odd98'];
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
function keyScale(t) { const tonic = t.minor ? (t.key + 3) % 12 : t.key; return MAJ.map(i => (tonic + i) % 12); }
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
  const seed = opt.seed >>> 0 || 1, R = rng(seed), rnd = a => a[Math.floor(R() * a.length)], chance = p => R() < p;
  const jit = (v, a = .06) => Math.max(1, Math.min(127, Math.round(115 * Math.max(.05, Math.min(1.1, v + (R() * 2 - 1) * a)))));
  const T = window.cadenceTight, okI = i => C.hasInst(i), okD = k => C.hasDrum(k);
  const bpm = Math.round(s.bpm[0] + R() * (s.bpm[1] - s.bpm[0] + .99) - .49);
  const F = fit(t, s, bpm), dq = s.den / 4; // dq: style beats per quarter note
  const spBar = s.num * s.spb, dt = 1 / s.spb;
  const tonic = t.minor ? (t.key + 3) % 12 : t.key, ks = keyScale(t);
  // the tune, bar by bar, laid out in quarter notes of the style
  const mb = parseMel(t.mel, t.tr), cb = parseCh(t.ch, t.tr, barLen(t));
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
  const pick_ = t.pick ? parseMel(t.pick, t.tr)[0] : []; const pq = pick_.reduce((a, e) => a + e.d, 0) * F.mt;
  const introBars = Math.max(2, Math.ceil(pq / F.Ls - 1e-9) + 1), introQ = introBars * F.Ls;
  { let y = introQ - pq; for (const e of pick_) { if (e.p != null) notes.push({ t: y - introQ, d: e.d * F.mt, p: e.p }); y += e.d * F.mt; } }
  // everything from here on is in style beats, from the start of the intro
  const B = q => r4((q + introQ) * dq);
  let melN = notes.map(n => ({ t: B(n.t), d: r4(n.d * dq), p: n.p })).sort((a, b) => a.t - b.t);
  const bars = introBars + Math.round(totalQ / F.Ls), N = bars * spBar, stepOf = b => Math.max(0, Math.min(N - 1, Math.round(b * s.spb)));
  // chord for every step (the intro takes the tune's first chords)
  const info = new Map(), ci = c => { const k = c.root + c.q; if (!info.has(k)) info.set(k, chordInfo(c, ks, T, tonic, t.minor)); return info.get(k); };
  const chAt = new Array(N);
  for (const c of chs) { const a = stepOf(B(c.t)), z = Math.min(N, Math.round(B(c.e) * s.spb)); for (let i = a; i < z; i++) chAt[i] = ci(c.c); }
  { const first = chs[0] ? ci(chs[0].c) : null; const iz = introBars * spBar; for (let i = 0; i < iz; i++) chAt[i] = chAt[iz + (i % Math.max(1, Math.min(iz, 2 * spBar)))] || first; }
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
    const gate = len => len <= Q / 2 + 1e-6 ? .55 : len <= Q + 1e-6 ? .72 : .88;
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
  const cuts = [0, introBars]; { const melBars = bars - introBars, groups = F.h, per = Math.max(groups, Math.floor(16 / groups) * groups);
    let n = Math.ceil(melBars / per); while (n > 7) n--; const each = Math.ceil(melBars / n / groups) * groups;
    for (let b = introBars + each; b < bars; b += each) cuts.push(b); cuts.push(bars); }
  const secOf = bar => { for (let i = cuts.length - 2; i >= 0; i--) if (bar >= cuts[i]) return i; return 0; };

  // sounds
  const pickI = list => list.find(okI) ? (chance(.7) ? list.find(okI) : rnd(list.filter(okI))) : null;
  const melSnd = s.mel.snd.find(okI) || 'piano';
  const lanes = { piano: { inst: 'piano', vol: .6, mute: false, notes: [] }, bass: { inst: 'bass', vol: .85, mute: false, notes: [] }, lead: { inst: 'sax', vol: .7, mute: false, notes: [] } };
  const melLane = s.mel.on == 'bass' ? 'bass' : 'lead';
  lanes[melLane].inst = melSnd; lanes[melLane].vol = s.mel.vol;

  // the tune, moved by octaves into the sound's best range
  { let best = 0, bc = 1e9; for (let k = -4; k <= 4; k++) { const sh = 12 * k; let c = 0; for (const n of melN) { const p = n.p + sh; if (p < s.mel.lo) c += s.mel.lo - p; if (p > s.mel.hi) c += p - s.mel.hi; } c += Math.abs(k) * .01; if (c < bc) { bc = c; best = sh; } }
    for (const n of melN) { lanes[melLane].notes.push({ t: n.t, d: r4(Math.max(.05, n.d * (s.mel.on == 'bass' ? .8 : 1))), p: n.p + best, v: jit(n.v * .94, .07) }); }
    // a sustained tune (violin, flute, clarinet) is slurred through each phrase rather than tongued note by note
    if (C.legato) lanes[melLane].notes = C.legato(lanes[melLane].notes, melSnd); }

  // drums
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
    if (fills.has(b) && !intro && chance(.85)) pat = Object.assign({}, pat, s.fill);
    for (const role in pat) {
      if (intro && !(PADROLES.includes(role) || (b == introBars - 1 && role == 'kick' && chance(.5)))) continue;
      if (build_ && !['kick', 'hat', 'shaker', 'open'].includes(role)) continue;
      const k = kmap[role]; if (!k) continue; const str = pat[role];
      for (let i = 0; i < spBar && i < str.length; i++) { const c = str[i]; if (!VEL[c]) continue;
        if ((role == 'hat' || role == 'shaker') && c != 'X' && chance(.05)) continue;
        if (role == 'ghost' && chance(.25)) continue;
        let v = VEL[c] * (intro ? .8 : 1);
        if (role == 'kick') v *= .74; // the kick, not the bass, made the low end boom
        else if (['hat', 'shaker', 'ride', 'tamb'].includes(role) && c != 'X') v *= i % s.spb == 0 ? 1 : s.spb == 4 && i % 2 ? .66 : .84; // on the beat, the and, the e and a
        else if (role == 'snare' && c == 'X') v *= .92 + R() * .1;
        hit(b * spBar + i, k, v); }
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
    lanes.bass.inst = pickI(s.bass.snd) || 'bass'; lanes.bass.vol = s.bass.vol;
    let str = line(rnd(s.bass.pats)).split('');
    for (let i = 1; i < N; i++) if (chAt[i] !== chAt[i - 1] && str[i] == '-') str[i] = 'R'; // a new chord gets its root
    for (let i = 0; i < introBars * spBar; i++) if (i % spBar) str[i] = str[i] == '-' ? '-' : '.'; // the intro bass just holds roots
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
        for (const p of vc) lanes.piano.notes.push({ t: r4(ev.i * dt), d: r4(d), p, v: jit(short ? .7 : .75, .05) }); }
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

  // last pass through the makers' shared scale rule, so every maker judges notes the same way
  const tcOf = i => chAt[i].tc, o = { chordAt: x => tcOf(stepOf(x)), strong: x => isStrong(stepOf(x)) && Math.abs(x * s.spb - Math.round(x * s.spb)) < 1e-6, beat: 1 / dq * 1, style: 'funk', key: tonic, minor: t.minor,
    next: x => { const i = stepOf(x), c = chAt[i]; for (let j = i + 1; j < N; j++) if (chAt[j] !== c) return { t: j * dt, c: chAt[j].tc }; return null; } };
  if (T && s.bass) { lanes.bass.notes.sort((a, b) => a.t - b.t); T.fix(lanes.bass.notes, o, BL, BH); for (const n of lanes.bass.notes) delete n.fixed; }

  // cut everything into the sections
  const ids = 'ABCDEFGH', W = spBar * dt;
  const cut = (arr, a, z) => arr.filter(x => x.t >= a * W - 1e-6 && x.t < z * W - 1e-6).map(x => Object.assign({}, x, { t: r4(x.t - a * W) }, x.d != null ? { d: r4(Math.min(x.d, z * W - x.t)) } : {}));
  const sec = []; for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], z = cuts[i + 1];
    sec.push({ id: ids[i], name: i == 0 ? 'Intro' : cuts.length > 3 ? 'Tune part ' + i : 'The tune', bars: z - a, hits: cut(hits, a, z), notes: { piano: cut(lanes.piano.notes, a, z), bass: cut(lanes.bass.notes, a, z), lead: cut(lanes.lead.notes, a, z) } }); }
  // the mix: bass under the kit rather than on top of it, a little room on everything, chords and tune on either side
  lanes.bass.vol = +(lanes.bass.vol * (melLane == 'bass' ? .6 : .55)).toFixed(2);
  const gtrC = GTR.includes(lanes.piano.inst), dub = s.id == 'dub';
  const fx = { drums: { cmp: .45, rev: .06 }, bass: melLane == 'bass' ? { cmp: .4 } : { cmp: .45, flt: -.12 }, piano: { rev: .22, flt: -.06, pan: gtrC ? .3 : -.24 },
    lead: { rev: .18, dly: dub ? .4 : .12, dt: .75, fb: dub ? .45 : .2, pan: gtrC ? -.18 : .22 } };
  const S = { v: 1, bpm, num: s.num, den: s.den, group: s.group.slice(), spb: s.spb, swing: s.swing, bars: sec[0].bars, rev: s.rev ?? .25, click: false, drumVol: .85, lanes, drumRows: rows, hits: sec[0].hits,
    sec, cur: 0, order: sec.map(x => x.id), songPlay: true, fx };
  for (const k in lanes) lanes[k].notes = sec[0].notes[k];
  // the part being practised goes out front
  const part = opt.part && opt.part != 'listen' ? partOf(s, opt.part) : null;
  if (part) { for (const k in lanes) lanes[k].vol = +(lanes[k].vol * .8).toFixed(2); S.drumVol = .75; if (part == 'drums') S.drumVol = 1; else lanes[PL[part]].vol = 1; S.part = part; }
  const why = (`Remix of ${t.name}, public domain. ${t.by}: ${t.src}. ` + s.why.replace('{bpm}', bpm) + (F.mt > 1 ? ' ' : ' ') + 'Tap Spin again for new drums, chords and fills over the same tune.').slice(0, 900);
  S.why = why; S.label = `Remix of ${t.name}, public domain`; S.remix = { tune: t.id, style: s.id, seed };
  return { S, t, s, fit: F, chords: [...new Set(segs.map(x => x.ch.name))], melody: melN, chAt, segs, o, spb: s.spb, N };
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
let PF = { mood: 'all', genre: 'all', part: 'listen', last: null };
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
  <p class="rmx-lbl" id="rmxPartL">What are you practising?</p>
  <div class="fams" role="group" aria-labelledby="rmxPartL">${chips(PARTS, PF.part, 'part')}</div>
  <div class="msg" id="rmxMsg" role="status"></div>
  ${workedHtml()}
  <div class="rmx-list">${list.length ? list.map(t => `<div class="rmx-tune${PF.last && PF.last.tune == t.id ? ' on' : ''}"><h3>${esc(t.name)}</h3><small>${esc(t.by)} · public domain</small>
    <div class="rmx-sty">${(PF.genre == 'all' ? t.styles : [...t.styles.filter(x => SBY[x].genre == PF.genre), ...t.styles.filter(x => SBY[x].genre != PF.genre)]).map(x => chipS(t, x)).join('')}</div>
    <div class="rmx-sty rmx-odd" role="group" aria-label="${esc(t.name)} in odd time"><span class="rmx-oddl">Odd time</span>${ODD.map(x => chipS(t, x)).join('')}</div></div>`).join('')
    : '<p class="rmx-none">No tunes match both. Try All moods.</p>'}</div>
  <div class="tools"><button class="btn" data-go="home">Back</button></div>
  <p class="rmx-note">Every tune here is public domain, played from the composer's own score or the traditional tune, never from a modern recording or arrangement. The drums, bass, chords and fills are made fresh each time.</p>`;
  for (const b of el.querySelectorAll('[data-mood]')) b.onclick = () => { PF.mood = b.dataset.mood; save(); render(); };
  for (const b of el.querySelectorAll('[data-genre]')) b.onclick = () => { PF.genre = b.dataset.genre; save(); render(); };
  for (const b of el.querySelectorAll('[data-part]')) b.onclick = () => { PF.part = b.dataset.part; save(); render(); };
  for (const b of el.querySelectorAll('[data-t]')) b.onclick = () => make(b.dataset.t, b.dataset.s, b);
  for (const b of el.querySelectorAll('[data-w]')) b.onclick = () => openWorked(b.dataset.w, b);
  for (const row of el.querySelectorAll('.fams')) { const on = row.querySelector('.on'); if (on && on.scrollIntoView) try { on.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { } }
}
const newSeed = () => (Math.floor(Math.random() * 4294967295) >>> 0) || 1;
async function open(g, tab, keep) {
  if (keep) { // a spin keeps what you muted
    const old = C.song && C.song(); if (old) { for (const k in g.S.lanes) if (old.lanes[k]) g.S.lanes[k].mute = !!old.lanes[k].mute; if (old.drumMute) g.S.drumMute = true; }
  }
  try { await C.load(Object.values(g.S.lanes).map(l => l.inst), g.S.drumRows); } catch (e) { }
  return C.openBeat(g.S, tab);
}
// worked versions: whole remixes arranged by hand (worked.js), shown above the generated ones
const WK = () => (window.cadenceWorked && window.cadenceWorked.LIST) || [];
function workedHtml() {
  if (!WK().length) return '';
  return `<p class="rmx-lbl" id="rmxWorkL">Worked versions, arranged by hand</p>
  <div class="rmx-list rmx-work" role="group" aria-labelledby="rmxWorkL">${WK().map(w => `<div class="rmx-tune"><h3>${esc(w.tune)}</h3><small>${esc(w.by)} · public domain · ${esc(w.style)}</small>
    <div class="rmx-sty"><button class="chip" data-w="${w.id}" aria-label="Play ${esc(w.tune)} as ${esc(w.style)}">Play ${esc(w.style)}</button></div></div>`).join('')}</div>`;
}
async function openWorked(id, b) {
  C.unlock(); const r = window.cadenceWorked && window.cadenceWorked.make(id); if (!r) return false;
  // practising a part: it comes forward a little, the rest steps back, and Mute my ... appears in the Studio
  const S = r.S, lane = { melody: 'lead', bass: 'bass', chords: 'piano' }[PF.part];
  const part = PF.part == 'drums' ? 'drums' : PF.part == 'melody' ? 'lead' : PF.part == 'bass' ? 'bass' : PF.part == 'chords' ? (/gtr|guitar/.test(S.lanes.piano.inst) ? 'gtr' : 'keys') : null;
  if (part) { for (const k in S.lanes) S.lanes[k].vol = +(S.lanes[k].vol * (k == lane ? 1.2 : .85)).toFixed(2); S.drumVol = +(S.drumVol * (part == 'drums' ? 1.1 : .85)).toFixed(2); S.part = part; }
  const msg = $('#rmxMsg'); if (b) b.disabled = true; if (msg) msg.textContent = 'Loading sounds…';
  const ok = await open({ S }, part ? (part == 'drums' ? 'drums' : PL[part]) : 'drums');
  if (b) b.disabled = false; if (msg) msg.textContent = '';
  if (ok) C.note(`${r.w.tune}, ${r.w.style}, arranged by hand.` + (part ? ` Your ${PW[part]} is out front. Tap Mute my ${PW[part]} and play along.` : ' Press play.'));
  return ok;
}
async function make(tid, sid, b) {
  C.unlock(); const g = build(tid, sid, { seed: newSeed(), part: PF.part }); if (!g) return;
  g.S.remix.part = PF.part; PF.last = { tune: tid, style: sid }; save();
  const msg = $('#rmxMsg'); if (b) b.disabled = true; if (msg) msg.textContent = 'Loading sounds…';
  const tab = g.S.part ? (g.S.part == 'drums' ? 'drums' : PL[g.S.part]) : (g.s.mel.on == 'bass' ? 'bass' : 'lead');
  const ok = await open(g, tab);
  if (b) b.disabled = false; if (msg) msg.textContent = '';
  if (ok) C.note(`${g.S.label}, as ${g.s.name.toLowerCase()} at ${g.S.bpm} bpm.` + (g.S.part ? ` Your ${PW[g.S.part]} is out front. Tap Mute my ${PW[g.S.part]} and play along.` : ' Tap Spin again for a new take.'));
  return ok;
}
async function spin() {
  const old = C.song && C.song(); if (!old || !old.remix || !TBY[old.remix.tune] || !SBY[old.remix.style]) return false;
  const part = old.remix.part || 'listen', g = build(old.remix.tune, old.remix.style, { seed: newSeed(), part });
  g.S.remix.part = part;
  const ok = await open(g, C.tab ? C.tab() : 'drums', true);
  if (ok) C.note(`New take on ${g.t.name}, ${g.s.name.toLowerCase()} at ${g.S.bpm} bpm. Same tune, new drums, chords and fills.`);
  return ok;
}
function show(v) { if (v == 'remix') render(); }
window.cadenceRemix = { show, TUNES, STYLES, ODD, build, spin, make, parseMel, barLen, fit };
})();
