// Cadence prompt builder: pick an AI, a style, a meter, a mood and some sounds, and get a ready prompt to
// paste into that AI. Grok (with its GitHub connector) is told to save straight to the AI songs shelf; any other
// AI gets the whole song guide and is asked to reply with the song, which goes back in through Song from an AI.
// It can also hand a song from the shelf back to an AI to change ("carry on" mode).
// window.cadencePrompt.text(choices, guide, song) builds the prompt without the page, for tests.
(() => {
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RAW = 'https://raw.githubusercontent.com/woeman/cadence/main/';

const AIS = [['grokgh', 'Grok, saves to Cadence'], ['grok', 'Grok'], ['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['gemini', 'Gemini'], ['other', 'Another AI']];
const STYLES = ['Jazz-funk', 'Neo-soul', 'Drum and bass', 'Afrobeat', 'Bossa nova', 'Hip-hop', 'Trip-hop', 'House', 'Balkan brass', 'Flamenco', 'Prog rock', 'Lo-fi', 'Ambient', 'Baroque'];
// the 808 dashboard's eight styles (beats808.js), as recipes an AI can follow; 'all' moves through them in one song
const S8 = {
  kay: ['Kaytranada', '"bpm" 106 to 118, "fs": "bounce", "swing": 0.6. Very bouncy dance hop. A short, hard kick (st_kick) on every beat or broken, lf_snare and clap_crisp on 2 and 4 leaning early ("o": -0.02), hats and du_shaker very late ("o": 0.045), a conga (du_conga). The bass is the hook: short funky notes with octave pops on pulsebass, meansaw or synbass101, resting for a quarter of every bar. Chopped off-beat stabs of funkgtr, brightgrand or brasssec2 with "fx": {"piano": {"sc": 0.6}} so they dip under each kick. Half way, switch to a new bass line and new chords'],
  ukg: ['UK garage', '"bpm" 130 to 138, "fs": "garage", "swing": 0.63. High energy, like a pirate radio rave. Two-step: f_kick_dust on beat 1 and half a beat after 3 (or on every beat for speed garage), f_clap on 2 and 4 with a crisp f_snare, loud late off-beat hats, a shaker on every sixteenth, f_rim skips and quiet ghost snares (f_snare at velocity 30 to 50). The bass is the star: a rude, sliding line on growl808, reese808 or fold808 that waits for the kick and answers it. Short, jumpy minor 7th and 9th stabs on dirtorgan or percorg'],
  mem: ['4 AM Tapes', '"bpm" 62 to 72, "fs": "memphis", "swing": 0.56. A slowed cassette: calm, dark, easy to leave on. A cheap 808 machine only (808_kick, 808_snare with 808_clap, 808_chh in lazy triplets, all late). One or two long, deep clip808 notes a bar. Slow, smeared chords on taperhodes or rhodesdark, and a few notes of saxsoft far away. Half way, change to another, slower-feeling song on the same tape'],
  dnb: ['Atmospheric drum and bass', '"bpm" 162 to 170, "fs": "dnb", "swing": 0.54. A fast, light, chopped break that rolls for minutes: st_kick on 1 and half way between 3 and 4, rm_snare on 2 and 4, soft ghost snares (velocity 30 to 50), rm_ride. A deep, slow, clean tune on slide808. Huge wide chords on glasspad, shimmer or solarwind, four to eight bars each, and a few pluck notes with long echoes. Add one layer every 8 bars with no stop, turn the harmony once, then float out'],
  sad: ['Sad guitar trap', '"bpm" 150 to 168 felt at half speed, "fs": "trap", "swing": 0.5. Only guitars, no keys or strings: a picked minor loop you can hum on nylon, cleangtr or steelgtr, palm mutes (gtrmute) in the verse, distgtr far back in the last hook. Huge, gliding dist808 notes that follow the chords. Clean, modern trap drums: 808_punch where the 808 starts, clap_crisp on beat 3, 808_chh eighths with rare quick bursts. Shape it like a pop song: loop, hook, verse, hook, the guitar alone, last hook'],
  ram: ['Night drive', '"bpm" 88 to 98, or 76 and swung, "fs": "funk", "swing": 0.58. A night cruise in West coast funk. Steady du_kick, fat lf_snare with pw_clap on 2 and 4, a touch late, swung du_chh sixteenths, tambourine. A rubbery sliding bass with octave slaps on square808, growl808 or reese808, a different one each time the hook returns. gmclav or funkgtr chops, and a thin gliding tune on monolead or squarelead2. The groove never stops'],
  jaz: ['Dusty jazz', '"bpm" 84 to 94, "fs": "neo", "swing": 0.6. A small jazz club on an old record. rm_kick and rm_snare with quiet ghost taps, or brushes (jb_ ids), jb_ride. A real double bass (dbpizz) that walks in places. Warm minor 9ths and 13ths on upright or salwarm, string quartet (pizz or strings) behind. Play a tune, then a short solo on flute, another on harmon, then the tune again. Solos breathe: a phrase, then a rest'],
  dis: ['Distorted', '"bpm" 126 to 142 felt at half speed, "fs": "sludge", "swing": 0.5. A minute of dread first: a low churchorg or pipe and dirtchoir, a slow figure on dirtgtr or dirtpiano, heard from the first beat. Then one beat of nothing, and it falls in: f_kick_hard together with long, torn, sliding clip808 or dist808 notes, louder than everything, and one f_snare_torn on beat 3. Few hats, in scraps. A second fall, slower and lower still, then cut it off'],
};
const S8ALL = [['', 'None'], ...Object.entries(S8).map(([k, v]) => [k, v[0]]), ['all', 'All eight']];
const eight = c => { const a = c.s8 == 'all' ? Object.values(S8) : [S8[c.s8]];
  return `An 808 song ${a.length > 1 ? 'that travels through eight styles, a section each, changing the drums, bass sound (per-section "inst") and riff every time. The tempo is shared, so use about 132 and play the slower styles at half time' : `in the ${a[0][0]} style`}. Set "spb": 4 and "sw16": 2, which swings the sixteenths but not the kick. All the bass is an 808 on the bass track, one note at a time, and a note with "lg": 1 slides from the one before. ${a.map(x => `${x[0]}: ${x[1]}.`).join(' ')} Follow that style's own drums, bass, sounds and mood closely, so it could not be mistaken for another style. Make it human: at most three things speaking at once, room between phrases, a different velocity and timing in each bar, minor keys, nothing cheesy (Kaytranada may be very bouncy, UK garage busy and loud, the rest as calm or dark as they like). No risers, impacts, snare rolls, bells or bright leads. Use a little "dirt" only. Change one thing every 8 to 16 bars by taking a layer away or adding one. Start with something heard on the first beat, have at least three drum rhythms, a few bars that count in an odd meter (for example 8 bars of 7/8 in 7 bars of 4/4), and thin out at the end.`; };
const METERS = ['4/4', '3/4', '5/4', '6/8', '7/8', '9/8', '11/8', '13/8', '15/8'];
const TEMPOS = [['slow', 'Slow', '70 to 90'], ['medium', 'Medium', '95 to 120'], ['brisk', 'Brisk', '125 to 150'], ['fast', 'Fast', '160 to 180']];
// the same speeds in an eighth-note meter, where a beat is an eighth note, so there are more of them in a minute
const EIGHTHS = { slow: '120 to 155', medium: '160 to 205', brisk: '215 to 255', fast: '270 to 305' };
const MOODS = ['Dark', 'Bright', 'Dreamy', 'Tense', 'Playful', 'Bittersweet'];
const SCALES = ['Minor', 'Dorian', 'Phrygian', 'Major', 'Lydian', 'Mixolydian'];
const SOUNDS = [['rhodes', 'Rhodes'], ['grand', 'Grand piano'], ['funkclav', 'Clav'], ['jazzorg', 'Organ'], ['ebass', 'Electric bass'], ['bass', 'Upright bass'], ['moogbass', 'Synth bass'], ['reese', 'Reese bass'],
  ['funkgtr', 'Funk guitar'], ['nylon', 'Nylon guitar'], ['vibes', 'Vibes'], ['marimba', 'Marimba'], ['strings', 'Strings'], ['harp', 'Harp'], ['flute', 'Flute'], ['trumpet', 'Trumpet'], ['tenor', 'Tenor sax'], ['monolead', 'Synth lead'], ['warmpad', 'Pad']];
const KITS = [['st', 'Studio kit', 'ids starting st_'], ['jazz', 'Jazz kit', 'ids such as kick, snare, ride and chh'], ['br', 'Brush kit', 'ids starting br_'], ['808', '808 kit', 'ids starting 808_'], ['hand', 'Hand percussion', 'the Hand percussion ids'], ['el', 'Electronic kit', 'ids starting el_'], ['none', 'No drums', '']];
const LENGTHS = [['30', 'About 30 s'], ['60', 'About 1 min'], ['120', 'About 2 min']];
const EXTRAS = ['A solo', 'Fills and ornaments', 'A breakdown', 'Call and response', 'A polyrhythm', 'A big ending'];
const MAXS = 4;

const DEF = { ai: 'grokgh', song: '', s8: '', style: 'Jazz-funk', meter: '7/8', tempo: 'brisk', mood: 'Dark', scale: 'Dorian', sounds: ['rhodes', 'ebass'], kit: 'st', len: '60', extras: ['Fills and ornaments'], more: '', change: '' };
const KEY = 'cadence.prompt';
let C = load(), guide = '', list = [];
function load() { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return Object.assign({}, DEF); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) {} }

const name = (arr, id) => (arr.find(x => x[0] == id) || [, id])[1];
const listJoin = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const HUMAN = 'Make it feel played by people: vary how hard notes are played, lean some notes a little early or late with "o", add ghost notes, and put fills at the ends of sections. Keep it brisk and snappy, never dead on the grid or ballad-slow unless I asked for slow.';
const MAKEIT = 'After the song, add a short "Make it yours" list: 4 specific ways I could personalise this song next, each one line I could send you as my next message (for example a different meter, swapping a sound, a part left sparse for me to play, a story or place for it to be about), and say in a few words what each would change.';
const NUDGE = { chatgpt: 'Put the song in your reply as a code block, not in a canvas or a file.', claude: 'Put the song in your reply as a code block, not in an artifact.', gemini: 'Put the song in your reply as a code block, and don\'t shorten it.', grok: 'Put the song in your reply as a code block.', other: '' };

// the idea, in words, from the choices
function idea(c) {
  const t = TEMPOS.find(x => x[0] == c.tempo) || TEMPOS[2], k = KITS.find(x => x[0] == c.kit) || KITS[0];
  const [n, d] = c.meter.split('/'), odd = !['4/4', '3/4', '6/8'].includes(c.meter);
  const s = c.s8 && (S8[c.s8] || c.s8 == 'all') ? [eight(c), `Mood: ${c.mood.toLowerCase()}. Count it in ${c.meter} ("num": ${n}, "den": ${d}).`] : [`A ${c.mood.toLowerCase()} ${c.style.toLowerCase()} song in ${c.meter} ("num": ${n}, "den": ${d}${odd ? ', with a "group" that makes the odd meter groove' : ''}), ${t[1].toLowerCase()}: about ${d == 8 ? EIGHTHS[t[0]] + ' beats a minute, counting eighth notes' : t[2] + ' beats a minute'}.`];
  s.push(`Use a ${c.scale.toLowerCase()} scale or mode.`);
  if (c.s8) { /* the recipe names its sounds */ } else if (c.sounds.length) s.push(`Instruments: ${listJoin(c.sounds.map(id => `${name(SOUNDS, id)} ("${id}")`))}. Put them on the piano, bass and lead tracks as they fit.`);
  else s.push('Pick the instruments that suit the style from the instrument list.');
  if (!c.s8) s.push(k[0] == 'none' ? 'No drums.' : `Drums: the ${k[1]} (${k[2]}).`);
  s.push(`${name(LENGTHS, c.len)} long: use sections and an "order", not one loop.`);
  if (c.extras.length) s.push(`Include ${listJoin(c.extras.map(x => x.toLowerCase()))}.`);
  if (c.more.trim()) s.push(c.more.trim());
  return s.join(' ');
}

// the whole prompt. guide: SONG_FORMAT.md's text (for AIs that can't save to GitHub); song: {title, file, json} in carry-on mode
function text(c, guideText, song) {
  const out = [];
  if (c.ai == 'grokgh') {
    if (song) {
      const p = song.file.replace(/\.json$/, '').match(/^(.+?)(?:--(\d+).*)?$/), base = p[1], ver = +(p[2] || 1);
      out.push(`Let's keep working on a song in Cadence, the phone music studio, taking turns.`, '',
        `1. Read the song format, including its "Versions" section: ${RAW}SONG_FORMAT.md`,
        `2. Read the list of songs: ${RAW}songs/ai/index.json`,
        `   Find the song "${song.title}". Take its entry with the highest "ver" (it should be version ${ver} or later), and read its file at ${RAW}songs/ai/<file>`,
        `3. Tell me in two lines what changed in the latest version compared with the one before, so I know you've read it.`,
        `4. Then do this: ${c.change.trim() || '[WHAT TO CHANGE]'}`,
        `   Keep everything I didn't ask you to change exactly as it is. Keep the same "title", set "by": "Grok", and add "basedOn": "<the file you started from>". Notes and hits live in the sections ("sec"); leave the top-level "notes" and "hits" empty.`,
        `5. Save it with your GitHub connector to woeman/cadence as the next version:`,
        `   - New branch from main: grok/songs-${base}-v<next>, where <next> is the latest "ver" plus 1`,
        `   - One file on it: songs/ai/${base}--<next>-grok.json, containing only the JSON`,
        `   - Commit and push. Don't change any other file and don't open a pull request.`,
        `6. Reply with the file path and what you changed, in a few lines.`, '',
        `If you can't push to GitHub, say so in one line, then reply with the whole song as one JSON code block and nothing else.`);
    } else {
      out.push(`You're writing a song for Cadence, a music studio app that runs in a phone browser, and saving it straight to its GitHub repo so it plays on the app's AI songs list.`, '',
        `1. Read the full song format first: ${RAW}SONG_FORMAT.md`,
        `   Follow it exactly: one JSON object, times in beats, MIDI pitches, only instrument and drum ids from its lists, at most 8 sections of at most 16 bars each.`,
        `2. Write this song: ${idea(c)}`,
        `   Add "title" (the name shown in the app) and "by": "Grok" to the JSON.`,
        `   ${HUMAN}`,
        `3. Save it with your GitHub connector to the repo woeman/cadence:`,
        `   - Make a new branch from main named grok/songs-<name>, where <name> is the song's name in lower case with dashes`,
        `   - On that branch, create exactly one file: songs/ai/<name>.json containing only the JSON (no comments, no code fences, no other text)`,
        `   - Commit and push. Don't change any other file and don't open a pull request.`,
        `4. Reply with the branch name, the file path, and two lines on the song (meter, tempo, instruments).`,
        `5. ${MAKEIT}`, '',
        `If you can't push to GitHub, say so plainly in one line, then reply with the whole song as one JSON code block and nothing else.`);
    }
    return out.join('\n');
  }
  if (guideText) out.push(guideText.trim(), '', '---', '', 'Ignore the example request just above. Here is my request.', '');
  else out.push(`Read the Cadence song format first and follow it exactly: ${RAW}SONG_FORMAT.md`, '');
  if (song) {
    out.push(`Here is a song in that format, "${song.title}":`, '', '```json', song.json.trim(), '```', '',
      `Change it like this: ${c.change.trim() || '[WHAT TO CHANGE]'}`,
      `Keep everything I didn't ask you to change exactly as it is, and keep the same "title". Set "by" to your name and add "basedOn": "${song.file}".`);
  } else {
    out.push(`Using the Cadence song format, write me an original song.`, '', `My idea: ${idea(c)}`, '', HUMAN,
      'Fill in "title", "by" (your name) and a short "why" about your musical choices.', '', MAKEIT);
  }
  out.push('', 'Reply with the whole song as one JSON object in a ```json code block, with nothing but the JSON inside the block. Use only instrument and drum ids from the lists, and make every note fit inside its section.');
  if (NUDGE[c.ai]) out.push(NUDGE[c.ai]);
  return out.join('\n');
}

// "Make it yours": what the AI can do with a little more from you, each with an Add button that puts it in Anything else
const STYLE_TIP = { 'Jazz-funk': 'tight clav stabs and a bass line that never sits still', 'Neo-soul': 'lazy, behind-the-beat drums and rich extended chords', 'Drum and bass': 'a rolling break with a deep sub under it', 'Afrobeat': 'interlocking guitar and percussion parts', 'Bossa nova': 'soft nylon guitar and brushed drums', 'Hip-hop': 'a dusty loop with a heavy, swung beat', 'Trip-hop': 'slow, heavy drums and a haunted melody', House: 'a four-on-the-floor kick and chord stabs', 'Balkan brass': 'fast odd-meter dance rhythms and wild horn lines', Flamenco: 'the 12-beat compás with clapping and nylon guitar', 'Prog rock': 'meter changes and a big unison riff', 'Lo-fi': 'warm, wobbly keys and a laid-back beat', Ambient: 'slow pads that drift and change', Baroque: 'counterpoint, with two lines answering each other' };
const PLAYS = { rhodes: 'Rhodes', grand: 'piano', funkclav: 'clav', jazzorg: 'organ', ebass: 'bass', bass: 'bass', moogbass: 'bass', reese: 'bass', funkgtr: 'guitar', nylon: 'guitar', vibes: 'vibes', marimba: 'marimba', strings: 'strings', harp: 'harp', flute: 'flute', trumpet: 'trumpet', tenor: 'sax', monolead: 'lead', warmpad: 'pad' };
function tips(c) {
  const [n] = c.meter.split('/'), t = [];
  t.push({ h: 'Give it a story', w: `A place, a person or a memory gives the AI something to write about, and it shapes the melody and the mood.`, add: 'Make it about the last train home after a long night out.' });
  t.push({ h: 'Leave a part for you', w: `The AI can keep one part sparse, so you can play it yourself on the live keys.`, add: `Keep the ${PLAYS[c.sounds.find(x => PLAYS[x] == 'bass') || c.sounds[0]] || 'bass'} part simple and sparse, so I can play it myself.` });
  if (['5', '7', '9', '11', '13', '15'].includes(n)) t.push({ h: `Shape the ${c.meter} groove`, w: `An odd meter can be split in different ways, and each feels different. Telling the AI how to count it changes the whole groove.`, add: n == '7' ? 'Count the 7 as 3+2+2 in the verse and 2+2+3 in the chorus.' : n == '5' ? 'Count the 5 as 3+2, and switch to 2+3 for the last section.' : `Group the ${n} beats so the bar feels like it rolls forward, and change the grouping once for a surprise.` });
  else t.push({ h: 'Try a twist in time', w: `Even a 4/4 song can have a moment in an odd meter, which makes people sit up.`, add: 'Put a short section in 7/8 before the last chorus.' });
  if (!c.s8) t.push({ h: `Make the ${c.style.toLowerCase()} sound yours`, w: `Name what you love about the style, and the AI leans into it: here, ${STYLE_TIP[c.style] || 'the sounds that define it'}.`, add: `Lean into ${STYLE_TIP[c.style] || 'what makes the style special'}.` });
  t.push({ h: 'Ask for a moment', w: `One big moment, like a drop, a key change or everything stopping, makes a song memorable.`, add: 'Have every part stop for one beat before the last section, then come back in together.' });
  t.push({ h: 'Say who it\'s for', w: `Telling the AI who will hear it, and what they like, changes its choices.`, add: 'It\'s for my friend\'s birthday, and she loves Herbie Hancock.' });
  return t;
}

function random(c) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  c.s8 = ''; c.style = pick(STYLES); c.meter = pick(['5/4', '7/8', '7/8', '9/8', '11/8', '13/8', '15/8', '4/4', '6/8']); c.tempo = pick(['medium', 'brisk', 'brisk', 'fast']);
  c.mood = pick(MOODS); c.scale = pick(SCALES); c.kit = pick(KITS.slice(0, 6))[0]; c.len = pick(['60', '60', '120']);
  c.sounds = shuffle(SOUNDS.map(x => x[0])).slice(0, 2 + Math.floor(Math.random() * 2)); c.extras = shuffle(EXTRAS).slice(0, 1 + Math.floor(Math.random() * 2));
}

// ---------- the screen
const row = (label, key, items, multi) => `<div class="pbrow"><span class="pbl">${label}</span><div class="pbch" data-k="${key}"${multi ? ' data-multi="1"' : ''}>${items.map(([v, n]) => {
  const on = multi ? C[key].includes(v) : C[key] == v; return `<button class="chip${on ? ' on' : ''}" data-v="${esc(v)}" aria-pressed="${on}">${esc(n)}</button>`; }).join('')}</div></div>`;
const pairs = a => a.map(x => Array.isArray(x) ? [x[0], x[1]] : [x, x]);
let current = null; // the shelf song in carry-on mode: {title, file, json}

function render() {
  const box = $('#pbBody'); if (!box) return;
  const carry = !!C.song;
  box.innerHTML = row('For', 'ai', pairs(AIS))
    + `<div class="pbrow"><span class="pbl">Song</span><select class="field" id="pbSong" aria-label="New song, or a song from your AI songs to change"><option value="">A new song</option>${list.map(x => `<option value="${esc(x.file)}"${C.song == x.file ? ' selected' : ''}>Change ${esc(x.title)}${x.ver > 1 ? ' (v' + x.ver + ')' : ''}</option>`).join('')}</select></div>`
    + (carry ? `<div class="pbrow"><span class="pbl">Change</span><textarea id="pbChange" placeholder="What should the AI change? e.g. I've changed the bridge, have a go at the outro" aria-label="What to change">${esc(C.change)}</textarea></div>`
      : row('808 style', 's8', S8ALL) + (C.s8 ? '' : row('Style', 'style', pairs(STYLES))) + row('Time signature', 'meter', pairs(METERS)) + row('Mood', 'mood', pairs(MOODS))
      + `<div class="pbrow"><span class="pbl">Anything else</span><textarea id="pbMore" placeholder="Optional, e.g. a tune that sounds like rain on a tin roof" aria-label="Anything else">${esc(C.more)}</textarea></div>`
      + `<details class="fine" data-fold="pbfine"${foldIs('pbfine')}><summary>Speed, sounds, length and more</summary><div>` + (C.s8 ? '' : row('Speed', 'tempo', pairs(TEMPOS))) + row('Length', 'len', pairs(LENGTHS))
      + (C.s8 ? '' : row(`Sounds <small>up to ${MAXS}</small>`, 'sounds', pairs(SOUNDS), true) + row('Drums', 'kit', pairs(KITS))) + row('Scale', 'scale', pairs(SCALES)) + row('Add', 'extras', pairs(EXTRAS), true) + '</div></details>');
  for (const g of box.querySelectorAll('.pbch')) g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const k = g.dataset.k, v = b.dataset.v;
    if (g.dataset.multi) { const a = C[k]; const i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else { if (k == 'sounds' && a.length >= MAXS) a.shift(); a.push(v); } } else { if (k == 's8' && v && !C.s8) C.meter = '4/4'; C[k] = v; }
    save(); render(); };
  $('#pbSong').onchange = async e => { C.song = e.target.value; save(); await loadSong(); render(); };
  if ($('#pbChange')) $('#pbChange').oninput = e => { C.change = e.target.value; save(); preview(); };
  if ($('#pbMore')) $('#pbMore').oninput = e => { C.more = e.target.value; save(); preview(); };
  $('#pbDice').hidden = carry;
  preview();
}
function preview() {
  const p = $('#pbOut'); if (!p) return;
  const t = text(C, '', current);
  p.textContent = C.ai == 'grokgh' ? t : t.replace(/^Read the Cadence song format first[^\n]*\n\n/, '');
  $('#pbNote').textContent = C.ai == 'grokgh'
    ? 'Grok needs its GitHub connector, with permission to write to woeman/cadence. Its song shows up in AI songs a few minutes after it saves.'
    : `Copying adds Cadence's whole song guide in front of this${guide ? ' (about ' + Math.round(guide.length / 1000) + ' KB)' : ''}, so the AI knows every sound it can use. Then paste the AI's reply into Song from an AI.`;
  $('#pbBack').hidden = C.ai == 'grokgh';
  const tb = $('#pbTips'); $('#pbTipBox').hidden = !!C.song;
  if (tb) { const T = C.song ? [] : tips(C);
    tb.innerHTML = T.length ? `<p class="hint">Tap Add to put an idea in Anything else, then change the words.</p>`
      + T.map((x, i) => `<div class="pbtip"><div><b>${esc(x.h)}</b><small>${esc(x.w)}</small><em>"${esc(x.add)}"</em></div><button class="chip" data-tip="${i}">Add</button></div>`).join('') : '';
    for (const b of tb.querySelectorAll('[data-tip]')) b.onclick = () => { const a = T[+b.dataset.tip].add; if (!C.more.includes(a)) C.more = (C.more.trim() + ' ' + a).trim(); save(); render(); const m = $('#pbMore'); if (m) { m.focus(); m.scrollIntoView({ block: 'center' }); } }; }
}
async function loadSong() {
  current = null; if (!C.song) return;
  const x = list.find(y => y.file == C.song); if (!x) { C.song = ''; return; }
  try { const r = await fetch('songs/ai/' + x.file, { cache: 'no-cache' }); if (!r.ok) throw 0; current = { title: x.title, file: x.file, json: await r.text() }; }
  catch (e) { $('#pbMsg').textContent = 'That song couldn\'t be loaded. Check you\'re online.'; C.song = ''; }
}
async function copy() {
  const m = t => { $('#pbMsg').textContent = t; };
  m('Copying…');
  if (C.song && !current) await loadSong();
  const needGuide = C.ai != 'grokgh';
  const get = needGuide && !guide ? fetch('SONG_FORMAT.md', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => (guide = t)) : Promise.resolve(guide);
  const full = () => get.then(g => text(C, needGuide ? g : '', current));
  let ok = false;
  try { if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': full().then(t => new Blob([t], { type: 'text/plain' })) })]); ok = true; } } catch (e) {}
  if (!ok) { try { await navigator.clipboard.writeText(await full()); ok = true; } catch (e) {} }
  window.__lastPrompt = await full().catch(() => '');
  m(ok ? (C.ai == 'grokgh' ? 'Copied. Paste it into Grok. Its song shows up in AI songs a few minutes after it saves.' : `Copied. Paste it into ${name(AIS, C.ai)}, then bring its reply back to Song from an AI.`)
    : 'Copying didn\'t work here. Select the prompt above and copy it by hand.');
}
async function show(v) {
  if (v != 'aiprompt') return;
  $('#pbMsg').textContent = '';
  try { const r = await fetch('songs/ai/index.json', { cache: 'no-cache' }); const L = (await r.json()).songs || [];
    const seen = {}; list = [];
    for (const x of L.filter(x => x && !x.error && /^[a-z0-9-]+\.json$/.test(x.file || ''))) { const s = x.song || x.file.replace(/--.*|\.json$/g, ''); if (!seen[s] || (x.ver || 1) > seen[s].ver) seen[s] = { title: x.title, file: x.file, ver: x.ver || 1 }; }
    list = Object.values(seen); } catch (e) { list = []; }
  if (!guide) fetch('SONG_FORMAT.md', { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').then(t => { guide = t; preview(); }).catch(() => {});
  await loadSong(); render();
}
function init() {
  const sec = $('#aiprompt'); if (!sec) return;
  $('#pbDice').onclick = () => { random(C); C.song = ''; current = null; save(); render(); };
  $('#pbCopy').onclick = copy;
}
window.cadencePrompt = { eight: k => { C.s8 = k; C.meter = '4/4'; C.song = ''; save(); }, S8, text, idea, tips, show, DEF, random, ids: () => SOUNDS.map(x => x[0]), kits: () => KITS };
if (document.readyState == 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
