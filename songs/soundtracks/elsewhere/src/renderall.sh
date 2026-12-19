#!/bin/bash
# render every Elsewhere draft: OGG for the game, MP3 to listen to
cd /home/user/cadence
O=/tmp/elsewhere
R="node tools/render.mjs"
S=/home/user/st/songs
$R $S/pale-dnb.json $S/pale-metal.json --out $O/pale --format ogg,mp3
$R $S/pale-dnb.json --out $O/pale/mood-loops --format ogg --sections liquid:A,B --sections jungle:C --sections garage:D --sections solo:E
$R $S/pale-metal.json --out $O/pale/mood-loops --format ogg --sections riff:A --sections halftime:B --sections solo:C --sections seven:D
$R $S/wend-shanty.json $S/wend-seven.json --out $O/wend --format ogg,mp3
$R $S/skate-punk.json --out $O/skate --format ogg,mp3
$R $S/car-garage-fusion.json $S/car-rally-fiddle.json $S/car-rally-pipes.json $S/car-synthwave.json $S/car-radio-soul.json --out $O/car --format ogg,mp3
$R $S/car-radio-soul-am.json --out $O/car --format ogg,mp3 --vintage radio
$R $S/battle-highland-charge.json --out $O/battle --format ogg,mp3
$R $S/dragon-flight.json --out $O/dragon --format ogg,mp3
$R $S/radio-*.json --out $O/space-radio --format ogg,mp3 --vintage radio
