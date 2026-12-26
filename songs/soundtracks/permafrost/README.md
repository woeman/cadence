# Permafrost soundtrack

Music for [Permafrost](https://github.com/woeman/permafrost): twelve tunes with a deep, muffled bass, soft keys and a lead that sits back in the mix. Soft, light-hearted and reflective, half of it in odd meters. All original.

| Tune | Song file | Meter | Where it plays |
|---|---|---|---|
| The Low Pass | `the-low-pass.json` | 4/4 at 88 | The sleigh run |
| Six Dogs, One Road | `six-dogs-one-road.json` | 7/8 (2 + 2 + 3), eighths at 204 | The sleigh run |
| Slipstream | `slipstream.json` | 4/4 at 170, liquid drum and bass | The sleigh run at night, and above the clouds |
| Kettle Lake | `kettle-lake.json` | 5/4 at 98 (3 + 2) | On foot and on skis |
| Paper Snow | `paper-snow.json` | 9/8 (3 + 3 + 3), eighths at 156, flute | On foot and on skis by day |
| The Harp Under the Ice | `the-harp-under-the-ice.json` | 6/4 at 66, harp nearly alone | Walking or at home after dark |
| Every Lamp You Light | `every-lamp-you-light.json` | 4/4 at 74, swung | At home after dark |
| Last of the Light | `last-of-the-light.json` | 3/4 at 92, clarinet | As the light goes |
| Eleven Below | `eleven-below.json` | 11/8 (3 + 3 + 3 + 2), eighths at 154 | Storms |
| Above the Weather | `above-the-weather.json` | 7/4 at 84 (4 + 3) | Above the clouds |
| The Good Chairs | `the-good-chairs.json` | 4/4 at 112, bossa | Inside the bunkers |
| Tea at the Window | `tea-at-the-window.json` | 5/4 at 76 (3 + 2), celesta | The hall |

Each tune is made in two passes, because a Cadence song has three pitched tracks. `<name>.json` is the band and stands on its own in the app. `overdubs/<name>.json` is a second song of the same length (pads, sparkle, hand percussion) that is mixed under it.

- `src/pf.py` has the helpers, `src/first3.py` writes the first three song files and `src/more.py` the other nine.
- `src/render-node.mjs` runs Cadence's own page and audio engine without a browser, `src/master.py` mixes the passes and sets the level (-18 LUFS), and `src/render.sh` does both. Each tune plays once with a real ending.
- `src/balance.sh` prints how loud each part sits.
- On this branch a slurred note (`lg`) on a synth lead glides from the note before (`js/audio.js`). Without that change the tunes still play, with plain steps in place of the slides.
- `sfx/make_sfx.py` makes the game's sound effects from noise and simple tones: six dogs running, runners, boots in snow, wind and the magic sounds.
