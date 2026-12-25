# Weefling soundtrack drafts (made in Cadence)

First drafts for Will's Weefling, a cosy underwater life game: a cute human in an old brass diving suit befriends sea life and brings a pale reef back to life. Gentle, warm and pretty: harp, music box, celesta, kalimba, flute, vibes, a French horn for the brass suit, soft double bass and a shaker for streams of bubbles. Nothing here is in a game yet.

| Cue | Song file | What it is |
|---|---|---|
| Menu | `menu-brass-and-bubbles.json` | Waltz in B-flat at 92: music box alone, then a flute theme over rolling harp, a French horn strain, the theme high on celesta. 94 s loop. |
| Reef exploring | `reef-coral-garden.json` | F major at 96. `pale` (A): the reef before it revives, a few kalimba notes and celesta fragments. `day` (B, C): bouncing kalimba, flute then vibes, shaker, rim clicks, soft bongos. `night` (D, E): the same chords on a slow harp and low flute, then celesta over motor vibes. One key and tempo, so the game can move between them on any bar; the mood loops come with stems. |
| Stingers | `stings.json` | F at 96 like the reef, each rendered once: `befriend`, `friendship-chime`, `coral-bloom`, `shell-pickup`, `reef-restored` (strings and French horn opening onto choir and harp). |

Sound effects are synthesised from scratch by `sfx/make_sfx.py` (shared synth in `../sfxlib.py`): bubble pops, rising streams, an exhale, the brass helmet (on, off, knocks, valve, a seamless breathing loop), diving boots on sand, creature voices (fish blip, crab clicks, seahorse whistle, octopus boop, jellyfish shimmer, whale call, a happy trill) and a seamless underwater bed.

The Python scripts in `src/` write the song files (helpers in `src/wf.py`, which reuses `../minuit/src/jz.py`); `src/renderall.sh` renders everything, including the sound effects, with `tools/render.mjs`. Rendered audio is kept outside the repository.
