from wf import *
# Reef exploring loop: "Coral Garden". F major at 96 with a gentle sixteenth lilt. One song, one key, one tempo, so
# the game can move between moods on any bar. A: the pale reef before it comes back to life (a few kalimba notes,
# celesta fragments, long bass). B and C: day (bouncing kalimba, a flute and then vibes, shaker and rim clicks).
# D and E: night on the same chords (a slow harp, a breathy low flute, then celesta over held motor vibes).
# Export pale:A, day:B,C and night:D,E.
N = 4
S = []
chP = bars(['Dm7', 'Bbmaj7', 'Fmaj7', 'C7sus4', 'Dm7', 'Bbmaj7', 'Gm7', 'C7sus4'], N)
chB = bars(['Fmaj7', 'Am7', 'Bbmaj7', 'C7sus4', 'Fmaj7', 'Dm7', 'Gm7', 'C7sus4'], N)
chC = bars(['Bbmaj7', 'C', 'Am7', 'Dm7', 'Gm7', 'Am7', 'Bbmaj7', 'C7sus4'], N)
def day_bass(s, ch, v=82):
    for b in range(s.bars):
        t = b * N; sym = at(ch, t); r = root(sym, 33); f = fifth(sym, 33); f = f if f < r + 12 else f - 12
        s.n('bass', t, .9, r, v); s.n('bass', t + 1.5, .4, f, v - 14); s.n('bass', t + 2, .9, r, v - 6)
        s.n('bass', t + 3.5, .4, r + 12, v - 22, c=.6)
def long_bass(s, ch, v=72):
    for b in range(s.bars):
        sym = at(ch, b * N); s.n('bass', b * N, 3.6, root(sym, 33), v)
def day_kit(s):
    for b in range(s.bars):
        t = b * N
        for k in range(16): s.h(t + k * .25, 'shaker', (38 if k % 4 == 0 else 30 if k % 2 == 0 else 22), c=(1 if k % 2 == 0 else .7))
        s.h(t + 1, 'rm_xstick', 44); s.h(t + 3, 'rm_xstick', 48)
        s.h(t, 'br_kick', 60); s.h(t + 2.5, 'br_kick', 46, c=.7)
        s.h(t + 3.5, 'bongohi', 40, c=.5); s.h(t + 3.75, 'bongolo', 36, c=.4)
        if b % 4 == 0: s.h(t, 'triangle', 40)
def night_kit(s):
    for b in range(s.bars):
        t = b * N
        for k in range(8): s.h(t + k * .5, 'shaker', 24 if k % 2 else 30, c=(1 if k % 2 == 0 else .6))
        if b % 2 == 0: s.h(t, 'or_fingercym', 34, c=.7)
    s.h(0, 'or_marktree', 40)

A = Sec('A', 'Pale reef', 8, N)
A.mel('lead', 0, [(None, 2), ('A5', 1), ('F5', 1), ('D5', 4), (None, 2), ('C6', 1), ('A5', 1), ('G5', 4),
                  (None, 2), ('F5', 1), ('A5', 1), ('D6', 4), (None, 2), ('Bb5', 1), ('A5', 1), ('G5', 4)], v=70, gap=1)
arp16(A, chP, v=50, low=57, step=.5, d=.9, c=.45)
long_bass(A, chP, v=66)
for b in range(8): A.h(b * N + 2, 'shaker', 26, c=.5)
A.h(0, 'or_marktree', 36)
A.inst = {'lead': 'celesta2'}
S.append(A)

B = Sec('B', 'Day', 8, N)
B.mel('lead', 0, [('A5', 1), ('C6', .5), ('A5', .5), ('G5', 1), ('E5', 1),   ('C5', 1.5), ('E5', .5), ('G5', 2),
                  ('F5', 1), ('D5', .5), ('F5', .5), ('A5', 1), ('C6', 1),   ('Bb5', 3), (None, 1),
                  ('A5', 1), ('C6', .5), ('A5', .5), ('G5', 1), ('F5', 1),   ('E5', 1.5), ('F5', .5), ('A5', 2),
                  ('Bb5', 1), ('A5', .5), ('G5', .5), ('F5', 1), ('D5', 1),   ('C5', 1), ('D5', 1), ('G5', 2)], v=84, gap=.95)
