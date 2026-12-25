# shared bits for the Soosh chapter tracks: the sushi-match helpers plus a few accompaniment patterns
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src'))
from sm import *  # noqa: F401,F403
OUTC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def at(ch, t):
    return [c for c in ch if c[0] <= t + 1e-6][-1][1]
def arp(s, ch, steps, pat, d=1.2, v=64, low=50, lane='piano', acc=8):
    """broken chord: pat lists, per step, an index into the chord tones stacked upwards from low (root first)"""
    for b in range(s.bars):
        for i, k in enumerate(pat):
            t = b * s.num + i * steps
            if t >= s.L - 1e-6: break
            sym = at(ch, t); r = root(sym, low); vo = [x for x in voice(sym, r + 1)]
            tones = [r] + [x for x in vo if x != r]
            tones = tones + [x + 12 for x in tones] + [x + 24 for x in tones]
            s.n(lane, t, d, tones[k], v + (acc if i == 0 else 0) - (i % 2) * 4)
def roots(s, ch, pat, v=84, low=36, lane='bass'):
    """pat: [(beat in bar, length, 'r'|'5'|'8', chance)] for every bar; follows the chord at that beat"""
    for b in range(s.bars):
        for (x, d, k, c) in pat:
            t = b * s.num + x
            if t >= s.L - 1e-6: continue
            sym = at(ch, t); r = root(sym, low)
            p = r if k == 'r' else r + 12 if k == '8' else fifth(sym, low) if fifth(sym, low) < r + 9 else fifth(sym, low) - 12
            if p < low - 5: p += 12
            s.n(lane, t, d, p, v - (0 if x == 0 else 12), c=c)
