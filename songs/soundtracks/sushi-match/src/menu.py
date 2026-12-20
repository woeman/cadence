from sm import *
# Menu: "Fresh Today". A lounge bossa in B-flat at 116, the cosy waiting-room feel of a console's home menu:
# soft grand comping with a bossa push, a two-feel upright, brushes and shaker, and a bouncy vibes tune that the
# marimba picks up on the second pass. Fully original.
N = 4
def comp(s, ch, v=74, low=55, bars_=None):
    """bossa piano: a two-bar push pattern; the last hit of every second bar anticipates the next chord"""
    L = s.bars
    pat = [[(0, .8, 1.0), (1.5, .4, .85), (3, .7, .95)], [(.5, .7, .9), (2, 1.0, 1.0), (3.5, .45, .9)]]
    for b in range(L):
        for (t, d, k) in pat[b % 2]:
            at = b * N + t
            look = at + (.5 if t == 3.5 else 0)
            sym = [c for c in ch if c[0] <= look + 1e-6][-1][1]
            s.ch('piano', at, d, voice(sym, low, drop_root=True), int(v * k), c=(1 if k >= .95 else .85))
def bossabass(s, ch, v=92):
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        span = end - t
        r, f = root(sym, 34), fifth(sym, 29)
        if f < 31: f += 12
        if span >= 4:
            s.n('bass', t, 1.35, r, v); s.n('bass', t + 1.5, .45, f, v - 18)
            s.n('bass', t + 2, 1.35, f, v - 8); s.n('bass', t + 3.5, .45, r, v - 20, c=.8)
        else:
            s.n('bass', t, 1.35, r, v); s.n('bass', t + 1.5, .45, f, v - 18)
def kit(s, light=False):
    for b in range(s.bars):
        t = b * N
        s.h(t, 'br_kick', 84); s.h(t + 1.5, 'br_kick', 52, c=.8); s.h(t + 2, 'br_kick', 76); s.h(t + 3.5, 'br_kick', 50, c=.7)
        for x in ([0, 1.5, 3] if b % 2 == 0 else [1, 2.5]): s.h(t + x, 'br_rim', 74 if not light else 62)
        for e in range(8):
            s.h(t + e * .5, 'shaker', (62 if e % 2 else 40) - (10 if light else 0), c=(1 if e % 2 else .9))
        if not light and b % 4 == 0: s.h(t, 'triangle', 42)
S = []
A = Sec('A', 'Fresh today', 8, N)
chA = bars(['Bbmaj7', 'Bdim7', 'Cm7', 'F7', 'Bbmaj7', 'G7#5', ['Cm7', 'F7'], ['Bb6', 'F7']], N)
comp(A, chA); bossabass(A, chA); kit(A)
hook = [(None, .5), ('F5', .5), ('D5', .5), (None, .5), ('Bb4', .5), ('C5', .5), ('D5', 1)]
A.mel('lead', 0, hook + [(None, .5), ('Ab5', .5), ('F5', .5), ('D5', .5), ('B4', 1.5), ('C5', .5),
    ('Eb5', 1.5), ('D5', .5), ('C5', .5), ('Bb4', .5), ('G4', 1),
    ('A4', .5), ('C5', .5), ('F5', 1), ('Eb5', .5), ('D5', .5), ('C5', 1)] + hook +
    [(None, .5), ('G5', .5), ('Eb5', .5), ('B4', .5), ('F5', 1), ('Eb5', 1),
     ('Eb5', .5), ('G5', .5), ('F5', .5), ('Eb5', .5), ('D5', .5), ('C5', .5), ('A4', 1),
     ('Bb4', 1.5), (None, .5), ('F4', .5), ('A4', .5), ('C5', .5), ('Eb5', .5)], v=90, gap=.9)
A.h(31.5, 'woodblock', 58)
S.append(A)
B = Sec('B', 'Counter seat', 8, N)
chB = bars(['Ebmaj7', 'Ab7', 'Dm7', 'G7', 'Cm7', 'F7', ['Dm7', 'G7'], ['Cm7', 'F7']], N)
comp(B, chB, v=78); bossabass(B, chB); kit(B)
B.mel('lead', 0, [('G5', 1.5), ('F5', .5), ('D5', 1), ('Bb4', 1), ('C5', 1.5), ('Eb5', .5), ('Gb5', 1), ('F5', 1),
    ('F5', 1.5), ('E5', .5), ('D5', .5), ('C5', .5), ('A4', 1), ('B4', .5), ('D5', .5), ('F5', .5), ('A5', .5), ('G5', 2),
    ('Eb5', 1), ('G5', 1), ('Bb5', 1), ('A5', .5), ('G5', .5), ('A5', 1.5), ('G5', .5), ('F5', .5), ('Eb5', .5), ('C5', 1),
    ('D5', .5), ('F5', .5), ('A5', 1), ('G5', .5), ('F5', .5), ('D5', 1), ('Eb5', 1), ('D5', .5), ('C5', .5), ('A4', .5), ('C5', .5), ('Eb5', 1)], v=86, gap=.92)
