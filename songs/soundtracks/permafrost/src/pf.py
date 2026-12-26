# Helpers for the Permafrost soundtrack (built on ../../elsewhere/src/cad.py). Lengths in tunes are written in sixteenths.
#
# Each tune is "recorded" in two passes, because a Cadence song has three pitched tracks: <name>.json is the band (keys, bass, lead,
# drums) and stands on its own; overdubs/<name>.json is a second song of the same length (pads, sparkle, extra percussion).
import os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'elsewhere', 'src'))
from cad import P, Sec, song, r3  # noqa: E402
OUT = os.path.normpath(os.path.join(HERE, '..'))
NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
_d = Sec.dict
def _dict(s):
    o = _d(s)
    if getattr(s, 'inst', None): o['inst'] = dict(s.inst)
    return o
Sec.dict = _dict

class Ch:
    """a chord: name, bass root, the notes of its hand-made voicing, and the scale tones a line may lean on"""
    def __init__(c, name, root, voicing, fifth=7, seventh=None, avoid=()):
        c.name, c.root, c.v = name, P(root), [P(x) for x in voicing.split()]
        c.fifth, c.avoid = fifth, avoid
        c.sev = seventh if seventh is not None else (11 if 'maj' in name else 10)

class Tune:
    def __init__(t, slug, title, why, bpm, num, den=4, group=None, swing=.5, feel=.5, fs='soul', rev=.28, key=None, seed=5):
        t.slug, t.title, t.why, t.bpm, t.num, t.den, t.group = slug, title, why, bpm, num, den, group
        t.swing, t.feel, t.fs, t.rev, t.key = swing, feel, fs, rev, key
        t.secs, t.chords, t.rnd = [], {}, random.Random(seed)
        t.q = 4 if den == 4 else 2  # sixteenths in a beat
    def sec(t, id, name, chords):
        """chords: one entry a bar, a Ch or a list of (Ch, sixteenths)"""
        a, b = Sec(id, name, len(chords), t.num), Sec(id, name, len(chords), t.num)
        a.over = b; a.q = b.q = t.q; a.bar16 = t.num * t.q; ev = []
        for i, c in enumerate(chords):
            x = i * a.bar16
            for ch, ln in ([(c, a.bar16)] if isinstance(c, Ch) else c): ev.append((x, ln, ch)); x += ln
            assert x == (i + 1) * a.bar16, (t.slug, id, i)
        a.cs = ev; a.rnd = b.rnd = t.rnd; b.cs = ev; b.bar16 = a.bar16
        a.vol = {}; b.vol = {}; a.inst = {}; b.inst = {}
        t.secs.append(a); return a
    def write(t, lanes, over, order, fx=None, ofx=None, dv=.8, odv=.7, orev=None):
        k = dict(swing=t.swing, feel=t.feel, fs=t.fs, spb=4 if t.den == 4 else 2, key=t.key)
        if t.group: k['group'] = t.group
        for s in t.secs:  # the pure sub under the bass plays the same line in the overdubs
            if over['bass'][1]: s.over.notes['bass'] = [dict(n) for n in s.notes['bass']]
        song(os.path.join(OUT, t.slug + '.json'), t.title, t.why, t.bpm, t.num, t.den, lanes, t.secs, order, fx=fx or {}, drumVol=dv, rev=t.rev, **k)
        os.makedirs(os.path.join(OUT, 'overdubs'), exist_ok=True)
        song(os.path.join(OUT, 'overdubs', t.slug + '.json'), t.title + ' (overdubs)', 'Pads, sparkle and hand percussion for ' + t.title + '. Mixed under the main song.',
             t.bpm, t.num, t.den, over, [s.over for s in t.secs], order, fx=ofx or {}, drumVol=odv, rev=orev or t.rev, **k)

