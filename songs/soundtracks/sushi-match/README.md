# Sushi match-three soundtrack drafts (made in Cadence)

First drafts for Will's sushi-board match-three, where scared fruit and veg escape the chopping board and a chef fetches more from the cool room (and sometimes naps). Cute and bouncy in the spirit of console home-menu and sports-party music, but every note is original. Nothing here is in a game yet.

| Cue | Song file | What it is |
|---|---|---|
| Menu | `menu-fresh-today.json` | Lounge bossa in B-flat at 116: soft grand, upright, brushes and shaker, a bouncy vibes tune that the marimba takes up on the second pass, and a vibes-and-piano call-and-answer tag. 58 s loop. |
| Board (play) | `board-chop-chop.json` | F major at 126. Every bar of the hook opens with a "chop chop" sixteenth pair doubled by a woodblock. A: xylophone over bouncing marimba. B: clarinet over strummed ukulele. C (the rush): trumpet stabs, claps, tambourine. D: tuba oom-pah break with pizzicato questions and temple-block answers. 61 s loop; also a calm loop (A,B) and a rush loop (C,D) with stems, same tempo and key so the game can switch on any bar. |
| Cool-room cutscene | `cutscene-cool-room.json` | 7/8 (2+2+3) at 220 in D minor: tiptoe pizzicato, a sneaky bassoon creeping down chromatically, temple-block footsteps, frosty celesta, a grab-and-go on motor vibes with jingle bells, and a tremolo shiver. 54 s loop. |
| Sleepy chef | `cutscene-forty-winks.json` | 3/4 lullaby in G at 80: music box, rocking harp, a kitchen clock on temple blocks, and a bassoon that snores every other bar with a little puff on the way out. 54 s loop. |
| Stingers | `stings.json` | F at 126 like the board: Order up! (level cleared), Out of moves, and Combo!, each rendered once. |

The Python scripts in `src/` write the song files (they use the Elsewhere helpers in `../elsewhere/src/cad.py`); `src/renderall.sh` renders everything with `tools/render.mjs`. Rendered audio is kept outside the repository.
