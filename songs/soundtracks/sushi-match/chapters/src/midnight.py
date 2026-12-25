from ch import *
# Chapter 6, Midnight: "Midnight Snack". 4/4 at 76 in E-flat, the last light in the kitchen: a felt piano in soft
# ninth chords, an acoustic bass barely there, brushes, the kitchen clock on temple blocks, a celesta tune that keeps
# yawning, then motor vibes, and a music box tucking it in before it loops.
N = 4
def keys(s, ch, v=58, low=51):
    for b in range(s.bars):
        for x, d, k, c in [(0, 1.8, 1, 1), (2.5, 1.3, .8, .85)]:
            t = b * N + x
            s.ch('piano', t, d, voice(at(ch, t), low, drop_root=True), int(v * k), c=c)
def kit(s, v=1.0):
    for b in range(s.bars):
        t = b * N
        s.h(t, 'jb_kick', int(58 * v)); s.h(t + 2.5, 'jb_kick', int(40 * v), c=.5)
        s.h(t + 1, 'jb_tap', int(42 * v)); s.h(t + 3, 'jb_tap', int(46 * v))
        for e in range(8): s.h(t + e * .5, 'jb_pedal', int((34 if e % 2 else 24) * v), c=.85)
        for x in range(4): s.h(t + x, 'or_temple5' if x % 2 == 0 else 'or_temple4', 26 if x else 30)
bass = [(0, 1.8, 'r', 1), (2.5, 1.2, '5', .7)]
chA = bars(['Ebmaj9', 'Cm9', 'Abmaj9', 'Bb7sus4', 'Ebmaj9', ['Gm7', 'C7'], 'Fm9', 'Bb7'], N)
S = []
A = Sec('A', 'Lights low', 8, N)
keys(A, chA); roots(A, chA, bass, v=72, low=31); kit(A)
A.mel('lead', 0, [('G5', 1.5), ('F5', .5), ('Eb5', 1), ('Bb4', 1), ('Eb5', 2), ('D5', 1), ('C5', 1), ('C5', 1.5), ('Eb5', .5), ('G5', 2),
    ('F5', 2), ('Eb5', 1), (None, 1), ('G5', 1.5), ('Bb5', .5), ('D6', 1), ('C6', 1), ('Bb5', 1), ('G5', 1), ('E5', 1), ('G5', 1),
    ('Ab5', 1.5), ('G5', .5), ('F5', 1), ('C5', 1), ('D5', 2), (None, 1), ('Bb4', 1)], v=78, gap=.95)
A.h(0, 'or_windchime', 30)
S.append(A)
chB = bars(['Abmaj7', 'Abm6', 'Gm7', 'C7', 'Fm7', 'Bb7', 'Ebmaj7', 'Bb7sus4'], N)
B = Sec('B', 'Fridge hum', 8, N)
keys(B, chB, v=56); roots(B, chB, bass, v=70, low=31); kit(B, .95)
B.mel('lead', 0, [('C6', 2), ('Bb5', 1), ('G5', 1), ('B5', 2), ('Ab5', 1), ('F5', 1), ('Bb5', 1.5), ('A5', .5), ('G5', 1), ('D5', 1),
    ('E5', 2), ('G5', 1), ('Bb5', 1), ('Ab5', 1.5), ('G5', .5), ('F5', 1), ('C5', 1), ('D5', 1), ('F5', 1), ('Ab5', 1), ('C6', 1),
    ('Bb5', 3), (None, 1), ('Ab5', 1), ('F5', 1), ('Eb5', 2)], v=76, gap=.95)
B.inst = {'lead': 'vibmotor'}
S.append(B)
chC = bars(['Ebmaj9', 'Cm9', 'Fm9', 'Bb7sus4'], N)
C = Sec('C', 'Tucked in', 4, N)
keys(C, chC, v=52); roots(C, chC, [(0, 3.8, 'r', 1)], v=64, low=31); kit(C, .8)
C.mel('lead', 0, [('Bb5', 2), ('G5', 2), ('Eb5', 2), ('D5', 2), ('C5', 2), ('Ab4', 2), ('Bb4', 2), (None, 2)], v=74, gap=.98)
C.inst = {'lead': 'musicbox2'}
S.append(C)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chC)]))
A.vol = {'drums': 1.2}; B.vol = {'lead': .5, 'drums': 1.2}; C.vol = {'lead': 1.1, 'drums': 1.1}
f = OUTC + '/ch6-midnight.json'
song(f, 'Soosh: Midnight Snack (chapter 6, midnight)',
 'Chapter 6, midnight, with one light left on in the kitchen. 4/4 at 76 in E-flat with a lazy swing: a felt piano in soft ninth chords, an '
 'acoustic bass that is barely there, brushes, and the kitchen clock ticking on temple blocks. A celesta tune keeps yawning, motor vibes hum '
 'along with the fridge, and a music box tucks everyone in before it loops. Fully original.',
 76, 4, 4, {'piano': ('felt', .55), 'bass': ('acbass', .58), 'lead': ('celesta2', 1.15)}, S, ['A', 'B', 'C'],
 feel=.4, fs='neo', rev=.45, swing=.6, spb=2, key={'r': 3, 'sc': 'major'},
 fx={'lead': {'rev': .5, 'dly': .15, 'dt': .75, 'fb': .25, 'pan': .15, 'cmp': .4}, 'piano': {'rev': .4, 'pan': -.15, 'flt': -.15, 'cmp': .5}, 'bass': {'flt': -.2}, 'drums': {'rev': .3}})
lowcheck(f)
