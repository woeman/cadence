from jz import *
# Minuit stingers, one song at 120 in 4/4, each section rendered once (--once --sections name:X).
# A Attrapé (caught): a brass "dun dun DUN" and a trombone sliding down. B Flash (the lost-and-found photo is taken):
# a celesta sparkle and an accordion sigh. C Ouf (slipped through the closing door): a clarinet run up to a ride bell.
# D Libre (out of the apartment, a level done): a hot-club G minor 6 ending with a violin flourish. E Prochain arrêt
# (the bus stops): the stop bell and an accordion "pa-pom". F Repéré (spotted): a muted-trumpet "uh oh".
# Every one has the ride in it.
N = 4
S = []
t3 = 1 / 3
A = Sec('A', 'Attrape', 3, N)
for t, vo, d, v in [(0, ['D3', 'A3', 'C#4', 'F4'], .35, 96), (1, ['Db3', 'Ab3', 'C4', 'E4'], .35, 100), (2, ['C3', 'G3', 'B3', 'Eb4', 'Ab4'], 2.6, 108)]:
    A.ch('piano', t, d, vo, v)
A.mel('lead', 2.5, [('Bb3', .5), ('A3', .5), ('Ab3', .5), ('G3', .5), ('F#3', 2.5)], v=96, gap=1, lg=1)
for t, p, d in [(0, 'D2', .35), (1, 'Db2', .35), (2, 'C2', 3.5)]: A.n('bass', t, d, p, 104)
A.h(0, 'rm_kick', 96); A.h(1, 'rm_kick', 96); A.h(2, 'rm_kick', 110); A.h(2, 'rm_crash', 96)
for x in (0, 1, 1 + T): A.h(x, 'rm_ride', 80)
for x in (3, 4, 5): A.h(x, 'rm_ride', 64 - (x - 3) * 8); 
A.h(1 + T, 'rm_tomlo', 80); A.h(5.5, 'rm_snare', 40)
A.inst = {'piano': 'brasssec', 'lead': 'trombone2'}
A.vol = {'lead': 1.4}
S.append(A)

B = Sec('B', 'Flash', 3, N)
B.mel('lead', 0, [(p, 1 / 6) for p in ['E5', 'G5', 'B5', 'D6', 'F#6', 'G6', 'B6', 'D7']] + [('E7', 2)], v=82, gap=1)
B.mel('piano', 1.5, [('B4', 1), ('A4', 1), ('G4', 3)], v=70, gap=.98)
B.ch('piano', 3.5, 3, ['E3', 'B3', 'D4'], 56)
B.n('bass', 3.5, 3, 'E2', 78)
B.h(0, 'or_marktree', 76); B.h(0, 'triangle', 70); B.h(1.33, 'rm_bell', 66)
for x in (2, 3, 3 + T, 4, 5, 5 + T): B.h(x, 'lf_ride', 66)
B.inst = {'piano': 'gmaccord', 'lead': 'celesta2'}
S.append(B)

C = Sec('C', 'Ouf', 2, N)
m3(C, 'lead', 0, [('G4', 1), ('Bb4', 1), ('D5', 1), ('F5', 1), ('G5', 1), ('Bb5', 1), ('D6', 2), ('C6', 1), ('D6', 6)], v=90, gap=.92)
C.ch('piano', 2 + T, 2.5, voice('Gm9', 53), 66)
C.n('bass', 2 + T, 2.5, 'G2', 86)
for x in (0, 1, 1 + T, 2): C.h(x, 'rm_ride', 74)
C.h(2 + T, 'rm_bell', 92); C.h(3, 'rm_pedal', 70); C.h(2 + T, 'rm_kick', 70)
S.append(C)

D = Sec('D', 'Libre', 3, N)
m3(D, 'lead', 0, [('D5', 1), ('G5', 1), ('Bb5', 1), ('D6', 1), ('E6', 1), ('G6', 1), ('F#6', 2), ('G6', 1), ('D6', 2), ('Bb5', 1),
                  ('G5', 2), ('A5', 1), ('Bb5', 2), ('C#6', 1), ('D6', 3), ('G6', 15)], v=92, gap=.95)
pompe(D, bars(['Gm6', 'D7'], N), v=72, low=50)
D.ch('piano', 8, 3.5, voice('Gm6', 50) + [74], 84)
vo = voice('Gm6', 55)
for x in range(12): D.n('piano', 8 + x / 6, .14, vo[x % 4], 52 - x * 2)  # a tremolo strum ringing into the last chord
D.n('bass', 0, .8, 'G2', 92); D.n('bass', 2, .8, 'D2', 86); D.n('bass', 4, .8, 'D2', 90); D.n('bass', 6, .8, 'A2', 86); D.n('bass', 8, 3.5, 'G1', 100)
ride(D, kit='rm', v=82, bars_=[0, 1], feather=False)
D.h(8, 'rm_crash', 96); D.h(8, 'rm_kick', 100); D.h(7 + T, 'rm_snare', 80)
D.inst = {'lead': 'gmviolin'}
D.vol = {'lead': 1.1}
S.append(D)

E = Sec('E', 'Prochain arret', 2, N)
E.h(0, 'triangle', 90); E.h(T, 'triangle', 76)
E.mel('lead', 1, [('G4', .5), ('C5', 2.5)], v=80, gap=.95)
E.ch('piano', 1.5, 2.2, voice('C6', 55)[:4], 58)
E.n('bass', 1.5, 2, 'C2', 84)
for x in (1.5, 2.5, 2.5 + T, 3.5): E.h(x, 'lf_ride', 66)
E.inst = {'lead': 'gmaccord'}
S.append(E)

F = Sec('F', 'Repere', 2, N)
F.mel('lead', 0, [('E5', T), ('C#5', 1 + t3)], v=92, gap=1)
F.mel('lead', 2, [('Bb4', T), ('G4', 2)], v=86, gap=1)
F.n('bass', 0, .3, 'A2', 90); F.n('bass', 2, .3, 'Eb2', 90)
F.ch('piano', 2, 1.8, ['Db3', 'G3', 'Cb4', 'F4'], 58)
for x in (0, 1, 1 + T, 2, 3, 3 + T): F.h(x, 'rm_ride', 72)
F.h(1, 'rm_pedal', 66); F.h(3, 'rm_pedal', 66)
F.inst = {'lead': 'harmon'}
F.vol = {'lead': 1.2}
S.append(F)

song(OUT + '/stings.json', 'Minuit: stingers',
 'Six one-shots at 120: Attrapé (caught: a brass dun dun DUN and a trombone sliding down), Flash (the lost-and-found photo: a celesta '
 'sparkle and an accordion sigh), Ouf (slipped through the closing door: a clarinet run up to a ride bell), Libre (out of the '
 'apartment: a hot-club G minor 6 ending with a violin flourish), Prochain arrêt (the bus stops: stop bell and an accordion pa-pom) '
 'and Repéré (spotted: a muted-trumpet uh oh). Each has the ride in it. Fully original.',
 120, 4, 4, {'piano': ('jazzgtr', .8), 'bass': ('dbpizz', .6), 'lead': ('clarinet', .85)}, S, ['A', 'B', 'C', 'D', 'E', 'F'],
 feel=.25, fs='swing', rev=.36, swing=.5, spb=3, key={'r': 7, 'sc': 'minor'}, drumVol=1.1,
 fx={'lead': {'rev': .35, 'pan': .1}, 'piano': {'rev': .3, 'pan': -.15}, 'drums': {'rev': .28}})
