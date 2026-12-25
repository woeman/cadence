from jz import *
# Bus ride: "Ligne 38". Pépin rides the bus across Paris to find his owner at work. Hot-club swing in G minor at
# 208: la pompe on archtop guitar, double bass, the ride driving every bar. A: clarinet head (bass in two).
# B: the violin sings a bridge through the relative major. C: a hot violin solo over the A changes, eighth-note
# triplets in the Django manner. D: the head again on musette accordion. A triangle "ding ding", the bus's stop bell,
# closes B and D.
N = 4
S = []
chA = bars(['Gm6', 'Gm6', 'Am7b5', 'D7', 'Gm6', 'Eb7', 'D7', ['Gm6', 'D7'], 'Gm6', 'G7', 'Cm6', 'Cm6', 'Gm6', ['Am7b5', 'D7'], 'Gm6', 'D7'], N)
head = [('D5', 3), ('G5', 3), ('Bb5', 3), ('A5', 2), ('G5', 1),   ('E5', 6), (None, 3), ('D5', 3),
        ('C5', 2), ('Eb5', 1), ('G5', 3), ('Eb5', 2), ('C5', 1), ('A4', 3),   ('F#4', 3), ('A4', 3), ('C5', 3), ('Eb5', 3),
        ('D5', 9), ('Bb4', 2), ('D5', 1),   ('G5', 3), ('F5', 2), ('Eb5', 1), ('Db5', 6),
        ('C5', 2), ('A4', 1), ('F#4', 3), ('A4', 2), ('C5', 1), ('Eb5', 3),   ('D5', 6), (None, 6),
        ('G5', 3), ('Bb5', 3), ('D6', 3), ('E6', 3),   ('F6', 6), ('D6', 2), ('B5', 1), ('G5', 3),
        ('Eb6', 6), ('C6', 2), ('A5', 1), ('G5', 3),   ('Eb5', 3), ('G5', 2), ('A5', 1), ('C6', 6),
        ('Bb5', 2), ('A5', 1), ('G5', 2), ('D5', 1), ('E5', 2), ('D5', 1), ('Bb4', 3),   ('C5', 3), ('Eb5', 3), ('F#5', 3), ('A5', 3),
        ('G5', 9), (None, 3),   (None, 3), ('F#4', 2), ('A4', 1), ('C5', 3), ('C#5', 3)]

def band(s, ch, two=False, snare=.3):
    pompe(s, ch, v=72, low=50)
    walk(s, ch, v=92, lo=31, hi=50, two=(range(s.bars) if two else None))
    ride(s, kit='rm', v=84)
    comp_snare(s, v=38, density=snare)

A = Sec('A', 'Head', 16, N)
m3(A, 'lead', 0, head, v=90, gap=.92)
band(A, chA, two=True)
A.h(0, 'rm_crash', 60)
fill(A, 15, v=70)
S.append(A)

chB = bars(['Cm7', 'F7', 'Bbmaj7', 'Ebmaj7', 'Am7b5', 'D7', 'Gm6', 'G7', 'Cm7', 'F7', 'Bbmaj7', 'Eb7', 'Am7b5', 'D7', 'Gm6', 'D7'], N)
B = Sec('B', 'Pont', 16, N)
m3(B, 'lead', 0, [('Eb5', 3), ('G5', 3), ('Bb5', 6),   ('A5', 6), ('F5', 2), ('A5', 1), ('C6', 3),   ('D6', 12),
                  ('D6', 3), ('Bb5', 3), ('G5', 3), ('Eb5', 3),   ('C6', 6), ('Eb6', 3), ('C6', 3),   ('A5', 6), ('F#5', 3), ('A5', 3),
                  ('Bb5', 12),   ('B5', 3), ('D6', 3), ('F6', 6),   ('Eb6', 9), ('D6', 2), ('C6', 1),   ('A5', 6), ('C6', 3), ('Eb6', 3),
                  ('D6', 6), ('F6', 6),   ('Db6', 6), ('Bb5', 3), ('G5', 3),   ('C6', 3), ('A5', 3), ('Eb5', 3), ('G5', 3),
                  ('F#5', 6), ('A5', 2), ('C6', 1), ('Eb6', 3),   ('D6', 9), (None, 3),   (None, 3), ('A5', 2), ('F#5', 1), ('D5', 3), ('C#5', 3)],
   v=88, gap=.98)
band(B, chB)
B.h(15 * N + 2, 'triangle', 84); B.h(15 * N + 2 + T, 'triangle', 70)
fill(B, 15, v=66)
B.inst = {'lead': 'gmviolin'}
S.append(B)

C = Sec('C', 'Solo', 16, N)
hot_solo(C, chA, lo=62, hi=88, v=86, seed=11)
band(C, chA, snare=.4)
fill(C, 7, v=70, kind='kick'); fill(C, 15, v=74, kind='toms')
C.inst = {'lead': 'gmviolin'}
S.append(C)

D = Sec('D', 'Head, musette', 16, N)
m3(D, 'lead', 0, head, v=92, gap=.9)
band(D, chA, snare=.35)
D.h(0, 'rm_crash', 64)
D.h(15 * N + 2, 'triangle', 84); D.h(15 * N + 2 + T, 'triangle', 70)
fill(D, 15, v=70)
D.inst = {'lead': 'gmaccord'}
S.append(D)

print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (D, chA)]))
A.vol = {'lead': 1.4}
B.vol = {'lead': .6}
C.vol = {'lead': 1.15}
D.vol = {'lead': .58}
song(OUT + '/bus-ligne-38.json', 'Minuit: Ligne 38 (bus ride)',
 'Pépin rides the bus across Paris to find his owner. Hot-club swing in G minor at 208: la pompe on archtop guitar (a short chord on '
 'every beat, 2 and 4 harder), double bass and the ride driving every bar. A: the clarinet plays the head while the bass is in two. '
 'B: the violin sings a bridge through B-flat major. C: a hot violin solo over the head\'s changes, eighth-note triplets in the '
 'Django manner. D: the head again on musette accordion. A triangle "ding ding", the bus\'s stop bell, closes B and D. Fully original.',
 208, 4, 4, {'piano': ('jazzgtr', .8), 'bass': ('dbpizz', .55), 'lead': ('clarinet', 1.2)}, S, ['A', 'B', 'C', 'D'],
 feel=.35, fs='swing', rev=.26, swing=.5, spb=3, key={'r': 7, 'sc': 'minor'}, drumVol=1.1,
 fx={'lead': {'rev': .28, 'pan': .12}, 'piano': {'rev': .18, 'pan': -.28}, 'bass': {'cmp': .25}, 'drums': {'rev': .2}})
