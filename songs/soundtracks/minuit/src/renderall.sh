#!/bin/bash
# render every Minuit cue: OGG for the game, MP3 to listen to. Usage: src/renderall.sh [out dir]
cd "$(dirname "$0")/../../../.."
S=songs/soundtracks/minuit
O=${1:-renders/minuit}
R="node tools/render.mjs"
$R $S/apartment-pepin-wakes.json $S/bus-ligne-38.json $S/mirror-miroir.json $S/lost-and-found-objets-trouves.json --out $O --format ogg,mp3
$R $S/lobby-le-hall.json --out $O --format ogg,mp3
$R $S/lobby-le-hall.json --out $O/lobby-moods --format ogg,mp3 --stems --sections sneak:A,B --sections alert:C,D
$R $S/reunion-retrouvailles.json --out $O --format ogg,mp3 --sections together:B,C
$R $S/reunion-retrouvailles.json --out $O/stings --format ogg,mp3 --once --sections arrive:A
$R $S/stings.json --out $O/stings --format ogg,mp3 --once --sections caught-attrape:A --sections photo-flash:B --sections slipped-through-ouf:C --sections escaped-libre:D --sections bus-stop-prochain-arret:E --sections spotted-repere:F
python3 $S/sfx/make_sfx.py $O/sfx
