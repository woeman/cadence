from ch import *
# The garden: "Snowmelt Garden". The chef's snowy back garden, where the escaped veg settle and the snow thaws.
# 4/4 at 88 in E: a harp rippling in eighths, a soft string bed underneath, hand chimes for the tune, an oboe
# for the first green shoots, and the thaw itself: wine-glass and glass-ring drips falling at random off the roof.
N = 4
def drips(s, density=.45, seed=1):
    import random
    rnd = random.Random(seed)
    for b in range(s.bars):
        for e in range(8):
            if rnd.random() < density * (.6 if e % 2 == 0 else 1):
                s.h(b * N + e * .5 + (.25 if rnd.random() < .3 else 0), rnd.choice(['kt_wine', 'kt_glass', 'kt_wine']), rnd.randint(30, 46), c=.8)
def kit(s, kick=True):
    for b in range(s.bars):
        t = b * N
        for e in range(8): s.h(t + e * .5, 'shaker', 34 if e % 2 else 22, c=.9)
        if kick: s.h(t, 'jb_kick', 52); s.h(t + 2, 'jb_kick', 40, c=.6); s.h(t + 3, 'jb_tap', 30, c=.7)
def bed(s, ch, v=50):
    for t, sym in ch:
        end = [c[0] for c in ch if c[0] > t][:1] or [s.L]
        s.n('bass', t, end[0] - t - .05, root(sym, 40), v)
S = []
chA = bars(['Emaj7', 'C#m7', 'Amaj7', 'B7sus4', 'G#m7', 'C#m7', 'F#m7', 'B7sus4'], N)
A = Sec('A', 'Snow on the beds', 8, N)
arp(A, chA, .5, [0, 2, 4, 5, 6, 5, 4, 2], d=1.4, v=56, low=40); bed(A, chA); kit(A, kick=False); drips(A, .3, 1)
A.mel('lead', 0, [('B5', 2), ('G#5', 1), ('E5', 1), ('G#5', 2), ('E5', 1), ('C#5', 1), ('C#6', 2), ('B5', 1), ('G#5', 1), ('F#5', 3), (None, 1),
    ('B5', 2), ('D#6', 1), ('B5', 1), ('E6', 2), ('C#6', 1), ('B5', 1), ('A5', 2), ('C#6', 1), ('E6', 1), ('E5', 2), ('F#5', 2)], v=78, gap=.97)
A.h(0, 'or_windchime', 34)
S.append(A)
chB = bars(['Amaj7', 'B', 'G#m7', 'C#m7', 'F#m7', 'B7', 'Emaj7', 'B7sus4'], N)
B = Sec('B', 'First shoots', 8, N)
arp(B, chB, .5, [0, 2, 4, 5, 6, 5, 4, 2], d=1.4, v=58, low=40); bed(B, chB, 54); kit(B); drips(B, .4, 2)
B.mel('lead', 0, [('E5', 1.5), ('F#5', .5), ('G#5', 1), ('A5', 1), ('B5', 2), ('F#5', 1), ('D#5', 1), ('D#5', 1.5), ('E5', .5), ('F#5', 1), ('B5', 1), ('G#5', 3), (None, 1),
    ('A5', 1.5), ('G#5', .5), ('F#5', 1), ('C#6', 1), ('D#6', 1.5), ('C#6', .5), ('B5', 1), ('A5', 1), ('G#5', 2), ('B5', 1), ('D#6', 1), ('E6', 2), ('C#6', 1), ('B5', 1)], v=80, gap=.97)
B.inst = {'lead': 'oboe'}
B.h(28, 'triangle', 34)
S.append(B)
C = Sec('C', 'Thaw', 8, N)
arp(C, chA, .5, [0, 2, 4, 5, 7, 6, 5, 4], d=1.3, v=58, low=45); bed(C, chA, 52); kit(C); drips(C, .55, 3)
C.mel('lead', 0, [('B5', 1), ('E6', 1), ('D#6', .5), ('B5', .5), ('G#5', 1), ('G#5', 1), ('C#6', 1), ('B5', .5), ('G#5', .5), ('E5', 1),
    ('A5', .5), ('C#6', .5), ('E6', 1), ('C#6', 1), ('B5', 1), ('A5', 2), ('F#5', 2), ('D#6', 1), ('B5', 1), ('G#5', 1), ('F#5', 1),
    ('E6', 1.5), ('D#6', .5), ('C#6', 1), ('G#5', 1), ('A5', 1), ('C#6', 1), ('E6', 1), ('F#6', 1), ('E6', 3), (None, 1)], v=80, gap=.97)
C.h(0, 'or_marktree', 36)
S.append(C)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA)]))
A.vol = {'drums': 1.2}; B.vol = {'lead': .9}
f = OUTC + '/garden-snowmelt.json'
song(f, 'Soosh: Snowmelt Garden (the garden)',
 "The chef's snowy back garden, where the escaped fruit and veg settle in and the snow slowly thaws. 4/4 at 88 in E major: a harp rippling in "
 'eighths over a soft string bed, hand chimes for the tune, and an oboe for the first green shoots. The thaw is in the percussion: wine-glass '
 'and glass-ring drips falling at random off the roof, a little more each section, over a soft shaker and brushes. Cosy, peaceful and quietly '
 'happy. Fully original.',
 88, 4, 4, {'piano': ('harp', 1.05), 'bass': ('strings', .95), 'lead': ('handchime', .9)}, S, ['A', 'B', 'C'],
 feel=.35, fs='straight', rev=.48, swing=.54, spb=2, key={'r': 4, 'sc': 'major'},
 fx={'lead': {'rev': .5, 'pan': .15}, 'piano': {'rev': .45, 'pan': -.2}, 'bass': {'rev': .4, 'flt': -.25}, 'drums': {'rev': .4, 'pan': .1}})
lowcheck(f)
