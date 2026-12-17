# Cadence

A pocket music studio for the phone that runs in the browser: a drum step sequencer, piano rolls for piano, bass and a lead line, and sampled instruments in any time signature. It opens on a simple title page: one big button to start or carry on a beat, and short links to everything else.

- Title page: one big Start a beat / Carry on button, then three groups. Your beats: New beat in any time signature (4/4, 3/4, 5/4, 6/8, 7/8, 9/8 or your own) and Saved songs. Make one for me: the Groove maker (pick the part you're practising). Practise and explore: Style lessons, Soloing practice, Ear training, Meter practice, Sampler, Jazz demo (an original cool-jazz groove in 5/4) and How to use. Reset everything sits at the bottom with a confirm
- Groove maker: spawns a funky groove on vibraphone, double bass and drums in any time signature, in seven styles (funk, jazz-funk, Latin, swing, soul, Afro 6/8 and neo-soul). Pick the feel, 2 or 4 bars, a loop or an A A B A form, and whether the vibes play a tune on top. The ✦ Groove chip in the studio spawns another in the current meter, and the result lands in the normal tracks so you can edit it
- Practice-first: the Groove maker first asks what you're practising (Bass, Keys, Guitar, Drums, Melody or Just the band). Your part comes out front with a band that suits the style behind it (a jazzy style gets grand piano, double bass and the jazz kit; funk gets clav, electric bass and a studio kit), and the studio shows a one-tap "Mute my keys" (or bass, guitar, drums, melody) chip so you can play the part yourself. The Drums track has its own Mute too.
- Groove maker, Bass (the old bass lick maker): writes a bass line on electric bass (double bass for a jazz walk), out front of drums and chords on keys, that locks to the beat, with a "Why it works" dropdown on the Bass track (chord tones, approach notes, ghost notes and how it sits on the groups of the bar). Pick a key, m7, 7 or maj7, one, two or four chords, a groove (funk, jam rock, soul, reggae, Latin tumbao or a jazz walk), any time signature with its groups, 1, 2 or 4 bars and how busy it is. Drums to lock to and Chords on piano are switches. The ✦ Lick chip in the studio spawns another. The engine lays out the rhythm and the jobs of each note first and fills in the pitches after, so it can later write solo lines too
- Scale rule (shared by the makers, `window.cadenceTight` in index.html): every note comes from its chord's scale (the key's scale where the chord fits it, else the chord's own mode: Dorian on minor 7, Mixolydian on dominant 7), strong beats take chord tones, and chromatic notes appear only in styles that use them (soul, swing, jazz walk, jazz-funk), off the beat, a half step from the next note. Never in funk. The smoke test checks hundreds of licks and grooves against it
- Style lessons: build a track one layer at a time in eight styles (house, funk, a blues shuffle, rock, reggae, drum and bass, jazz swing and funk in 7/8). Each step adds one part with a one-line note on what it does; solo or mute any layer, change the tempo and key, and open what you have in the Studio
- Soloing practice: any style as a backing track in any key, with the scale lit up on the keys, a bass neck or a guitar neck (root in red, the current chord's notes ringed as the chords change). Call and response plays a phrase for a bar and gives you a bar to echo it or answer it, tapped or through the mic, with a score
- Ear training: rounds of ten in Name the note (perfect pitch, from three notes up to all twelve, on piano, vibes, sax or bass), Intervals, Chords, and Sing or play it, which listens through the mic with a tuner until you hold the note in tune. Best scores are kept on the device
- Meter practice: a counting click that lights each beat, with presets such as 5/4 3+2, 7/8 2+2+3 and 11/8, or your own grouping
- Time signatures from 2 to 15 beats, quarter or eighth beat, with groupings such as 3+2 or 2+2+3
- Swing, triplet grid, up to 8 bars, metronome click, undo
- Clear track: a button at the top of each track (drums, piano, bass, lead) wipes that track in every section and puts its sound back to how a new beat starts, after a confirm. Undo brings it back
- Sampled grand piano, upright bass, alto sax, vibraphone and a jazz kit
- Sampler: upload a sound or a video (MP4, M4A, MP3, WAV) or record one, trim it or chop it into hits, and use it as a drum pad on the beat grid or play it across the keys. Uploaded sounds are kept on the device.
- Built-in 808 kick, synthesised in the browser, with pitch, depth, decay and punch controls
- Song mode: build up to eight sections (A, B, C…), each its own pattern with its own length, and chain them in a form such as A A B A. Pick a section on the strip to edit it, Loop it on its own or Play song to hear the whole form
- Patterns are saved in the browser; copy and paste a pattern to share it
- Saved songs: keep a library of named patterns on the device, with load, rename, delete and save changes
- Share links: Copy share link puts the whole pattern in a compressed link; opening it offers to load the pattern and keeps yours in Saved songs first
- Bounce to audio: record the full mix from bar 1 for 1, 2 or 4 loops and download it as an audio file (M4A, WebM or Ogg, depending on the browser)

## Run it

It is a static site: open `index.html` through any web server, or turn on GitHub Pages for this repository (Settings > Pages > Deploy from a branch > `main` / root). The microphone needs an `https` address.

## Sounds

Cadence has more than 120 instruments in 12 families and over 100 drum and texture sounds, with nine drum kits (including House, 808, 909 and Trap). Recorded sounds come from freely licensed libraries (CC0, public domain, CC BY 4.0 and the GeneralUser GS licence); synths, organs, pads, the drum-machine kits and the textures are made in Cadence. Every source, its author and licence is listed in [CREDITS.md](CREDITS.md). Each instrument's samples load only when a song uses it or you pick it, so the first load stays small. The catalogue is in `sounds.js`, and the page exposes it as `window.cadenceSounds` (`ids()`, `drums()`, `kits`, `name(id)`, `play(id, midi)`, `hit(id)`).
