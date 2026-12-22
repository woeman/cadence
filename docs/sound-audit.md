# Sound audit

Every instrument in Cadence, with where its sound comes from, how many notes are recorded, and how many loudness layers and takes those recordings have. The 30 weakest were chosen from the library before this pass. The table at the end is the library as it stands now, counted from `sounds.js` and the files in `s/` on 22 December 2026.

A GeneralUser GS render is one recording per note, mixed to mono, with no second take and no softer or louder layer. The deep-sampled sets keep stereo where the library recorded it, several layers and, where the library has them, several takes.

## The 30 weakest that musicians use most

These are the one-layer GeneralUser sounds in the parts people actually write: electric guitars, brass sections, saxes, strings, organs, clavinet, basses and choirs. They are listed in the order they should be upgraded.

1. `cleangtr` Clean electric guitar. Clean solid-body electric is a one-velocity GeneralUser render, mono, a note every 4 semitones.
2. `distgtr` Distortion guitar. Distorted guitar is the same one-layer GeneralUser render.
3. `odgtr` Overdrive guitar. Overdrive guitar is a one-layer GeneralUser render.
4. `cleangtr2` Clean electric, bright. Bright clean electric is a one-layer GeneralUser render.
5. `chorusgtr2` Chorus electric guitar. Chorus electric is a one-layer GeneralUser render.
6. `funkgtr` Funk guitar. Funk guitar is a one-layer GeneralUser render.
7. `brasssec` Brass section. Brass section is a one-layer GeneralUser render, the sound big-band and pop charts reach for.
8. `brasssec2` Brass section, bright. Bright brass section is a one-layer GeneralUser render.
9. `brasssec3` Brass section, soft. Soft brass section is a one-layer GeneralUser render.
10. `barigm` Baritone sax, bright. Bright baritone sax is a one-layer GeneralUser render, while the deeper bari in the library is a real Conn.
11. `gmviolin` Violin, expressive. Solo violin is a one-layer GeneralUser render.
12. `gmcello` Cello, expressive. Solo cello is a one-layer GeneralUser render.
13. `faststr` Strings, fast. Fast strings are a one-layer GeneralUser render.
14. `slowstr2` Strings, lush. Lush strings are a one-layer GeneralUser render, while the string section is already a real VSCO ensemble.
15. `drawbar` Drawbar organ. Drawbar organ is a one-layer GeneralUser render. Cadence also has played tonewheel organs made in the browser.
16. `percorg` Percussive organ. Percussive organ is a one-layer GeneralUser render.
17. `churchorg` Church organ. Church organ is a one-layer GeneralUser render, while the pipe organ is a real VSCO recording.
18. `gmclav` Clavinet. Clavinet is a one-layer GeneralUser render. The other clav is a VCSL recording, still one layer.
19. `fretless` Fretless bass. Fretless bass is a one-layer GeneralUser render.
20. `fingerbass` Finger bass, clean. Finger bass is a one-layer GeneralUser render.
21. `pickbass` Picked bass. Picked bass is a one-layer GeneralUser render.
22. `choiraah` Choir, aah. Choir aah is a one-layer GeneralUser render.
23. `voiceooh` Voices, ooh. Ooh voices are a one-layer GeneralUser render.
24. `nylon` Nylon guitar. Nylon guitar is a one-layer GeneralUser render.
25. `steelgtr` Acoustic guitar. Steel-string guitar is a one-layer GeneralUser render.
26. `trumpet2` Trumpet, bright. Bright trumpet is a one-layer GeneralUser render, while the main trumpet is already VSCO.
27. `trombone2` Trombone, warm. Warm trombone is a one-layer GeneralUser render, while the main trombone is already VSCO.
28. `contrabass` Contrabass, bowed. Bowed contrabass is a one-layer GeneralUser render.
29. `slap1` Slap bass. Slap bass is a one-layer GeneralUser render.
30. `fullorch` Full orchestra. Full orchestra is a one-layer GeneralUser render.

## What changed

Upgraded, same id, so saved songs still open:

