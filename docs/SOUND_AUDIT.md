# Sound library audit and plan (Dec 18, 2026)

Asked by Will: "I'm just worried that we don't have enough good sounds… I like Stratocasters and Telecasters… the difference between those two and a Gibson… guitar pedal effects… clean lines, as well as phases, chorus, digital delay, and analog delay. Flanges… a really sophisticated library of synth noises, coming from like Korg… Is that something that we can find for free online or generate using code?"

Short answer: yes, mostly by code. Free recorded guitars that are clearly licensed for an app like Cadence are rare: there is one good one (a Fender recorded straight from the guitar, CC0), and no clearly licensed Telecaster or Gibson set. The pedals and a deep Korg-style synth library can all be built in the browser with no licence questions.

Nobody has listened to any of this yet; the judgements below come from where each sound comes from and how it is built, not from listening.

## 1. What Cadence has now (after the Dec 18 cleanup)

242 instruments, 264 drum and texture sounds, 18 kits.

**Strong** (real recordings of good instruments):
- Rhodes (jRhodes3d, a 1977 Mark I, CC BY 4.0), the grand pianos, upright, CP-70/80, Wurlitzer recordings
- Alto sax (Weresax, CC0), tenor and soprano, the VSCO 2 orchestra (strings, brass, winds)
- Jazz guitar, Gretsch and Hofner (Karoryfer, CC0): real hollow-body guitars, good for jazz and soul
- Double bass, electric basses, the recorded drum kits (Virtuosity Drums and VCSL, CC0)

**Weak** (likely to sound cheap next to the above):
- The rock and pop electric guitars: `cleangtr`, `cleangtr2`, `chorusgtr2`, `funkgtr`, `odgtr`, `distgtr`, `feedback`, `harmonics`. These are General MIDI soundfont notes (GeneralUser GS), with the amp and effects baked in. There is no Strat, Tele or Gibson voice, and no way to change the amp or pedals.
- Synth leads: only 13, built from a simple engine (stacked oscillators into one 12 dB filter). No 24 dB ladder, no screaming Korg filter, no sync, no ring mod, no proper PWM, only two-operator FM.
- Synth-made Wurly, Pianet and Clav (`wurly`, `pianet`, `funkclav`): fine as sketches, thin next to the recorded ones.
- Voices: only 4.

**Gaps:**
- Guitar models: Strat, Tele, Les Paul / humbucker
- Guitar amps and cabinets
- Pedals on any track: chorus, phaser, flanger, overdrive, tremolo, digital and analog delay (today each track has filter, compressor, one delay, reverb, pan and pump)
- Classic synths: MS-20, Polysix, Mono/Poly, Minilogue, Juno, Prophet, Minimoog, DX7-style FM

## 2. Free sources checked

| Source | What it is | Licence | Verdict |
|---|---|---|---|
| [FreePats FSBS Electric Guitar](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html) | A Fender, bridge pickup: Clean, Clean Jazz, and **Direct** (straight from the guitar, no amp) | CC0 1.0 | **Use it.** The Direct set is the base for the guitar models below |
| [sfzinstruments synthesizers](https://sfzinstruments.github.io/synthesizers): Wavestate Pads | Pads multisampled from a Korg Wavestate | CC0 1.0 (as listed there) | **Use it** for a few real Korg pads; check the repo's licence file first |
| Same page: Minifreak Pads | Pads from an Arturia MiniFreak | CC0 1.0 (as listed there) | Use it, same check |
| [drolez.com Wavestate samples](https://drolez.com/blog/music/korg-wavestate-presets-samples.php) | More Wavestate patches | "Royalty free" for music, no redistribution terms | Don't bundle |
| [musical-artifacts: Telecaster through a Bassman](https://www.musical-artifacts.com/artifacts/105), [Les Paul direct, neck pickup](https://www.musical-artifacts.com/artifacts/113) | Exactly the guitars Will named | No licence shown | Don't use unless the maker can be found and gives a licence |
| [Pianobook MDM Strat](https://www.pianobook.co.uk/packs/mdm-strat-v10-f/) | A real Strat, three pick positions | Pianobook terms, login needed, no open licence | Don't bundle |
| [Freesound "Telecaster midnight Blues"](https://freesound.org/s/556037) | A Tele phrase, not single notes | CC BY 4.0 | Not playable as an instrument |
| Korg's own samples (Korg Collection, M1, etc.) | The real thing | Commercial licence | Can't use |
| [Tuna](https://www.Github.com/Theodeus/tuna) | Web Audio effects library (chorus, phaser, overdrive, cabinet, tremolo, wah) | Licence not shown on the page | Use as a reference only; write our own |

## 3. What I'd add

### Guitars: Strat, Tele and Gibson, modelled
Start from the CC0 Fender Direct notes, then shape them in code the way pickups and amps really differ:
- **Strat**: single-coil, bright, glassy; neck, in-between "quack" (positions 2 and 4: a notch from the two pickups out of phase), and bridge
- **Tele**: bridge single-coil with more bite and twang (a steeper treble rise, a touch of compression), and the warmer neck pickup
- **Les Paul / humbucker**: louder and darker, fuller mids, less top (a lower, broader pickup resonance), neck and bridge

A pickup-position comb filter and a resonant pickup peak (higher and sharper for single-coils, lower and broader for humbuckers) are the standard way to model this. Then two amps (clean American, British crunch) and a 1×12 / 4×12 cabinet.

Honest limit: the Tele and the Gibson would be modelled from a Fender recording, not recorded themselves. They will sound clearly different from each other, but a guitarist will hear that they are models. Real Tele and Les Paul recordings need a clearly licensed source; I didn't find one. Will or a friend recording 6 notes per string on their own guitars (straight into a phone interface) would beat anything free online.

### Pedals, on any track
A pedal row on every track, in this order: **drive → phaser → flanger → chorus → tremolo → delay (digital or analog) → reverb**, each with one or two knobs and saved with the song.
- **Digital delay**: clean, exact repeats
- **Analog delay**: each repeat darker and a little saturated, with a slight wobble, like a bucket-brigade pedal
- **Chorus**, **flanger**, **phaser** (4 and 8 stage), **tremolo**, **overdrive** with tone
All plain Web Audio (modulated delays, all-pass filters, wave shapers), so no licences and nothing to download.

### Synths: a Korg-style library, built in code
Upgrade the synth engine (an AudioWorklet so filters and oscillators can be modelled properly), then make about 40 presets in the spirit of classic machines, named by character, not by brand:
- **MS-20 style**: two oscillators into a screaming, overdriven high-pass and low-pass pair
- **Polysix style**: one oscillator plus sub, with its famous ensemble chorus
- **Mono/Poly style**: four detuned oscillators, sync and cross-mod
- **Minilogue style**: two oscillators, ring mod and sync, 2-pole or 4-pole filter
- **Juno style**: pulse-width pads and the Juno chorus; **Prophet style** poly-mod; **Minimoog style** fat leads and basses
- **DX7 style** six-operator FM for electric pianos, bells and basses
- A few real Korg Wavestate pads from the CC0 set above

## 4. Order I'd build it in
1. Pedal row on every track (biggest change for every sound at once, no new files)
2. Strat / Tele / Les Paul models with two amps
3. Synth engine upgrade and the first 20 presets, then the rest
4. Wavestate and MiniFreak pads, credited in CREDITS.md

Nothing in this plan changes who can see the repository.
