from sm import *
# Board loop: "Chop Chop Shuffle". The play music, F major at 126. Its hook starts every bar with a "chop chop"
# sixteenth pair (a woodblock doubles it, like a knife on the board). Four sections, each with its own colour:
# A xylophone over a bouncing marimba; B clarinet over a strummed ukulele; C the hook again with trumpet stabs and
# claps (the rush); D a silly tuba break where pizzicato strings ask and temple blocks answer.
N = 4
def bounce(s, ch, v=72, low=60):
    """marimba: a low tone on the beat, a dyad on the off-beat"""
    for b in range(s.bars):
        for e in range(8):
            t = b * N + e * .5
            sym = [c for c in ch if c[0] <= t + 1e-6][-1][1]
            vo = voice(sym, low)
            if e % 2 == 0: s.n('piano', t, .45, vo[0] if e % 4 == 0 else vo[1] - 12 if vo[1] - 12 >= 53 else vo[0], v + (6 if e == 0 else 0))
            else: s.ch('piano', t, .4, vo[1:3] if len(vo) > 2 else vo, v - 12, c=(1 if e != 7 else .8))
def strum(s, ch, v=74, low=60):
    pat = [(0, 'd', 1.0), (1, 'd', .8), (1.5, 'u', .7), (2.5, 'u', .75), (3, 'd', .9), (3.5, 'u', .7)]
    for b in range(s.bars):
        for (x, dr, k) in pat:
            t = b * N + x
            sym = [c for c in ch if c[0] <= t + 1e-6][-1][1]
            vo = voice(sym, low)[:4]
            if dr == 'u': vo = vo[::-1]
            for i, p in enumerate(vo): s.n('piano', t + i * .02, .55 if dr == 'd' else .4, p, int(v * k) - i * 3, c=(1 if x != 2.5 else .75))
def stabs(s, ch, v=88, low=60):
    for b in range(s.bars):
        for x, k, c in [(1, 1, 1), (3, 1, 1), (3.5, .7, .55), (.5, .65, .3)]:
            t = b * N + x
            sym = [c2 for c2 in ch if c2[0] <= t + 1e-6][-1][1]
            s.ch('piano', t, .3, voice(sym, low, drop_root=True)[:3], int(v * k), c=c)
def pizzbass(s, ch, v=96, lane='bass'):
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        r = root(sym, 33)
        s.n(lane, t, .6, r, v)
        if end - t >= 4:
            s.n(lane, t + 2, .6, fifth(sym, 31) if fifth(sym, 31) < r + 12 else fifth(sym, 31) - 12, v - 10)
            s.n(lane, t + 3, .3, r + 12, v - 26, c=.5)
        nxt = root(ch[i + 1][1], 33) if i + 1 < len(ch) else root(ch[0][1], 33)
        if end - t >= 4: s.n(lane, end - .5, .4, nxt - 1 if (nxt - r) % 12 in (5, 7, 2) else nxt + 1, v - 22, c=.65)
def oompah(s, ch, v=98):
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        s.n('bass', t, .9, root(sym, 34), v)
        if end - t >= 4: s.n('bass', t + 2, .9, fifth(sym, 29) + (12 if fifth(sym, 29) < 33 else 0), v - 12)
        for x in ([1, 3] if end - t >= 4 else [1]):
            s.ch('piano', t + x, .35, voice(sym, 62)[:3], 70)
