from wf import *
# Weefling stingers, F major at 96 like the reef loop so they drop in on its bar line. Each section renders once.
# A Befriend: a harp glides up and a celesta sings a little "you made a friend" phrase. B Friendship chime: hand
# chimes, one bright bar. C Coral bloom: one patch of reef comes back (a marimba run and a kalimba sparkle). D Shell
# pickup: a quick glockenspiel ding-ding. E+F Reef restored: strings swell under a French horn, then a choir and harp
# open out on F major (the whole reef is alive again).
N = 4
S = []
def gliss(s, t, lo, hi, dur, v=60, pcs=(5, 7, 9, 0, 2), lane='piano'):
    ps = [p for p in range(P(lo), P(hi) + 1) if p % 12 in pcs]
    for i, p in enumerate(ps): s.n(lane, t + dur * i / len(ps), 2.5, p, v + i)
A = Sec('A', 'Befriend', 3, N)
gliss(A, 0, 'F3', 'C6', 1, v=50)
A.mel('lead', 1, [('C6', .5), ('F6', .5), ('A6', 1), ('G6', .5), ('F6', .5), ('G6', .5), ('A6', .5), ('C7', 3)], v=80, gap=1)
A.ch('piano', 4, 3.5, voice('Bbmaj7', 53)[:4], 56); A.ch('piano', 6, 3.5, voice('Fadd9', 53), 60)
A.n('bass', 0, 3.8, 'F2', 72); A.n('bass', 4, 1.9, 'Bb1', 70); A.n('bass', 6, 4, 'F2', 74)
A.h(0, 'or_marktree', 56); A.h(6, 'triangle', 52); A.h(6, 'or_fingercym', 46)
A.inst = {'piano': 'harp', 'lead': 'celesta2'}
S.append(A)
B = Sec('B', 'Friend chime', 2, N)
B.mel('lead', 0, [('F5', .25), ('A5', .25), ('C6', .25), ('F6', 3)], v=86, gap=1)
B.ch('piano', .75, 3, ['A5', 'C6', 'F6'], 60)
B.h(.75, 'triangle', 50)
B.inst = {'lead': 'handchime', 'piano': 'celesta2'}
S.append(B)
C = Sec('C', 'Coral bloom', 2, N)
C.mel('lead', 0, [(p, 1 / 6) for p in ['C5', 'F5', 'G5', 'A5', 'C6', 'D6']] + [('F6', 2)], v=82, gap=1)
for i, p in enumerate(['A5', 'C6', 'F6', 'G6']): C.n('piano', 1 + i * .25, 1.5, p, 62 - i * 3)
C.h(0, 'shaker', 40); C.h(.5, 'shaker', 34); C.h(1, 'or_fingercym', 52); C.h(1, 'or_marktree', 44)
C.inst = {'lead': 'marimba', 'piano': 'kalimba'}
S.append(C)
D = Sec('D', 'Shell', 1, N)
D.mel('lead', 0, [('C7', .25), ('F7', 1.5)], v=76, gap=1)
D.n('piano', 0, 1, 'A5', 56); D.n('piano', .25, 1.2, 'C6', 58)
D.inst = {'lead': 'glock', 'piano': 'kalimba'}
S.append(D)
E = Sec('E', 'Restored', 4, N)
E.mel('lead', 0, [('F4', 1), ('Bb4', 1), ('D5', 2),   ('E5', 1.5), ('D5', .5), ('C5', 2),   ('C5', 1), ('E5', 1), ('A5', 2),   ('G5', 2), ('F5', 1), ('G5', 1)], v=88, gap=1)
for b, sym in enumerate(['Bbmaj7', 'C', 'Am7', 'Gm7']):
    E.ch('piano', b * N, 3.95, voice(sym, 50)[:4], 52 + b * 6)
E.ch('piano', 14, 1.95, voice('C7sus4', 50)[:4], 74)
for b, p in enumerate(['Bb1', 'C2', 'A1', 'G1']): E.n('bass', b * N, 3.9, p, 70 + b * 5)
E.n('bass', 14, 2, 'C2', 88)
E.h(12, 'fx_revcym', 60); E.h(0, 'or_marktree', 40)
E.inst = {'piano': 'slowstr2', 'lead': 'solohorn', 'bass': 'contrabass'}
S.append(E)
F = Sec('F', 'Alive again', 3, N)
F.ch('lead', 0, 3.9, ['F4', 'A4', 'C5', 'G5'], 84); F.ch('lead', 4, 1.9, ['F4', 'Bb4', 'D5', 'A5'], 82); F.ch('lead', 6, 5, ['F4', 'A4', 'C5', 'G5', 'C6'], 88)
gliss(F, 0, 'F3', 'F6', 1.5, v=56)
gliss(F, 6, 'C4', 'C7', 1, v=50)
F.n('bass', 0, 5.8, 'F1', 92); F.n('bass', 6, 5, 'F1', 90)
F.h(0, 'or_timplo', 90); F.h(0, 'or_susp', 64); F.h(0, 'or_marktree', 60); F.h(6, 'triangle', 56); F.h(6, 'or_fingercym', 52)
F.inst = {'piano': 'harp', 'lead': 'choiraah', 'bass': 'contrabass'}
S.append(F)
B.vol = {'lead': 1.1}
E.vol = {'lead': 1.2, 'piano': 1.1}
F.vol = {'lead': .9}
song(OUT + '/stings.json', 'Weefling: stingers',
 'One-shots in F at 96, the reef loop\'s key and tempo: Befriend (a harp glides up and a celesta sings a little you-made-a-friend phrase), '
 'Friendship chime (hand chimes), Coral bloom (one patch of reef comes back: a marimba run and a kalimba sparkle), Shell pickup '
 '(a glockenspiel ding-ding) and Reef restored (strings swell under a French horn, then a choir and harp open out on F major). Fully original.',
 96, 4, 4, {'piano': ('harp', .8), 'bass': ('dbpizz', .55), 'lead': ('celesta2', .8)}, S, ['A', 'B', 'C', 'D', 'E', 'F'],
 feel=.15, fs='straight', rev=.5, swing=.5, spb=4, key={'r': 5, 'sc': 'major'}, drumVol=.8,
 fx={'lead': {'rev': .5, 'pan': .1}, 'piano': {'rev': .45, 'pan': -.12}, 'bass': {'cmp': .2}, 'drums': {'rev': .45}})