def line(s, lane, text, v=80, start=0, gap=.94, bars=True):
    """a melody: "A4:3 ~C5:1 r:4 | D5:16@90"  note:sixteenths, ~ glides in from the note before, r rests, @ loudness, ' short.
    | marks a bar line and is checked, so a slip in the count can't push the tune off the beat"""
    x = start; prev = None
    for tok in text.split():
        if tok == '|':
            assert (x - start) % s.bar16 == 0, (s.id, lane, 'bar line off at', x, 'near', prev); continue
        g = tok[0] == '~'; tok = tok.lstrip('~'); vv = v; short = False
        if '@' in tok: tok, vv = tok.split('@'); vv = int(vv)
        if tok[-1] == "'": tok, short = tok[:-1], True
        n, d = tok.split(':'); d = float(d); prev = tok
        if n != 'r':
            for p in n.split('+'):
                s.n(lane, x / s.q, d / s.q * (.45 if short else 1.0 if g else gap), p, vv + s.rnd.randint(-3, 3), **({'lg': 1} if g else {}))
        x += d
    assert x <= s.L * s.q + 1e-6, (s.id, lane, 'too long', x, s.L * s.q)
    return x

def hits(s, text, k, v=80, bars=None, c=None, o=None, ghost=.55):
    """a drum row for a bar: x hit, X accent, g ghost, o maybe (60%), . nothing; one character a sixteenth, repeated over the bars"""
    pats = text.split('/')
    for i, b in enumerate(bars if bars is not None else range(s.bars)):
        pt = pats[i % len(pats)].replace(' ', ''); assert len(pt) == s.bar16, (s.id, k, len(pt), s.bar16)
        for j, ch in enumerate(pt):
            if ch == '.': continue
            vv = {'x': v, 'X': v + 12, 'g': v * ghost, 'o': v * .75}[ch] + s.rnd.randint(-4, 4)
            s.h(b * s.num + j / s.q, k, vv, c=c if c else .6 if ch == 'o' else None, o=o)

def comp(s, pats, lane='piano', v=62, roll=0, bars=None, shift=0, d=.96):
    """chords in a rhythm: pats is a list of bar patterns [(sixteenth, length, loudness offset)...], taken in turn. A stab that comes
    within two sixteenths of the next chord already plays that chord (a push)"""
    for i, b in enumerate(bars if bars is not None else range(s.bars)):
        for st, ln, dv in pats[i % len(pats)]:
            x = b * s.bar16 + st
            look = x + (2 if st % 4 else 0)
            cur = [c for c in s.cs if c[0] <= look < c[0] + c[1]] or [s.cs[-1]]
            here = [c for c in s.cs if c[0] <= x < c[0] + c[1]][0]
            ch = cur[0] if cur[0][0] >= x or cur[0] is here else here
            end = ch[0] + ch[1] if ch[0] >= x else here[0] + here[1]
            if cur[0] is here: end = here[0] + here[1]
            ln2 = min(ln, end - x)
            if ln2 <= .5: continue
            for j, p in enumerate(ch[2].v): s.n(lane, (x + j * roll) / s.q, ln2 / s.q * d, p + shift, v + dv - (2 if 0 < j < len(ch[2].v) - 1 else 0) + s.rnd.randint(-3, 3))

def pad(s, lane='piano', v=52, notes=None, shift=0, bars=None):
    """held chords; notes picks voices out of each voicing (0 lowest)"""
    for x, ln, c in s.cs:
        if bars is not None and x // s.bar16 not in bars: continue
        vs = c.v if notes is None else [c.v[i] for i in notes if i < len(c.v)]
        for p in vs: s.n(lane, x / s.q, ln / s.q * .98, p + shift, v)

