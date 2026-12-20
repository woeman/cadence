from sm import *
# Cutscene: "Into the Cool Room". The chef tiptoes into the walk-in fridge for more fruit and veg. 7/8 (2+2+3) at 220
# eighths, D minor: tiptoe pizzicato, a sneaky bassoon creeping down chromatically, temple-block footsteps, frosty celesta,
# then a quick grab-and-go on motor vibes with jingle bells, and a shiver of tremolo strings before it loops.
N = 7
def tiptoe(s, ch, v=80, low=55, light=1.0):
    pat = [(0, 0, 1.0), (1, 2, .7), (2, 1, .9), (3, 2, .7), (4, 0, .95), (5, 1, .7), (6, 2, .78)]
    for b in range(s.bars):
        t0 = b * N
        sym = [c for c in ch if c[0] <= t0 + 1e-6][-1][1]
        vo = voice(sym, low)
        for x, i, k in pat: s.n('piano', t0 + x, .4, vo[min(i, len(vo) - 1)] + (12 if x == 6 else 0), int(v * k * light), c=(1 if k > .75 else .9))
def sneak(s, line, v=88):
    """bassoon: a short note on each 2-group, two on the 3-group (the second leans into the next bar)"""
    for b, (p, nxt) in enumerate(line):
        t0 = b * N
        s.n('bass', t0, .7, p, v); s.n('bass', t0 + 2, .6, p, v - 16, c=.85)
        s.n('bass', t0 + 4, .55, P(p) + 7, v - 8); s.n('bass', t0 + 5.5, .45, nxt, v - 14, c=.9)
def steps(s, v=60):
    for b in range(s.bars):
        t0 = b * N
        s.h(t0, 'or_temple4', v + 6); s.h(t0 + 2, 'or_temple3', v); s.h(t0 + 4, 'or_temple4', v + 2); s.h(t0 + 5.5, 'or_temple2', v - 14, c=.6)
S = []
A = Sec('A', 'Tiptoe in', 8, N)
chA = bars(['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Dm', 'Bbmaj7', 'A7'], N)
tiptoe(A, chA, light=.9)
sneak(A, [('D3', 'C#3'), ('C#3', 'C3'), ('C3', 'B2'), ('A2', 'A2'), ('D3', 'C#3'), ('C#3', 'C3'), ('Bb2', 'A2'), ('A2', 'D3')])
steps(A); A.h(0, 'or_windchime', 52); A.h(28, 'triangle', 40)
for b in (1, 3, 5, 7):  # frost glints
    A.n('lead', b * N + 4, .5, 'A6' if b % 4 == 1 else 'E6', 54, c=.85); A.n('lead', b * N + 5, 1.5, 'D6' if b % 4 == 1 else 'C#6', 48, c=.85)
S.append(A)
B = Sec('B', 'Frosty shelves', 8, N)
chB = bars(['Dm', 'Bbmaj7', 'Gm7', 'A7', 'Dm', 'Bbmaj7', 'Em7b5', 'A7'], N)
tiptoe(B, chB, v=76)
sneak(B, [('D3', 'C3'), ('Bb2', 'A2'), ('G2', 'G#2'), ('A2', 'C#3'), ('D3', 'C3'), ('Bb2', 'F2'), ('E2', 'E2'), ('A2', 'D3')], v=84)
for b in range(8):
    t0 = b * N; B.h(t0, 'br_kick', 70); B.h(t0 + 4, 'br_kick', 60); B.h(t0 + 2, 'br_rim', 56)
    for e in range(7): B.h(t0 + e, 'shaker', 44 if e in (0, 2, 4) else 30, c=.9)
B.h(0, 'or_windchime', 56); B.h(21, 'or_fingercym', 54); B.h(49, 'or_fingercym', 54)
B.mel('lead', 0, [('A5', 2), ('F5', 1), ('E5', 1), ('D5', 3), ('D5', 1), ('F5', 1), ('A5', 2), ('G5', 1), ('F5', 2),
    ('Bb5', 2), ('A5', 1), ('G5', 1), ('D5', 3), ('E5', 2), ('C#5', 1), ('E5', 1), ('G5', 3),
    ('A5', 1), ('D6', 1), ('C6', 1), ('A5', 1), ('F5', 3), ('D6', 2), ('A5', 1), ('F5', 1), ('D5', 3),
    ('G5', 2), ('Bb5', 1), ('D6', 1), ('Bb5', 1), ('G5', 2), ('A5', 1), ('G5', 1), ('E5', 1), ('C#5', 1), ('A4', 3)], v=80, gap=.95)
