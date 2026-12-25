#!/bin/bash
# render every Weefling cue: OGG for the game, MP3 to listen to. Usage: src/renderall.sh [out dir]
cd "$(dirname "$0")/../../../.."
S=songs/soundtracks/weefling
O=${1:-renders/weefling}
R="node tools/render.mjs"
$R $S/menu-brass-and-bubbles.json $S/reef-coral-garden.json --out $O --format ogg,mp3
$R $S/reef-coral-garden.json --out $O/reef-moods --format ogg,mp3 --stems --sections pale:A --sections day:B,C --sections night:D,E
$R $S/stings.json --out $O/stings --format ogg,mp3 --once --sections befriend:A --sections friendship-chime:B --sections coral-bloom:C --sections shell-pickup:D --sections reef-restored:E,F
python3 $S/sfx/make_sfx.py $O/sfx