arp16(B, chB, v=58, low=57, step=.25, pat=(0, 2, 1, 3, 2, 0, 3, 1), d=.4, c=.65)
day_bass(B, chB); day_kit(B)
B.inst = {'lead': 'flute'}
S.append(B)

C = Sec('C', 'Day, vibes', 8, N)
C.mel('lead', 0, [('D6', 1.5), ('C6', .5), ('A5', 1), ('F5', 1),   ('G5', 1), ('E5', 1), ('C5', 2),
                  ('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('A5', 1.5),   ('F5', 2), ('A5', 1), ('C6', 1),
                  ('D6', 1.5), ('Bb5', .5), ('G5', 1), ('A5', 1),   ('C6', 2), ('E6', 2),
                  ('D6', 1), ('C6', 1), ('A5', 1), ('F5', 1),   ('G5', 3), (None, 1)], v=84, gap=1)
arp16(C, chC, v=58, low=57, step=.25, pat=(0, 2, 1, 3, 2, 0, 3, 1), d=.4, c=.65)
day_bass(C, chC); day_kit(C)
C.inst = {'lead': 'vibsoft'}
S.append(C)

D = Sec('D', 'Night', 8, N)
D.mel('lead', 0, [('A4', 2), ('C5', 2),   ('E5', 3), (None, 1),   ('D5', 2), ('F5', 1), ('A5', 1),   ('G5', 4),
                  ('A5', 2), ('G5', 1), ('F5', 1),   ('E5', 2), ('D5', 2),   ('D5', 1), ('F5', 1), ('Bb5', 2),   ('G5', 3), (None, 1)], v=80, gap=1)
arp16(D, chB, v=50, low=48, step=.5, pat=(0, 1, 2, 3, 2, 1, 3, 2), d=1.6)
long_bass(D, chB, v=70); night_kit(D)
D.inst = {'piano': 'harp', 'lead': 'flute'}
S.append(D)

E = Sec('E', 'Night, celesta', 8, N)
E.mel('lead', 0, [('F6', 1), ('D6', 1), ('A5', 2),   ('G5', 1), ('C6', 1), ('E6', 2),   ('E6', 2), ('C6', 2),   ('A5', 1), ('F5', 1), ('D6', 2),
                  ('D6', 3), (None, 1),   ('E6', 1), ('C6', 1), ('G5', 2),   ('F5', 1), ('A5', 1), ('D6', 2),   ('C6', 3), (None, 1)], v=74, gap=1)
for b in range(8):
    sym = at(chC, b * N); vo = voice(sym, 53)[:4]
    E.ch('piano', b * N, 1.9, vo, 46); E.ch('piano', b * N + 2, 1.9, vo, 40)
long_bass(E, chC, v=70); night_kit(E)
E.inst = {'piano': 'vibmotor', 'lead': 'celesta2'}
S.append(E)
print('clashes', sum(check(s, c) for s, c in [(A, chP), (B, chB), (C, chC), (D, chB), (E, chC)]))
A.vol = {'lead': 2.0, 'piano': 1.2}
B.vol = {'lead': 1.4}
C.vol = {'lead': .75}
D.vol = {'lead': 1.2, 'piano': 1.4}
E.vol = {'lead': 1.8, 'piano': 1.6}
song(OUT + '/reef-coral-garden.json', 'Weefling: Coral Garden (reef exploring)',
 'Exploring the reef. F major at 96 with a gentle sixteenth lilt, one key and tempo so the game can change mood on any bar. A: the pale '
 'reef before it comes back to life, a few kalimba notes, celesta fragments and long bass notes. B and C: day, a bouncing kalimba, a '
 'flute and then vibes, a shaker like a stream of bubbles, rim clicks and soft bongos. D and E: night on the same chords, a slow harp '
 'and a breathy low flute, then celesta over held vibes with the motor on. Export pale:A, day:B,C and night:D,E. Fully original.',
 96, 4, 4, {'piano': ('kalimba', .6), 'bass': ('dbpizz', .65), 'lead': ('flute', .75)}, S, ['A', 'B', 'C', 'D', 'E'],
 feel=.3, fs='straight', rev=.42, swing=.55, spb=4, key={'r': 5, 'sc': 'major'}, drumVol=.85,
 fx={'lead': {'rev': .42, 'pan': .12, 'dly': .12, 'dt': .75, 'fb': .25}, 'piano': {'rev': .38, 'pan': -.18}, 'bass': {'cmp': .2}, 'drums': {'rev': .3}})
