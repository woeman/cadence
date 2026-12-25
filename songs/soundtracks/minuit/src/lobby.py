from jz import *
# Lobby stealth: "Le Hall". Pépin creeps through the building's lobby past the concierge and out of the closing door.
# C minor at 104, swing ride all through. A and B are the sneak (the calm loop): tiptoe staccato walking bass,
# vibes with the motor on holding minor-major chords, a Harmon trumpet with long noir phrases, then a low clarinet.
# C and D are the alert loop: C is a near miss (tremolo strings, ride bell, a bass pedal that won't resolve),
# D is the dash for the door (double-time ride, clarinet running swung eighths, piano stabs).
N = 4
S = []
t3 = 1 / 3
chA = bars(['CmM7', 'CmM7', 'Abmaj7', 'G7b9', 'Cm', 'Fm7', 'Dm7b5', 'G7b9'], N)
A = Sec('A', 'Sneak', 8, N)
A.mel('lead', 0, [(None, 2), ('G4', T), ('C5', t3), ('Eb5', 1),   ('D5', 2 + T), ('C5', t3), ('B4', 1),
                  ('C5', 3), (None, 1),                          (None, 1), ('Ab4', T), ('B4', t3), ('D5', 1), ('F5', 1),
                  ('Eb5', 2), ('D5', T), ('C5', t3), ('G4', 1),   ('Ab4', T), ('C5', t3), ('Eb5', 2), (None, 1),
                  ('F5', T), ('Eb5', t3), ('D5', 1), ('Ab4', 2),  ('B4', 2), (None, 2)], v=84, gap=.96)
comp(A, chA, v=46, low=55, style='hold')
walk(A, chA, v=84, lo=31, hi=46, d=.42, two=[0, 4])
ride(A, kit='rm', v=76)
A.inst = {'lead': 'harmon'}
S.append(A)

chB = bars(['Fm7', 'Bb7', 'Ebmaj7', 'Abmaj7', 'Dm7b5', 'G7b9', 'Cm', ['Dm7b5', 'G7b9']], N)
B = Sec('B', 'Sneak, low', 8, N)
B.mel('lead', 0, [('Ab3', T), ('C4', t3), ('Eb4', 2), ('F4', 1),   ('D4', 1 + T), ('F4', t3), ('Ab4', 2),
                  ('G4', 3), (None, 1),                            (None, 1), ('C5', T), ('Bb4', t3), ('G4', 1), ('Eb4', 1),
                  ('F4', 2), ('Ab4', 1), ('C5', 1),                 ('B4', 1 + T), ('Ab4', t3), ('F4', 2),
                  ('Eb4', T), ('D4', t3), ('C4', 3),                (None, 2), ('F4', T), ('Ab4', t3), ('B4', 1)], v=88, gap=.97)
comp(B, chB, v=50, low=55, style='sparse')
walk(B, chB, v=86, lo=31, hi=46, d=.42)
ride(B, kit='rm', v=78)
comp_snare(B, v=30, density=.2)
B.inst = {'lead': 'clarinet', 'piano': 'salwarm'}
S.append(B)

chC = bars(['Ab7', 'G7b9', 'Ab7', 'G7b9', 'Fm7', 'Dbmaj7', 'Dm7b5', 'G7b9'], N)
C = Sec('C', 'Near miss', 8, N)
C.mel('lead', 0, [('Gb5', 4), ('F5', 4), ('Gb5', 2), ('Ab5', 2), ('Ab5', 2), ('G5', 2),
                  ('Ab5', 4), ('F5', 4), ('Ab5', 2), ('F5', 2), ('B5', 4)], v=80, gap=1)
for b in range(8):
    sym = at(chC, b * N); r = root(sym, 31)
    for x, vv in [(0, 92), (1 + T, 70), (2, 84), (3 + T, 72)]: C.n('bass', b * N + x, .3, r, vv)
    C.ch('piano', b * N + 3 + T, .5, voice(sym, 48)[:4], 66)  # a low stab that pushes into the next bar
    if b % 2 == 1: C.h(b * N + 3 + T, 'rm_tomlo', 64)