S.append(B)
C = Sec('C', 'Grab and go', 8, N)
chC = bars(['Gm', 'A7', 'Dm', 'Dm', 'Gm', 'A7', 'Bb', 'A7'], N)
tiptoe(C, chC, v=86, low=57)
sneak(C, [('G2', 'G#2'), ('A2', 'C#3'), ('D3', 'C3'), ('D3', 'F#2'), ('G2', 'G#2'), ('A2', 'A2'), ('Bb2', 'B2'), ('A2', 'D3')], v=94)
for b in range(8):
    t0 = b * N
    s = C; s.h(t0, 'br_kick', 84); s.h(t0 + 4, 'br_kick', 76); s.h(t0 + 5.5, 'br_kick', 50, c=.5)
    s.h(t0 + 2, 'br_snare', 70); s.h(t0 + 6, 'br_snare', 60, c=.8)
    for x in (0, 2, 4): s.h(t0 + x, 'gm_jingle', 52 if x else 60)
    for e in range(7): s.h(t0 + e, 'shaker', 48 if e in (0, 2, 4) else 34)
C.h(0, 'or_susp', 50)
gm1 = [('G5', .5), ('A5', .5), ('Bb5', 1), ('D6', 1), ('Bb5', 1), ('A5', 1), ('G5', 2)]
C.mel('lead', 0, gm1 + [('E5', .5), ('G5', .5), ('A5', 1), ('C#6', 1), ('A5', 1), ('G5', 1), ('E5', 2),
    ('F5', .5), ('E5', .5), ('D5', 1), ('A5', 2), ('F5', 1), ('D5', 2), (None, 4), ('D6', .5), ('C6', .5), ('A5', 2)] + gm1 +
    [('E5', .5), ('G5', .5), ('A5', 1), ('C#6', 1), ('E6', 1), ('C#6', 1), ('A5', 2),
     ('D6', 1), ('Bb5', 1), ('F5', 1), ('D5', 1), ('F5', 1), ('Bb5', 2), ('A5', 2), ('G5', 1), ('E5', 1), ('C#5', 3)], v=90, gap=.9)
C.inst = {'lead': 'vibmotor'}
S.append(C)
D = Sec('D', 'Brrr', 4, N)
chD = bars(['Dm', 'Ebmaj7', 'Dm', 'A7'], N)
for b, (sym, bass) in enumerate([('Dm', 'D2'), ('Ebmaj7', 'D2'), ('Dm', 'D2'), ('A7', 'A1')]):
    D.ch('piano', b * N, 6.8, voice(sym, 57), 66 + b * 4)
    D.n('bass', b * N, 3, P(bass) + 12, 70); D.n('bass', b * N + 4, 2.5, P(bass) + 12, 60)
D.mel('lead', 0, [('D6', .25), ('C#6', .25)] * 4 + [('A5', 5)] + [('Eb6', .25), ('D6', .25)] * 4 + [('Bb5', 5)] +
    [('D6', .25), ('C#6', .25)] * 4 + [('F5', 5)] + [('E5', 1), ('C#5', 1), ('A4', 1), ('E5', .5), ('G5', .5), ('A5', 3)], v=70, gap=.9)
D.h(0, 'or_sleigh', 60); D.h(14, 'or_sleigh', 54); D.h(7, 'triangle', 46); D.h(21, 'or_marktree', 50)
for x in (21, 23, 25): D.h(x, 'or_temple4', 56)
D.h(26, 'or_temple2', 64)
D.inst = {'piano': 'trem'}
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chC), (D, chD)]))
A.vol = {'lead': 1.2}; B.vol = {'lead': 1.5}; C.vol = {'lead': .55}; D.vol = {'piano': .75, 'lead': 1.2}
song(OUT + '/cutscene-cool-room.json', 'Sushi match: Into the Cool Room (cutscene)',
 'The chef tiptoes into the walk-in fridge for more fruit and veg. 7/8, grouped 2+2+3, at 220 eighths in D minor. Pizzicato strings tiptoe '
 'through the chords, a bassoon sneaks down a chromatic line (D, C sharp, C, B) and temple blocks are the footsteps. On the frosty shelves a '
 'celesta sings the tune; then a quick grab-and-go on motor vibes with jingle bells, and a shiver of tremolo strings and trills before it loops. '
 'Fully original.',
 220, 7, 8, {'piano': ('pizz', .8), 'bass': ('bassoon', 1.15), 'lead': ('celesta2', .8)}, S, ['A', 'B', 'C', 'D'],
 group=[2, 2, 3], feel=.3, fs='straight', rev=.38, swing=.5, spb=2, key={'r': 2, 'sc': 'minor'},
 fx={'lead': {'rev': .5, 'dly': .18, 'dt': 1.5, 'fb': .25, 'pan': .2}, 'piano': {'rev': .3, 'pan': -.2}, 'bass': {'rev': .25, 'pan': .05}, 'drums': {'rev': .35}})
