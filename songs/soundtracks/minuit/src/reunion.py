from jz import *
# Owner reunion: "Retrouvailles". Pépin finds his owner at work. A brushed ballad in E-flat at 72, the ride still
# whispering on every beat. A is the arrival (four bars that also export on their own as a one-shot): a rolled
# piano, a clarinet rising to the top of the chord. B and C are the loop that plays while they are together:
# clarinet first, then the violin, over brushes, soft ride and a double bass in two.
N = 4
S = []
def ballad_piano(s, ch, v=58, low=55):
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        vo = voice(sym, low)[:4]
        s.ch('piano', t, min(1.9, end - t), vo, v)
        if end - t >= 4:
            s.ch('piano', t + 2, 1.9, vo, v - 8)
            s.n('piano', t + 3 + 1 / 3, .3, vo[-1] + 12 if vo[-1] + 12 < 84 else vo[-1], v - 22, c=.5)
            s.n('piano', t + 3 + T, .3, vo[-2] + 12 if vo[-2] + 12 < 84 else vo[-2], v - 24, c=.5)
def two_feel(s, ch, v=86):
    for i, (t, sym) in enumerate(ch):
        end = ch[i + 1][0] if i + 1 < len(ch) else s.L
        s.n('bass', t, 1.8, root(sym, 31), v)
        if end - t >= 4:
            f = fifth(sym, 31); f = f if f < 46 else f - 12
            s.n('bass', t + 2, 1.6, f, v - 10)
def kit(s):
    ride(s, kit='lf', v=70, feather=False)
    brushes(s, v=54)

chA = bars(['Abmaj7', 'Bb7sus4', 'Ebmaj9', 'Ebmaj9'], N)
A = Sec('A', 'Arrive', 4, N)
m3(A, 'lead', 0, [('Eb5', 2), ('Ab5', 1), ('C6', 9),   ('Bb5', 6), ('Ab5', 3), ('F5', 3),   ('G5', 3), ('Bb5', 3), ('Eb6', 6),   ('D6', 12)], v=86, gap=1)
for b in range(4):
    sym = at(chA, b * N); vo = voice(sym, 51) + [p + 12 for p in voice(sym, 51)]
    for i, p in enumerate(vo[:7]): A.n('piano', b * N + i / 6, 3.6 - i / 6, p, 66 - i * 2)
    A.n('bass', b * N, 3.8, root(sym, 31), 88)
for b in range(4): A.h(b * N, 'lf_ride', 66); A.h(b * N + 2, 'lf_ride', 58); A.h(b * N + 1, 'lf_pedal', 58); A.h(b * N + 3, 'lf_pedal', 58)
A.h(8, 'rm_crash', 52)
S.append(A)

chB = bars(['Ebmaj7', 'Cm7', 'Fm7', 'Bb7', 'Gm7', 'C7', 'Fm7', 'Bb7'], N)
B = Sec('B', 'Together', 8, N)
m3(B, 'lead', 0, [('G5', 3), ('F5', 2), ('Eb5', 1), ('Bb4', 6),   ('C5', 3), ('Eb5', 3), ('G5', 6),   ('Ab5', 6), ('G5', 2), ('F5', 1), ('Eb5', 3),
                  ('D5', 9), (None, 3),   ('Bb5', 3), ('A5', 2), ('G5', 1), ('D5', 6),   ('E5', 6), ('G5', 3), ('Bb5', 3),
                  ('Ab5', 6), ('C6', 3), ('Ab5', 3),   ('G5', 6), ('F5', 3), ('D5', 3)], v=84, gap=.98)
ballad_piano(B, chB); two_feel(B, chB); kit(B)
S.append(B)

chC = bars(['Abmaj7', 'Abm6', 'Gm7', 'C7b9', 'Fm7', 'Bb7', 'Ebmaj7', 'Bb7sus4'], N)
C = Sec('C', 'Together, violin', 8, N)
m3(C, 'lead', 0, [('C6', 9), ('Bb5', 2), ('Ab5', 1),   ('B5', 6), ('F5', 6),   ('Bb5', 6), ('D6', 3), ('F6', 3),   ('E6', 6), ('Db6', 3), ('Bb5', 3),
                  ('Ab5', 9), ('G5', 2), ('F5', 1),   ('F5', 6), ('Ab5', 3), ('D6', 3),   ('G5', 3), ('Bb5', 3), ('Eb6', 6),   ('Eb6', 6), (None, 6)], v=82, gap=1)
ballad_piano(C, chC); two_feel(C, chC); kit(C)
C.inst = {'lead': 'gmviolin'}
S.append(C)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chC)]))
B.vol = {'lead': 1.3}
C.vol = {'lead': .62}
song(OUT + '/reunion-retrouvailles.json', 'Minuit: Retrouvailles (owner reunion)',
 'Pépin finds his owner at work. A brushed ballad in E-flat at 72 with the ride still whispering on every beat. A is the arrival, four '
 'bars that also export on their own as a one-shot: a rolled piano and a clarinet climbing to the top of the chord. B and C loop while '
 'they are together: the clarinet sings first, then the violin, over brushes, a soft ride and a double bass in two. Fully original.',
 72, 4, 4, {'piano': ('salgrand', 1.05), 'bass': ('dbpizz', .55), 'lead': ('clarinet', .8)}, S, ['A', 'B', 'C'],
 feel=.4, fs='swing', rev=.4, swing=.5, spb=3, key={'r': 3, 'sc': 'major'}, drumVol=1.35,
 fx={'lead': {'rev': .4, 'pan': .1}, 'piano': {'rev': .35, 'pan': -.15}, 'bass': {'cmp': .2}, 'drums': {'rev': .3}})
