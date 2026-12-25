from ch import *
# Chapter 3, Lunch rush: "Lunchtime Rush". C major at 132, the busiest hour: a steel-pan hook full of little gaps
# (so it never nags), plucked strings bouncing under it, a muted trumpet that keeps its cool in the bridge, trumpet
# stabs and a xylophone when the orders pile up, and the whole kitchen kit going: bowl, frying pan, cutlery drawer.
N = 4
def bounce(s, ch, v=70, low=57):
    for b in range(s.bars):
        for e in range(8):
            t = b * N + e * .5; vo = voice(at(ch, t), low)
            if e % 2 == 0: s.n('piano', t, .4, vo[0] if e % 4 == 0 else vo[1], v + (6 if e == 0 else 0))
            else: s.ch('piano', t, .35, vo[1:3] if len(vo) > 2 else vo, v - 12, c=(1 if e != 7 else .8))
def stabs(s, ch, v=86, low=60):
    for b in range(s.bars):
        for x, k, c in [(1, 1, 1), (3, 1, 1), (3.5, .7, .5), (.5, .6, .3)]:
            t = b * N + x
            s.ch('piano', t, .3, voice(at(ch, t), low, drop_root=True)[:3], int(v * k), c=c)
def kit(s, level):
    for b in range(s.bars):
        t = b * N
        s.h(t, 'kt_bowl', 96); s.h(t + 1.5, 'kt_bowl', 60, c=.6); s.h(t + 2, 'kt_bowl', 88); s.h(t + 3.75, 'kt_bowl', 50, c=.4)
        s.h(t + 1, 'kt_pan', 80); s.h(t + 3, 'kt_pan', 86)
        for e in range(8): s.h(t + e * .5, 'kt_beans', 54 if e % 2 else 36)
        if level >= 2:
            s.h(t + 1, 'kt_drawer', 56); s.h(t + 3, 'kt_drawer', 60)
            for e in (1, 3, 5, 7): s.h(t + e * .5, 'kt_held', 42, c=.9)
        if level >= 3 and b % 4 == 0: s.h(t, 'kt_skillet', 70)
bass = [(0, .7, 'r', 1), (1.5, .35, '8', .5), (2, .7, '5', 1), (3, .35, 'r', .6), (3.5, .35, '5', .55)]
chA = bars(['C', 'Am7', 'Dm7', 'G7', 'C', 'E7', ['F', 'Fm6'], 'G7'], N)
hook = [('E5', .5), ('G5', .5), (None, .5), ('C6', .5), (None, .5), ('G5', .5), ('A5', .5), ('G5', .5),
    ('E5', .5), ('A5', .5), (None, .5), ('C6', .5), (None, .5), ('B5', .5), ('A5', .5), ('G5', .5),
    ('F5', .5), ('A5', .5), (None, .5), ('D6', .5), (None, .5), ('C6', .5), ('A5', .5), ('F5', .5),
    ('G5', .5), ('B5', .5), ('D6', 1), ('B5', .5), ('G5', .5), ('F5', 1),
    ('E5', .5), ('G5', .5), (None, .5), ('C6', .5), (None, .5), ('G5', .5), ('A5', .5), ('G5', .5),
    ('E5', .5), ('G#5', .5), (None, .5), ('B5', .5), (None, .5), ('D6', .5), ('B5', .5), ('G#5', .5),
    ('A5', .5), ('C6', .5), ('A5', .5), ('F5', .5), ('Ab5', .5), ('F5', .5), ('D5', .5), ('C5', .5),
    ('B4', .5), ('D5', .5), ('F5', .5), ('G5', .5), ('B5', 1), (None, 1)]
