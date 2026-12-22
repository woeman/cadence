# Orbit soundtrack

Original Cadence music for Orbit, a cosmic horror strategy game around Saturn and its moons. Shared key is D Phrygian (written as D minor with the flat second, Eb, as the wrong note). No brass fanfares.

- `title.json` — title screen; D Phrygian; 4/4; 44 bpm; a very slow, sparse ice field where the title theme (D Eb D A Bb A F D) first appears, then the harmony holds D and Eb together so the beauty never settles.
- `build.json` — choosing and placing ships; D Phrygian; 5/4 (3+2); 70 bpm; quiet tension built on a hummable bass figure D F Eb D A, with the title theme brought back an octave down and stretched across the limp of the bar.
- `battle.json` — combat; D Phrygian; 7/8 (2+2+3); 120 bpm; one song, same key and tempo, so the game can switch on a bar: A–B are `calm` (heartbeat timpani, the title theme again in 7/8, last phrase changed), C–D are `intense` (the same ostinato, tremolo strings, concert snare). Render with `--sections calm:A,B --sections intense:C,D`.
- `entity.json` — something enormous waking; D Phrygian; 11/8 (3+3+3+2); 66 bpm; low and slow, a hummable bass figure D F Eb D, from sleep through breath and wake to an open ending that refuses D.
- `defeat.json` — defeat, plays once; D Phrygian; 4/4; 48 bpm; a short collapse of the title theme that falls to Eb instead of D, then D and Eb together and a last gong. Render with `--once`.
