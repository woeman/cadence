# Jazz helpers for the Minuit cues (French noir swing). Built on the sushi-match helpers (sm.py), which build on
# the Elsewhere ones (cad.py). Times are in beats; swung eighths are written on the triplet grid (2/3 + 1/3).
import os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'sushi-match', 'src'))
from sm import *  # noqa: F401,F403  Sec, song, P, mel, voice, root, chord, check, bars, Q
HERE = os.path.dirname(os.path.abspath(__file__))  # sm's own HERE came in with the import
OUT = os.path.normpath(os.path.join(HERE, '..'))
Q.update({'mM7': [0, 3, 7, 11], 'm69': [0, 3, 7, 9, 14], '7#9': [0, 4, 7, 10, 15], '7b13': [0, 4, 7, 10, 20],
          'maj7#11': [0, 4, 7, 11, 18], '13': [0, 4, 7, 10, 21], 'm11': [0, 3, 7, 10, 17], 'dim': [0, 3, 6]})
T = 2 / 3  # the long half of a swung eighth pair
rnd = random.Random(7)

def at(ch, t):
    """the chord symbol sounding at beat t"""
    return [c for c in ch if c[0] <= t + 1e-6][-1][1]

def m3(s, lane, t, seq, v=90, gap=.95, **kw):
    """melody on the triplet grid: seq of (pitch|None, thirds-of-a-beat[, vel]). (p,2),(p,1) is a swung eighth pair"""
    return s.mel(lane, t, [(it[0], it[1] / 3) + tuple(it[2:]) for it in seq], v=v, gap=gap, **kw)

# ---------- drums ----------
def ride(s, kit='rm', v=74, hat=True, feather=True, bars_=None, skip=.92, bell=None, num=None, groups=None, dbl=False):
    """swing ride everywhere: "ding, ding-da ding, ding-da". 2 and 4 lean harder, the skip note is soft and now and
    then left out, so each pass is a little different. num 3 is a jazz waltz (1, 2 2a, 3), 5 is 3+2 or 2+3 (groups).
    dbl: a run of swung eighths on every beat (for a chase). Hat foot on 2 and 4 (in 3/4 on 2, in 5/4 on the groups' 2s)."""
    n = num or s.num
    for b in (bars_ if bars_ is not None else range(s.bars)):
        t0 = b * n
        if n == 3: hits = [(0, 0), (1, 1), (1 + T, 2), (2, 1)]
        elif n == 5 and groups == (2, 3): hits = [(0, 0), (1, 1), (1 + T, 2), (2, 0), (3, 1), (3 + T, 2), (4, 1)]
        elif n == 5: hits = [(0, 0), (1, 1), (1 + T, 2), (2, 1), (3, 0), (4, 1), (4 + T, 2)]
        else: hits = [(i, 0 if i % 2 == 0 else 1) for i in range(n)] + [(i + T, 2) for i in range(1, n, 2)]
        if dbl: hits = [(i, 0 if i % 2 == 0 else 1) for i in range(n)] + [(i + T, 2) for i in range(n)]
        for x, kind in sorted(hits):
            vv = v - 6 if kind == 0 else v if kind == 1 else v - 22
            s.h(t0 + x, (bell if bell and kind == 1 and b % 2 == 1 and x == 1 else kit + '_ride'), vv + rnd.randint(-4, 3),
                c=(skip if kind == 2 else 1))
        # now and then a triplet on the ride across a beat, the way a drummer "talks" on it
        if rnd.random() < .22 and not dbl:
            x = rnd.choice([i for i in range(n) if not any(abs(h[0] - (i + 1 / 3)) < .01 for h in hits)])
            s.h(t0 + x + 1 / 3, kit + '_ride', v - 26, c=.6)
        if hat:
            for x in ([1] if n == 3 else [1, 3] if n == 4 else [2, 4] if (n == 5 and groups != (2, 3)) else [1, 3] if n == 5 else range(1, n, 2)):
                s.h(t0 + x, kit + '_pedal', 66 + rnd.randint(-5, 4))
        if feather:
            for x in range(n): s.h(t0 + x, kit + '_kick', 30 if x % 2 == 0 else 24, c=.9)