- `cleangtr`: FreePats clean solid-body, quiet and loud, two takes. The library recorded two dynamics, not three.
- `distgtr`: FreePats distorted solid-body, quiet and loud, two takes.
- `brasssec`, `brasssec2`, `brasssec3`: VSCO trumpet, horn and trombone summed, three dynamics, looped. The bright and soft ids play that section through a filter.
- `barigm`: Bear Sax looped sustains, soft and loud. The library's sustained notes are two dynamics.
- `gmviolin`: VSCO solo violin, soft and loud, looped.
- `gmcello`: bigcat cello, three dynamics, two takes, looped.
- `faststr`: VSCO section spiccato, soft and loud, two takes.
- `contrabass`: VSCO bowed double bass, soft and loud, looped. It is one bass, not a section.
- `choiraah`, `voiceooh`: epic-choir, soft, medium and loud, looped. CC BY 4.0, credited in CREDITS.md. Notes the new singers did not record, 40, 82 and 88, use the old GeneralUser recordings, levelled and looped, so the edges are not stretched. Layers that sat off pitch were retuned; notes that only moved with vibrato were left alone.
- `nylon`: FreePats Spanish classical guitar. The library recorded one dynamic.

Restored, because the new recording changed the character. The old id plays its previous recording again, and the new recording sits beside it:

- `cleangtr2` restored. The bright archtop is `archgtre`.
- `funkgtr` restored. The muted guitar was already `gtrmute`.
- `odgtr` restored. The driven clean guitar is `cleandrive`.
- `chorusgtr2` restored. The chorused clean guitar is `cleanchorus`.
- `trumpet2` restored. The brighter VSCO trumpet is `trumpetb`.
- `trombone2` restored. The rolled-off VSCO trombone is `trombwarm`.
- `slowstr2` restored. The slower string section is `lushstr`.
- `churchorg` restored. The layered VSCO pipe organ is `pipefull`.
- `gmclav` restored. The VCSL clavinet was already `clav`.
- `fingerbass` restored. The Fashionbass recording stayed spiky after a gentle attack tame and even note levels, so it sits beside the old id as `fingerbass2`.

Left as they were, because no free recording beat them:

- `drawbar`, `percorg`: no freely licensed Hammond recording. The played tonewheel organs in the library are the better organ sounds.
- `fretless`: the only CC0 fretless set found has a few C notes, not a playable range.
- `pickbass`: the CC0 picked bass found is one sample per pitch class, one dynamic.
- `slap1`: no free slap-bass multisample with a usable licence.
- `steelgtr`: the steel-string bank found is GPL, which this library does not use. The CC0 acoustic found is an archtop, added separately as `archtopmic`.
- `fullorch`: no free orchestra recording.

Added beside the old ids: `accordbtn`, `bassvi`, `flatbass`, `darkbass`, `archtopmic`.

`tapechoir` and `dustynylon` play the choir and nylon sets, so they now use those recordings too.

## Every instrument

