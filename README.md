# Cadence

A pocket music studio for the phone that runs in the browser: a drum step sequencer, piano rolls for piano, bass and a lead line, and sampled instruments in any time signature. It opens on a simple title page: one big button to start or carry on a beat, and short links to everything else.

- Title page: Start a beat / Carry on, New beat in any time signature (4/4, 3/4, 5/4, 6/8, 7/8, 9/8 or your own), Jazz demo (an original cool-jazz groove in 5/4), Sampler, Meter practice, Saved songs, a How to use guide, and Reset everything with a confirm
- Groove maker: spawns a funky groove on vibraphone, double bass and drums in any time signature, in seven styles (funk, jazz-funk, Latin, swing, soul, Afro 6/8 and neo-soul). Pick the feel, 2 or 4 bars, a loop or an A A B A form, and whether the vibes play a tune on top. The ✦ Groove chip in the studio spawns another in the current meter, and the result lands in the normal tracks so you can edit it
- Anthem maker: spawns a whole rock song in any time signature. An acoustic guitar ringing on open strings, a strummed build with a snare roll, then a drop into double-tracked distorted guitars, a drop-tuned rock bass and a rock kit. A made-up gravelly voice mumbles the melody (no words, rough vowels and hard R's, with grit and growl on the belted notes). Pick a mood, Build and drop / Full song / With a bridge, and drop D, C♯ or C tuning. The guitars, rock bass drive, voice and rock drums are all synthesised in the browser, and sections can each have their own sound per track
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

The instrument sounds in `s/` were rendered from GeneralUser GS 2.0.3 by S. Christian Collins, which allows use and redistribution in software projects. Its licence is in `s/LICENSE-GeneralUser-GS.txt`. The bank's home is https://schristiancollins.com/generaluser.php
