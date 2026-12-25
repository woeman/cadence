# Soosh chapter and garden music (made in Cadence)

Seven background loops for Soosh, the sushi-board match-three: one for each of the six chapters, which follow the chef's day from early morning to midnight, and one for the snowy back garden. They sit beside the earlier Soosh cues in `..` ("Fresh Today", "Chop Chop Shuffle", the cool room and "Forty Winks"). Every note is original, in the spirit of console home-menu and sports-party music.

| File | Chapter | What it is |
|---|---|---|
| `audio/ch1-early-morning.mp3` | 1, Early morning | **First Light.** 6/8 at 168 in D: rocking nylon guitar, a kalimba tune, a flute like the first bird, and the kitchen kit waking up softly (coffee beans, teacup, wooden spoon). 60 s. |
| `audio/ch2-mid-morning.mp3` | 2, Mid-morning | **Market Basket.** G at 112 with a little swing: strummed ukulele, plucked double bass, clarinet, then mandolin, and a haggling tag where pots and corks answer. 69 s. |
| `audio/ch3-lunch-rush.mp3` | 3, Lunch rush | **Lunchtime Rush.** C at 132, the busiest hour: a steel-pan hook with gaps so it never nags, bouncing pizzicato, a cool muted trumpet, then trumpet stabs and xylophone over the full kitchen kit. 58 s. |
| `audio/ch4-afternoon.mp3` | 4, Afternoon | **Tea Break.** 5/4 (3+2) at 116 in F: soft Rhodes bossa, acoustic bass, brushes and teacups, vibes with a marimba bridge. 62 s. |
| `audio/ch5-evening.mp3` | 5, Evening | **Dinner Service.** A jazz waltz at 150 in B-flat: grand piano, double bass, brushes on the ride, a muted trumpet tune and an archtop guitar bridge. 67 s. |
| `audio/ch6-midnight.mp3` | 6, Midnight | **Midnight Snack.** 76 in E-flat with a lazy swing: felt piano ninths, the kitchen clock on temple blocks, a yawning celesta, motor vibes, and a music box tucking it in. 63 s. |
| `audio/garden-snowmelt.mp3` | The garden | **Snowmelt Garden.** 88 in E: rippling harp over a soft string bed, hand chimes and an oboe, with glass drips falling off the roof as the snow thaws. 66 s. |

Each MP3 is 44.1 kHz, 96 kbps joint stereo, 0.7 to 0.82 MB, at about -16.5 to -17 LUFS with peaks under -1 dB. Each is a whole number of bars with its reverb tail folded into its start, so it loops with no gap. The MP3s carry the encoder's gapless header (a decoder that reads it returns exactly the frames in the `.meta.json`). Each `.meta.json` gives the tempo, meter and loop points.

The song files are in this folder, and the scripts that write them are in `src/` (they use `../src/sm.py`). `src/renderall.sh` writes the songs again and renders `audio/` with `tools/render.mjs --rate 44100 --kbps 96 --lufs -16.5`.
