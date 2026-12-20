#!/bin/bash
# render every sushi match-three cue: OGG for the game, MP3 to listen to. Usage: src/renderall.sh [out dir]
cd "$(dirname "$0")/../../../.."
S=songs/soundtracks/sushi-match
O=${1:-renders/sushi-match}
R="node tools/render.mjs"
$R $S/menu-fresh-today.json $S/board-chop-chop.json $S/cutscene-cool-room.json $S/cutscene-forty-winks.json --out $O --format ogg,mp3
$R $S/board-chop-chop.json --out $O/board-moods --format ogg,mp3 --stems --sections calm:A,B --sections rush:C,D
$R $S/stings.json --out $O/stings --format ogg,mp3 --once --sections order-up:A --sections out-of-moves:B --sections combo:C