def drums(s, kind):
    for b in range(s.bars):
        t = b * N
        if kind == 'calm':
            s.h(t, 'rm_kick', 92); s.h(t + 2, 'rm_kick', 80); s.h(t + 2.75, 'rm_kick', 56, c=.4)
            s.h(t + 1, 'rm_xstick', 70); s.h(t + 3, 'rm_xstick', 74)
            for e in range(8): s.h(t + e * .5, 'shaker', 60 if e % 2 else 42)
        if kind == 'strum':
            s.h(t, 'rm_kick', 92); s.h(t + 2, 'rm_kick', 82); s.h(t + 1.5, 'rm_kick', 50, c=.5)
            s.h(t + 1, 'rm_xstick', 64); s.h(t + 3, 'clap2', 70); s.h(t + 1, 'tamb', 56); s.h(t + 3, 'tamb', 62)
            for e in range(8): s.h(t + e * .5, 'shaker', 58 if e % 2 else 40)
        if kind == 'rush':
            s.h(t, 'rm_kick', 100); s.h(t + 1.5, 'rm_kick', 70); s.h(t + 2, 'rm_kick', 92); s.h(t + 3.75, 'rm_kick', 54, c=.5)
            s.h(t + 1, 'rm_snare', 92); s.h(t + 3, 'rm_snare', 96); s.h(t + 1, 'clap', 72); s.h(t + 3, 'clap', 76)
            for e in range(8): s.h(t + e * .5, 'rm_ohh' if e % 2 else 'rm_chh', 52 if e % 2 else 58)
            for e in range(16): s.h(t + e * .25, 'tamb', 44 if e % 2 else 30, c=(1 if e % 4 == 2 else .7))
            if b == 0: s.h(t, 'rm_crash', 88)
        if kind == 'tuba':
            s.h(t, 'rm_kick', 80); s.h(t + 2, 'rm_kick', 72)
            for e in range(8): s.h(t + e * .5, 'rm_chh', 46 if e % 2 else 34)
def chops(s, bars_):
    for b in bars_: s.h(b * N, 'woodblock', 60); s.h(b * N + .25, 'woodblock', 48)
S = []
chA = bars(['F', 'Dm', 'Bbmaj7', 'C7', 'F', 'A7', ['Dm', 'G7'], 'C7'], N)
h1 = [('F5', .25), ('F5', .25), (None, .5), ('A5', .5), ('C6', .5), (None, .5), ('A5', .5), ('G5', .5), ('F5', .5)]
h2 = [('D5', .25), ('D5', .25), (None, .5), ('F5', .5), ('A5', .5), (None, .5), ('G5', .5), ('F5', .5), ('E5', .5)]
h3 = [('Bb5', .25), ('Bb5', .25), (None, .5), ('A5', .5), ('G5', .5), ('F5', .5), ('D5', .5), (None, .5), ('F5', .5)]
h4 = [('G5', .25), ('G5', .25), (None, .5), ('E5', .5), ('G5', .5), ('Bb5', 1), ('A5', .5), ('G5', .5)]
h6 = [('C#6', .25), ('C#6', .25), (None, .5), ('A5', .5), ('E5', .5), (None, .5), ('G5', .5), ('E5', .5), ('C#5', .5)]
h7 = [('D5', .5), ('F5', .5), ('A5', .5), ('D6', .5), ('B5', .5), ('G5', .5), ('F5', .5), ('D5', .5)]
h8 = [('E5', .25), ('E5', .25), (None, .5), ('G5', .5), ('C6', .5), ('Bb5', .5), ('G5', .5), ('E5', .5), ('C5', .5)]
A = Sec('A', 'Calm board', 8, N)
bounce(A, chA); pizzbass(A, chA); drums(A, 'calm'); chops(A, [0, 1, 2, 3, 4, 5, 7])
A.mel('lead', 0, h1 + h2 + h3 + h4 + h1 + h6 + h7 + h8, v=92, gap=.85)
S.append(A)
B = Sec('B', 'Fresh catch', 8, N)
chB = bars(['Bb', 'C', 'Am7', 'Dm7', 'Gm7', 'C7', ['Am7', 'D7'], ['Gm7', 'C7']], N)
strum(B, chB); pizzbass(B, chB, v=92); drums(B, 'strum')
B.mel('lead', 0, [('D5', 1.5), ('C5', .5), ('Bb4', 1), ('F5', 1), ('E5', 1.5), ('D5', .5), ('C5', 1), ('G5', 1),
    ('A5', 1.5), ('G5', .5), ('E5', 1), ('C5', 1), ('F5', 1.5), ('E5', .5), ('D5', 2),
    ('D5', .5), ('F5', .5), ('Bb5', 1), ('A5', .5), ('G5', .5), ('F5', 1), ('E5', 1.5), ('G5', .5), ('Bb5', 1), ('A5', 1),
    ('C6', 1), ('A5', 1), ('F#5', 1), ('A5', 1), ('G5', 1), ('F5', 1), ('E5', 1), ('C5', 1)], v=84, gap=.97)
