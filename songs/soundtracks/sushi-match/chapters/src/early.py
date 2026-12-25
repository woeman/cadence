from ch import *
# Chapter 1, Early morning: "First Light". 6/8 at 168 eighths in D: a nylon guitar rocks a broken chord like someone
# stretching, a kalimba hums the tune, a flute sings like the first bird, and the kitchen wakes up softly: coffee beans
# for a shaker, a teacup clink, a wooden spoon.
N = 6
S = []
def kit(s, kick=True, spoon=True, cups=(0,)):
    for b in range(s.bars):
        t = b * N
        for e in range(6): s.h(t + e, 'kt_beans', 40 if e in (0, 3) else 26, c=(1 if e in (0, 3) else .85))
        if kick: s.h(t, 'kt_bowl', 66); s.h(t + 3, 'kt_bowl', 44, c=.5)
        if spoon: s.h(t + 3, 'kt_spoon', 48)
        if b % 2 in cups: s.h(t, 'kt_cup', 46, c=.75)
chA = bars(['D', 'Gmaj7', 'Bm7', 'A', 'D', 'G', 'Em7', 'A7'], N)
A = Sec('A', 'Waking up', 8, N)
arp(A, chA, 1, [0, 2, 4, 5, 4, 2], d=1.5, v=60, low=45)
roots(A, chA, [(0, 2.8, 'r', 1), (3, 2.5, '5', .8)], v=72, low=38)
kit(A, kick=False)
A.h(0, 'triangle', 40)
A.mel('lead', 0, [('F#5', 2), ('E5', 1), ('D5', 2), ('A4', 1), ('B4', 2), ('D5', 1), ('G5', 3),
    ('F#5', 2), ('E5', 1), ('D5', 1), ('C#5', 1), ('B4', 1), ('A4', 3), (None, 1), ('C#5', 1), ('E5', 1),
    ('F#5', 2), ('A5', 1), ('F#5', 2), ('D5', 1), ('G5', 2), ('B5', 1), ('A5', 2), ('G5', 1),
    ('E5', 2), ('G5', 1), ('B5', 2), ('A5', 1), ('G5', 2), ('F#5', 1), ('E5', 3)], v=88, gap=.95)
S.append(A)
chB = bars(['G', 'A', 'F#m7', 'Bm7', 'Em7', 'A7', 'Dmaj7', ['Em7', 'A7']], N)
B = Sec('B', 'First bird', 8, N)
arp(B, chB, 1, [0, 2, 4, 5, 4, 2], d=1.5, v=62, low=45)
roots(B, chB, [(0, 2.8, 'r', 1), (3, 2.5, '5', .85)], v=76, low=38)
kit(B)
B.mel('lead', 0, [('B5', 3), ('D6', 2), ('B5', 1), ('C#6', 3), ('E6', 2), ('C#6', 1), ('A5', 4), ('F#5', 2), ('D6', 3), ('C#6', 1), ('B5', 2),
    ('G5', 3), ('B5', 2), ('E6', 1), ('C#6', 3), ('B5', 2), ('A5', 1), ('F#5', 4), ('A5', 2), ('G5', 3), ('E5', 3)], v=80, gap=.97)
B.inst = {'lead': 'flute'}
B.h(0, 'or_marktree', 34)
S.append(B)
C = Sec('C', 'Kettle on', 8, N)
arp(C, chA, 1, [0, 3, 4, 5, 6, 4], d=1.4, v=58, low=50)
roots(C, chA, [(0, 2.8, 'r', 1), (3, 1, '5', .9), (5, .9, '8', .5)], v=80, low=38)
kit(C, cups=(0, 1))
C.mel('lead', 0, [('F#5', 1), ('G5', 1), ('E5', 1), ('D5', 2), ('A4', 1), ('B4', 1), ('C#5', 1), ('D5', 1), ('G5', 2), ('A5', 1),
    ('F#5', 2), ('E5', 1), ('D5', 1), ('C#5', 1), ('B4', 1), ('A4', 2), ('E5', 1), ('C#5', 1), ('E5', 1), ('A5', 1),
    ('F#5', 1), ('E5', 1), ('F#5', 1), ('A5', 2), ('D6', 1), ('B5', 2), ('G5', 1), ('A5', 2), ('B5', 1),
    ('G5', 1), ('F#5', 1), ('E5', 1), ('B5', 2), ('A5', 1), ('G5', 2), ('F#5', 1), ('E5', 2), ('C#5', 1)], v=90, gap=.92)
C.inst = {'piano': 'harp'}
S.append(C)
chD = bars(['Bm7', 'Em7', 'Gmaj7', 'A7sus4'], N)
D = Sec('D', 'Steam', 4, N)
arp(D, chD, 1, [0, 2, 4, 5, 4, 2], d=1.6, v=56, low=45)
roots(D, chD, [(0, 5.8, 'r', 1)], v=66, low=38)
kit(D, kick=False, spoon=False, cups=(0, 1))
D.mel('lead', 0, [('F#5', 5), (None, 1), ('G5', 5), (None, 1), ('B5', 3), ('A5', 3), ('E5', 3), ('D5', 3)], v=72, gap=.97)
D.inst = {'lead': 'flute'}
D.h(21, 'or_windchime', 36)
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA), (D, chD)]))
A.vol = {'drums': 1.4}; B.vol = {'drums': 1.15}; C.vol = {'piano': 1.35, 'drums': 1.15}; D.vol = {'drums': 1.2, 'lead': .95}
f = OUTC + '/ch1-early-morning.json'
song(f, 'Soosh: First Light (chapter 1, early morning)',
 'Chapter 1, early morning, as the kitchen wakes. 6/8 at 168 eighths in D major: a nylon guitar rocks a broken chord like a long stretch, '
 'a kalimba hums the tune, and a flute sings the bridge like the first bird outside. The kitchen kit wakes up softly: coffee beans for a shaker, '
 'a teacup clink, a wooden spoon and a wooden-bowl kick. The harp puts the kettle on, then a breath of steam turns it round. Fully original.',
 168, 6, 8, {'piano': ('nylon', .72), 'bass': ('acbass', .5), 'lead': ('kalimba', .9)}, S, ['A', 'B', 'C', 'D'],
 group=[3, 3], feel=.35, fs='straight', rev=.36, swing=.5, spb=2, key={'r': 2, 'sc': 'major'},
 fx={'lead': {'rev': .38, 'pan': .15, 'cmp': .45}, 'piano': {'rev': .32, 'pan': -.2, 'cmp': .3}, 'bass': {'cmp': .2}, 'drums': {'rev': .25, 'cmp': .4}})
lowcheck(f)
