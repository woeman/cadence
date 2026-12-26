#!/bin/bash
# render tunes: MODS=/folder/with/node_modules src/render.sh <work dir> <out dir> name [name...]
cd "$(dirname "$0")/.."; W=$1; O=$2; shift 2; mkdir -p $W/over
for n in "$@"; do node src/render-node.mjs $n.json --once --out $W & [ -f overdubs/$n.json ] && node src/render-node.mjs overdubs/$n.json --once --out $W/over & done; wait
python3 src/master.py $W $O "$@"
