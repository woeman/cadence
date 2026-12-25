// Cadence's play-along lessons. playalong.js plays them; check them with: node tests/playalong.mjs data
// Every groove is a style anyone may play. Keep recorded tunes and riffs out: this repository is public.
//
// id, name, blurb   the list on the screen; about: one or two sentences on where the groove comes from, shown on step 1
// num, den, group   the meter and how it is counted; count: what to call each beat, if not 1 2 3
// spb, swing        grid steps per beat (1 to 4), and swing from .5 (straight) to .75
// bpm, bars, feel   full speed (in beats of the meter), the length of the loop, and a feel from FEELS in js/play.js
// parts             drums:  { n: name on the pad, k: drum id, p: one character per step, '|' between bars. X x o g are loud to ghost }
//                   pitched: { n, i: instrument id, ln: 'piano', 'bass' or 'lead', ev: [[step in the loop, midi or [midis], steps long, velocity]] }
//                   one pad per part: a pitched part's pad plays whichever note is due, so the learner only has to feel the rhythm
// steps             t: title, say: what to do and listen for, play: parts the learner taps (1 to 3), band: parts that play along,
//                   pace: share of full speed to start at. The last step is the whole groove at pace 1.
globalThis.cadencePlayalongList = [
{ id: 'takefive', name: 'Cool jazz in five', blurb: 'The Take Five feel: a swung three, then a two', about: 'Inspired by Take Five, from the Dave Brubeck Quartet\'s 1959 album Time Out. Paul Desmond wrote the tune, with Joe Morello on drums. The chords here are our own. Every bar has five beats: a three, then a two.', num: 5, den: 4, group: [3, 2], spb: 2, swing: .62, bpm: 168, bars: 2, feel: 'swing',
 parts: {
  bass: { n: 'Bass', i: 'dbpizz', ln: 'bass', ev: [[0, 38, 5, 98], [6, 43, 3, 88], [10, 38, 5, 96], [16, 43, 2, 88], [18, 40, 2, 74]] },
  piano: { n: 'Chords', i: 'salgrand', ln: 'piano', ev: [[0, [60, 64, 65, 69], 5, 72], [6, [59, 64, 65, 69], 3, 65], [10, [60, 64, 65, 69], 3, 70], [14, [60, 64, 65, 69], 1, 50], [16, [59, 64, 65, 69], 3, 68]] },
  ride: { n: 'Ride', k: 'ride', p: 'x.ogo.xgo.' },
  hat: { n: 'Hat foot', k: 'hat', p: '..x...x...' },
  kick: { n: 'Kick', k: 'kick', p: 'o.........|o.....g...' },
  ghost: { n: 'Soft snare', k: 'ghost', p: '...o......|.....o...g' } },
 steps: [
  { t: 'A three, then a two', say: 'Count 1 2 3 4 5 and tap the bass on 1 and 4. The first note lasts three beats, the second lasts two. In every second bar, add a light tap on 5 that leads you home to 1. Lean on the 1 and let the rest float.', play: ['bass'], band: ['ride'], pace: .7 },
  { t: 'The left foot', say: 'Now the hi-hat, closed with the foot on 2 and 4. The bass takes 1, you answer on 2, then you land on 4 together. Keep it short and crisp. Nothing on 5, so let that beat breathe.', play: ['hat'], band: ['bass', 'ride'], pace: .7 },
  { t: 'The ride cymbal', say: 'Say 1, 2 and 3, 4 and 5. The numbers are steady, and each "and" is a soft skip tucked in just before the next beat. Lean a little on 1 and 4. If your thumb gets tight, use two in turn.', play: ['ride'], band: ['bass', 'hat'], pace: .65 },
  { t: 'Two chords', say: 'The first chord is on 1, the second on 4. In every second bar there is a short, quiet extra one on 3, a nudge into the 4. Listen to the lowest note of the chord: it slips down half a step while the others stay put.', play: ['piano'], band: ['bass', 'ride', 'hat'], pace: .75 },
  { t: 'Chords and hat', say: 'One thumb on each pad. Chord on 1, hat on 2, both together on 4. The second bar adds the quiet chord on 3, so it runs chord, hat, chord, both. Then rest on 5. The soft snare and kick are only chatting around you.', play: ['piano', 'hat'], band: ['bass', 'ride', 'kick', 'ghost'], pace: .8 },
  { t: 'The whole groove', say: 'Full speed, same hands. Stop counting every beat and feel two steps, a long one from 1 and a shorter one from 4. Ride along with the cymbal and stay relaxed. It should feel cool, never rushed.', play: ['piano', 'hat'], band: ['bass', 'ride', 'kick', 'ghost'], pace: 1 }] },
{ id: 'bossa', name: 'Bossa nova', blurb: 'Five light clicks over a soft, low heartbeat', about: 'Bossa nova grew up in Rio de Janeiro in the late 1950s. It is samba turned down to the size of a small room: the big surdo drum becomes a soft kick, and one guitar carries the rest.', num: 4, den: 4, group: [2, 2], spb: 2, swing: .5, bpm: 132, bars: 2, feel: 'latin',
 parts: { stick: { n: 'Side stick', k: 'rm_xstick', p: 'X..X..X.|..X..X..' }, kick: { n: 'Kick', k: 'rm_kick', p: 'o..gx..g' }, shaker: { n: 'Shaker', k: 'shaker', p: 'gggggggg' }, hat: { n: 'Hat foot', k: 'rm_pedal', p: '..o...o.' },
  bass: { n: 'Bass', i: 'dbpizz', ln: 'bass', ev: [[0, 33, 2.7, 80], [3, 40, .8, 64], [4, 40, 2.6, 92], [7, 38, .8, 68], [8, 38, 2.7, 80], [11, 45, .8, 62], [12, 45, 2.6, 88], [15, 33, .8, 68]] },
  gtr: { n: 'Chords', i: 'nylon', ln: 'piano', ev: [[1, [55, 60, 64, 71], 1, 56], [3, [55, 60, 64, 71], 2, 68], [6, [55, 60, 64, 71], 1.6, 72], [10, [54, 60, 64, 71], 1.6, 70], [13, [54, 60, 64, 71], 1.4, 67], [15, [55, 60, 64, 71], .9, 74]] } },
 steps: [{ t: 'The five clicks', say: 'Count 1 and 2 and 3 and 4 and with the shaker. In bar one, tap 1, the and of 2, and 4. In bar two, tap 2 and the and of 3. Keep every click small and dry. Feel the slightly longer wait from bar one into bar two.', play: ['stick'], band: ['shaker'], pace: .65 },
  { t: 'The soft kick', say: 'Tap 1, the and of 2, 3, and the and of 4. Both bars are the same. Think long, short, long, short: each short one leads into the next beat. Lean a little on 3, as a surdo player would, and keep the rest quiet.', play: ['kick'], band: ['shaker', 'hat'], pace: .7 },
  { t: 'Kick and stick together', say: 'One thumb each. In bar one they land together on 1 and on the and of 2, then the stick plays 4 alone. In bar two they never meet: the stick falls in the gaps. Let the kick run by itself and place the clicks on top.', play: ['stick', 'kick'], band: ['shaker'], pace: .65 },
  { t: 'Root and fifth', say: 'The bass has the same rhythm as the kick. Tap the root on 1, the fifth on the and of 2 and again on 3. On the and of 4 the next chord’s root arrives early. Let the notes on 1 and 3 ring, and keep the others short.', play: ['bass'], band: ['stick', 'kick', 'shaker', 'hat'], pace: .75 },
  { t: 'The guitar chords', say: 'In bar one, tap the and of 1, the and of 2, and 4. In bar two, tap 2, the and of 3, and the and of 4. That last chord belongs to the next bar and comes in early. The four in the middle land right on the side stick.', play: ['gtr'], band: ['stick', 'bass', 'shaker'], pace: .7 },
  { t: 'The whole groove', say: 'Stick in one thumb, chords in the other. They share four taps. The stick has 1 to itself, and the chords add the and of 1 and the early one that ends bar two. Stay light and let the bass carry you. It should feel unhurried, even at full speed.', play: ['stick', 'gtr'], band: ['kick', 'shaker', 'hat', 'bass'], pace: 1 }] },
{ id: 'buleria', name: 'Flamenco bulería', blurb: 'Twelve fast beats, five strong claps, counted from 12', about: 'The party rhythm of flamenco, from the south of Spain. One round, called a compás, has twelve beats like a clock face. You count from 12 because the strong clap there ends one round and starts the next.', num: 12, den: 8, group: [3, 3, 2, 2, 2], count: ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'], spb: 2, swing: .5, bpm: 200, bars: 2, feel: 'straight',
 parts: {
  loud: { n: 'Loud clap', k: 'clap', p: 'X.....X.....x...x...X...' },
  soft: { n: 'Soft clap', k: 'clap2', p: '..g.o...g.o...o...o.....' },
  low: { n: 'Cajón low', k: 'cajon', p: 'X...........x..........g' },
  slap: { n: 'Cajón slap', k: 'cajonslap', p: '.....gX.........x..gX...' },
  gtr: { n: 'Guitar', i: 'nylon', ln: 'piano', ev: [[0, [45, 52, 57, 61, 64], 6, 66], [6, [46, 53, 58, 62, 64], 6, 69], [12, [48, 55, 60, 64], 4, 60], [16, [46, 53, 58, 62, 64], 4, 63], [20, [45, 52, 57, 61, 64], 3, 71], [24, [50, 57, 62, 65], 6, 65], [30, [48, 55, 60, 64], 6, 68], [36, [46, 53, 58, 62, 64], 4, 60], [40, [46, 53, 58, 62, 64], 4, 65], [44, [45, 52, 57, 61, 64], 3, 72]] },
  tune: { n: 'Melody', i: 'nylon', ln: 'lead', ev: [[8, 74, 2, 94], [10, 77, 2, 105], [12, 76, 4, 114], [16, 74, 1, 105], [17, 72, 1, 94], [18, 70, 2, 99], [20, 69, 3, 114], [26, 69, 2, 91], [28, 74, 2, 99], [30, 76, 5, 114], [36, 77, 4, 111], [40, 74, 1, 105], [41, 72, 1, 94], [42, 70, 2, 99], [44, 73, 3, 116]] } },
 steps: [
  { t: 'Five strong claps', say: 'Count 12 1 2 3 and on up to 11, saying 12 as your first beat. Clap on 12, 3, 6, 8 and 10. The gaps are three beats, three, then two, two, two. Feel it stroll for the first half and hurry for the second.', play: ['loud'], band: ['soft'], pace: .65 },
  { t: 'The soft claps between', say: 'Now fill in quietly. Tap 1 2, then 4 5, then 7, then 9. The loud claps land in your gaps. Leave 11 empty: after the strong 10, everyone takes a breath.', play: ['soft'], band: ['loud', 'low'], pace: .7 },
  { t: 'Loud and soft together', say: 'One thumb takes the loud claps, the other the soft ones. It runs loud soft soft, loud soft soft, loud soft, loud soft, loud, rest. Every beat gets one tap except 11. Keep the soft ones light so the five loud ones stand out.', play: ['loud', 'soft'], band: ['low', 'slap'], pace: .7 },
  { t: 'The cajón, a wooden box drum', say: 'Low on 12 and 6, slap on 3, 8 and 10. Three of them have a light tap half a beat before: the slaps on 3 and 10, and the low 12. Think of it as a small step up to a big one. You sit on the same five beats as the loud claps.', play: ['low', 'slap'], band: ['loud', 'soft'], pace: .65 },
  { t: 'The guitar leans on 10', say: 'One chord on each strong beat. The first round climbs A, B flat, C, then falls B flat, A. The second walks down D minor, C, B flat, B flat, A. B flat sounds restless, and A on 10 is home. Let that A settle before the next 12.', play: ['gtr'], band: ['loud', 'soft', 'low'], pace: .75 },
  { t: 'The whole party', say: 'Back to the claps, now at full speed with everyone in. It is too quick to say every number, so just say the strong ones: 12, 3, 6, 8, 10. Stay loose, clap the 10 like you mean it, and leave 11 for the breath.', play: ['loud', 'soft'], band: ['low', 'slap', 'gtr', 'tune'], pace: 1 } ] },
{ id: 'son', name: 'Cuban son', blurb: 'Clave, a bass that skips beat one, and a piano montuno', about: 'Son grew up in eastern Cuba and became the root of salsa. Every part leans on the clave, a pattern of five strokes over two bars. Here it is 2-3: two strokes in the first bar, three in the second.', num: 4, den: 4, group: [2, 2], spb: 2, swing: .5, bpm: 176, bars: 2, feel: 'latin',
 parts: {
  clave: { n: 'Claves', k: 'claves', p: '..x.x...|x..x..x.' },
  slap: { n: 'Conga slap', k: 'congamute', p: 'g.x.g...|g.x.....' },
  open: { n: 'Conga open', k: 'conga', p: '......xo' },
  tumba: { n: 'Low conga', k: 'tumba', p: '........|...xo...' },
  maracas: { n: 'Maracas', k: 'gm_maracas', p: 'o.ogo.og' },
  bell: { n: 'Cowbell', k: 'cowbell', p: 'o...g...' },
  bass: { n: 'Bass', i: 'dbpizz', ln: 'bass', ev: [[3, 38, 2.5, 96], [6, 40, 2, 104], [11, 35, 2.5, 96], [14, 33, 2, 104]] },
  piano: { n: 'Piano', i: 'salgrand', ln: 'piano', ev: [[0, [57, 69], 1.5, 80], [2, [60, 64], 1, 64], [3, [57, 69], 1.5, 77], [5, [62, 65], 1, 62], [7, [56, 68], 1.5, 79], [9, [62, 64], 1, 62], [11, [59, 71], 1.5, 80], [13, [62, 64], 1, 62], [15, [60, 72], 1, 77]] } },
 steps: [
  { t: 'The clave, two then three', say: 'Count 1 2 3 4. In the first bar tap 2 and 3. In the second bar tap 1, the and after 2, then 4. The first bar sits square on the beat and the second pulls against it. Say "two, three, one, and, four" until it feels like one phrase.', play: ['clave'], band: ['maracas'], pace: .65 },
  { t: 'The bass that skips beat one', say: 'Both bars are the same: tap the and after 2, then 4. Tap nothing on 1. The note on 4 already belongs to the next bar, so the harmony moves before the barline. Count the 1 in your head and let it go by.', play: ['bass'], band: ['clave', 'maracas'], pace: .7 },
  { t: 'The conga tumbao', say: 'Left thumb: a light touch on 1, a firm slap on 2, a light touch on 3. Right thumb: two round open tones, on 4 and the and after it. In the second bar leave out the 3. The low conga takes it, with a note just before it and one right on it.', play: ['slap', 'open'], band: ['clave', 'tumba', 'bass'], pace: .7 },
  { t: 'The piano montuno', say: 'In the first bar tap 1, 2, then the ands after 2, 3 and 4. In the second bar tap only the ands, all four. So it starts on the beat with the two side of the clave, then floats off it on the three side. Tap your foot on every beat.', play: ['piano'], band: ['clave', 'bass', 'maracas'], pace: .65 },
  { t: 'Clave and bass together', say: 'In the first bar the clave has 2 and 3, and the bass slips in between, then plays 4 alone. In the second bar the clave has 1 alone, then both thumbs land together on the and after 2 and on 4. Those two meetings show you where the three side is.', play: ['clave', 'bass'], band: ['slap', 'open', 'tumba', 'maracas'], pace: .65 },
  { t: 'The whole band', say: 'Same two parts, full speed, with the piano on top and a cowbell marking 1 and 3. Keep the taps small and your thumbs loose. If you get lost, listen for the bar where the piano lands on 1. That is the two side, and your clave waits for 2.', play: ['clave', 'bass'], band: ['slap', 'open', 'tumba', 'maracas', 'bell', 'piano'], pace: 1 }] },
{ id: 'bembe', name: 'Bembé bell in 12/8', blurb: 'Seven bell strokes over four slow beats', num: 12, den: 8, group: [3, 3, 3, 3], count: ['1', '&', 'a', '2', '&', 'a', '3', '&', 'a', '4', '&', 'a'], spb: 1, swing: .5, bpm: 276, bars: 2, feel: 'afro',
 about: 'This bell line is shared by many West African peoples, among them the Ewe of Ghana and Togo and the Yoruba of Nigeria and Benin. Enslaved Africans brought it to Cuba, where it is played at the bembé, a gathering with drums, song and dance for the orishas.',
 parts: {
  bell: { n: 'Bell', k: 'agogo', p: 'X.x.xx.x.x.x' },
  beat: { n: 'Low drum', k: 'wd_bobass', p: 'X..x..x..x..' },
  djembe: { n: 'Djembe', k: 'wd_djembe', p: '.ox..x.ox..x' },
  conga: { n: 'Conga', k: 'conga', p: '....ox......|....ox....ox' },
  bass: { n: 'Bass', i: 'ebass', ln: 'bass', ev: [[0, 38, 4, 100], [5, 43, 3, 88], [9, 47, 1, 80], [11, 43, 1, 84], [12, 42, 4, 98], [17, 45, 3, 88], [21, 33, 1, 82], [23, 37, 1, 84]] },
  kalimba: { n: 'Kalimba', i: 'kalimba', ln: 'lead', ev: [[2, [74, 78], 2, 78], [4, [73, 76], 1, 66], [5, [71, 74], 3, 80], [8, 71, 2, 64], [10, 74, 2, 72], [14, [74, 78], 2, 78], [16, 74, 1, 66], [17, [73, 76], 3, 80], [20, 73, 2, 64], [22, 76, 2, 72]] },
 },
 steps: [
  { t: 'The bell, all seven strokes', say: 'Count four slow beats, each split in three: 1 & a, 2 & a, 3 & a, 4 & a. The bell plays 1, a, then & a, then &, then 4, a. Listen for the two strokes close together after beat 2. The last a runs straight into the next 1.', play: ['bell'], band: ['beat'], pace: .65 },
  { t: 'The four beats underneath', say: 'Now tap the low drum on 1, 2, 3 and 4. This is where dancers put their feet, so let your own foot join in. The bell meets you on 1 and 4 and leaves 2 and 3 to you. Stay even and do not follow it.', play: ['beat'], band: ['bell', 'bass'], pace: .7 },
  { t: 'One hand bell, one hand beat', say: 'One thumb each. Say it first: both, bell, drum, bell bell, drum, bell, both, bell. The first three bell strokes are even, like three laid over two beats, and drum 2 falls midway between the second and third. Go slower if you need to.', play: ['bell', 'beat'], band: ['bass'], pace: .65 },
  { t: 'The djembe leans forward', say: 'Tap the a just before every beat, so it tips you into the next one. After 1 and 3 there is a soft & in front of it, so those two come as a pair: soft, loud. Leave the beat itself to the low drum.', play: ['djembe'], band: ['bell', 'beat', 'bass'], pace: .75 },
  { t: 'The bass picks from the bell', say: 'Four notes a bar: 1, the a of 2, 4, and the a of 4. Each one lands with a bell stroke, so listen to the bell and play along with those four. The long note in the middle hangs over beat 3. Let it ring and feel 3 go by.', play: ['bass'], band: ['bell', 'beat', 'djembe', 'conga'], pace: .85 },
  { t: 'Bell and beat with everyone', say: 'Full speed, both hands. Feel four easy steps in the low drum and let the bell dance over them. If you get lost, drop the bell, keep the four going, and come back in on 1, where both hands land together.', play: ['bell', 'beat'], band: ['djembe', 'conga', 'bass', 'kalimba'], pace: 1 },
 ] },
{ id: 'rachenitsa', name: 'Rachenitsa', blurb: 'A Bulgarian folk dance: quick, quick, slow', about: 'The rachenitsa is a Bulgarian folk dance in a fast seven. Dancers do not count to seven. They feel three beats, two quick and one slow, and the slow one lasts half as long again. How fast it goes changes from region to region.',
 num: 7, den: 8, group: [2, 2, 3], count: ['quick', '2', 'quick', '2', 'slow', '2', '3'], spb: 2, swing: .5, bpm: 280, bars: 4, feel: 'straight',
 parts: {
  low: { n: 'Low drum', k: 'wd_frame', p: 'X...x...X.....' },
  stick: { n: 'Stick', k: 'st_xstick', p: '............x.' },
  darb: { n: 'Darbuka', k: 'wd_darbuka', p: '..g...o...g...|..g...o.......|..g...o...g...|..g...o...gg..' },
  bass: { n: 'Bass', i: 'dbpizz', ln: 'bass', ev: [[0, 38, 6, 83], [8, 45, 4, 75], [14, 43, 6, 82], [22, 38, 4, 73], [28, 36, 6, 82], [36, 39, 4, 76], [42, 38, 6, 83], [50, 45, 4, 71]] },
  chords: { n: 'Mandolin', i: 'mandolin', ln: 'piano', ev: [[4, [57, 62, 66], 2, 52], [8, [57, 62, 66], 3, 63], [18, [58, 62, 67], 2, 52], [22, [58, 62, 67], 3, 63], [32, [60, 63, 67], 2, 52], [36, [60, 63, 67], 3, 65], [46, [57, 62, 66], 2, 52], [50, [57, 62, 66], 3, 61]] },
  tune: { n: 'Clarinet', i: 'clarinet', ln: 'lead', ev: [[0, 69, 4, 110], [4, 70, 2, 100], [6, 69, 2, 90], [8, 66, 4, 110], [12, 67, 2, 88], [14, 70, 4, 110], [18, 69, 2, 98], [20, 67, 2, 90], [22, 74, 5, 118], [28, 72, 4, 110], [32, 70, 2, 100], [34, 67, 2, 90], [36, 63, 4, 108], [40, 67, 2, 88], [42, 66, 4, 110], [46, 67, 1, 95], [47, 66, 1, 88], [48, 63, 2, 92], [50, 62, 4, 112]] },
 },
 steps: [
  { t: 'Three beats, not seven', say: 'Say quick, quick, slow, and tap the low drum once on each word. Leave the small counts alone for now. The slow beat is a little longer, so let it ring and do not rush back to the first quick.', play: ['low'], band: ['bass'], pace: .65 },
  { t: 'Inside the slow beat', say: 'Now count quick 2, quick 2, slow 2 3. The stick has one tap in each bar, on the 3, the very last count. It is a small lift that tips you into the next bar. Keep it light.', play: ['stick'], band: ['low', 'bass'], pace: .7 },
  { t: 'Drum and stick', say: 'One thumb for the drum, one for the stick. It goes low, low, low, stick. The first three are the big beats. The stick comes just before the next low drum, so those two taps sit close together.', play: ['low', 'stick'], band: ['bass', 'chords'], pace: .7 },
  { t: 'Leave out the middle', say: 'Tap the bass on the first quick and on the slow. Nothing on the second quick, but still feel it: the low drum and the mandolin play it for you. The gap after the first note is longer than the gap after the second.', play: ['bass'], band: ['low', 'stick', 'chords'], pace: .75 },
  { t: 'Under the tune', say: 'Back to drum and stick, now with the clarinet. Its tune takes four bars and comes home on the last slow beat. Listen for that landing, and keep your three big beats steady underneath.', play: ['low', 'stick'], band: ['bass', 'chords', 'tune'], pace: .85 },
  { t: 'The whole dance', say: 'Full speed, with a darbuka filling in lightly. It is too fast to count now, so go back to quick, quick, slow and picture a step on each. Stay loose, lean on the first beat and let the stick bounce.', play: ['low', 'stick'], band: ['darb', 'bass', 'chords', 'tune'], pace: 1 },
 ] },
];