| Id | Name | Family | Source | Notes | Layers | Takes | Weak |
|---|---|---|---|---|---|---|---|
| `piano` | Studio grand | Pianos | GeneralUser GS render | 21 | 1 | 1 |  |
| `grand` | Concert grand | Pianos | Splendid Grand Piano, public domain | 24 | 1 | 1 |  |
| `grandsoft` | Concert grand, warm | Pianos | Splendid Grand Piano, public domain | 24 | 1 | 1 |  |
| `octpiano` | Octave piano | Pianos | Splendid Grand Piano, public domain | 24 | 1 | 1 |  |
| `stagegrand` | Stage grand | Pianos | Splendid Grand Piano, public domain | 24 | 1 | 1 |  |
| `salgrand` | Salamander grand | Pianos | Salamander Grand, CC BY 3.0; Salamander Grand, CC BY 3.0; Salamander Grand, CC BY 3.0; Salamander Grand, CC BY 3.0 | 30 / 30 / 30 / 30 | 4 | 1 |  |
| `salwarm` | Salamander grand, hushed | Pianos | Salamander Grand, CC BY 3.0; Salamander Grand, CC BY 3.0; Salamander Grand, CC BY 3.0; Salamander Grand, CC BY 3.0 | 30 / 30 / 30 / 30 | 4 | 1 |  |
| `upright` | Upright piano | Pianos | VCSL, CC0 | 13 | 1 | 1 |  |
| `felt` | Felt piano | Pianos | VCSL, CC0 | 13 | 1 | 1 |  |
| `harpsi` | Harpsichord | Pianos | VCSL, CC0 | 18 | 1 | 1 |  |
| `rhodes` | Rhodes | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 5 | 1 |  |
| `rhodessoft` | Rhodes, soft touch | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 3 | 1 |  |
| `rhodesbark` | Rhodes, hard bark | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 3 | 1 |  |
| `rhodestrem` | Rhodes suitcase | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 5 | 1 |  |
| `rhodeschorus` | Rhodes chorus | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 3 | 1 |  |
| `rhodesdark` | Rhodes, dark | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 3 | 1 |  |
| `rhodesdirt` | Rhodes, driven | Electric pianos | jRhodes3d, CC BY 4.0 | 15 | 3 | 1 |  |
| `wurly` | Wurly | Electric pianos | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `wurlytrem` | Wurly tremolo | Electric pianos | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `wurlydrive` | Wurly, driven | Electric pianos | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `fmep` | FM electric piano | Electric pianos | VCSL, CC0 | 20 | 1 | 1 |  |
| `txep` | FM tine piano | Electric pianos | VCSL, CC0 | 20 | 1 | 1 |  |
| `pianet` | Reed piano | Electric pianos | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `clav` | Clav | Electric pianos | VCSL, CC0 | 17 | 1 | 1 |  |
| `funkclav` | Funk clav | Electric pianos | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `b3full` | Tonewheel organ, full | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `jazzorg` | Jazz organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `gospel` | Gospel organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `soulorg` | Soul organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `rockorg` | Rock organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `balladorg` | Ballad organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `leslie` | Organ, fast Leslie | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `houseorg` | House organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `combo` | Combo organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `continental` | Continental organ | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `pipe` | Pipe organ | Organs and reeds | VSCO 2 CE, CC0 | 18 | 1 | 1 |  |
| `pipesoft` | Pipe organ, quiet | Organs and reeds | VSCO 2 CE, CC0 | 20 | 1 | 1 |  |
| `harmonium` | Harmonium | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `accordion` | Accordion | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `melodica` | Melodica | Organs and reeds | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `harmonica` | Harmonica | Organs and reeds | VCSL, CC0 | 9 | 1 | 1 |  |
| `sawlead` | Saw lead | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `squarelead` | Square lead | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `monolead` | Mono lead | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `brightlead` | Bright lead | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `supersaw` | Supersaw | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `polysynth` | Poly synth | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `chordstab` | House chord stab | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `pluck` | Pluck | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `fmbell` | FM bell | Synth keys and leads | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `warmpad` | Warm pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `strmachine` | String machine | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `junopad` | Pulse pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `glasspad` | Glass pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `darkdrone` | Dark drone | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `shimmer` | Shimmer pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `breathpad` | Breath pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `sweeppad` | Sweep pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `spacebed` | Space bed | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `tapepad` | Worn tape pad | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `bowedglass` | Bowed glass | Pads and textures | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `bass808` | 808 bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `sub` | Sub bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `moogbass` | Fat synth bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `acid` | Acid bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `reese` | Reese bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `wobble` | Wobble bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `fmbass` | FM bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `housebass` | House organ bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `pluckbass` | Pluck bass | Synth bass | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `bass` | Upright bass | Bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `dbpizz` | Double bass | Bass | Smolken double bass, CC0 | 11 | 3 | 3 |  |
| `dbarco` | Double bass, bowed | Bass | Smolken double bass, CC0 | 13 | 1 | 1 |  |
| `ebass` | Electric bass | Bass | Karoryfer Growlybass, CC0 | 14 | 4 | 2 |  |
| `ebassst` | Electric bass, short | Bass | Karoryfer Growlybass, CC0 | 14 | 1 | 4 |  |
| `ebassdark` | Electric bass, round | Bass | Karoryfer Growlybass, CC0 | 14 | 4 | 2 |  |
| `ebassdrive` | Electric bass, driven | Bass | Karoryfer Growlybass, CC0 | 14 | 4 | 2 |  |
| `tuba` | Tuba | Bass | VSCO 2 CE, CC0 | 7 | 1 | 1 |  |
| `jazzgtr` | Archtop guitar | Guitars | Karoryfer Emilyguitar, CC0 | 18 | 3 | 2 |  |
| `gretsch` | Hollowbody guitar, twang | Guitars | Karoryfer Black and Green, CC0 | 16 | 3 | 2 |  |
| `hofner` | Club guitar | Guitars | Karoryfer Black and Green, CC0 | 16 | 3 | 2 |  |
| `gtrmute` | Muted guitar | Guitars | Karoryfer Black and Green, CC0 | 16 | 1 | 4 |  |
| `gtrchorus` | Clean chorus guitar | Guitars | Karoryfer Emilyguitar, CC0 | 18 | 3 | 2 |  |
| `gtrtrem` | Surf tremolo guitar | Guitars | Karoryfer Black and Green, CC0 | 16 | 3 | 2 |  |
| `gtrdrive` | Overdriven guitar | Guitars | Karoryfer Black and Green, CC0 | 16 | 3 | 2 |  |
| `sax` | Alto sax | Sax and winds | Karoryfer Weresax, CC0 | 16 | 1 | 1 |  |
| `saxsoft` | Alto sax, soft | Sax and winds | Karoryfer Weresax, CC0 | 16 | 1 | 1 |  |
| `tenor` | Tenor sax | Sax and winds | VCSL, CC0 | 18 | 1 | 1 |  |
| `tenorst` | Tenor sax, straight | Sax and winds | VCSL, CC0 | 23 | 2 | 1 |  |
| `tenorsh` | Tenor sax, short | Sax and winds | VCSL, CC0 | 20 | 1 | 1 |  |
| `soprano` | Soprano sax | Sax and winds | VCSL, CC0 | 8 | 1 | 1 |  |
| `flute` | Flute | Sax and winds | VSCO 2 CE, CC0 | 10 | 1 | 1 |  |
| `clarinet` | Clarinet | Sax and winds | VSCO 2 CE, CC0 | 11 | 1 | 1 |  |
| `oboe` | Oboe | Sax and winds | VSCO 2 CE, CC0 | 9 | 1 | 1 |  |
| `bassoon` | Bassoon | Sax and winds | VSCO 2 CE, CC0 | 11 | 1 | 1 |  |
| `trumpet` | Trumpet | Brass | VSCO 2 CE, CC0 | 10 | 2 | 1 |  |
| `harmon` | Muted trumpet | Brass | VSCO 2 CE, CC0 | 8 | 1 | 1 |  |
| `trpstab` | Trumpet stabs | Brass | VSCO 2 CE, CC0 | 11 | 1 | 1 |  |
| `trombone` | Trombone | Brass | VSCO 2 CE, CC0 | 11 | 2 | 1 |  |
| `horn` | French horn | Brass | VSCO 2 CE, CC0 | 11 | 3 | 1 |  |
| `strings` | String section | Strings and orchestra | VSCO 2 CE, CC0 | 18 | 2 | 1 |  |
| `slowstrings` | Strings, slow swell | Strings and orchestra | VSCO 2 CE, CC0 | 18 | 2 | 1 |  |
| `trem` | Tremolo strings | Strings and orchestra | VSCO 2 CE, CC0 | 10 | 1 | 1 |  |
| `pizz` | Pizzicato strings | Strings and orchestra | VSCO 2 CE, CC0 | 11 | 1 | 1 |  |
| `violin` | Violin | Strings and orchestra | VSCO 2 CE, CC0 | 15 | 1 | 1 |  |
| `viola` | Viola | Strings and orchestra | VSCO 2 CE, CC0 | 13 | 1 | 1 |  |
| `cello` | Cello | Strings and orchestra | VSCO 2 CE, CC0 | 13 | 1 | 1 |  |
| `harp` | Harp | Strings and orchestra | VSCO 2 CE, CC0 | 23 | 1 | 1 |  |
| `vibes` | Vibraphone | Mallets and bells | GeneralUser GS render | 13 | 1 | 1 |  |
| `vibhard` | Vibraphone, hard mallets | Mallets and bells | VCSL, CC0 | 11 | 2 | 1 |  |
| `vibsoft` | Vibraphone, soft mallets | Mallets and bells | VCSL, CC0 | 11 | 2 | 1 |  |
| `vibmotor` | Vibraphone, motor on | Mallets and bells | VCSL, CC0 | 11 | 2 | 1 |  |
| `marimba` | Marimba | Mallets and bells | VCSL, CC0 | 10 | 1 | 1 |  |
| `xylo` | Xylophone | Mallets and bells | VCSL, CC0 | 8 | 1 | 1 |  |
| `glock` | Glockenspiel | Mallets and bells | VCSL, CC0 | 6 | 1 | 1 |  |
| `celesta` | Celesta | Mallets and bells | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `thumbpiano` | Thumb piano | Mallets and bells | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `tubebell` | Tubular bell | Mallets and bells | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `brightgrand` | Bright grand | Pianos | GeneralUser GS render | 19 | 1 | 1 |  |
| `pianostr` | Piano and strings | Pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `harpsi2` | Harpsichord, coupled | Pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `cp70` | Electric grand | Electric pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `tineep` | Tine electric piano | Electric pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `tinechorus` | Tine piano, chorused | Electric pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `dxep` | FM piano, 80s | Electric pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `tinefm` | Tine and FM layer | Electric pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `belltine` | Bell tine piano | Electric pianos | GeneralUser GS render | 18 | 1 | 1 |  |
| `gmclav` | Clavinet | Electric pianos | GeneralUser GS render | 16 | 1 | 1 | yes |
| `wurli` | Wurlitzer | Electric pianos | Greg Sullivan E-Pianos, CC BY 3.0 | 13 | 1 | 1 |  |
| `cp80` | CP-80 electric grand | Electric pianos | Greg Sullivan E-Pianos, CC BY 3.0 | 17 | 1 | 1 |  |
| `pianett` | Pianet | Electric pianos | Greg Sullivan E-Pianos, CC BY 3.0 | 16 | 1 | 1 |  |
| `taperhodes` | Tape Rhodes | Lo-fi and tape | jRhodes3d, CC BY 4.0 | 15 | 3 | 1 |  |
| `tapepiano` | Tape piano | Lo-fi and tape | VCSL, CC0 | 13 | 1 | 1 |  |
| `tapeflute` | Tape flute | Lo-fi and tape | VSCO 2 CE, CC0 | 10 | 1 | 1 |  |
| `tapestrings` | Tape strings | Lo-fi and tape | VSCO 2 CE, CC0 | 18 | 2 | 1 |  |
| `tapechoir` | Tape choir | Lo-fi and tape | epic-choir from VocalSet, CC BY 4.0 | 9 | 3 | 1 |  |
| `dustynylon` | Dusty nylon | Lo-fi and tape | FreePats Spanish classical guitar, CC0 | 18 | 1 | 1 |  |
| `warblywurli` | Warbly Wurly | Lo-fi and tape | Greg Sullivan E-Pianos, CC BY 3.0 | 13 | 1 | 1 |  |
| `oldvibes` | Old vibes record | Lo-fi and tape | VCSL, CC0 | 11 | 2 | 1 |  |
| `dustyharp` | Dusty harp | Lo-fi and tape | VSCO 2 CE, CC0 | 23 | 1 | 1 |  |
| `telepiano` | Telephone piano | Lo-fi and tape | Splendid Grand Piano, public domain | 24 | 1 | 1 |  |
| `lofigtr` | Lo-fi jazz guitar | Lo-fi and tape | Karoryfer Emilyguitar, CC0 | 18 | 3 | 2 |  |
| `dustykalimba` | Dusty kalimba | Lo-fi and tape | GeneralUser GS render | 13 | 1 | 1 |  |
| `tapeorgan` | Tape organ | Lo-fi and tape | GeneralUser GS render | 11 | 1 | 1 |  |
| `vinylkeys` | Vinyl electric piano | Lo-fi and tape | GeneralUser GS render | 18 | 1 | 1 |  |
| `drawbar` | Drawbar organ | Organs and reeds | GeneralUser GS render | 11 | 1 | 1 | yes |
| `percorg` | Percussive organ | Organs and reeds | GeneralUser GS render | 11 | 1 | 1 | yes |
| `rockorg2` | Rock organ, sampled | Organs and reeds | GeneralUser GS render | 11 | 1 | 1 |  |
| `detorg` | Detuned organ | Organs and reeds | GeneralUser GS render | 11 | 1 | 1 |  |
| `churchorg` | Church organ | Organs and reeds | GeneralUser GS render | 13 | 1 | 1 | yes |
| `pipefull` | Pipe organ, layered | Organs and reeds | VSCO 2 CE, CC0 | 20 / 18 | 2 | 1 |  |
| `reedorg` | Reed organ | Organs and reeds | GeneralUser GS render | 11 | 1 | 1 |  |
| `gmaccord` | Accordion, French | Organs and reeds | GeneralUser GS render | 10 | 1 | 1 |  |
| `italaccord` | Accordion, Italian | Organs and reeds | GeneralUser GS render | 10 | 1 | 1 |  |
| `bandoneon` | Bandoneon | Organs and reeds | GeneralUser GS render | 10 | 1 | 1 |  |
| `accordbtn` | Button accordion | Organs and reeds | FreePats button accordion, CC0 | 10 | 1 | 1 |  |
| `bluesharp` | Blues harp | Organs and reeds | VCSL, CC0 | 8 | 1 | 1 |  |
| `sawstab` | Saw stab | Synth keys and leads | GeneralUser GS render | 11 | 1 | 1 |  |
| `sawstack` | Bright saw stack | Synth keys and leads | GeneralUser GS render | 11 | 1 | 1 |  |
| `squarelead2` | Square lead, soft | Synth keys and leads | GeneralUser GS render | 11 | 1 | 1 |  |
| `sawlead2` | Saw lead, sampled | Synth keys and leads | GeneralUser GS render | 11 | 1 | 1 |  |
| `warmpad2` | Warm pad, sampled | Pads and textures | GeneralUser GS render | 13 | 1 | 1 |  |
| `polypad` | Polysynth pad | Pads and textures | GeneralUser GS render | 13 | 1 | 1 |  |
| `halopad` | Halo pad | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `sweeppad2` | Sweep pad, sampled | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `synstr1` | Synth strings | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `synstr2` | Synth strings, soft | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `synstr3` | Synth strings, bright | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `orchpad` | Orchestra pad | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `solarwind` | Solar wind | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `mystery` | Mystery pad | Pads and textures | GeneralUser GS render | 13 | 1 | 1 |  |
| `nightvision` | Night vision | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `harpsipad` | Harpsichord pad | Pads and textures | GeneralUser GS render | 11 | 1 | 1 |  |
| `choiraah` | Choir, aah | Voices and choirs | epic-choir from VocalSet, CC BY 4.0 | 12 | 3 | 1 | yes |
| `choiraahmono` | Choir, aah, close | Voices and choirs | GeneralUser GS render | 9 | 1 | 1 |  |
| `voiceooh` | Voices, ooh | Voices and choirs | epic-choir from VocalSet, CC BY 4.0 | 12 | 3 | 1 | yes |
| `spacevoice` | Space voice | Voices and choirs | GeneralUser GS render | 10 | 1 | 1 |  |
| `synbass1` | Synth bass, sampled | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `synbass2` | Synth bass, warm | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `synbass101` | Synth bass 101 | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `acid2` | Acid bass, sampled | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `beefbass` | Beef FM bass | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `technobass` | Techno bass | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `pulsebass` | Pulse bass | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `meansaw` | Mean saw bass | Synth bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `pickbass` | Picked bass | Bass | GeneralUser GS render | 11 | 1 | 1 | yes |
| `fretless` | Fretless bass | Bass | GeneralUser GS render | 11 | 1 | 1 | yes |
| `slap1` | Slap bass | Bass | GeneralUser GS render | 11 | 1 | 1 | yes |
| `slap2` | Slap bass, bright | Bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `fingerbass` | Finger bass, clean | Bass | GeneralUser GS render | 11 | 1 | 1 | yes |
| `fingerbass2` | Finger bass, recorded | Bass | Karoryfer Fashionbass, CC0 | 18 | 3 | 2 |  |
| `acbass` | Acoustic bass | Bass | GeneralUser GS render | 11 | 1 | 1 |  |
| `ergo` | Electric upright bass | Bass | Karoryfer Ergo, CC0 | 10 | 1 | 1 |  |
| `bassvi` | Bass VI | Bass | Karoryfer Pastabass, CC0 | 17 | 3 | 2 |  |
| `flatbass` | Flatwound bass | Bass | Karoryfer Swagbass, CC0 | 17 | 3 | 2 |  |
| `darkbass` | Dark bass | Bass | Karoryfer Black and Blue, CC0 | 15 | 3 | 2 |  |
| `nylon` | Nylon guitar | Guitars | FreePats Spanish classical guitar, CC0 | 18 | 1 | 1 | yes |
| `steelgtr` | Acoustic guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 | yes |
| `twelvestr` | 12-string guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 |  |
| `ukulele` | Ukulele | Guitars | GeneralUser GS render | 9 | 1 | 1 |  |
| `mandolin` | Mandolin | Guitars | GeneralUser GS render | 12 | 1 | 1 |  |
| `banjo` | Banjo | Guitars | GeneralUser GS render | 11 | 1 | 1 |  |
| `cleangtr` | Clean electric guitar | Guitars | FreePats clean solid-body, CC0 | 14 | 2 | 2 | yes |
| `cleangtr2` | Clean electric, bright | Guitars | GeneralUser GS render | 13 | 1 | 1 | yes |
| `archgtre` | Archtop electric, bright | Guitars | Karoryfer Shinyguitar, CC0 | 16 | 3 | 2 |  |
| `chorusgtr2` | Chorus electric guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 | yes |
| `cleanchorus` | Clean guitar, chorus | Guitars | FreePats clean solid-body, CC0, with chorus | 14 | 2 | 2 |  |
| `funkgtr` | Funk guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 | yes |
| `odgtr` | Overdrive guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 | yes |
| `cleandrive` | Clean guitar, driven | Guitars | FreePats clean solid-body, CC0, with drive | 14 | 2 | 2 |  |
| `distgtr` | Distortion guitar | Guitars | FreePats distorted solid-body, CC0 | 14 | 2 | 2 | yes |
| `feedback` | Feedback guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 |  |
| `harmonics` | Guitar harmonics | Guitars | GeneralUser GS render | 13 | 1 | 1 |  |
| `steelslide` | Hawaiian guitar | Guitars | GeneralUser GS render | 13 | 1 | 1 |  |
| `archtopmic` | Archtop, microphone | Guitars | Karoryfer Shinyguitar, CC0 | 16 | 3 | 2 |  |
| `barigm` | Baritone sax, bright | Sax and winds | Karoryfer Bear Sax, CC0 | 12 | 2 | 1 | yes |
| `englishhorn` | English horn | Sax and winds | GeneralUser GS render | 9 | 1 | 1 |  |
| `piccolo` | Piccolo | Sax and winds | GeneralUser GS render | 9 | 1 | 1 |  |
| `woodchoir` | Woodwind choir | Sax and winds | GeneralUser GS render | 13 | 1 | 1 |  |
| `barisax` | Baritone sax | Sax and winds | Karoryfer Bear Sax, CC0 | 11 | 1 | 1 |  |
| `brasssec` | Brass section | Brass | VSCO 2 CE, CC0 | 15 | 3 | 1 | yes |
| `brasssec2` | Brass section, bright | Brass | VSCO 2 CE, CC0 | 15 | 3 | 1 | yes |
| `brasssec3` | Brass section, soft | Brass | VSCO 2 CE, CC0 | 15 | 3 | 1 | yes |
| `solohorn` | French horn, solo | Brass | GeneralUser GS render | 12 | 1 | 1 |  |
| `trumpet2` | Trumpet, bright | Brass | GeneralUser GS render | 10 | 1 | 1 | yes |
| `trumpetb` | Trumpet, open bright | Brass | VSCO 2 CE, CC0 | 10 | 2 | 1 |  |
| `trombone2` | Trombone, warm | Brass | GeneralUser GS render | 11 | 1 | 1 | yes |
| `trombwarm` | Trombone, rolled off | Brass | VSCO 2 CE, CC0 | 11 | 2 | 1 |  |
| `gmviolin` | Violin, expressive | Strings and orchestra | VSCO 2 CE, CC0 | 11 | 2 | 1 | yes |
| `gmcello` | Cello, expressive | Strings and orchestra | Karoryfer bigcat cello, CC0 | 17 | 3 | 2 | yes |
| `contrabass` | Contrabass, bowed | Strings and orchestra | VSCO 2 CE, CC0 | 9 | 2 | 1 | yes |
| `faststr` | Strings, fast | Strings and orchestra | VSCO 2 CE, CC0 | 15 | 2 | 2 | yes |
| `slowstr2` | Strings, lush | Strings and orchestra | GeneralUser GS render | 16 | 1 | 1 | yes |
| `lushstr` | Strings, slow start | Strings and orchestra | VSCO 2 CE, CC0 | 18 | 2 | 1 |  |
| `fullorch` | Full orchestra | Strings and orchestra | GeneralUser GS render | 16 | 1 | 1 | yes |
| `timpani` | Timpani | Strings and orchestra | GeneralUser GS render | 9 | 1 | 1 |  |
| `sitar` | Sitar | World and folk | GeneralUser GS render | 10 | 1 | 1 |  |
| `shamisen` | Shamisen | World and folk | GeneralUser GS render | 10 | 1 | 1 |  |
| `koto` | Koto | World and folk | GeneralUser GS render | 13 | 1 | 1 |  |
| `taishokoto` | Taisho koto | World and folk | GeneralUser GS render | 13 | 1 | 1 |  |
| `kalimba` | Kalimba | World and folk | GeneralUser GS render | 13 | 1 | 1 |  |
| `fiddle` | Fiddle | World and folk | GeneralUser GS render | 11 | 1 | 1 |  |
| `shenai` | Shehnai | World and folk | GeneralUser GS render | 10 | 1 | 1 |  |
| `shakuhachi` | Shakuhachi | World and folk | GeneralUser GS render | 10 | 1 | 1 |  |
| `tinwhistle` | Tin whistle | World and folk | GeneralUser GS render | 10 | 1 | 1 |  |
| `pipes` | Highland bagpipe | World and folk | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `pipedrone` | Bagpipe drone | World and folk | Made in Cadence (synth or organ) | — | velocity is continuous | — |  |
| `dulcimer` | Hammered dulcimer | World and folk | GeneralUser GS render | 13 | 1 | 1 |  |
| `kenyakal` | Kalimba, Kenyan | World and folk | VCSL, CC0 | 8 | 1 | 1 |  |
| `balafon` | Balafon | World and folk | VCSL, CC0 | 5 | 1 | 1 |  |
| `folkharp` | Celtic harp | World and folk | VCSL, CC0 | 15 | 1 | 1 |  |
| `dantranh` | Dan tranh | World and folk | VCSL, CC0 | 14 | 1 | 1 |  |
| `celesta2` | Celesta, sampled | Mallets and bells | GeneralUser GS render | 13 | 1 | 1 |  |
| `musicbox2` | Music box, sampled | Mallets and bells | GeneralUser GS render | 13 | 1 | 1 |  |
| `tubular` | Tubular bells, sampled | Mallets and bells | GeneralUser GS render | 8 | 1 | 1 |  |
| `churchbell` | Church bells | Mallets and bells | GeneralUser GS render | 10 | 1 | 1 |  |
| `carillon` | Carillon | Mallets and bells | GeneralUser GS render | 13 | 1 | 1 |  |
| `steeldrum` | Steel drums | Mallets and bells | GeneralUser GS render | 11 | 1 | 1 |  |
| `handchime` | Hand chimes | Mallets and bells | VCSL, CC0 | 17 | 1 | 1 |  |

259 instruments. The Weak column still marks the 30 chosen before the upgrades.