def comp_snare(s, kit='rm', v=40, density=.35, bars_=None):
    """soft snare chatter on the triplet "a"s and a ghost or two, never on a beat the soloist leans on"""
    for b in (bars_ if bars_ is not None else range(s.bars)):
        t0 = b * s.num
        for i in range(s.num):
            if rnd.random() < density:
                s.h(t0 + i + T, kit + '_snare', v + rnd.randint(-8, 6), c=.75)
            if rnd.random() < density * .4:
                s.h(t0 + i + 1 / 3, kit + '_snare', v - 14, c=.5)

def brushes(s, v=58, bars_=None, kit='br'):
    """brush taps on 2 and 4 with a swung pickup (no swirls: long swirl samples smear on a grid)"""
    for b in (bars_ if bars_ is not None else range(s.bars)):
        t0 = b * s.num
        for x in range(1, s.num, 2):
            s.h(t0 + x, kit + '_snare', v + rnd.randint(-5, 4))
            s.h(t0 + x - 1 / 3, kit + '_snare', v - 22, c=.7)

def fill(s, bar, kit='rm', v=70, kind='trip'):
    """a fill in the last two beats of a bar: snare triplets into a crash on the next downbeat"""
    t0 = bar * s.num + s.num - 2
    if kind == 'trip':
        for i in range(6): s.h(t0 + i / 3, kit + '_snare', v - 20 + i * 5)
    elif kind == 'toms':
        for i, k in enumerate(['snare', 'snare', 'tomhi', 'tomhi', 'tomlo', 'tomlo']):
            s.h(t0 + i / 3, kit + '_' + k, v - 10 + i * 3)
    elif kind == 'kick':  # a "bomb": kick on the a of 4
        s.h(t0 + 1 + T, kit + '_kick', v); s.h(t0 + 1 + T, kit + '_snare', v - 20)

# ---------- bass ----------
def _near(target_pc, prev, lo=28, hi=52):
    best = None
    for p in range(lo, hi + 1):
        if p % 12 == target_pc % 12 and (best is None or abs(p - prev) < abs(best - prev)): best = p
    return best

