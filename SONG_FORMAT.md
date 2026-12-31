# Cadence song format

This page tells an AI (or a person) everything needed to write a song that plays in [Cadence](https://woeman.github.io/cadence/), a music studio that runs in a phone's browser. It is all on one page on purpose: paste the whole page into a chatbot, add your idea for a song, and paste the chatbot's reply back into Cadence.

## How to use this with a free chatbot

1. Copy this whole page. In Cadence you can tap **Song from an AI**, then **Copy instructions for the AI**, which copies this page with the request at the end ready to fill in.
2. Paste it into ChatGPT, Gemini, Grok, Claude or any other chatbot, and replace `[YOUR IDEA]` in the request at the bottom with the song you want.
3. Copy the chatbot's whole reply. In Cadence, tap **Song from an AI**, paste it in the box (or choose the `.json` file if the chatbot gave you one) and tap **Check it**. Cadence finds the song in the reply, fixes small slips, and says in plain words anything it had to change or leave out.
4. Tap **Play it** to open it in the studio, or **Save as MP3** or **Save as video** to keep it.

## Saving a song straight to Cadence (no copy and paste)

A chatbot that can write to GitHub, such as Grok with its GitHub connector, can put a song on the **AI songs** shelf in Cadence (Listen on the title page), where it plays with one tap.

1. Save the song as one JSON object (just the song, no other text) in a new file `songs/ai/<name>.json` in the repository [woeman/cadence](https://github.com/woeman/cadence). `<name>` is lower case letters, digits and dashes, such as `songs/ai/glass-stairs-7-8.json`. Use a new name for each song; the same name replaces the old song.
2. Put the file on a new branch named `grok/songs-<name>`, made from `main`, and push it. Don't change any other file, and don't open a pull request.
3. Within about half an hour (usually a minute or two) a GitHub Action checks the song, copies it to `main` and lists it in `songs/ai/index.json`, and the site updates soon after. A song that won't play still shows on the shelf with a short reason, so it can be fixed and pushed again under the same name.

Two optional fields help the shelf: `"title"` is the name on the card, and `"by"` says who wrote it, such as `"by": "Grok"`.

### Versions: taking turns on one song

A song can be passed back and forth: a person opens it from the shelf, changes it in Cadence and taps **Save my version** (in Setup, under AI songs), then asks the AI to open that version and carry on. Every version is its own file, so none overwrites another.

- A song's first version is `songs/ai/<song>.json`. Version 2 and later are `songs/ai/<song>--<n>-<who>.json`, such as `songs/ai/seven-lanterns--3-grok.json`: two dashes, the version number, a dash, and who made it.
- To find the newest version, read the shelf's list, [songs/ai/index.json](https://raw.githubusercontent.com/woeman/cadence/main/songs/ai/index.json). Each entry has `file`, `song` (the part before `--`), `ver`, `title` and `by`. Take the entry with the song's `song` and the highest `ver`, and read its file at `https://raw.githubusercontent.com/woeman/cadence/main/songs/ai/<file>`.
- To save your turn, write the whole song (not only the changes) as the next version, `songs/ai/<song>--<ver + 1>-<who>.json`, on a new branch `grok/songs-<song>-v<ver + 1>`, and keep the same `"title"`. Add `"basedOn": "<the file you started from>"` so the history is clear.
- If that version number is taken by the time it arrives, Cadence saves yours as the next free number instead. Nothing is lost.
- A song saved from the app keeps all its notes and hits in its sections (`sec`), with `order` saying how they play; its top-level tracks hold only the instruments, with empty `notes` and `hits`. Keep it that way: change the sections in `sec`, and leave the top-level `notes` and `hits` empty.

## Music for a game

To turn a song into game audio (seamless OGG loops, a loop per section, stems), see [SOUNDTRACK.md](https://github.com/woeman/cadence/blob/main/SOUNDTRACK.md): one command, `node tools/render.mjs song.json`, no app needed.

## The short version

A song is one JSON object. Time is counted in beats, pitches are MIDI note numbers (60 is middle C), and loudness is 1 to 127. There are three note tracks, `piano`, `bass` and `lead`, and one drum track made of hits. A song can be one loop, or up to eight sections (A to H) played in an order such as A A B A.

```json
{
  "title": "Tiny example",
  "bpm": 100, "num": 4, "den": 4, "bars": 1,
  "lanes": {
    "piano": {"inst": "rhodes", "notes": [{"t": 0, "d": 2, "p": 60, "v": 80}, {"t": 0, "d": 2, "p": 64, "v": 80}, {"t": 0, "d": 2, "p": 67, "v": 80}]},
    "bass":  {"inst": "ebass",  "notes": [{"t": 0, "d": 1, "p": 36, "v": 95}, {"t": 2, "d": 1, "p": 43, "v": 90}]},
    "lead":  {"inst": "sax",    "notes": [{"t": 1, "d": 1, "p": 72, "v": 85}, {"t": 2.5, "d": 1.5, "p": 74, "v": 85}]}
  },
  "hits": [{"t": 0, "k": "st_kick", "v": 110}, {"t": 1, "k": "st_snare", "v": 100}, {"t": 2, "k": "st_kick", "v": 100}, {"t": 3, "k": "st_snare", "v": 100}]
}
```

## Time, meter and tempo

| Field | What it is | Allowed |
|---|---|---|
| `bpm` | Tempo in beats per minute | 30 to 320 |
| `num` | Beats in a bar (the top number of the time signature) | whole number, 2 to 15 |
| `den` | What a beat is (the bottom number): 4 is a quarter note, 8 is an eighth note | 4 or 8 |
| `group` | How the beats in a bar are grouped, for odd meters. Must add up to `num` | e.g. `[3,2]` for 5/4, `[2,2,3]` for 7/8; leave it out to let Cadence choose |
| `bars` | Length of the loop, or of the section being edited, in bars | 1 to 16 |
| `spb` | Grid steps per beat, for editing. 2 is eighths in 4/4, 4 is sixteenths, 3 is triplets | 1, 2, 3 or 4 |
| `swing` | How much every second grid step is delayed. 0.5 is straight, 0.66 is a full triplet swing | 0.5 to 0.75 |
| `sw16` | Optional, only when `spb` is 4. `1` swings every second sixteenth instead of every second eighth, `2` does the same but keeps the kick on the grid. UK garage wants `2` with a `swing` near 0.62 | 1 or 2 |

- A **beat** is one `den` note. In 4/4 a beat is a quarter note; in 7/8 a beat is an eighth note.
- A bar is `num` beats long, so a loop is `bars × num` beats long. In 4/4 with `"bars": 2`, times run from 0 up to (but not including) 8.
- `t` is when a note or hit starts, in beats from the start of the loop or section. `0.5` is the "and" of beat 1 in 4/4, `0.25` is the next sixteenth, and `1/3 ≈ 0.333` is a triplet. Anything that starts at or after the end of the loop is never heard.
- `d` is how long a note lasts, in beats.

## Tracks and notes

`lanes` holds exactly three tracks: `piano`, `bass` and `lead`. The names are only slots: put any instrument on any track (a guitar on `piano`, a synth bass on `bass`, a flute on `lead`). Other track names are left out.

| Track field | What it is | Allowed |
|---|---|---|
| `inst` | The instrument id, from the list below | an id from the instrument list |
| `vol` | Volume | 0 to 1.2 (default 0.8) |
| `mute` | Silence the track | true or false |
| `notes` | The notes | a list of notes |

| Note field | What it is | Allowed |
|---|---|---|
| `t` | Start, in beats | 0 or more |
| `d` | Length, in beats | more than 0 |
| `p` | Pitch as a MIDI number: 60 is C4 (middle C), 61 is C#4, 48 is C3. Note names such as `"C4"`, `"F#3"` or `"Bb2"` also work | 0 to 127 |
| `v` | How hard it is played | 1 to 127 (default 85) |
| `o` | Optional. A small push or drag off the grid, in beats: negative is early, positive is late, like a player leaning on the beat | -0.12 to 0.12 |
| `lg` | Optional. `1` slurs into this note from the note before it (legato, no new attack). Good on lead and bass lines. On `slide808`, `square808` and `dist808` it glides from the last note's pitch | 1 |
| `c` | Optional. Chance the note plays on each pass, so a loop varies | 0.05 to 1 |

For a chord, give several notes the same `t`. Pitches that sit well: bass 28 to 55, piano 43 to 79, lead 53 to 88. Notes outside those still play.

## Drums

Drums are a list of hits, `hits`, plus `drumRows`, the drum sounds shown in the grid.

| Hit field | What it is | Allowed |
|---|---|---|
| `t` | Start, in beats | 0 or more |
| `k` | The drum sound id, from the lists below | a drum id |
| `v` | How hard | 1 to 127 (default 90) |
| `o`, `c` | Lean off the grid and chance, as for notes | as above |

- `drumRows` lists the drum ids in the grid, top to bottom. Cadence adds any drum your hits use, so you can leave it out.
- Pick one kit's ids for a coherent sound (all `st_…` for the Studio kit, `808_…` for an 808 beat) and add percussion from any group.
- `drumVol` (0 to 1.2) sets the drum level. `poly` gives a drum an even polyrhythm across every bar, such as `{"cowbell": 3}` for three evenly spaced hits per bar (2 to 12).
- `k808` shapes the built-in tunable 808 kick, id `k808`: `{"pitch": 46, "depth": 0.55, "decay": 0.9, "punch": 0.6}` (pitch 30 to 90, decay 0.15 to 2.5 seconds, depth and punch 0 to 1).

## Sections and song order

For anything longer than a loop, use sections.

- `sec` is a list of up to 8 sections. Each has `id` (one letter, `A` to `H`, each used once), `name` (up to 20 characters, such as "Verse"), `bars` (1 to 16), `notes` (an object with `piano`, `bass` and `lead` lists of notes) and `hits` (a list of drum hits). Times in a section start from 0 at the section's first beat.
- A section can change a track's instrument with `inst` (optional): `"inst": {"lead": "flute"}` plays the lead on the flute in that section only. Tracks it leaves out play their sound from `lanes`. Use it to hand a tune from one instrument to another, such as a sax verse and a fiddle chorus.
- A section can turn tracks up or down with `vol` (optional): `"vol": {"lead": 0.6, "drums": 1.3}` plays the lead at 60% of its volume and the drums at 130% in that section only. Keys are `piano`, `bass`, `lead` and `drums`; each level is 0 to 2 and multiplies the track's own volume. Tracks it leaves out play at their own volume. Use it to build up and break down: a quiet intro, a lead that steps back under a solo, drums that hit harder in the last chorus.
- `order` is the song's form, as section ids, up to 32 long, for example `["A","A","B","A","C","B"]`.
- `songPlay: true` plays the whole order. Without it, Cadence loops the section being edited.
- Instruments and volumes are set once in `lanes`, for the whole song. A section's `inst` can swap an instrument and its `vol` can turn a track up or down. Leave the notes in `lanes` empty: Cadence fills them from the first section.
- `omute` (optional) lets tracks sit out in parts of the order: one string per slot of `order`, using `d` drums, `p` piano, `b` bass, `l` lead. `["d", "", "", ""]` keeps the drums out of the first slot.

## Feel and sound

| Field | What it is | Allowed |
|---|---|---|
| `feel` | How human it plays: 0 is tight to the grid, 0.5 natural, 1 loose. Each part leans and drifts the way players do | 0 to 1 |
| `fs` | The feel style, which decides how each part leans: `straight`, `funk`, `jazzfunk`, `swing`, `walk`, `blues`, `soul`, `neo`, `dilla`, `rock`, `reggae`, `latin`, `afro`, `house`, `dnb`, `trap`, `bounce` (Kaytranada-style: hats late, snare early), `garage` (UK garage), `memphis`, `sludge` (distorted 808s) | one of those |
| `rev` | Room reverb | 0 to 1 |
| `click` | Metronome click while playing. Use `false` for a finished song | true or false |
| `key` | Optional. The key, for the scale lights in the editor: `r` is the root, 0 = C, 1 = C#, up to 11 = B, and `sc` is one of `major`, `minor`, `dorian`, `mixo`, `lydian`, `harm`, `melmin`, `pmaj`, `pmin`, `blues` | `{"r": 9, "sc": "minor"}` |
| `fx` | Optional effects per track (`piano`, `bass`, `lead`, `drums`): `dirt` drive 0 to 1 (0.3 warm, 0.7 torn), `flt` filter -1 (dark) to 1 (thin), `cmp` squash 0 to 1, `rev` 0 to 1, `dly` delay 0 to 1, `dt` delay time in beats (0.5, 0.75, 1 or 1.5), `fb` echoes 0 to 0.85, `sc` duck under the kick 0 to 1 (not on drums), `pan` -1 left to 1 right | `{"bass": {"flt": -0.3, "cmp": 0.4}}` |
| `title` | The song's name | up to 80 characters |
| `why` | A short note on the musical ideas, shown in the studio | up to 900 characters |

## Rules that keep a song playable

- Reply with one JSON object. No comments, no trailing commas, no maths such as `1/3` (write `0.333`).
- Use only the instrument ids and drum ids listed below, exactly as written.
- Keep every note inside its loop or section: `t` less than `bars × num`.
- Keep the reply under about 400 notes and hits in total, so the chatbot's reply isn't cut off. Write a part once in a section and repeat it with `order` instead of writing it out again.
- Write original music. Don't copy the melody or lyrics of an existing song; folk tunes and classical pieces from before 1929 are fine.

## A full worked example

"Late Bus Home": slow neo-soul in 4/4 with a verse and a chorus played A A B A, Rhodes chords, electric bass, alto sax and the Studio kit, with a natural human feel.

```json
{
 "title": "Late Bus Home",
 "v": 1,
 "bpm": 84,
 "num": 4,
 "den": 4,
 "group": [2,2],
 "spb": 4,
 "swing": 0.55,
 "bars": 2,
 "rev": 0.25,
 "click": false,
 "feel": 0.5,
 "fs": "neo",
 "lanes": {
  "piano": {
   "inst": "rhodes",
   "vol": 0.75,
   "mute": false,
   "notes": []
  },
  "bass": {
   "inst": "ebass",
   "vol": 0.9,
   "mute": false,
   "notes": []
  },
  "lead": {
   "inst": "sax",
   "vol": 0.8,
   "mute": false,
   "notes": []
  }
 },
 "drumRows": ["st_crash","st_ride","st_ohh","st_chh","st_snare","st_kick"],
 "hits": [],
 "sec": [
  {
   "id": "A",
   "name": "Verse",
   "bars": 2,
   "notes": {
    "piano": [
     {"t":0,"d":1.5,"p":53,"v":72},
     {"t":0,"d":1.5,"p":57,"v":72},
     {"t":0,"d":1.5,"p":60,"v":72},
     {"t":0,"d":1.5,"p":64,"v":72},
     {"t":2.5,"d":1.25,"p":53,"v":62},
     {"t":2.5,"d":1.25,"p":57,"v":62},
     {"t":2.5,"d":1.25,"p":60,"v":62},
     {"t":2.5,"d":1.25,"p":64,"v":62},
     {"t":4,"d":1.5,"p":53,"v":72},
     {"t":4,"d":1.5,"p":57,"v":72},
     {"t":4,"d":1.5,"p":59,"v":72},
     {"t":4,"d":1.5,"p":64,"v":72},
     {"t":6.5,"d":1.25,"p":53,"v":62},
     {"t":6.5,"d":1.25,"p":57,"v":62},
     {"t":6.5,"d":1.25,"p":59,"v":62},
     {"t":6.5,"d":1.25,"p":64,"v":62}
    ],
    "bass": [
     {"t":0,"d":1.5,"p":38,"v":96},
     {"t":1.5,"d":0.5,"p":45,"v":80},
     {"t":2,"d":1,"p":38,"v":88},
     {"t":3.5,"d":0.5,"p":48,"v":78},
     {"t":4,"d":1.5,"p":31,"v":96},
     {"t":5.5,"d":0.5,"p":38,"v":80},
     {"t":6,"d":1,"p":43,"v":88},
     {"t":7,"d":0.5,"p":41,"v":76},
     {"t":7.5,"d":0.5,"p":40,"v":74,"lg":1}
    ],
    "lead": [
     {"t":0.5,"d":1,"p":69,"v":84,"o":0.02},
     {"t":1.5,"d":0.5,"p":72,"v":78},
     {"t":2,"d":1.5,"p":74,"v":90},
     {"t":3.5,"d":0.5,"p":72,"v":76},
     {"t":4,"d":2,"p":71,"v":86,"lg":1},
     {"t":6.5,"d":0.5,"p":69,"v":74},
     {"t":7,"d":1,"p":67,"v":80}
    ]
   },
   "hits": [
    {"t":0,"k":"st_kick","v":110},
    {"t":2.5,"k":"st_kick","v":96},
    {"t":1,"k":"st_snare","v":100},
    {"t":3,"k":"st_snare","v":104},
    {"t":3.75,"k":"st_snare","v":34,"c":0.5},
    {"t":0,"k":"st_chh","v":80},
    {"t":0.5,"k":"st_chh","v":52},
    {"t":1,"k":"st_chh","v":80},
    {"t":1.5,"k":"st_chh","v":52},
    {"t":2,"k":"st_chh","v":80},
    {"t":2.5,"k":"st_chh","v":52},
    {"t":3,"k":"st_chh","v":80},
    {"t":3.5,"k":"st_chh","v":52},
    {"t":4,"k":"st_kick","v":110},
    {"t":6.5,"k":"st_kick","v":96},
    {"t":5,"k":"st_snare","v":100},
    {"t":7,"k":"st_snare","v":104},
    {"t":7.75,"k":"st_snare","v":34,"c":0.5},
    {"t":4,"k":"st_chh","v":80},
    {"t":4.5,"k":"st_chh","v":52},
    {"t":5,"k":"st_chh","v":80},
    {"t":5.5,"k":"st_chh","v":52},
    {"t":6,"k":"st_chh","v":80},
    {"t":6.5,"k":"st_chh","v":52},
    {"t":7,"k":"st_chh","v":80},
    {"t":7.5,"k":"st_chh","v":52}
   ]
  },
  {
   "id": "B",
   "name": "Chorus",
   "bars": 2,
   "notes": {
    "piano": [
     {"t":0,"d":1.5,"p":52,"v":72},
     {"t":0,"d":1.5,"p":55,"v":72},
     {"t":0,"d":1.5,"p":59,"v":72},
     {"t":0,"d":1.5,"p":62,"v":72},
     {"t":2.5,"d":1.25,"p":52,"v":62},
     {"t":2.5,"d":1.25,"p":55,"v":62},
     {"t":2.5,"d":1.25,"p":59,"v":62},
     {"t":2.5,"d":1.25,"p":62,"v":62},
     {"t":4,"d":1.5,"p":55,"v":72},
     {"t":4,"d":1.5,"p":59,"v":72},
     {"t":4,"d":1.5,"p":61,"v":72},
     {"t":4,"d":1.5,"p":66,"v":72},
     {"t":6.5,"d":1.25,"p":55,"v":62},
     {"t":6.5,"d":1.25,"p":59,"v":62},
     {"t":6.5,"d":1.25,"p":61,"v":62},
     {"t":6.5,"d":1.25,"p":66,"v":62}
    ],
    "bass": [
     {"t":0,"d":1.5,"p":36,"v":96},
     {"t":1.5,"d":0.5,"p":43,"v":80},
     {"t":2,"d":1,"p":48,"v":88},
     {"t":3.5,"d":0.5,"p":47,"v":78},
     {"t":4,"d":1.5,"p":33,"v":96},
     {"t":5.5,"d":0.5,"p":40,"v":80},
     {"t":6,"d":1,"p":45,"v":88},
     {"t":7,"d":0.5,"p":43,"v":76},
     {"t":7.5,"d":0.5,"p":37,"v":74}
    ],
    "lead": [
     {"t":0,"d":1.5,"p":76,"v":92},
     {"t":1.5,"d":0.5,"p":74,"v":80,"lg":1},
     {"t":2,"d":2,"p":71,"v":86},
     {"t":4.5,"d":1,"p":73,"v":84,"o":0.02},
     {"t":5.5,"d":0.5,"p":76,"v":80},
     {"t":6,"d":1.5,"p":79,"v":90}
    ]
   },
   "hits": [
    {"t":0,"k":"st_kick","v":112},
    {"t":1.5,"k":"st_kick","v":84},
    {"t":2.5,"k":"st_kick","v":98},
    {"t":1,"k":"st_snare","v":104},
    {"t":3,"k":"st_snare","v":106},
    {"t":0,"k":"st_ride","v":88},
    {"t":1,"k":"st_ride","v":70},
    {"t":2,"k":"st_ride","v":88},
    {"t":3,"k":"st_ride","v":70},
    {"t":3.5,"k":"st_ohh","v":70},
    {"t":4,"k":"st_kick","v":112},
    {"t":5.5,"k":"st_kick","v":84},
    {"t":6.5,"k":"st_kick","v":98},
    {"t":5,"k":"st_snare","v":104},
    {"t":7,"k":"st_snare","v":106},
    {"t":4,"k":"st_ride","v":88},
    {"t":5,"k":"st_ride","v":70},
    {"t":6,"k":"st_ride","v":88},
    {"t":7,"k":"st_ride","v":70},
    {"t":7.5,"k":"st_ohh","v":70},
    {"t":0,"k":"st_crash","v":96}
   ]
  }
 ],
 "cur": 0,
 "order": ["A","A","B","A"],
 "songPlay": true,
 "why": "A slow neo-soul loop. The verse rocks between Dm7 and G7 (a ii-V that never lands), so the chorus feels like arriving when it finally reaches Cmaj7, and A7 pulls straight back to the verse. The Rhodes plays rootless voicings and pushes the second chord an eighth early. The bass walks a C into G7 and a C# into the D of the next verse. The sax sits a touch behind the beat."
}
```

## Every sound you can use

<!-- sound lists: written by tools/song-format.mjs, do not edit by hand -->

### Instruments (259)

Use the id in backticks as a track's "inst". Any instrument can go on any of the three tracks.

**Pianos**

- `piano` Studio grand: The original Cadence piano, bright and clear
- `grand` Concert grand: Steinway concert grand, recorded close
- `grandsoft` Concert grand, warm: The concert grand with the top rolled off
- `octpiano` Octave piano: Grand with an octave above doubled in
- `stagegrand` Stage grand: Electric grand, slightly chorused, for band mixes
- `salgrand` Salamander grand: Yamaha C5 grand in stereo, four touch layers: soft notes are darker, hard ones ring
- `salwarm` Salamander grand, hushed: The Salamander grand with the lid down, for quiet late-night playing
- `upright` Upright piano: Yamaha upright, homely and woody
- `felt` Felt piano: Muted upright, soft and close, good for lo-fi
- `harpsi` Harpsichord: Flemish harpsichord, plucked strings
- `brightgrand` Bright grand: A brighter grand that cuts through a band
- `pianostr` Piano and strings: Grand with a string section underneath, for ballads
- `harpsi2` Harpsichord, coupled: Two harpsichord manuals coupled, big and bright

**Electric pianos**

- `rhodes` Rhodes: 1977 Rhodes Mark I stage piano, medium touch
- `rhodessoft` Rhodes, soft touch: Same Rhodes played gently, round and mellow
- `rhodesbark` Rhodes, hard bark: Played hard so the tines bark
- `rhodestrem` Rhodes suitcase: Stereo tremolo swirling left to right
- `rhodeschorus` Rhodes chorus: Chorused Rhodes, wide and shimmering
- `rhodesdark` Rhodes, dark: Soft Rhodes with the tone knob down
- `rhodesdirt` Rhodes, driven: Hard Rhodes into a cranked amp
- `wurly` Wurly: Reedy electric piano with a bit of bite
- `wurlytrem` Wurly tremolo: The Wurly with its built-in tremolo on
- `wurlydrive` Wurly, driven: Wurly pushed hard, growling
- `fmep` FM electric piano: Yamaha TX81Z electric piano, the glassy 80s sound
- `txep` FM tine piano: Another TX81Z piano, brighter tines
- `pianet` Reed piano: Plucked-reed electric piano, short and woody
- `clav` Clav: TX81Z clavinet, bright and funky
- `funkclav` Funk clav: Synth clavinet with a quick wah on each note
- `cp70` Electric grand: CP-70 style electric grand, the 80s ballad piano
- `tineep` Tine electric piano: A second tine electric piano, smooth and warm
- `tinechorus` Tine piano, chorused: Tine piano through a chorus, wide and dreamy
- `dxep` FM piano, 80s: The classic glassy FM ballad piano
- `tinefm` Tine and FM layer: A tine piano and an FM piano stacked
- `belltine` Bell tine piano: Tine piano with a bell layer, sparkly
- `gmclav` Clavinet: Funky clavinet with a sharp attack
- `wurli` Wurlitzer: A real Wurlitzer 200, reedy with a bark when pushed
- `cp80` CP-80 electric grand: Real Yamaha CP-80 electric grand, bright and twangy
- `pianett` Pianet: Real Hohner Pianet, short and woody, 60s pop

**Lo-fi and tape**

- `dirtrhodes` Dirty Rhodes: Rhodes through a cooked amp and a dying tape
- `dirtorgan` Dirty organ: Reed organ with a torn speaker
- `dirtpiano` Dirty piano: Upright slowed down, clipped and buried
- `dirtgtr` Dirty guitar: Nylon guitar through a broken radio
- `dirtchoir` Dirty choir: Voices from a cassette left in the sun
- `taperhodes` Tape Rhodes: Soft Rhodes on a worn cassette, wobbly and warm
- `tapepiano` Tape piano: Upright piano on old tape, for lo-fi beats
- `tapeflute` Tape flute: Flute on tape loops, like a Mellotron
- `tapestrings` Tape strings: String section on tape loops, Mellotron style
- `tapechoir` Tape choir: Choir on tape loops, haunting
- `dustynylon` Dusty nylon: Nylon guitar sampled off a record
- `warblywurli` Warbly Wurly: Wurlitzer on a stretched tape
- `oldvibes` Old vibes record: Soft vibes, dusty and wobbling
- `dustyharp` Dusty harp: Harp from an old soul record
- `telepiano` Telephone piano: Grand piano through a tiny speaker
- `lofigtr` Lo-fi jazz guitar: Archtop guitar, muffled and warm
- `dustykalimba` Dusty kalimba: Kalimba with the top rolled off
- `tapeorgan` Tape organ: Reed organ on tape, sleepy
- `vinylkeys` Vinyl electric piano: Tine piano sampled off vinyl

**Organs and reeds**

- `b3full` Tonewheel organ, full: All drawbars out, slow rotating speaker
- `jazzorg` Jazz organ: 888 drawbars with third-harmonic percussion
- `gospel` Gospel organ: Big church-band drawbars, fast speaker
- `soulorg` Soul organ: Warm 886 drawbars, slow speaker
- `rockorg` Rock organ: Overdriven organ with a fast rotating speaker
- `balladorg` Ballad organ: Soft flute drawbars, gentle and round
- `leslie` Organ, fast Leslie: Bright drawbars spinning fast
- `houseorg` House organ: Punchy early-90s house organ stab
- `combo` Combo organ: Buzzy 60s transistor organ with vibrato
- `continental` Continental organ: Reedy transistor organ, darker
- `pipe` Pipe organ: Church pipe organ, full principal stops
- `pipesoft` Pipe organ, quiet: Soft flute stops on the same organ
- `harmonium` Harmonium: Pump organ reeds, breathy and warm
- `accordion` Accordion: Musette accordion, detuned reeds beating
- `melodica` Melodica: Blown keyboard reed, hollow and breathy
- `harmonica` Harmonica: Chromatic harmonica, recorded
- `drawbar` Drawbar organ: Sampled tonewheel organ, classic jazz and gospel
- `percorg` Percussive organ: Tonewheel organ with the percussion click on
- `rockorg2` Rock organ, sampled: Driven organ for rock riffs
- `detorg` Detuned organ: Tonewheel organ with a chorus shimmer
- `churchorg` Church organ: Full pipe organ with all the stops
- `reedorg` Reed organ: Pump reed organ, homely and warm
- `gmaccord` Accordion, French: Musette accordion, sampled
- `italaccord` Accordion, Italian: Italian accordion, bright and wide
- `bandoneon` Bandoneon: Tango bandoneon, dark and reedy
- `bluesharp` Blues harp: Ten-hole diatonic harmonica, for blues and folk

**Synth keys and leads**

- `sawlead` Saw lead: Classic two-saw lead with vibrato
- `squarelead` Square lead: Hollow square lead with a sub underneath
- `monolead` Mono lead: Fat filtered lead, 70s monosynth style
- `brightlead` Bright lead: Cutting lead that sits on top of anything
- `supersaw` Supersaw: Seven detuned saws, huge trance chords
- `polysynth` Poly synth: 80s polysynth chords, warm and wide
- `chordstab` House chord stab: Short filtered stab for house chords
- `pluck` Pluck: Short bright pluck for arps and riffs
- `fmbell` FM bell: Clear digital bell, long ring
- `sawstab` Saw stab: Short sawtooth stab for chords and riffs
- `sawstack` Bright saw stack: Stacked bright saws, big trance chords
- `squarelead2` Square lead, soft: Rounded square lead
- `sawlead2` Saw lead, sampled: Classic analog saw lead

**Pads and textures**

- `warmpad` Warm pad: Soft analog pad that fades in
- `strmachine` String machine: 70s string ensemble keyboard
- `junopad` Pulse pad: Pulse-wave pad with a slowly moving filter
- `glasspad` Glass pad: Bright FM pad, crystalline
- `darkdrone` Dark drone: Low, slowly breathing drone
- `shimmer` Shimmer pad: Octaves and fifths floating up high
- `breathpad` Breath pad: Tuned air and breath
- `sweeppad` Sweep pad: Pad whose filter sweeps open and shut
- `spacebed` Space bed: Wide sine haze for ambient beds
- `tapepad` Worn tape pad: Warm pad with wobbly tape pitch, lo-fi
- `bowedglass` Bowed glass: Glassy tone bowed into life
- `warmpad2` Warm pad, sampled: Thick warm analog pad
- `polypad` Polysynth pad: Brassy 80s polysynth chords
- `halopad` Halo pad: Airy pad with a choir glow
- `sweeppad2` Sweep pad, sampled: Pad with a filter sweep
- `synstr1` Synth strings: Lush 80s synth strings
- `synstr2` Synth strings, soft: Softer synth string ensemble
- `synstr3` Synth strings, bright: Brighter synth string ensemble
- `orchpad` Orchestra pad: Strings and horns as one soft pad
- `solarwind` Solar wind: Breathy evolving pad
- `mystery` Mystery pad: Dark, mysterious pad
- `nightvision` Night vision: Hazy, glowing pad
- `harpsipad` Harpsichord pad: Plucked harpsichord fading into a pad

**Voices and choirs**

- `choiraah` Choir, aah: Concert choir singing aah
- `choiraahmono` Choir, aah, close: A smaller, closer choir
- `voiceooh` Voices, ooh: Soft ooh voices, for backing
- `spacevoice` Space voice: Floating choir pad from space

**Synth bass**

- `bass808` 808 bass: Long booming 808, tuned, with grit so phones hear it
- `slide808` 808 slide bass: The 808 kick played as notes, shaped by the 808 controls on the Drums tab. Slurred notes slide
- `square808` 808 slide bass, square: The same 808 from a filtered square wave, thicker and buzzier. Slurred notes slide
- `dist808` 808 slide bass, blown out: The same 808 pushed until it tears, so it growls on small speakers. Slurred notes slide
- `fold808` 808 slide bass, folded: An 808 folded in on itself: it snarls as it lands, then sinks into a clean low note. Slurred notes slide
- `clip808` 808 slide bass, clipped: An 808 slammed flat against the ceiling, all chest and teeth. Slurred notes slide
- `reese808` Reese slide bass: Two saws grinding against each other over a clean sub. Slurred notes slide
- `growl808` Growl slide bass: A bass that bites once on every note, over a clean sub. Slurred notes slide
- `sub` Sub bass: Pure sine sub for headphones and big speakers
- `moogbass` Fat synth bass: Moog-style filtered bass, round and punchy
- `acid` Acid bass: Squelchy resonant bass, 303 style
- `reese` Reese bass: Two detuned saws grinding, drum and bass style
- `wobble` Wobble bass: Reese with its filter wobbling
- `fmbass` FM bass: Slap-like digital bass
- `housebass` House organ bass: Organ bass that pumps under house beats
- `pluckbass` Pluck bass: Short plucky synth bass
- `synbass1` Synth bass, sampled: Classic analog synth bass
- `synbass2` Synth bass, warm: Rounder, warmer synth bass
- `synbass101` Synth bass 101: Little mono synth bass, punchy
- `acid2` Acid bass, sampled: Squelchy acid bass
- `beefbass` Beef FM bass: Thick FM bass
- `technobass` Techno bass: Hard techno bass
- `pulsebass` Pulse bass: Hollow pulse-wave bass
- `meansaw` Mean saw bass: Aggressive saw bass

**Bass**

- `bass` Upright bass: The original Cadence upright, plucked
- `dbpizz` Double bass: 1958 double bass, plucked, deep and woody
- `dbarco` Double bass, bowed: Same double bass played with the bow
- `ebass` Electric bass: Jazz bass played with fingers, growly
- `ebassst` Electric bass, short: Short muted notes for tight grooves
- `ebassdark` Electric bass, round: Tone rolled off, soft and round
- `ebassdrive` Electric bass, driven: Jazz bass through a dirty amp
- `tuba` Tuba: Brass bass, for oom-pah and New Orleans lines
- `pickbass` Picked bass: Electric bass played with a pick
- `fretless` Fretless bass: Fretless electric bass, smooth and singing
- `slap1` Slap bass: Slapped and popped funk bass
- `slap2` Slap bass, bright: Brighter slap bass
- `fingerbass` Finger bass, clean: Clean fingerstyle electric bass
- `acbass` Acoustic bass: Plucked acoustic bass
- `ergo` Electric upright bass: Ergo stick bass with a piezo pickup, deep and modern

**Guitars**

- `jazzgtr` Archtop guitar: Hollow archtop with flatwound strings
- `gretsch` Hollowbody guitar, twang: Gretsch hollowbody, bright and twangy
- `hofner` Club guitar: Hofner Club hollowbody, warm and plummy
- `gtrmute` Muted guitar: Palm-muted picking, tight and funky
- `gtrchorus` Clean chorus guitar: Archtop through a chorus pedal
- `gtrtrem` Surf tremolo guitar: Club guitar with amp tremolo
- `gtrdrive` Overdriven guitar: Hollowbody into a pushed amp
- `nylon` Nylon guitar: Classical guitar, warm, for bossa and ballads
- `steelgtr` Acoustic guitar: Steel-string acoustic, bright folk and pop
- `twelvestr` 12-string guitar: Shimmering 12-string acoustic
- `ukulele` Ukulele: Little four-string ukulele
- `mandolin` Mandolin: Bright paired-string mandolin
- `banjo` Banjo: Five-string banjo, twangy
- `cleangtr` Clean electric guitar: Clean solid-body electric
- `cleangtr2` Clean electric, bright: Brighter clean electric guitar
- `chorusgtr2` Chorus electric guitar: Clean electric with chorus, 80s pop
- `funkgtr` Funk guitar: Scratchy funk rhythm guitar
- `odgtr` Overdrive guitar: Crunchy overdriven guitar
- `distgtr` Distortion guitar: Heavy distorted guitar for rock
- `feedback` Feedback guitar: Distorted guitar that blooms into feedback
- `harmonics` Guitar harmonics: Bell-like harmonics on a guitar
- `steelslide` Hawaiian guitar: Lap steel, sliding and sweet

**Sax and winds**

- `sax` Alto sax: Real alto saxophone, played full
- `saxsoft` Alto sax, soft: Same alto played quietly, breathy
- `tenor` Tenor sax: Tenor saxophone with vibrato
- `tenorst` Tenor sax, straight: Tenor held straight, no vibrato
- `tenorsh` Tenor sax, short: Short tenor stabs and riffs
- `soprano` Soprano sax: Saxello soprano with vibrato
- `flute` Flute: Concert flute
- `clarinet` Clarinet: Clarinet, warm and woody
- `oboe` Oboe: Oboe, reedy and singing
- `bassoon` Bassoon: Bassoon, low and nimble
- `barigm` Baritone sax, bright: Baritone sax for low riffs
- `englishhorn` English horn: Cor anglais, dark and plaintive
- `piccolo` Piccolo: Tiny, very high flute
- `woodchoir` Woodwind choir: Flutes, oboes and clarinets together
- `barisax` Baritone sax: A 1926 Conn baritone sax, deep and gruff

**Brass**

- `trumpet` Trumpet: Open trumpet, sustained
- `harmon` Muted trumpet: Harmon-muted trumpet, cool jazz
- `trpstab` Trumpet stabs: Short punchy trumpet hits
- `trombone` Trombone: Tenor trombone
- `horn` French horn: French horn, round and noble
- `brasssec` Brass section: Trumpets and trombones together, big band
- `brasssec2` Brass section, bright: A second, brighter brass section
- `brasssec3` Brass section, soft: Mellow brass section
- `solohorn` French horn, solo: One horn, warm and round
- `trumpet2` Trumpet, bright: A brighter solo trumpet
- `trombone2` Trombone, warm: Warm solo trombone

**Strings and orchestra**

- `strings` String section: Full string section, sustained
- `slowstrings` Strings, slow swell: String section fading in, for pads
- `trem` Tremolo strings: Section bowing fast and tense
- `pizz` Pizzicato strings: Section plucking
- `violin` Violin: Solo violin
- `viola` Viola: Solo viola
- `cello` Cello: Solo cello
- `harp` Harp: Concert harp, plucked
- `gmviolin` Violin, expressive: Solo violin with vibrato
- `gmcello` Cello, expressive: Solo cello with vibrato
- `contrabass` Contrabass, bowed: Orchestral double bass section
- `faststr` Strings, fast: String section with a quick attack, for rhythm
- `slowstr2` Strings, lush: Big lush string section
- `fullorch` Full orchestra: Strings, winds and brass at once
- `timpani` Timpani: Tuned orchestral kettle drums

**World and folk**

- `sitar` Sitar: Indian sitar with its buzzing drone strings
- `shamisen` Shamisen: Japanese three-string lute, snappy
- `koto` Koto: Japanese zither, plucked
- `taishokoto` Taisho koto: Little Japanese keyed zither
- `kalimba` Kalimba: Thumb piano, sampled
- `fiddle` Fiddle: Folk fiddle, for reels and country
- `shenai` Shehnai: Indian double-reed horn, nasal and bright
- `shakuhachi` Shakuhachi: Japanese bamboo flute, breathy
- `tinwhistle` Tin whistle: Irish tin whistle
- `pipes` Highland bagpipe: Pipe chanter with its drones (A2 and two A3s) humming underneath, loud and reedy, always full volume. Best in A mixolydian, D major or B minor; add quick grace notes above the tune
- `pipedrone` Bagpipe drone: The pipes' droning reeds: hold one long low note (A2 or A3) under a tune
- `dulcimer` Hammered dulcimer: Hammered strings, bright and ringing
- `kenyakal` Kalimba, Kenyan: A real Kenyan kalimba, plucked metal tines
- `balafon` Balafon: West African wooden xylophone with buzzing gourds
- `folkharp` Celtic harp: Small folk harp, gentle and bright
- `dantranh` Dan tranh: Vietnamese 16-string zither, plucked

**Mallets and bells**

- `cowbell808` 808 cowbell, tuned: The drum machine cowbell played as a melody, dry and hollow
- `vibes` Vibraphone: The original Cadence vibes
- `vibhard` Vibraphone, hard mallets: Bright, cutting vibes
- `vibsoft` Vibraphone, soft mallets: Warm, round vibes
- `vibmotor` Vibraphone, motor on: Soft vibes with the tremolo fans spinning
- `marimba` Marimba: Rosewood marimba
- `xylo` Xylophone: Bright and dry
- `glock` Glockenspiel: Little steel bars, very high
- `celesta` Celesta: Music box bells, made by synthesis
- `thumbpiano` Thumb piano: Kalimba-like plucked metal tines
- `tubebell` Tubular bell: Big orchestral chime
- `celesta2` Celesta, sampled: Real celesta, music-box sweet
- `musicbox2` Music box, sampled: A real little music box
- `tubular` Tubular bells, sampled: Orchestral chimes
- `churchbell` Church bells: Big church bells
- `carillon` Carillon: Tower bells played from a keyboard
- `steeldrum` Steel drums: Caribbean steel pan, sampled
- `handchime` Hand chimes: Hand-held tuned chimes, pure and bell-like

### Drum kits (23)

Each kit is a set of drum ids that sound good together. The first list is what each id is for; "rows" are the drums a new beat with that kit starts with.

- **Jazz kit**: kick `kick`, snare `snare`, ghost snare `ghost`, rim or side stick `stick`, closed hi-hat `chh`, open hi-hat `ohh`, hi-hat foot `hat`, ride `ride`, ride bell `bell`, crash `crash`, tom `tom`, high tom `tom`, low tom `tom`. Rows: `ride`, `hat`, `snare`, `ghost`, `stick`, `kick`
- **Studio kit**: kick `st_kick`, snare `st_snare`, ghost snare `st_snare`, rim or side stick `st_xstick`, closed hi-hat `st_chh`, open hi-hat `st_ohh`, hi-hat foot `st_pedal`, ride `st_ride`, ride bell `st_bell`, crash `st_crash`, tom `st_tomhi`, high tom `st_tomhi`, low tom `st_tomlo`. Rows: `st_chh`, `st_ohh`, `st_snare`, `st_kick`, `st_crash`
- **Room kit**: kick `rm_kick`, snare `rm_snare`, ghost snare `rm_snare`, rim or side stick `rm_xstick`, closed hi-hat `rm_chh`, open hi-hat `rm_ohh`, hi-hat foot `rm_pedal`, ride `rm_ride`, ride bell `rm_bell`, crash `rm_crash`, tom `rm_tomhi`, high tom `rm_tomhi`, low tom `rm_tomlo`. Rows: `rm_chh`, `rm_ohh`, `rm_snare`, `rm_kick`, `rm_crash`
- **Lo-fi kit**: kick `lf_kick`, snare `lf_snare`, ghost snare `lf_snare`, rim or side stick `lf_xstick`, closed hi-hat `lf_chh`, open hi-hat `lf_ohh`, hi-hat foot `lf_pedal`, ride `lf_ride`, ride bell `lf_bell`, crash `lf_crash`, tom `lf_tomhi`, high tom `lf_tomhi`, low tom `lf_tomlo`. Rows: `lf_chh`, `lf_ohh`, `lf_snare`, `lf_xstick`, `lf_kick`
- **808 kit**: kick `808_kick`, snare `808_snare`, ghost snare `808_rim`, clap `808_clap`, rim or side stick `808_rim`, closed hi-hat `808_chh`, open hi-hat `808_ohh`, hi-hat foot `808_chh`, ride `808_ride`, ride bell `808_cowbell`, crash `808_cym`, tom `808_tommid`, high tom `808_tomhi`, low tom `808_tomlo`, percussion `808_cowbell`, 808 boom (a long tuned kick) `808_boom`. Rows: `808_chh`, `808_ohh`, `808_clap`, `808_snare`, `808_boom`
- **909 kit**: kick `909_kick`, snare `909_snare`, ghost snare `909_rim`, clap `909_clap`, rim or side stick `909_rim`, closed hi-hat `909_chh`, open hi-hat `909_ohh`, hi-hat foot `909_chh`, ride `909_ride`, ride bell `909_ride`, crash `909_crash`, tom `909_tomhi`, high tom `909_tomhi`, low tom `909_tomlo`, 808 boom (a long tuned kick) `808_boom`. Rows: `909_chh`, `909_ohh`, `909_clap`, `909_snare`, `909_kick`
- **House kit**: kick `house_kick`, snare `909_snare`, ghost snare `909_rim`, clap `909_clap`, rim or side stick `909_rim`, closed hi-hat `909_chh`, open hi-hat `909_ohh`, hi-hat foot `909_chh`, ride `909_ride`, ride bell `909_ride`, crash `909_crash`, tom `909_tomhi`, high tom `909_tomhi`, low tom `909_tomlo`, percussion `shaker_syn`, 808 boom (a long tuned kick) `808_boom`. Rows: `909_chh`, `909_ohh`, `shaker_syn`, `909_clap`, `house_kick`, `808_boom`
- **Trap kit**: kick `808_punch`, snare `trap_snare`, ghost snare `808_rim`, clap `808_clap`, rim or side stick `808_rim`, closed hi-hat `808_chh`, open hi-hat `808_ohh`, hi-hat foot `808_chh`, ride `808_ride`, crash `808_cym`, tom `808_tommid`, high tom `808_tomhi`, low tom `808_tomlo`, percussion `808_cowbell`, 808 boom (a long tuned kick) `808_long`. Rows: `808_chh`, `808_ohh`, `808_clap`, `trap_snare`, `808_long`
- **Filth kit**: kick `f_kick`, snare `f_snare`, ghost snare `f_snare`, clap `f_clap`, rim or side stick `f_rim`, closed hi-hat `f_chh`, open hi-hat `f_ohh`, hi-hat foot `f_chh`, ride `f_ride`, ride bell `f_ride`, crash `f_ohh`, tom `f_tom`, high tom `f_pipe`, low tom `f_tom`, percussion `f_shaker`, 808 boom (a long tuned kick) `f_kick_hard`. Rows: `f_chh`, `f_ohh`, `f_clap`, `f_snare`, `f_pipe`, `f_kick`
- **Hand percussion**: kick `cajon`, snare `cajonslap`, ghost snare `cajonslap`, clap `clap`, rim or side stick `claves`, closed hi-hat `shaker`, open hi-hat `tamb`, hi-hat foot `cabasa`, ride `cowbell`, ride bell `agogo`, crash `triangle`, tom `conga`, high tom `bongohi`, low tom `tumba`. Rows: `shaker`, `tamb`, `bongohi`, `conga`, `tumba`, `cajon`
- **Rock kit**: kick `pw_kick`, snare `pw_snare`, ghost snare `pw_rim`, clap `pw_clap`, rim or side stick `pw_rim`, closed hi-hat `pw_chh`, open hi-hat `pw_ohh`, hi-hat foot `pw_pedal`, ride `pw_ride`, ride bell `pw_bell`, crash `pw_crash`, tom `pw_tom`, high tom `pw_tomhi`, low tom `pw_tomlo`. Rows: `pw_chh`, `pw_ohh`, `pw_snare`, `pw_kick`, `pw_crash`
- **Big 80s kit**: kick `rb_kick`, snare `rb_snare`, ghost snare `rb_xstick`, rim or side stick `rb_rim`, closed hi-hat `rb_chh`, open hi-hat `rb_ohh`, hi-hat foot `rb_pedal`, ride `rb_ride`, ride bell `rb_bell`, crash `rb_crash`, tom `rb_tom`, high tom `rb_tomhi`, low tom `rb_tomlo`. Rows: `rb_chh`, `rb_ohh`, `rb_snare`, `rb_kick`, `rb_tomhi`, `rb_tomlo`, `rb_crash`
- **Brush kit**: kick `br_kick`, snare `br_snare`, ghost snare `br_swirl`, clap `br_snare`, rim or side stick `br_rim`, closed hi-hat `br_chh`, open hi-hat `br_ohh`, hi-hat foot `br_pedal`, ride `br_ride`, ride bell `br_bell`, crash `br_crash`, tom `br_tom`, high tom `br_tomhi`, low tom `br_tomlo`. Rows: `br_ride`, `br_pedal`, `br_snare`, `br_swirl`, `br_kick`
- **Indie brush kit**: kick `sw_kick`, snare `sw_snare`, ghost snare `sw_stir`, rim or side stick `sw_rim`, closed hi-hat `sw_chh`, open hi-hat `sw_ohh`, hi-hat foot `sw_pedal`, ride `sw_ride`, ride bell `sw_ride`, crash `sw_crash`, tom `sw_tomhi`, high tom `sw_tomhi`, low tom `sw_tomlo`, percussion `sw_cowbell`. Rows: `sw_chh`, `sw_ohh`, `sw_snare`, `sw_stir`, `sw_kick`, `sw_crash`
- **Electronic kit**: kick `el_kick`, snare `el_snare`, ghost snare `el_rim`, clap `el_clap`, rim or side stick `el_rim`, closed hi-hat `el_chh`, open hi-hat `el_ohh`, hi-hat foot `el_pedal`, ride `el_ride`, ride bell `el_bell`, crash `el_crash`, tom `el_tom`, high tom `el_tomhi`, low tom `el_tomlo`. Rows: `el_chh`, `el_ohh`, `el_snare`, `el_clap`, `el_kick`, `el_tomhi`, `el_tomlo`
- **Dance kit**: kick `dn_kick`, snare `dn_snare`, ghost snare `dn_rim`, clap `dn_clap`, rim or side stick `dn_rim`, closed hi-hat `dn_chh`, open hi-hat `dn_ohh`, hi-hat foot `dn_pedal`, ride `dn_ride`, ride bell `dn_bell`, crash `dn_crash`, tom `dn_tom`, high tom `dn_tomhi`, low tom `dn_tomlo`. Rows: `dn_chh`, `dn_ohh`, `dn_clap`, `dn_snare`, `dn_kick`
- **Rhythm box**: kick `cr_kick`, snare `cr_snare`, ghost snare `cr_rim`, clap `cr_snare`, rim or side stick `cr_rim`, closed hi-hat `cr_chh`, open hi-hat `cr_ohh`, hi-hat foot `cr_maracas`, ride `cr_cym`, ride bell `cr_cowbell`, crash `cr_cym`, tom `cr_conga`, high tom `cr_bongohi`, low tom `cr_bongolo`, percussion `cr_guiro`. Rows: `cr_chh`, `cr_tamb`, `cr_guiro`, `cr_snare`, `cr_rim`, `cr_kick`
- **Orchestral kit**: kick `or_bd`, snare `or_snare`, ghost snare `or_roll`, rim or side stick `or_cast`, closed hi-hat `or_sleigh`, open hi-hat `or_susp`, hi-hat foot `or_cast`, ride `or_susp`, ride bell `or_fingercym`, crash `or_cym`, tom `or_timpmid`, high tom `or_timphi`, low tom `or_timplo`, percussion `or_temple3`. Rows: `or_cym`, `or_susp`, `or_snare`, `or_roll`, `or_timphi`, `or_timplo`, `or_bd`
- **World percussion**: kick `wd_bobass`, snare `wd_boslap`, ghost snare `wd_framemute`, rim or side stick `wd_slithi`, clap `clap`, closed hi-hat `shaker`, open hi-hat `tamb`, hi-hat foot `cabasa`, ride `agogo`, ride bell `agogo`, crash `or_gong`, tom `wd_djembe`, high tom `wd_darbuka`, low tom `wd_botenor`, percussion `wd_frame`. Rows: `shaker`, `wd_darbuka`, `wd_djembe`, `wd_botreble`, `wd_botenor`, `wd_bobass`
- **Dub kit**: kick `du_kick`, snare `du_snare`, ghost snare `du_snare`, rim or side stick `du_xstick`, closed hi-hat `du_chh`, open hi-hat `du_ohh`, hi-hat foot `du_pedal`, ride `du_chh`, ride bell `du_wood`, crash `du_crash`, tom `du_timb`, high tom `du_timb`, low tom `du_tomlo`, percussion `du_shaker`. Rows: `du_chh`, `du_ohh`, `du_xstick`, `du_snare`, `du_timb`, `du_kick`
- **Flamenco kit**: kick `fl_bass`, snare `fl_slap`, ghost snare `fl_touch`, clap `fl_claras`, rim or side stick `fl_heel`, closed hi-hat `fl_sordas`, open hi-hat `fl_contra`, hi-hat foot `fl_toe`, ride `fl_touch`, ride bell `fl_cast`, crash `fl_group`, tom `fl_tone`, high tom `fl_tone`, low tom `fl_stomp`, percussion `fl_snap`. Rows: `fl_claras`, `fl_contra`, `fl_sordas`, `fl_slap`, `fl_touch`, `fl_heel`, `fl_bass`
- **Jazz brushes**: kick `jb_kick`, snare `jb_tap`, ghost snare `jb_ghost`, clap `jb_slap`, rim or side stick `jb_xstick`, closed hi-hat `jb_hat`, open hi-hat `jb_hat`, hi-hat foot `jb_pedal`, ride `jb_ride`, ride bell `jb_ride`, crash `jb_crash`, tom `jb_tomhi`, high tom `jb_tomhi`, low tom `jb_tomlo`, percussion `jb_sweepl`. Rows: `jb_ride`, `jb_pedal`, `jb_sweepr`, `jb_sweepl`, `jb_tap`, `jb_ghost`, `jb_kick`
- **Kitchen kit**: kick `kt_bowl`, snare `kt_pan`, ghost snare `kt_pan`, clap `kt_drawer`, rim or side stick `kt_spoon`, closed hi-hat `kt_cup`, open hi-hat `kt_glass`, hi-hat foot `kt_beans`, ride `kt_held`, ride bell `kt_wine`, crash `kt_skillet`, tom `kt_knock`, high tom `kt_knock`, low tom `kt_cork`, percussion `kt_panhi`. Rows: `kt_cup`, `kt_glass`, `kt_beans`, `kt_spoon`, `kt_pan`, `kt_cork`, `kt_bowl`

### Every drum and percussion sound (339)

Use the id in backticks as a hit's "k". You can mix sounds from different groups in one song.

- **Jazz kit**: `ride` Ride, `bell` Ride bell, `hat` Hat foot, `chh` Hat closed, `ohh` Hat open, `snare` Snare, `ghost` Ghost snare, `stick` Side stick, `tom` Tom, `kick` Kick, `crash` Crash
- **Studio kit**: `st_kick` Kick, `st_snare` Snare, `st_rim` Rimshot, `st_xstick` Side stick, `st_chh` Hat closed, `st_ohh` Hat open, `st_pedal` Hat foot, `st_ride` Ride, `st_bell` Ride bell, `st_crash` Crash, `st_tomhi` Tom high, `st_tomlo` Tom low
- **Room kit**: `rm_kick` Kick, `rm_snare` Snare, `rm_rim` Rimshot, `rm_xstick` Side stick, `rm_chh` Hat closed, `rm_ohh` Hat open, `rm_pedal` Hat foot, `rm_ride` Ride, `rm_bell` Ride bell, `rm_crash` Crash, `rm_tomhi` Tom high, `rm_tomlo` Tom low
- **Lo-fi kit**: `lf_kick` Kick, `lf_snare` Snare, `lf_rim` Rimshot, `lf_xstick` Side stick, `lf_chh` Hat closed, `lf_ohh` Hat open, `lf_pedal` Hat foot, `lf_ride` Ride, `lf_bell` Ride bell, `lf_crash` Crash, `lf_tomhi` Tom high, `lf_tomlo` Tom low
- **Rock kit**: `pw_kick` Kick, `pw_snare` Snare, `pw_rim` Side stick, `pw_clap` Clap, `pw_chh` Hat closed, `pw_pedal` Hat foot, `pw_ohh` Hat open, `pw_tomhi` Tom high, `pw_tom` Tom mid, `pw_tomlo` Tom low, `pw_crash` Crash, `pw_ride` Ride, `pw_bell` Ride bell
- **Big 80s kit**: `rb_kick` Kick, 24 inch, `rb_snare` Snare, `rb_rim` Rimshot, `rb_xstick` Side stick, `rb_chh` Hat closed, `rb_pedal` Hat foot, `rb_ohh` Hat open, `rb_ride` Ride, `rb_bell` Ride bell, `rb_crash` Crash, `rb_tomhi` Tom 14, `rb_tom` Tom 18, `rb_tomlo` Tom 22
- **Brush kit**: `br_kick` Kick, `br_snare` Snare, `br_rim` Side stick, `br_chh` Hat closed, `br_pedal` Hat foot, `br_ohh` Hat open, `br_tomhi` Tom high, `br_tom` Tom mid, `br_tomlo` Tom low, `br_crash` Crash, `br_ride` Ride, `br_bell` Ride bell, `br_swirl` Brush swirl
- **Indie brush kit**: `sw_kick` Kick, `sw_snare` Brush snare, `sw_rim` Snare edge, `sw_stir` Brush stir, `sw_chh` Hat closed, `sw_tight` Hat tight, `sw_pedal` Hat foot, `sw_ohh` Hat open, `sw_ride` Ride, `sw_crash` Crash, `sw_tomhi` Tom high, `sw_tomlo` Tom floor, `sw_cowbell` Cowbell, brushed, `sw_brushroll` Brush roll
- **808**: `808_boom` 808 boom, long sub, `808_long` 808 extra long boom, `808_kick` 808 kick, short, `808_punch` 808 punchy kick, `808_snare` 808 snare, `snare_dry` Crisp snare, dry, `snare_tight` Crisp snare, tight, `snare_tape` Crisp snare, tape, `snare_torn` Crisp snare, torn, `clap_crisp` Crisp clap, `808_clap` 808 clap, `808_rim` 808 rim, `808_clave` 808 clave, `808_cowbell` 808 cowbell, `808_chh` 808 hat closed, `808_ohh` 808 hat open, `808_ride` 808 ride, `808_cym` 808 cymbal, `808_tomlo` 808 tom low, `808_tommid` 808 tom mid, `808_tomhi` 808 tom high, `808_conga` 808 conga, `k808` 808 kick (shape it yourself)
- **Filth**: `f_kick` Dirty kick, `f_kick_hard` Dirty kick, slammed, `f_kick_dust` Dirty kick, dusty knock, `f_snare` Dirty snare, `f_snare_fat` Dirty snare, fat, `f_snare_torn` Dirty snare, torn, `f_clap` Dirty clap, `f_rim` Dirty knock, `f_chh` Dirty hat closed, `f_ohh` Dirty hat open, `f_ride` Dirty ride, `f_shaker` Dirty shaker, `f_pipe` Hit pipe, `f_tom` Torn low tom, `f_grit_dust` Grit: dust and crackle, 6 s, `f_grit_tape` Grit: tape and mains hum, 6 s, `f_grit_room` Grit: a dirty room, 6 s
- **909**: `909_kick` 909 kick, `909_hard` 909 kick, hard, `909_snare` 909 snare, `909_clap` 909 clap, `909_rim` 909 rim, `909_chh` 909 hat closed, `909_ohh` 909 hat open, `909_ride` 909 ride, `909_crash` 909 crash, `909_tomlo` 909 tom low, `909_tomhi` 909 tom high
- **House and club**: `house_kick` House kick (909 with 808 sub), `deep_kick` Deep house kick, `trap_snare` Trap snare, `shaker_syn` Electronic shaker, `sub_drop` Sub drop
- **Electronic kit**: `el_kick` Kick, `el_snare` Snare, `el_rim` Side stick, `el_clap` Clap, `el_chh` Hat closed, `el_pedal` Hat foot, `el_ohh` Hat open, `el_tomhi` Tom high, `el_tom` Tom mid, `el_tomlo` Tom low, `el_crash` Crash, `el_ride` Ride, `el_bell` Ride bell
- **Dance kit**: `dn_kick` Kick, `dn_snare` Snare, `dn_rim` Side stick, `dn_clap` Clap, `dn_chh` Hat closed, `dn_pedal` Hat foot, `dn_ohh` Hat open, `dn_tomhi` Tom high, `dn_tom` Tom mid, `dn_tomlo` Tom low, `dn_crash` Crash, `dn_ride` Ride, `dn_bell` Ride bell
- **Rhythm box**: `cr_kick` Rhythm box kick, `cr_snare` Rhythm box snare, `cr_rim` Rhythm box rim, `cr_chh` Rhythm box hat, `cr_ohh` Rhythm box hat open, `cr_cym` Rhythm box cymbal, `cr_cowbell` Rhythm box cowbell, `cr_guiro` Rhythm box güiro, `cr_tamb` Rhythm box tambourine, `cr_maracas` Rhythm box maracas, `cr_bongohi` Rhythm box bongo high, `cr_bongolo` Rhythm box bongo low, `cr_conga` Rhythm box conga, `cr_clave` Rhythm box clave
- **Percussion**: `clap` Hand claps, `clap2` Hand claps, loose, `cajon` Cajón, `cajonslap` Cajón slap, `conga` Conga open, `congamute` Conga muted, `tumba` Tumba (low conga), `bongohi` Bongo high, `bongolo` Bongo low, `cowbell` Cowbell, `agogo` Agogô high, `agogolo` Agogô low, `claves` Claves, `woodblock` Woodblock, `shaker` Shaker, `cabasa` Cabasa, `tamb` Tambourine, `guiro` Güiro, `triangle` Triangle, `belltree` Bell tree, `gm_timbhi` Timbale high, `gm_timblo` Timbale low, `gm_maracas` Maracas, `gm_whistle` Samba whistle, `gm_cuicahi` Cuíca high, `gm_cuicalo` Cuíca low, `gm_surdo` Surdo open, `gm_surdomute` Surdo muted, `gm_castanet` Castanets, `gm_jingle` Jingle bell, `gm_splash` Splash cymbal, `gm_china` China cymbal, `gm_crash2` Crash 2, `gm_trimute` Triangle muted, `gm_sticks` Drum sticks, `gm_slap` Slap, `gm_click` Metronome click, `gm_mbell` Metronome bell
- **World percussion**: `wd_darbuka` Darbuka, `wd_djembe` Djembe, `wd_bongohi` Bongo high, brushed, `wd_bongolo` Bongo low, brushed, `wd_bobass` Bobobo bass drum, `wd_botenor` Bobobo tenor drum, `wd_botreble` Bobobo treble, open, `wd_boslap` Bobobo treble, slap, `wd_darb2` Darbuka, deep, `wd_frame` Frame drum, `wd_framemute` Frame drum, muted, `wd_slithi` Log drum high, `wd_slitlo` Log drum low, `wd_didgedrone` Didgeridoo drone (4 s), `wd_didgebark` Didgeridoo bark, `wd_nepalbell` Nepalese hand bell, `wd_turtle` Turtle drum
- **Orchestral percussion**: `or_bd` Concert bass drum, `or_bd2` Concert bass drum, soft, `or_snare` Concert snare, `or_roll` Snare roll, `or_cym` Clash cymbals, `or_susp` Suspended cymbal, `or_timplo` Timpani low, `or_timpmid` Timpani mid, `or_timphi` Timpani high, `or_cast` Castanets, `or_sleigh` Sleigh bells, `or_marktree` Mark tree, `or_anvil` Anvil, `or_gong` Gong, `or_fingercym` Finger cymbals, `or_brake` Brake drum, `or_temple1` Temple block 1, `or_temple2` Temple block 2, `or_temple3` Temple block 3, `or_temple4` Temple block 4, `or_temple5` Temple block 5, `or_windchime` Wind chimes
- **Textures and effects**: `tx_vinyl` Vinyl crackle (6 s), `tx_tape` Tape hiss (6 s), `tx_rain` Rain (6 s), `tx_wind` Wind (6 s), `tx_ocean` Ocean waves (7 s), `tx_air` Room air (6 s), `tx_static` Radio static (3 s), `fx_riser2` Riser, 2 s, `fx_riser4` Riser, 4 s, `fx_down` Downlifter, `fx_swell` Noise swell, `fx_revcym` Reverse cymbal, `fx_impact` Impact boom, `tx_oceandrum` Ocean drum (4 s)
- **Dub kit**: `du_kick` Kick, damped, `du_snare` Snare, tight, `du_xstick` Cross-stick, `du_chh` Hat closed, tight, `du_ohh` Hat open, short, `du_pedal` Hat foot, `du_crash` Crash, dark, `du_timb` Timbale, `du_tomlo` Floor tom, damped, `du_wood` Woodblock, dry, `du_shaker` Shaker, big, `du_conga` Hand drum
- **Flamenco kit**: `fl_bass` Cajón bass, `fl_tone` Cajón middle, `fl_slap` Cajón slap, `fl_touch` Cajón fingertips, `fl_claras` Palmas claras, `fl_contra` Palmas contra, `fl_sordas` Palmas sordas, `fl_group` Palmas, small group, `fl_heel` Boot heel on wood, `fl_toe` Ball of the foot, `fl_stomp` Foot stomp, `fl_snap` Finger snap, `fl_cast` Castanets
- **Jazz brushes**: `jb_tap` Brush tap, `jb_ghost` Brush tap, soft, `jb_slap` Brush slap, `jb_sweepl` Brush sweep left, `jb_sweepr` Brush sweep right, `jb_stir` Brush stir, long, `jb_xstick` Side stick, `jb_kick` Kick, open, `jb_hat` Hat closed, brush, `jb_pedal` Hat foot, `jb_ride` Ride, brush, `jb_crash` Crash, brush, `jb_tomhi` Tom high, brush, `jb_tomlo` Tom low, brush
- **Kitchen kit**: `kt_bowl` Wooden bowl, `kt_pan` Frying pan, `kt_panhi` Small pan, `kt_skillet` Skillet edge, `kt_knock` Table knock, `kt_cork` Cork pop, `kt_spoon` Wooden spoon, `kt_cup` Teacup, `kt_held` Glass tap, `kt_glass` Glass ring, `kt_wine` Wine glass, `kt_beans` Coffee beans, `kt_drawer` Cutlery drawer

<!-- end of sound lists -->

## The request

Send this with the page above, with your idea in place of `[YOUR IDEA]`:

~~~text
Using the Cadence song format above, write me an original song.

My idea: [YOUR IDEA. For example: a moody drum and bass track at 172 bpm with a Rhodes, a reese bass and a breakbeat, about a minute long.]

Please:
- Reply with the whole song as one JSON object in a ```json code block, with nothing but the JSON inside the block.
- Use only the instrument ids and drum ids from the lists above, exactly as written.
- Use sections and "order" for the parts of the song, set "songPlay": true, and keep it under about 400 notes and hits in total.
- Make every note fit inside its section (t less than bars × num).
- Write original music, and fill in "title" and a short "why" about your musical choices.
~~~