ride(C, kit='rm', v=82, bell='rm_bell')
comp_snare(C, v=40, density=.45)
C.inst = {'lead': 'trem', 'piano': 'salgrand'}
S.append(C)

chD = bars(['Cm', 'Cm', 'Fm', 'Fm', 'Ab7', 'G7b9', 'Cm', 'G7b9'], N)
D = Sec('D', 'Dash', 8, N)
m3(D, 'lead', 0, [('C5', 2), ('Eb5', 1), ('G5', 2), ('B5', 1), ('C6', 2), ('Bb5', 1), ('G5', 2), ('Eb5', 1),
                  ('D5', 2), ('Eb5', 1), ('F5', 2), ('F#5', 1), ('G5', 3), (None, 3),
                  ('Ab5', 2), ('G5', 1), ('F5', 2), ('Eb5', 1), ('C5', 2), ('Ab4', 1), ('C5', 2), ('Eb5', 1),
                  ('F5', 6), (None, 4), ('B4', 2),
                  ('C5', 2), ('Eb5', 1), ('Gb5', 2), ('Ab5', 1), ('C6', 3), ('Ab5', 3),
                  ('B5', 2), ('Ab5', 1), ('F5', 2), ('D5', 1), ('B4', 3), (None, 3),
                  ('C5', 2), ('G4', 1), ('C5', 2), ('Eb5', 1), ('G5', 2), ('C6', 1), ('Eb6', 3),
                  ('D6', 2), ('B5', 1), ('Ab5', 2), ('F5', 1), ('D5', 2), ('B4', 1), ('G4', 3)], v=92, gap=.9)
comp(D, chD, v=70, low=55, style='charleston', d=.3)
walk(D, chD, v=94, lo=31, hi=48, dbl=True, d=.6)
ride(D, kit='rm', v=84, dbl=True)
comp_snare(D, v=46, density=.5)
for b in (1, 3, 5): fill(D, b, v=80, kind='kick')
fill(D, 7, v=78, kind='toms')
D.inst = {'lead': 'clarinet', 'piano': 'salgrand'}
S.append(D)

print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chC), (D, chD)]))
A.vol = {'lead': 1.1}
B.vol = {'lead': 1.5, 'piano': 1.1}
C.vol = {'lead': 1.2, 'piano': 1.3, 'drums': 1.1}
D.vol = {'lead': 1.4, 'drums': 1.1}
song(OUT + '/lobby-le-hall.json', 'Minuit: Le Hall (lobby stealth)',
 'Pépin creeps through the lobby past the concierge. C minor at 104 with the swing ride never stopping. A and B are the sneak (export '
 'them as the calm loop): a tiptoe staccato walking bass, vibes with the motor on holding minor-major chords, a Harmon-muted trumpet '
 'with long noir phrases, then a low, creepy clarinet. C and D are the alert loop: C is a near miss (tremolo strings, ride bell, a '
 'bass pedal that will not resolve, low piano pushes), D is the dash for the closing door (double-time ride, the clarinet running '
 'swung eighths, piano stabs, kick "bombs"). Same tempo and key, so the game can switch on any bar. Fully original.',
 104, 4, 4, {'piano': ('vibmotor', 1.0), 'bass': ('dbpizz', .55), 'lead': ('harmon', .75)}, S, ['A', 'B', 'C', 'D'],
 feel=.4, fs='swing', rev=.34, swing=.5, spb=3, key={'r': 0, 'sc': 'minor'}, drumVol=1.15,
 fx={'lead': {'rev': .35, 'pan': .1}, 'piano': {'rev': .3, 'pan': -.2}, 'bass': {'cmp': .25}, 'drums': {'rev': .22}})