def walk(s, ch, v=92, lane='bass', lo=31, hi=50, start=None, two=None, c_last=1, dbl=False, d=.82):
    """a walking line: each chord's root on its first beat, chord tones and scale steps through it, and a chromatic
    or scale-step approach into the next chord. two: list of bar numbers played in "two" (half notes)."""
    prev = start or root(ch[0][1], 36)
    two = set(two or [])
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        nsym = ch[i + 1][1] if i + 1 < len(ch) else ch[0][1]
        r, iv = chord(sym)
        nr = chord(nsym)[0]
        beats = int(round(end - t))
        bar = int(t // s.num)
        p0 = _near(r, prev, lo, hi)
        # the next root, as near as possible; land on it from a half step above or below
        np_ = _near(nr, p0, lo, hi)
        if bar in two:
            s.n(lane, t, 1.85, p0, v)
            if beats >= 4:
                f = _near((r + iv[2]) % 12, p0, lo, hi)
                s.n(lane, t + 2, 1.4, f, v - 8)
                s.n(lane, t + 3 + T, .3, np_ + (1 if rnd.random() < .5 else -1), v - 26, c=.7)
            prev = p0; continue
        line = [p0]
        tones = [(r + x) % 12 for x in iv[:4]]
        cur = p0
        for k in range(1, beats):
            if k == beats - 1:
                appr = np_ + (1 if (np_ - cur) < 0 else -1) if rnd.random() < .7 else np_ + (2 if np_ < cur else -2)
                line.append(appr); cur = appr; continue
            # step toward a chord tone in the direction of the next root
            direction = 1 if np_ > cur else -1
            if cur >= hi - 2: direction = -1
            if cur <= lo + 2: direction = 1
            cands = [p for p in range(cur + direction, cur + direction * 6, direction) if p % 12 in tones]
            nxt = cands[0] if cands else cur + direction * 2
            line.append(nxt); cur = nxt
        for k, p in enumerate(line):
            vv = v - (0 if k == 0 else 6 if k % 2 == 0 else 3)
            s.n(lane, t + k, d, p, vv + rnd.randint(-4, 3), c=(c_last if k == len(line) - 1 else 1))
            if dbl and k < len(line) - 1 and rnd.random() < .3:  # a swung ghost note between beats
                s.n(lane, t + k + T, .25, p + (-1 if rnd.random() < .5 else 2), vv - 26, c=.6)
        prev = cur

# ---------- comping ----------
def shell(sym, low=52):
    """rootless shell: 3rd, 7th (or 6th) and a colour note, kept between low and low+12"""
    r, iv = chord(sym)
    pcs = [(r + iv[1]) % 12, (r + iv[3 if len(iv) > 3 else 2]) % 12]
    if len(iv) > 4: pcs.append((r + iv[4]) % 12)
    else: pcs.append((r + (14 if iv[1] == 4 else 14)) % 12)
    out = sorted(low + ((pc - low) % 12) for pc in pcs)
    return out

def comp(s, ch, v=62, low=52, lane='piano', style='charleston', d=.45):
    """jazz comping. charleston: on 1 and the a of 2; sparse: a few swung stabs a bar, different every bar"""
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        vo = shell(sym, low)
        if style == 'charleston':
            s.ch(lane, t, d, vo, v);
            if end - t >= 3: s.ch(lane, t + 1 + T, d * .6, vo, v - 8, c=.85)
        elif style == 'sparse':
            spots = [x for x in [0, T, 1 + T, 2, 2 + T, 3 + T] if t + x < end - .05]
            for x in rnd.sample(spots, min(len(spots), 2 if end - t >= 3 else 1)):
                s.ch(lane, t + x, .35 if x % 1 else d, vo, v - (8 if x % 1 else 0))
        elif style == 'hold':
            s.ch(lane, t, (end - t) * .97, vo, v)

def pompe(s, ch, v=70, low=50, lane='piano'):
    """la pompe, the hot-club rhythm guitar: a short chord on every beat, 2 and 4 harder and a hair longer,
    with a quick upstroke ghost just before them"""
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        vo = voice(sym, low)[:4]
        k = 0
        x = t
        while x < end - 1e-6:
            beat = int(round(x)) % s.num
            hard = beat % 2 == 1
            for j, p in enumerate(vo):
                s.n(lane, x + j * .012, .32 if hard else .2, p, (v if hard else v - 14) - j * 2)
            if hard: s.n(lane, x - 1 / 3, .1, vo[-1], v - 38, c=.7)
            x += 1; k += 1

def waltz_pah(s, ch, v=60, low=55, lane='piano', d=.6):
    """the musette waltz's "pah pah": a chord on beats 2 and 3 of each bar"""
    for b in range(s.bars):
        for x in (1, 2):
            t = b * 3 + x
            vo = voice(at(ch, t), low)[:4]
            s.ch(lane, t, d, vo, v - (6 if x == 2 else 0))

def hot_solo(s, ch, lane='lead', lo=67, hi=91, v=88, start=0, end=None, seed=3):
    """a hot-club solo: eighth-note-triplet arpeggios up and down the chord, a chromatic lean into each chord change,
    phrases of six beats with a breath of two"""
    r_ = random.Random(seed)
    end = end if end is not None else s.L
    t = start; cur = (lo + hi) // 2; up = True; phrase = 0
    while t < end - 1e-6:
        if phrase >= 6:
            t += 2 if t + 2 <= end else end - t; phrase = 0; up = not up; continue
        sym = at(ch, t); r, iv = chord(sym)
        pcs = sorted(set((r + x) % 12 for x in iv[:4]))
        for k in range(3):  # three triplet eighths in this beat
            tt = t + k / 3
            if tt >= end - 1e-6: break
            nxt_change = any(abs(c[0] - (t + 1)) < 1e-6 for c in ch)
            if k == 2 and nxt_change and r_.random() < .6:
                nr = chord(at(ch, t + 1))[0]
                target = min((p for p in range(lo, hi + 1) if p % 12 == nr), key=lambda p: abs(p - cur))
                p = target + (1 if up else -1)
            else:
                step = 1 if up else -1
                p = cur + step
                while p % 12 not in pcs: p += step
            if p > hi: up = False; p = cur - 1; 
            if p < lo: up = True; p = cur + 1
            while p % 12 not in pcs and not (k == 2): p += (1 if up else -1)
            s.n(lane, tt, .3, p, v + (8 if k == 0 else 0) - r_.randint(0, 8))
            cur = p
        if r_.random() < .25: up = not up
        t += 1; phrase += 1
