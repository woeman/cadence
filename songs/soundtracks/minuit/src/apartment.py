from jz import *
# Apartment theme: "Pépin s'éveille" (Pépin wakes up). A jazz waltz in D minor at 150, the ride swinging all through.
# The A tune rides a "line cliché" (D, C#, C, B under a held D minor), the classic noir move. A: musette accordion
# over archtop guitar "pah pahs". B: a clarinet bridge in F major, walking bass. C: Pépin naps on the windowsill
# (soft vibes, bass on the one, the ride on its quietest). D: the tune on Harmon-muted trumpet with the accordion
# taking the "pah pahs". Loops A B C D.
N = 3
S = []
chA = bars(['Dm', 'DmM7', 'Dm7', 'Dm6', 'Gm7', 'C7', 'Fmaj7', 'Bbmaj7', 'Em7b5', 'A7', 'Dm', 'Bb7', 'Gm7', 'A7', 'Dm', 'A7'], N)
t3 = 1 / 3
tuneA = [('A4', 1), ('D5', T), ('F5', t3), ('A5', 1),  ('A5', 2), ('E5', T), ('F5', t3),
         ('E5', T), ('D5', t3), ('C5', 1), ('A4', 1),   ('B4', 2), ('D5', T), ('F5', t3),
         ('G5', T), ('A5', t3), ('Bb5', 1), ('D6', 1),  ('C6', T), ('Bb5', t3), ('G5', 1), ('E5', 1),
         ('F5', T), ('E5', t3), ('C5', 2),              ('D5', T), ('F5', t3), ('A5', 1), ('F5', 1),
         ('G5', 1), ('Bb5', T), ('A5', t3), ('G5', 1),  ('C#5', 1), ('E5', T), ('G5', t3), ('E5', 1),
         ('F5', T), ('E5', t3), ('D5', 1), ('A4', 1),   ('Ab4', 1), ('Bb4', T), ('D5', t3), ('F5', 1),
         ('Bb5', 1 + T), ('A5', t3), ('G5', 1),         ('C#5', 1), ('E5', T), ('G5', t3), ('Bb5', 1),
         ('A5', 2), ('F5', T), ('E5', t3),              ('E5', T), ('G5', t3), ('F5', T), ('E5', t3), ('C#5', 1)]

def musette_bass(s, ch, v=94):
    for b in range(s.bars):
        t = b * N; sym = at(ch, t)
        s.n('bass', t, 1.7, root(sym, 33), v + rnd.randint(-3, 3))
        f = fifth(sym, 31)
        s.n('bass', t + 2, .8, f if f < 45 else f - 12, v - 16, c=.55)

A = Sec('A', 'Croissants', 16, N)
A.mel('lead', 0, tuneA, v=88, gap=.93)
waltz_pah(A, chA, v=58, low=53)
musette_bass(A, chA)
ride(A, kit='rm', v=80)
fill(A, 15, v=62)
S.append(A)

chB = bars(['Fmaj7', 'D7', 'Gm7', 'C7', 'Am7', 'D7', 'Gm7', 'C7', 'Fmaj7', 'F7', 'Bbmaj7', 'Eb7', 'Am7', 'A7', 'Dm', 'A7'], N)
B = Sec('B', 'Les toits', 16, N)
B.mel('lead', 0, [('C5', 1), ('F5', 1), ('A5', 1),     ('C6', 2), ('A5', T), ('F#5', t3),
                  ('G5', 2 + T), ('A5', t3),            ('Bb5', 1), ('A5', T), ('G5', t3), ('E5', 1),
                  ('E5', T), ('G5', t3), ('C6', 2),     ('C6', T), ('B5', t3), ('A5', 1), ('F#5', 1),
                  ('G5', 2), ('Bb5', T), ('D6', t3),    ('C6', 1), ('Bb5', 1), ('G5', 1),
                  ('A5', 3),                            ('A5', T), ('C6', t3), ('Eb6', 2),
                  ('D6', 2), ('C6', T), ('Bb5', t3),    ('G5', 1), ('Db6', 1), ('Bb5', 1),
                  ('C6', 1 + T), ('B5', t3), ('A5', 1), ('G5', T), ('E5', t3), ('C#5', 2),
                  ('D5', T), ('F5', t3), ('A5', 1), ('D6', 1), ('C#6', 1), ('A5', 1), ('E5', 1)], v=84, gap=.97)
waltz_pah(B, chB, v=54, low=53)
walk(B, chB, v=90, lo=31, hi=48)
ride(B, kit='rm', v=82)
comp_snare(B, v=34, density=.25)
fill(B, 15, v=66)
B.inst = {'lead': 'clarinet'}
B.vol = {'lead': 1.55}
S.append(B)

chC = bars(['Dm', 'DmM7', 'Dm7', 'Dm6', 'Gm6', 'Gm6', 'A7', 'A7'], N)
C = Sec('C', 'Sieste', 8, N)
C.mel('lead', 0, [(None, 1), ('F5', T), ('A5', t3), ('D6', 1),  ('C#6', 3),
                  (None, 1), ('C6', T), ('A5', t3), ('F5', 1),   ('B5', 3),
                  (None, 1), ('Bb5', T), ('G5', t3), ('E5', 1),  ('D5', 3),
                  (None, 1), ('E5', T), ('G5', t3), ('Bb5', 1),  ('C#6', 2), (None, 1)], v=76, gap=1)
for b in range(8):
    sym = at(chC, b * N)
    C.ch('piano', b * N, 2.8, voice(sym, 53)[:4], 44)
    C.n('bass', b * N, 2.6, root(sym, 33), 82)
ride(C, kit='lf', v=72, feather=False)
C.inst = {'lead': 'vibsoft'}
C.vol = {'lead': 1.4, 'drums': 1.2}
S.append(C)

D = Sec('D', 'Encore', 16, N)
D.mel('lead', 0, tuneA, v=92, gap=.95)
waltz_pah(D, chA, v=56, low=53, d=.7)
walk(D, chA, v=92, lo=31, hi=48)
ride(D, kit='rm', v=84)
comp_snare(D, v=36, density=.3)
D.h(0, 'rm_crash', 58)
fill(D, 15, v=70)
D.inst = {'lead': 'harmon', 'piano': 'gmaccord'}
D.vol = {'piano': .7, 'lead': 1.25}
S.append(D)

print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chC), (D, chA)]))
song(OUT + '/apartment-pepin-wakes.json', "Minuit: Pépin s'éveille (apartment theme)",
 'Pépin\'s Paris apartment. A jazz waltz in D minor at 150 with the ride swinging all the way through (ding, ding-da ding; hat foot '
 'on 2). The tune rides a line cliché, D minor with D, C#, C, B falling inside it, the classic film-noir move. A: musette accordion '
 'over archtop guitar "pah pahs" and a bass on the one. B: a clarinet bridge on the rooftops in F major, walking bass. C: a nap on '
 'the windowsill, soft vibes and the quietest ride. D: the tune on Harmon-muted trumpet while the accordion takes the pah pahs. '
 'Fully original.',
 150, 3, 4, {'piano': ('jazzgtr', .85), 'bass': ('dbpizz', .5), 'lead': ('gmaccord', .72)}, S, ['A', 'B', 'C', 'D'],
 feel=.4, fs='swing', rev=.3, swing=.5, spb=3, key={'r': 2, 'sc': 'minor'}, drumVol=1.15,
 fx={'lead': {'rev': .3, 'pan': .12}, 'piano': {'rev': .22, 'pan': -.25}, 'bass': {'cmp': .25}, 'drums': {'rev': .22}})
