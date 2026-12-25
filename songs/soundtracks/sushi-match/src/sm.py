# shared helpers for the sushi match-three cues (built on the Elsewhere cad.py helpers)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'elsewhere', 'src'))
from cad import *  # noqa: F401,F403  Sec, song, P, mel, fit
OUT = os.path.normpath(os.path.join(HERE, '..'))

Q = {  # chord qualities as semitones above the root
    'maj': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10],
    '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], 'dim7': [0, 3, 6, 9], 'm7b5': [0, 3, 6, 10], '7#5': [0, 4, 8, 10],
    '9': [0, 4, 7, 10, 14], 'maj9': [0, 4, 7, 11, 14], 'm9': [0, 3, 7, 10, 14], '69': [0, 4, 7, 9, 14],
    'sus4': [0, 5, 7], '7sus4': [0, 5, 7, 10], '7b9': [0, 4, 7, 10, 13], 'add9': [0, 4, 7, 14], 'aug': [0, 4, 8],
}
def chord(sym):
    """'Bbmaj7' -> (root pitch class, intervals)"""
    import re
    m = re.match(r'^([A-G][b#]?)(.*)$', sym)
    r = P(m.group(1) + '4') % 12
    return r, Q[m.group(2) or 'maj']
def voice(sym, low=55, top=None, drop_root=False):
    """close voicing of the chord at or above `low`; drop_root leaves the root to the bass"""
    r, iv = chord(sym)
    pcs = [(r + i) % 12 for i in iv]
    if drop_root and len(pcs) > 3: pcs = pcs[1:]
    out = []
    for pc in pcs:
        p = low + ((pc - low) % 12)
        out.append(p)
    out.sort()
    if top is not None:
        out = [p - 12 if p > top else p for p in out]; out.sort()
    return out
def root(sym, low=36):
    r, _ = chord(sym)
    return low + ((r - low) % 12)
def fifth(sym, low=36):
    r, iv = chord(sym)
    f = (r + (iv[2] if len(iv) > 2 else 7)) % 12
    return low + ((f - low) % 12)
def tone(sym, i, low=36):
    """chord tone i (0 root, 1 third, 2 fifth, 3 seventh) at or above low"""
    r, iv = chord(sym)
    pc = (r + iv[min(i, len(iv) - 1)]) % 12
    return low + ((pc - low) % 12)
def check(sec, chords, lane='lead', ok_tensions=(2, 9), strict=False):
    """flag lead notes that clash: chords is a list of (start beat, symbol). Prints notes on strong beats (or long ones)
    that are neither chord tones nor the 9th/13th"""
    names = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']
    bad = 0
    for n in sec.notes[lane]:
        t = n['t']; sym = [c for c in chords if c[0] <= t + 1e-6][-1][1]
        r, iv = chord(sym); rel = (n['p'] - r) % 12
        strong = abs(t - round(t)) < 1e-6 or n['d'] >= .75
        if rel in [i % 12 for i in iv] or rel in ok_tensions: continue
        if strong or strict:
            bad += 1; print('   clash', sec.id, 'bar', int(t // sec.num) + 1, 'beat', round(t % sec.num + 1, 2), names[n['p'] % 12], 'over', sym)
    return bad
def bars(chordlist, num):
    """['F','Dm',['Gm7','C7'],...] one entry per bar (a list splits the bar evenly) -> [(beat, sym)]"""
    out = []
    for b, c in enumerate(chordlist):
        cs = c if isinstance(c, list) else [c]
        for i, s in enumerate(cs): out.append((b * num + i * num / len(cs), s))
    return out
_d = Sec.dict
def _dict(s):
    o = _d(s)
    if getattr(s, 'inst', None): o['inst'] = dict(s.inst)  # this section's own instruments
    return o
Sec.dict = _dict
def lowcheck(path, slack=3):
    """warn about notes more than `slack` semitones below an instrument's lowest sample (they get stretched and dull)"""
    import json, re
    js = open(os.path.join(HERE, '..', '..', '..', '..', 'sounds.js')).read()
    low = {m.group(1): int(m.group(2)) for m in re.finditer(r'^\s*"?([a-z0-9_]+)"?:\s*\[\[(\d+)', js, re.M)}
    alias = {m.group(1): m.group(2) for m in re.finditer(r"^\s*([a-z0-9_]+):\{n:'[^']*'.*?\bs:'([a-z0-9_]+)'", js, re.M)}
    o = json.load(open(path)); bad = 0
    for sec in o['sec']:
        for lane, notes in sec['notes'].items():
            inst = (sec.get('inst') or {}).get(lane, o['lanes'][lane]['inst'])
            lo = low.get(alias.get(inst, inst))
            if lo is None or not notes: continue
            mn = min(n['p'] for n in notes)
            if mn < lo - slack: bad += 1; print('   low', os.path.basename(path), sec['id'], lane, inst, 'lowest note', mn, 'lowest sample', lo)
    return bad