B.inst = {'piano': 'ukulele', 'lead': 'clarinet'}
S.append(B)
C = Sec('C', 'Combo rush', 8, N)
stabs(C, chA); pizzbass(C, chA, v=100); drums(C, 'rush'); chops(C, [0, 1, 2, 3, 4, 5, 7])
C.mel('lead', 0, h1 + h2 + h3 + h4 + [('C6', .25), ('C6', .25), (None, .5), ('A5', .5), ('F5', .5), ('C6', .5), ('D6', .5), ('C6', .5), ('A5', .5)] +
    [('C#6', .25), ('C#6', .25), (None, .5), ('E6', .5), ('C#6', .5), ('A5', .5), ('G5', .5), ('E5', .5), ('C#5', .5)] +
    [('F5', .5), ('A5', .5), ('D6', .5), ('C6', .5), ('B5', .5), ('D6', .5), ('G5', .5), ('F5', .5)] +
    [('E5', .25), ('G5', .25), ('C6', .25), ('E6', .25), (None, .5), ('Bb5', .25), ('Bb5', .25), (None, .5), ('G5', .5), ('E5', .5), ('C5', .5)], v=100, gap=.85)
C.inst = {'piano': 'trpstab'}
S.append(C)
D = Sec('D', 'Tuba time', 8, N)
chD = bars(['Bb', 'F', 'Gm7', 'C7', 'Bb', 'F', ['Gm7', 'C7'], ['F', 'C7']], N)
oompah(D, chD); drums(D, 'tuba')
D.mel('lead', 0, [('D5', .5), ('F5', .5), ('Bb5', .5), (None, 2.5), ('C5', .5), ('F5', .5), ('A5', .5), (None, 2.5),
    ('Bb4', .5), ('D5', .5), ('G5', .5), ('F5', .5), ('D5', .5), ('Bb4', .5), ('G4', 1), ('E5', .5), ('G5', .5), ('Bb5', .5), (None, 2.5),
    ('F5', .5), ('D5', .5), ('Bb4', .5), (None, 2.5), ('A5', .5), ('F5', .5), ('C5', .5), (None, 2.5),
    ('Bb4', .5), ('D5', .5), ('G5', .5), ('Bb5', .5), ('G5', .5), ('E5', .5), ('C5', .5), ('E5', .5),
    ('F5', 1), ('C5', .5), ('A4', .5), ('G4', .5), ('Bb4', .5), ('C5', .5), ('E5', .5)], v=96, gap=.6)
for b in (0, 1, 3, 4, 5):  # the temple blocks answer
    t = b * N
    for i, (x, k) in enumerate([(2, 'or_temple3'), (2.5, 'or_temple2'), (3, 'or_temple4'), (3.5, 'or_temple1')]):
        if b in (3,) and i == 3: k = 'or_temple5'
        D.h(t + x, k, 78 - i * 3, c=(1 if i < 3 else .7))
D.h(31.5, 'woodblock', 64)
D.inst = {'bass': 'tuba', 'lead': 'pizz'}
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA), (D, chD)]))
B.vol = {'piano': 1.05, 'lead': 1.6}
C.vol = {'lead': 1.1, 'drums': 1.1}
D.vol = {'lead': 1.45, 'bass': 1.05, 'piano': 1.1}
song(OUT + '/board-chop-chop.json', 'Sushi match: Chop Chop Shuffle (board loop)',
 'The play music for the sushi board, F major at 126. Every bar of the hook starts with a "chop chop" sixteenth pair, doubled by a woodblock '
 'like a knife on a chopping board, then bounces up the chord. A: xylophone over a marimba that bounces a low note on the beat and a dyad on '
 'the off-beat. B: a clarinet sings over a strummed ukulele. C, the rush: the hook again, higher at the end, with trumpet stabs, claps and '
 'tambourine. D: a silly break where a tuba oom-pahs, pizzicato strings ask a question and temple blocks answer. Export A,B as the calm loop '
 'and C,D as the rush loop; they share tempo and key so the game can switch on any bar. Fully original.',
 126, 4, 4, {'piano': ('marimba', .6), 'bass': ('dbpizz', .7), 'lead': ('xylo', .82)}, S, ['A', 'B', 'C', 'D'],
 feel=.3, fs='straight', rev=.28, swing=.53, spb=4, key={'r': 5, 'sc': 'major'},
 fx={'lead': {'rev': .3, 'pan': .15}, 'piano': {'rev': .25, 'pan': -.2}, 'bass': {'cmp': .3}, 'drums': {'rev': .2}})