S = []
A = Sec('A', 'Orders in', 8, N)
bounce(A, chA); roots(A, chA, bass, v=94, low=33); kit(A, 1)
A.mel('lead', 0, hook, v=92, gap=.85)
S.append(A)
chB = bars(['Fmaj7', 'Em7', 'Dm7', 'G7', 'Fmaj7', ['Em7', 'A7'], 'Dm7', ['G7sus4', 'G7']], N)
B = Sec('B', 'Keep cool', 8, N)
bounce(B, chB, v=64); roots(B, chB, bass, v=90, low=33); kit(B, 1)
B.mel('lead', 0, [('A5', 1.5), ('G5', .5), ('E5', 1), ('C5', 1), ('G5', 1.5), ('F5', .5), ('D5', 1), ('B4', 1),
    ('F5', 1.5), ('E5', .5), ('D5', 1), ('A5', 1), ('G5', 3), (None, 1), ('C6', 1.5), ('A5', .5), ('G5', 1), ('E5', 1),
    ('G5', 1), ('B5', 1), ('C#6', 1), ('A5', 1), ('F5', 1), ('A5', 1), ('C6', 1), ('D6', 1), ('C6', 2), ('B5', 2)], v=88, gap=.95)
B.inst = {'lead': 'harmon'}
S.append(B)
C = Sec('C', 'Order up', 8, N)
stabs(C, chA); roots(C, chA, bass, v=98, low=33); kit(C, 3)
C.mel('lead', 0, hook[:-2] + [('D6', 1), ('G5', 1)], v=96, gap=.85)
C.inst = {'piano': 'trpstab', 'lead': 'xylo'}
S.append(C)
chD = bars(['Am7', 'D7', 'Dm7', 'G7', 'Em7', 'A7', 'Dm7', 'G7'], N)
D = Sec('D', 'Last tables', 8, N)
bounce(D, chD, v=66); roots(D, chD, bass, v=94, low=33); kit(D, 2)
D.mel('lead', 0, [('C6', .5), ('A5', .5), ('E5', .5), ('A5', .5), ('C6', 1), ('B5', 1), ('A5', .5), ('F#5', .5), ('D5', .5), ('F#5', .5), ('A5', 1), ('C6', 1),
    ('F5', .5), ('A5', .5), ('C6', .5), ('D6', .5), ('C6', .5), ('A5', .5), ('F5', 1), ('G5', .5), ('B5', .5), ('D6', .5), ('F6', .5), ('D6', 1), ('B5', 1),
    ('B5', .5), ('G5', .5), ('E5', .5), ('G5', .5), ('B5', 1), ('D6', 1), ('C#6', .5), ('A5', .5), ('E5', .5), ('G5', .5), ('A5', 1), ('C#6', 1),
    ('D6', 1), ('C6', .5), ('A5', .5), ('F5', 1), ('A5', 1), ('G5', .5), ('A5', .5), ('B5', .5), ('D6', .5), ('F6', 1), (None, 1)], v=90, gap=.85)
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA), (D, chD)]))
B.vol = {'lead': .95, 'drums': .9}; C.vol = {'lead': .62, 'drums': 1.05}; D.vol = {'lead': 1.1}
f = OUTC + '/ch3-lunch-rush.json'
song(f, 'Soosh: Lunchtime Rush (chapter 3, lunch rush)',
 'Chapter 3, the lunch rush, the busiest hour of the day. C major at 132: a steel-pan hook full of little gaps so it never nags, plucked strings '
 'bouncing a low note on the beat and a dyad off it, and a muted trumpet that keeps its cool in the bridge. When the orders pile up, trumpet '
 'stabs and a xylophone take over. The whole kitchen kit plays: a wooden-bowl kick, a frying-pan backbeat, the cutlery drawer and the odd '
 'skillet crash. Fully original.',
 132, 4, 4, {'piano': ('pizz', .7), 'bass': ('dbpizz', .58), 'lead': ('steeldrum', 1.15)}, S, ['A', 'B', 'C', 'D'],
 feel=.3, fs='straight', rev=.26, swing=.53, spb=4, key={'r': 0, 'sc': 'major'},
 fx={'lead': {'rev': .3, 'pan': .15}, 'piano': {'rev': .24, 'pan': -.2}, 'bass': {'cmp': .3}, 'drums': {'rev': .18}})
lowcheck(f)
