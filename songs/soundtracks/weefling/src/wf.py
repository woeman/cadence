# Helpers for the Weefling cues (cosy underwater). They reuse the Minuit helpers (jz.py) for chords and melodies.
import os, sys
HERE_W = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE_W, '..', '..', 'minuit', 'src'))
from jz import *  # noqa: F401,F403
OUT = os.path.normpath(os.path.join(HERE_W, '..'))

def harp_waltz(s, ch, v=56, low=41, lane='piano', c=1):
    """a harp rolling up the chord in eighths across each 3/4 bar and ringing"""
    for b in range(s.bars):
        t = b * s.num; sym = at(ch, t); r, iv = chord(sym)
        pcs = [(r + x) % 12 for x in iv[:4]]
        notes = [root(sym, low)]
        while len(notes) < 2 * s.num:
            p = notes[-1] + 1
            while p % 12 not in pcs or p - notes[-1] < 3: p += 1
            notes.append(p)
        for i, p in enumerate(notes):
            s.n(lane, t + i * .5, s.num - i * .5 + .2, p, v - i * 2 + (4 if i == 0 else 0), c=(1 if i < 2 else c))

def arp16(s, ch, v=60, low=55, lane='piano', pat=(0, 2, 1, 3, 2, 1, 3, 2), step=.5, d=.45, c=1):
    """a plucked pattern over each chord's tones (index into a close voicing), one note per step"""
    for b in range(s.bars):
        for k in range(int(s.num / step)):
            t = b * s.num + k * step
            vo = voice(at(ch, t), low)[:4]
            i = pat[k % len(pat)] % len(vo)
            acc = 6 if (k * step) % 2 == 0 else (2 if (k * step) % 1 == 0 else -4)
            s.n(lane, t, d, vo[i], v + acc + rnd.randint(-3, 2), c=(1 if (k * step) % 1 == 0 else c))
