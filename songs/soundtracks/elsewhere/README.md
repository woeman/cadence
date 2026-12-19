# Elsewhere soundtrack drafts (made in Cadence)

These are first drafts for Will to hear. Nothing here is in a game yet.

Every track is original. The shanty is Drunken Sailor, a traditional tune in the public domain. Each `.ogg` is a seamless loop for the game, each `.mp3` is for listening, and each `.meta.json` gives the tempo, meter and loop points. The song files are in this folder, with the Python scripts that wrote them. `src/renderall.sh` (paths inside it point at the machine that made them) renders everything again with `tools/render.mjs`.

| World | Track | What it is |
|---|---|---|
| Pale (skiing) | `pale/pale-dnb` | Liquid drum and bass at 174 in F# minor, a distorted guitar singing over it, a jungle break, a UK garage two-step that runs at 130.5 inside the 174 grid (three garage bars in every four DnB bars), then a shred solo. |
| Pale | `pale/pale-metal` | Prog metal at the same 174 and the same key, so the game can switch between the two on any bar. It has a 3+3+3+3+4 riff with twin leads, a half-time crush, a solo with sweeps and tapping, and "Seven", a riff in groups of seven sixteenths that drifts against the drums and lines up again after seven bars. |
| Pale | `pale/mood-loops/` | Each section of both Pale tracks as its own loop (liquid, jungle, garage, solo, riff, half-time, seven), ready for the game to switch between. |
| Wend (sailing) | `wend/wend-shanty` | Drunken Sailor played straight on accordion, with tuba oom-pah, banjo and stomps. Then the tuba takes the tune, and a squall pushes everything up a tone. |
| Wend | `wend/wend-seven` | The same shanty in 7/8 as a jazz combo with an accordion bebop chorus. The tuba takes a solo over temple blocks (with a didgeridoo bark), then the whole chorus jumps up a half step for no reason. |
| Skate (black hole planets) | `skate/skate-punk` | Original punk in E at 186. A choppy, snotty intro, palm-muted verses, a skate-beat chorus, a half-time grunge crawl and a quick solo. |
| Car (Highlands) | `car/car-garage-fusion` | Garage menu music: smooth jazz fusion with Rhodes, slap bass and alto sax. |
| Car | `car/car-rally-fiddle`, `car/car-rally-pipes` | Rally rock with an original reel. The same tune works on fiddle or on bagpipes because it stays inside the pipe scale, so the game can swap between them. |
| Car | `car/car-synthwave` | Synthwave for supercars at night. It lifts a minor third for the last lap. |
| Car | `car/car-radio-soul`, `car/car-radio-soul-am` | Car-radio soul and funk with clav, bass and horns. The `-am` version sounds like it's coming through the car's old radio. |
| Horse battle | `battle/battle-highland-charge` | A cavalry gallop in 6/8: bagpipes with grace notes, a pipe-band snare and full orchestra. The orchestra hammers a hemiola clash, then a lament builds back into the charge. |
| Dragon flight | `dragon/dragon-flight` | 3/4 like a glide. Harp, string tremolo and horn in bright D Lydian above the clouds, then a storm of chromatic chords with a gong and timpani, then the climb and a quiet eye of the storm. |
| Space radio | `space-radio/radio-home-lofi-jazz` | The home station: lo-fi elevated jazz with felt piano, acoustic bass and vibes. |
| Space radio | `radio-surf`, `radio-bossa`, `radio-bigband`, `radio-chiptune` | Surf rock, bossa nova, 1940s big band swing, and a chiptune boss fight in 7/8. |
| Space radio | `radio-alien-chatter`, `radio-alien-numbers` | Two aliens talking in sliding syllables, and a numbers station from past Saturn in 11/8. |

Every space-radio channel is exported through `--vintage radio`: a narrow band with crackle, hiss and a wobble, as if from an old radio. For a game build, render the clean version and add the radio sound in the engine, or keep these worn files.

The bagpipes are new in Cadence and synthesised (`pipes`, PR 57). Cadence has no recorded pipes, so judge whether they work before the battle and rally tracks go in.
