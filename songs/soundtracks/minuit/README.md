# Minuit soundtrack drafts (made in Cadence)

First drafts for Will's Minuit, where Pépin the black cat escapes a Paris apartment, sneaks through the lobby and out of the closing door, rides a bus to find his owner at work, and gets a lost-and-found photo when he is caught. French noir swing jazz throughout, with a swinging ride cymbal (and hi-hat foot on 2 and 4) in every cue. Nothing here is in a game yet.

| Cue | Song file | What it is |
|---|---|---|
| Apartment | `apartment-pepin-wakes.json` | Jazz waltz in D minor at 150. A line cliché tune on musette accordion over archtop guitar "pah pahs"; a clarinet bridge on the rooftops; a nap (soft vibes); the tune on Harmon-muted trumpet. 67 s loop. |
| Lobby stealth | `lobby-le-hall.json` | C minor at 104. Sneak (A, B): tiptoe staccato walking bass, motor vibes, Harmon trumpet, then a low clarinet. Alert (C, D): a near miss with tremolo strings and ride bell, then the dash for the door in double time. Full loop plus `sneak` and `alert` loops with stems, same tempo and key so the game can switch on any bar. |
| Bus ride | `bus-ligne-38.json` | Hot-club swing in G minor at 208: la pompe guitar, clarinet head, a violin bridge, a hot violin solo, the head on accordion; a triangle stop bell. 74 s loop. |
| Owner reunion | `reunion-retrouvailles.json` | Brushed ballad in E-flat at 72. `arrive` (A) is a one-shot for the moment they meet; `together` (B, C) loops after it, clarinet then violin. |
| Mirror pose | `mirror-miroir.json` | 5/4 at 168 in A dorian, counted 2+3, cross-stick clicks like finger snaps. Vibes, the guitar in octaves, a vibes solo, the tune on muted trumpet. 57 s loop. |
| Lost and found | `lost-and-found-objets-trouves.json` | Small sad-comic musette waltz in E minor at 132 for the photo screen, turning into a celesta memory. 33 s loop. |
| Stingers | `stings.json` | At 120, each rendered once: `caught-attrape`, `photo-flash`, `slipped-through-ouf`, `escaped-libre`, `bus-stop-prochain-arret`, `spotted-repere`. Each has the ride in it. |

Sound effects are synthesised from scratch by `sfx/make_sfx.py` (shared synth in `../sfxlib.py`): paws on wood, tile and carpet, walks and runs, jumps, five cat voices, a hiss, a seamless purr, apartment and lobby doors (including a slow closer to race), the bus (idle loop, pull away, brakes, doors, stop bell, announcement) and French voices. The voices come from espeak-ng: fine as the far-off murmur loops, robotic up close, so the single lines are placeholders until real voices are recorded.

The Python scripts in `src/` write the song files (helpers in `src/jz.py`, built on `../sushi-match/src/sm.py` and `../elsewhere/src/cad.py`); `src/renderall.sh` renders everything, including the sound effects, with `tools/render.mjs`. Rendered audio is kept outside the repository.
