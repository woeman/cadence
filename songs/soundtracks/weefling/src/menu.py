from wf import *
# Menu theme: "Brass and Bubbles". A gentle waltz in B-flat at 92. A: a music box alone over a harp, like a toy
# in a porthole. B: a flute sings the theme over the harp and a soft double bass. C: a warm French horn (the brass
# diving suit) takes a middle strain. D: the theme returns high on celesta with the flute below it.
N = 3
S = []
chA = bars(['Bbmaj7', 'Gm7', 'Ebmaj7', 'F7sus4', 'Bbmaj7', 'Gm7', 'Cm7', 'F7'], N)
A = Sec('A', 'Music box', 8, N)
A.mel('lead', 0, [('D6', 1), ('F6', 1), ('A6', 1),   ('G6', 2), ('F6', 1),   ('Eb6', 1), ('G6', 1), ('Bb6', 1),   ('Bb6', 1), ('G6', 1), ('F6', 1),
                  ('D6', 1), ('F6', 1), ('A6', 1),   ('Bb6', 2), ('A6', 1),   ('G6', 1), ('Eb6', 1), ('C6', 1),   ('A5', 1), ('C6', 1), ('Eb6', 1)], v=74, gap=1)
harp_waltz(A, chA, v=48, low=43, c=.9)
A.h(0, 'or_marktree', 50)
S.append(A)
chB = bars(['Bb', 'Dm7', 'Ebmaj7', 'Bb', 'Gm7', 'Cm7', 'F7sus4', 'F7', 'Bb', 'D7', 'Gm7', 'Bb7', 'Ebmaj7', 'Ebm6', 'Bb', 'F7'], N)
theme = [('F5', 2), ('D5', 1),   ('F5', 1), ('A5', 1), ('C6', 1),   ('Bb5', 2), ('G5', 1),   ('F5', 3),
         ('D5', 1), ('F5', 1), ('Bb5', 1),   ('G5', 1.5), ('F5', .5), ('Eb5', 1),   ('F5', 2), ('Eb5', 1),   ('C5', 3),
         ('F5', 2), ('D5', 1),   ('F#5', 1), ('A5', 1), ('D6', 1),   ('D6', 2), ('Bb5', 1),   ('Ab5', 3),
         ('G5', 1), ('Bb5', 1), ('D6', 1),   ('C6', 1.5), ('Bb5', .5), ('Gb5', 1),   ('Bb5', 1.5), ('A5', .5), ('F5', 1),   ('C5', 1), ('Eb5', 1), ('A5', 1)]
def soft_bass(s, ch, v=74):
    for b in range(s.bars):
        sym = at(ch, b * N); s.n('bass', b * N, 2.4, root(sym, 34), v)
def bubbles(s, v=34):
    for b in range(s.bars):
        for e in range(6): s.h(b * N + e * .5, 'shaker', v + (8 if e == 0 else 0) - (6 if e % 2 else 0), c=(1 if e % 2 == 0 else .8))
        if b % 4 == 0: s.h(b * N, 'triangle', 44)
B = Sec('B', 'Theme', 16, N)
B.mel('lead', 0, theme, v=84, gap=.97)
harp_waltz(B, chB, v=50, low=41); soft_bass(B, chB); bubbles(B)
B.inst = {'lead': 'flute'}
S.append(B)
chC = bars(['Gm7', 'Ebmaj7', 'Bb', 'F', 'Gm7', 'Ebmaj7', 'Cm7', 'F7sus4'], N)
C = Sec('C', 'Brass suit', 8, N)
C.mel('lead', 0, [('Bb4', 2), ('D5', 1),   ('D5', 2), ('Bb4', 1),   ('F4', 3),   ('A4', 1), ('C5', 1), ('F5', 1),
                  ('F5', 2), ('D5', 1),   ('Eb5', 1), ('D5', 1), ('Bb4', 1),   ('C5', 1), ('Eb5', 1), ('G5', 1),   ('F5', 3)], v=82, gap=1)
harp_waltz(C, chC, v=46, low=41); soft_bass(C, chC, v=70); bubbles(C, v=30)
C.inst = {'lead': 'solohorn'}
S.append(C)
D = Sec('D', 'Theme, celesta', 16, N)
D.mel('lead', 0, [(P(it[0]) + 12, it[1]) for it in theme], v=78, gap=1)
harp_waltz(D, chB, v=50, low=41); soft_bass(D, chB); bubbles(D, v=36)
D.h(0, 'or_marktree', 52)
D.inst = {'lead': 'celesta2'}
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chC), (D, chB)]))
B.vol = {'lead': 1.2}
C.vol = {'lead': 1.25}
D.vol = {'lead': 1.8}
A.vol = {'lead': 1.3}
song(OUT + '/menu-brass-and-bubbles.json', 'Weefling: Brass and Bubbles (menu)',
 'The title screen for a cosy underwater life game. A gentle waltz in B-flat at 92. A: a music box alone over a harp, like a toy seen '
 'through a porthole. B: a flute sings the theme over the rolling harp, a soft double bass and a shaker like a stream of bubbles. C: a '
 'warm French horn, the old brass diving suit, takes a middle strain. D: the theme returns high on celesta. Fully original.',
 92, 3, 4, {'piano': ('harp', 1.0), 'bass': ('dbpizz', .45), 'lead': ('musicbox2', .7)}, S, ['A', 'B', 'C', 'D'],
 feel=.3, fs='straight', rev=.45, swing=.5, spb=2, key={'r': 10, 'sc': 'major'}, drumVol=.8,
 fx={'lead': {'rev': .45, 'pan': .12, 'dly': .15, 'dt': 1.5, 'fb': .25}, 'piano': {'rev': .4, 'pan': -.15}, 'bass': {'cmp': .2}, 'drums': {'rev': .4}})
