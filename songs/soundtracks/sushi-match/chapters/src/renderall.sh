#!/bin/bash
# render the seven Soosh chapter and garden loops: MP3 at 44.1 kHz and 96 kbps for the game, with a meta.json (tempo, meter, loop points) beside each. Add ogg to --format for OGG loops too.
# Usage: chapters/src/renderall.sh [out dir]   (default: songs/soundtracks/sushi-match/chapters/audio)
cd "$(dirname "$0")/../../../../.."
S=songs/soundtracks/sushi-match/chapters
O=${1:-$S/audio}
for f in $S/src/*.py; do [ "$(basename $f)" = ch.py ] || python3 "$f" >/dev/null; done
node tools/render.mjs $S/ch1-early-morning.json $S/ch2-mid-morning.json $S/ch3-lunch-rush.json $S/ch4-afternoon.json \
  $S/ch5-evening.json $S/ch6-midnight.json $S/garden-snowmelt.json --out $O --format mp3 --rate 44100 --kbps 96 --lufs -16.5