def bass(s, pats, v=84, lo=28, hi=44, lane='bass', bars=None, soft=True):
    """a bass line from rhythm cells: each bar pattern is [(sixteenth, length, what, loudness offset)...]. what: R root, 5, 7, O octave,
    3 third (from the voicing), a / b the note a half step below / above the next root, A / B a whole step, g a dead ghost note.
    soft (Will: deep and muffled, like house bass): no ghost notes, no octave pops, longer notes, even loudness"""
    for i, b in enumerate(bars if bars is not None else range(s.bars)):
        for st, ln, w, dv in pats[i % len(pats)]:
            if soft and w == 'g': continue
            if soft: ln, dv = ln * 1.12, dv * .5; w = 'R' if w == 'O' else w
            x = b * s.bar16 + st; hr = [c for c in s.cs if c[0] <= x < c[0] + c[1]][0]
            nx = next((c for c in s.cs if c[0] > x), s.cs[0])[2]; c = hr[2]
            r, nr = c.root, nx.root
            th = next(((p - r) % 12 for p in c.v if (p - r) % 12 in (3, 4, 5)), 7)
            p = {'R': r, '5': r + c.fifth, '7': r + c.sev, 'O': r + 12, '3': r + th, 'a': nr - 1, 'b': nr + 1, 'A': nr - 2, 'B': nr + 2, 'g': r, 'l': r + c.fifth - 12, 'S': r + 9}[w]
            while p > hi: p -= 12
            while p < lo: p += 12
            if w == 'g': s.n(lane, x / s.q, .1, p, v - 34, c=.75)
            else: s.n(lane, x / s.q, ln / s.q * .93, p, v + dv + s.rnd.randint(-3, 3))

def arp(s, lane, order, step=2, v=50, shift=12, d=1.6, bars=None, rest=0, c=None):
    """the voicing broken into single notes: order indexes into it (add 10 for an octave up)"""
    for b in (bars if bars is not None else range(s.bars)):
        k = 0
        for st in range(0, s.bar16, step):
            x = b * s.bar16 + st; ch = [q for q in s.cs if q[0] <= x < q[0] + q[1]][0][2]; i = order[k % len(order)]; k += 1
            if i is None: continue
            p = ch.v[(i % 10) % len(ch.v)] + 12 * (i // 10) + shift
            s.n(lane, x / s.q, d / s.q, p, v + s.rnd.randint(-6, 5) + (5 if st == 0 else 0), c=c)

def end_chord(s, bar, notes, lane='piano', v=58, roll=1.0, d=None):
    """the last chord, rolled slowly from the bottom and left to ring"""
    x = bar * s.bar16; L = d or (s.L * s.q - x)
    for j, p in enumerate(notes.split()): s.n(lane, (x + j * roll) / s.q, (L - j * roll) / s.q, p, v - j)

def levels(t, d):
    """the shape of the piece: {section: (keys, bass, lead, drums)}, times each track's own volume; the overdubs follow the keys and drums"""
    for s in t.secs:
        if s.id in d:
            k, b, l, r = d[s.id]; s.vol = {'piano': k, 'bass': b, 'lead': l, 'drums': r}; s.over.vol = {'piano': k, 'lead': l, 'drums': r}

def check(t, lanes=('lead',)):
    """clashes a listener would hear: long or on-the-beat tune notes a half step (or minor ninth) from a chord or bass note"""
    out = []
    for s in t.secs:
        for lane in lanes:
            for src in (s, s.over):
                for n in src.notes[lane]:
                    x = n['t'] * s.q; c = [q for q in s.cs if q[0] <= x + 1e-6 < q[0] + q[1]][0][2]
                    if n['d'] * s.q < 2 and x % 4: continue
                    pcs = {p % 12 for p in c.v} | {c.root % 12}
                    if n['p'] % 12 in pcs: continue
                    near = [q for q in pcs if (n['p'] - q) % 12 == 1]
                    if near: out.append(f"{s.id}{'+' if src is not s else ''} bar {int(x // s.bar16) + 1} at {x % s.bar16:g}: {NAMES[n['p'] % 12]} over {c.name} (rubs {NAMES[near[0]]}, {n['d'] * s.q:g} long)")
    return out
