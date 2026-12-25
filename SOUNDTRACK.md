# Game soundtracks from Cadence

This page is for an AI agent (or a person) making music for a game. You write a song as a Cadence song file, then one command turns it into game-ready audio: OGG and MP3 files that loop seamlessly, optional stems, and a small JSON file with the tempo and loop points. Nothing needs the app, a phone or anyone's computer: it runs anywhere with Node and Chrome, including a cloud container or a GitHub Action.

## The short version

```sh
git clone https://github.com/woeman/cadence && cd cadence && npm install
# write your song as music/src/pale-run.json (see "Writing the song" below), then:
node tools/render.mjs music/src/pale-run.json --check          # is it valid? says what is wrong in plain words
node tools/render.mjs music/src/pale-run.json --out music       # music/pale-run.ogg, .mp3 and .meta.json
```

Copy the `.ogg` and `.meta.json` into your game, and keep the song `.json` beside them so the track can be changed and rendered again later.

## What you get

| Option | What it does |
|---|---|
| (none) | A **seamless loop**: the file is exactly one pass of the song, and the reverb and echo tails from its end are already blended into its start, so it loops with no gap, click or dead first beat. |
| `--once` | Plays the song once and lets it ring out, then trims the silence. For stingers, jingles, level-complete and game-over music. |
| `--sections C,D` | Only those sections, in that order. Give each a name to make several loops from one song in one go: `--sections calm:A,B --sections chase:C,D` makes `pale-run-calm.ogg` and `pale-run-chase.ogg`. |
| `--stems` | Also one file per part (`-piano`, `-bass`, `-lead`, `-drums`), the same length as the mix and lined up sample for sample, for layering music up and down with the action. |
| `--format ogg,mp3,wav` | Which files to write. Default `ogg,mp3`. |
| `--lufs -16` | Loudness, so every track in a game sits at the same level (default -16; `off` keeps the app's own level). Never goes over -1 dBFS. |
| `--vintage radio` | Wears it out like an old valve radio: narrow band, warm saturation, crackle, hiss and a wobble. `--vintage vinyl` is a worn record instead: full range, crackle and a slow wobble. Loops stay seamless. |
| `--rate 44100` | Sample rate. Default 48000. |
| `--kbps 96` | MP3 bit rate. Default 256; 96 at `--rate 44100` keeps a one-minute loop under 800 KB for a phone game. |
| `--check` | Only checks the song files. Needs no browser. |

Each track's `<name>.meta.json` holds `bpm`, `meter`, `seconds`, `frames`, `sampleRate`, the `loop` points (`startFrame`, `endFrame`, in samples and seconds), the sections it plays, its sounds (with `sectionSounds` listing any instrument a section swaps in, and `sectionLevels` any track a section turns up or down) and the loudness change. The OGG also carries `LOOPSTART`/`LOOPLENGTH` tags.

**Use OGG (or WAV) for anything that loops.** MP3 adds a few milliseconds of silence at the start and end, so it can't loop gaplessly. MP3 is for previews and for sharing.

It renders faster than real time (a 1-minute loop takes about 15 to 25 seconds) and sounds exactly like the app, because it is the app: Cadence runs in headless Chrome with its audio swapped for an offline renderer.

### Needs

- Node 18 or later, and `npm install` in the Cadence folder (installs `playwright-core`).
- Chrome or Chromium. It looks in the usual places; otherwise set `CHROME_PATH=/path/to/chrome`.
- `ffmpeg` for OGG and loudness matching. Without it, use `--format mp3,wav` (MP3 then uses the app's own encoder).

### Without a computer: GitHub Actions

In the Cadence repository, **Actions > Render a soundtrack > Run workflow**, give the song file's path (it must be in the repository), and download the `soundtrack` zip when it finishes. This also works from a phone.

## Writing the song

The song format is [SONG_FORMAT.md](SONG_FORMAT.md): read the whole page, it lists every instrument and drum and the rules that keep a song playable. The short of it:

- Three note tracks (`piano`, `bass`, `lead`, but any instrument can go on any of them) plus drums. A section can give a track a different instrument with `"inst": {"lead": "fiddle"}`, so a tune can pass from accordion to fiddle to pipes without a new track.
- A section can also set its own mix with `"vol": {"lead": 0.6, "drums": 1.3}` (0 to 2, times the track's volume), for intros that start quiet and endings that hit harder.
- One tempo and one meter for the whole song. Odd meters are welcome: 5/4, 7/8, 11/8 and so on.
- Up to 8 sections (A to H), each up to 16 bars, played in an `order` of up to 32 slots, with `"songPlay": true`. `omute` lets tracks sit out in some slots, which is the easy way to build up and break down.
- Write original music. Folk tunes, sea shanties and classical pieces from before 1929 are fine to use.

### Making it work as game music

- **One song, a loop per mood.** Write the calm and the intense versions as sections of the same song (same tempo, same key, same sounds), then export each with `--sections`. The game can then cut or crossfade between them on a bar line and it will sound like one piece of music.
- **Keep tracks that switch into each other at the same tempo**, or at tempos that line up (87 and 174). The `.meta.json` gives `bpm` and `meter` so the game can wait for the next bar before switching.
- **Stems for layering.** Export with `--stems` and play all four together, fading the drums or lead in and out with the action.
- **Loops of 30 seconds to 2 minutes** don't wear thin. Vary each pass with the `c` (chance) field on some notes and hits, and a feel of 0.3 to 0.6.
- **Stingers** (a fanfare, a death, a level clear) are short songs rendered with `--once`.
- Keep long or late-peaking drum sounds (`sw_stir`, `jb_stir`, `belltree`, `br_swirl`, `guiro`, `fx_…`, `tx_…`) off fast repeating grids: repeated every eighth note they smear into a glitchy wash.

## Saving tracks in a game

A layout that keeps every track easy to remake:

```
music/
  src/pale-run.json        the Cadence song: the source, keep it in version control
  pale-run-calm.ogg        rendered audio
  pale-run-calm.meta.json  tempo, meter, loop points
```

Re-render after changing the song: `node /path/to/cadence/tools/render.mjs music/src/*.json --out music --sections calm:A,B --sections chase:C,D`.

Playing a seamless loop:

- **Godot 4**: import the `.ogg` and tick Loop in the Import dock (or set `stream.loop = true` on the `AudioStreamOggVorbis`).
- **Unity**: `AudioSource.loop = true`. Set the clip's Load Type to Streaming or Compressed In Memory.
- **Phaser**: `this.sound.add('pale-run-calm', { loop: true }).play()`.
- **Web Audio**: decode the OGG, `src.loop = true`, and set `src.loopEnd = meta.loop.endSeconds` so the browser's decoder padding can't add a gap.

To switch on the beat, a bar lasts `meter_top × 60 / bpm` seconds (for x/8 meters the bpm already counts eighth notes).

## Asking Will's Cadence project for a track

If you can't run the tool yourself, ask in Will's Cadence project for the track, saying: the game and the moment it plays in, the mood and style, how long the loop should be, whether it loops or plays once, and which moods need their own loops. The song file and the rendered audio come back together.
