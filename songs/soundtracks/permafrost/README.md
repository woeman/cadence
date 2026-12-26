# Permafrost soundtrack

Music for [Permafrost](https://github.com/woeman/permafrost): a little funky bass, soft keys and a one-voice synth thinking out loud. Soft, light-hearted and reflective, some of it in odd meters. All original.

| Tune | Song file | Meter | Where it plays |
|---|---|---|---|
| The Low Pass | `the-low-pass.json` | 4/4 at 88 | The sleigh run |
| Kettle Lake | `kettle-lake.json` | 5/4 at 98 (3 + 2) | On foot and on skis in the valley |
| Above the Weather | `above-the-weather.json` | 7/4 at 84 (4 + 3) | Flying over the clouds |

Each tune is made in two passes, because a Cadence song has three pitched tracks. `<name>.json` is the band and stands on its own in the app. `overdubs/<name>.json` is a second song of the same length (pads, sparkle, hand percussion) that is mixed under it.

- `src/pf.py` has the helpers, and `src/first3.py` and its neighbours write the song files.
- `src/render-node.mjs` runs Cadence's own page and audio engine without a browser, `src/master.py` mixes the passes and sets the level (-18 LUFS), and `src/render.sh` does both. Each tune plays once with a real ending.
- `src/balance.sh` prints how loud each part sits.
- On this branch a slurred note (`lg`) on a synth lead glides from the note before (`js/audio.js`). Without that change the tunes still play, with plain steps in place of the slides.
