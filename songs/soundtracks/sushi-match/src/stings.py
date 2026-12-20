from sm import *
# Stingers, rendered once each (--once --sections): F major at 126 like the board loop, so they drop in on its bar line.
# A "Order up!" level cleared: a xylophone run, the board's chop-chop, then a big brass ta-da.
# B "Out of moves": a cute trombone sigh down by half steps, with a tuba under it and a woodblock "tok".
# C "Combo!": one bar, a quick sparkle for a chain of matches.
N = 4
S = []
A = Sec('A', 'Order up', 3, N)
A.mel('lead', 0, [('C5', .25), ('F5', .25), ('A5', .25), ('C6', .25), ('A5', .25), ('C6', .25), ('F6', .5), ('D6', .5), ('C6', .5), ('A5', .5), ('Bb5', .25), ('B5', .25),
    ('C6', .25), ('C6', .25), (None, .75), ('A6', .25), ('F6', 3)], v=100, gap=.9)
A.ch('piano', 2, .4, ['D4', 'F4', 'Bb4'], 84); A.ch('piano', 3, .4, ['E4', 'G4', 'C5'], 90); A.ch('piano', 3.5, .4, ['E4', 'Bb4', 'C5'], 92)
A.ch('piano', 4, .2, ['F4', 'A4', 'C5'], 96); A.ch('piano', 4.25, .2, ['F4', 'A4', 'C5'], 92)
A.ch('piano', 5, 3.5, ['F4', 'A4', 'C5', 'F5'], 108)
for t, p, d in [(2, 'Bb1', .4), (3, 'C2', .4), (3.5, 'C2', .4), (4, 'F2', .2), (4.25, 'F2', .2), (5, 'F1', 3.2)]: A.n('bass', t, d, p, 100)
for i in range(8): A.h(2 + i * .25, 'rm_snare', 40 + i * 8)
A.h(4, 'woodblock', 80); A.h(4.25, 'woodblock', 70)
A.h(5, 'rm_kick', 110); A.h(5, 'rm_crash', 100); A.h(5, 'or_timplo', 96); A.h(5, 'or_marktree', 70); A.h(5.5, 'triangle', 60)
S.append(A)
B = Sec('B', 'Out of moves', 3, N)
B.mel('lead', 0, [('C5', 1), ('B4', 1), ('Bb4', 1), ('A4', 3.5)], v=86, gap=.92)
B.mel('bass', 0, [('C3', 1), ('B2', 1), ('Bb2', 1), ('F2', 3.5)], v=80, gap=.85)
B.ch('piano', 0, .4, ['E4', 'G4', 'C5'], 64); B.ch('piano', 1, .4, ['D#4', 'F#4', 'B4'], 60); B.ch('piano', 2, .4, ['D4', 'F4', 'Bb4'], 56)
B.ch('piano', 3, 2.5, ['C4', 'F4', 'A4'], 54)
for x, k in [(0, 'or_temple2'), (1, 'or_temple3'), (2, 'or_temple4'), (3, 'or_temple5')]: B.h(x, k, 66)
B.h(7, 'woodblock', 70)
B.inst = {'lead': 'trombone2', 'piano': 'marimba'}
S.append(B)
C = Sec('C', 'Combo', 2, N)
C.mel('lead', 0, [('F5', .25), ('A5', .25), ('C6', .25), ('F6', .25), ('E6', .25), ('F6', .25), ('A6', 1.5)], v=96, gap=.9)
C.h(0, 'woodblock', 74); C.h(.25, 'woodblock', 62); C.h(1, 'or_marktree', 64); C.h(1, 'triangle', 56)
C.ch('piano', 1, .3, ['F4', 'A4', 'C5'], 92); C.ch('piano', 1.5, .3, ['G4', 'Bb4', 'E5'], 78); C.ch('piano', 2, 1.2, ['A4', 'C5', 'F5'], 96)
C.n('bass', 1, .3, 'F2', 92); C.n('bass', 2, 1.2, 'F1', 96)
C.inst = {'piano': 'trpstab'}
S.append(C)
song(OUT + '/stings.json', 'Sushi match: stingers',
 'Three stingers in F at 126, the board loop\'s key and tempo, each rendered once: Order up! (level cleared: a xylophone run, the chop-chop, '
 'then a brass ta-da with timpani and cymbal), Out of moves (a cute trombone sigh down by half steps over a tuba, ending on a woodblock tok), '
 'and Combo! (one quick sparkle for a chain of matches). Fully original.',
 126, 4, 4, {'piano': ('brasssec', .8), 'bass': ('tuba', .8), 'lead': ('xylo', .85)}, S, ['A', 'B', 'C'],
 feel=.15, fs='straight', rev=.35, swing=.5, spb=4, key={'r': 5, 'sc': 'major'},
 fx={'lead': {'rev': .35, 'pan': .12}, 'piano': {'rev': .35, 'pan': -.12}, 'drums': {'rev': .3}})
