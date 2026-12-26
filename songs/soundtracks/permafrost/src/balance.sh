#!/bin/bash
# how loud each part sits in one section: MODS=… src/balance.sh <song name> <section> ; prints LUFS and tone per part
cd "$(dirname "$0")/.."; T=$(mktemp -d); mkdir -p $T/over
for l in piano bass lead drums; do node src/render-node.mjs $1.json --once --sections s:$2 --stem $l --out $T >/dev/null & done; wait
for l in piano bass lead drums; do node src/render-node.mjs overdubs/$1.json --once --sections s:$2 --stem $l --out $T/over >/dev/null & done; wait
python3 - $T $1 <<'PY'
import sys; sys.path.insert(0, 'src')
from master import *
T, n = sys.argv[1:]
print(n)
for p, l in [('', x) for x in ('piano', 'bass', 'lead', 'drums')] + [('over/', x) for x in ('piano', 'bass', 'lead', 'drums')]:
    x = rd(f'{T}/{p}{n}-s-{l}.wav')
    if np.abs(x).max() < 1e-4: print(f'  {p}{l}: silent'); continue
    b = bands(x); print(f'  {p}{l}: {lufs(x)[0]} LUFS, peak {20 * np.log10(np.abs(x).max()):.1f}', ' '.join(f'{k} {v:.0f}' for k, v in b.items()))
PY