B.h(0, 'triangle', 50); B.h(16, 'or_marktree', 40)
S.append(B)
C = Sec('C', 'Second helping', 8, N)
comp(C, chA, v=76, low=58); bossabass(C, chA); kit(C)
C.mel('lead', 0, [(None, .5), ('F5', .25), ('G5', .25), ('F5', .5), ('D5', .5), ('Bb4', .5), ('C5', .5), ('D5', 1),
    (None, .5), ('Ab5', .5), ('F5', .5), ('D5', .5), ('B4', 1.5), ('C5', .5),
    ('Eb5', .5), ('G5', .5), ('Eb5', .5), ('D5', .5), ('C5', .5), ('Bb4', .5), ('G4', 1),
    ('A4', .5), ('C5', .5), ('F5', .5), ('A5', .5), ('G5', .5), ('F5', .5), ('Eb5', 1),
    (None, .5), ('Bb5', .5), ('F5', .5), (None, .5), ('D5', .5), ('Eb5', .5), ('F5', 1),
    (None, .5), ('B5', .5), ('G5', .5), ('Eb5', .5), ('F5', 1), ('G5', 1),
    ('Eb5', .5), ('G5', .5), ('C6', .5), ('Bb5', .5), ('A5', .5), ('G5', .5), ('F5', .5), ('Eb5', .5),
    ('D5', 1.5), (None, .5), ('C5', .5), ('D5', .5), ('E5', .5), ('F5', .5)], v=96, gap=.9)
C.h(0, 'triangle', 50); C.h(31.5, 'woodblock', 62)
C.inst = {'lead': 'marimba'}
S.append(C)
D = Sec('D', 'Little bow', 4, N)
chD = bars(['Gm7', 'C7', 'Cm7', 'F7'], N)
bossabass(D, chD, v=86); kit(D, light=True)
# call and answer: vibes asks, piano answers with a tumbling chord
for b, sym in enumerate(['Gm7', 'C7']):
    tones = sorted(voice(sym, 60))[::-1] + [voice(sym, 60)[0] - 12 + 12 * 0]
    for i, p in enumerate(sorted(voice(sym, 62), reverse=True)): D.n('piano', b * N + 2 + i * .5, .45, p, 70 - i * 4)
D.ch('piano', 8, .8, voice('Cm7', 55, drop_root=True), 64); D.ch('piano', 9.5, .4, voice('Cm7', 55, drop_root=True), 54)
D.ch('piano', 11, .7, voice('Cm7', 55, drop_root=True), 60)
D.ch('piano', 12.5, .7, voice('F7', 55, drop_root=True), 60); D.ch('piano', 14, 1.2, voice('F7', 57, drop_root=True), 66)
D.mel('lead', 0, [(None, .5), ('D5', .5), ('F5', .5), ('G5', .5), (None, 2), (None, .5), ('E5', .5), ('G5', .5), ('Bb5', .5), (None, 2),
    ('Eb5', 1), ('D5', .5), ('C5', .5), ('Bb4', .5), ('G4', .5), ('Bb4', 1), ('A4', .5), ('C5', .5), ('Eb5', .5), ('G5', .5), ('A5', 1), (None, 1)], v=88, gap=.9)
D.h(3, 'woodblock', 66); D.h(7, 'woodblock', 70); D.h(15.5, 'or_marktree', 46)
S.append(D)
bad = sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA), (D, chD)])
print('clashes', bad)
S[3].vol = {'drums': .75}
song(OUT + '/menu-fresh-today.json', 'Sushi match: Fresh Today (menu)',
 'Menu music for the sushi board game: a cosy lounge bossa in B-flat at 116, the kind of tune that waits happily while you pick a level. '
 'Soft grand comping with a bossa push, an upright on a two-feel, brushes and shaker. The vibes tune bounces down a B-flat chord and '
 'tips through a diminished chord into C minor; the bridge drifts through E-flat and A-flat 7. On the second pass the marimba takes the '
 'tune higher, and a little call-and-answer tag between vibes and piano turns it round. Fully original.',
 116, 4, 4, {'piano': ('salgrand', 1.0), 'bass': ('acbass', .52), 'lead': ('vibsoft', .78)}, S, ['A', 'B', 'C', 'D'],
 feel=.4, fs='latin', rev=.32, swing=.56, spb=2, key={'r': 10, 'sc': 'major'},
 fx={'lead': {'rev': .38, 'pan': .18}, 'piano': {'rev': .3, 'pan': -.18}, 'bass': {'cmp': .25}, 'drums': {'rev': .22}})
