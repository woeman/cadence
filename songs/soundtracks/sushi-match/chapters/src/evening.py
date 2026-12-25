from ch import *
# Chapter 5, Evening: "Dinner Service". A jazz waltz at 150 in B-flat as the lamps come on: grand piano comping on the
# second and third beats, a double bass walking, brushes swinging on the ride, a muted trumpet singing the tune and an
# archtop guitar taking the bridge in little runs. Warm and a little grown-up, still cute.
N = 3
def comp(s, ch, v=62, low=55):
    for b in range(s.bars):
        for x, d, k, c in [(1, .6, 1, 1), (2, .5, .85, .8), (2.5, .4, .7, .3)]:
            t = b * N + x
            s.ch('piano', t, d, voice(at(ch, t), low, drop_root=True), int(v * k), c=c)
def two(s, ch, v=88):
    for b in range(s.bars):
        t = b * N; sym = at(ch, t)
        s.n('bass', t, 2.8, root(sym, 33), v)
def walk(s, ch, v=86):
    for b in range(s.bars):
        t = b * N; sym = at(ch, t); r = root(sym, 33)
        nxt = root(at(ch, t + N) if t + N < s.L else ch[0][1], 33)
        s.n('bass', t, .9, r, v); s.n('bass', t + 1, .9, tone(sym, 1, r), v - 12)
        s.n('bass', t + 2, .9, nxt + (1 if nxt <= r else -1), v - 16)
def kit(s, lvl=1):
    for b in range(s.bars):
        t = b * N
        s.h(t, 'jb_kick', 62); s.h(t, 'jb_ride', 62); s.h(t + 1, 'jb_ride', 50); s.h(t + 1.66, 'jb_ride', 40, c=.8); s.h(t + 2, 'jb_ride', 52)
        s.h(t + 1, 'jb_pedal', 42); s.h(t + 2, 'jb_pedal', 46)
        if lvl > 1: s.h(t + 2, 'jb_tap', 40, c=.5); s.h(t + 2.66, 'jb_ghost', 32, c=.5)
chA = bars(['Bbmaj7', 'Bbmaj7', 'Cm7', 'F7', 'Dm7', 'G7', 'Cm7', 'F7', 'Bbmaj7', 'Bb7', 'Ebmaj7', 'Ebm6', 'Dm7', 'G7', 'Cm7', 'F7'], N)
S = []
A = Sec('A', 'Lamps on', 16, N)
comp(A, chA); two(A, chA); kit(A)
A.mel('lead', 0, [('D5', 1), ('F5', 1), ('A5', 1), ('G5', 2), ('F5', 1), ('Eb5', 1), ('G5', 1), ('Bb5', 1), ('A5', 2), ('F5', 1),
    ('F5', 1), ('A5', 1), ('C6', 1), ('B5', 2), ('A5', 1), ('G5', 1.5), ('F5', .5), ('Eb5', 1), ('C5', 2), (None, 1),
    ('D5', 1), ('F5', 1), ('A5', 1), ('Ab5', 2), ('G5', 1), ('G5', 1), ('Bb5', 1), ('D6', 1), ('C6', 2), ('Bb5', 1),
    ('A5', 1), ('F5', 1), ('D5', 1), ('B4', 1), ('D5', 1), ('F5', 1), ('Eb5', 1.5), ('D5', .5), ('C5', 1), ('A4', 2), (None, 1)], v=86, gap=.95)
S.append(A)
chB = bars(['Gm7', 'C7', 'Fmaj7', 'Fmaj7', 'Fm7', 'Bb7', 'Ebmaj7', 'Ebmaj7', 'Em7b5', 'A7', 'Dm7', 'G7', 'Cm7', 'F7', 'Bbmaj7', 'F7'], N)
B = Sec('B', 'Table for two', 16, N)
comp(B, chB, v=58); walk(B, chB); kit(B, 2)
B.mel('lead', 0, [('Bb4', .5), ('D5', .5), ('F5', .5), ('G5', .5), ('Bb5', 1), ('A5', 1), ('G5', 1), ('E5', 1),
    ('F5', .5), ('A5', .5), ('C6', .5), ('E6', .5), ('C6', 1), ('A5', 3),
    ('Ab4', .5), ('C5', .5), ('Eb5', .5), ('F5', .5), ('Ab5', 1), ('G5', 1), ('F5', 1), ('D5', 1),
    ('Eb5', .5), ('G5', .5), ('Bb5', .5), ('D6', .5), ('Bb5', 1), ('G5', 3),
    ('G5', .5), ('Bb5', .5), ('D6', 1), ('Bb5', 1), ('C#6', 1), ('A5', 1), ('G5', 1),
    ('F5', .5), ('A5', .5), ('D6', 1), ('C6', 1), ('B5', 1), ('G5', 1), ('F5', 1),
    ('Eb5', .5), ('G5', .5), ('Bb5', 1), ('G5', 1), ('A5', 1), ('F5', 1), ('Eb5', 1), ('D5', 2), ('F5', 1), ('Eb5', 1), ('C5', 1), ('A4', 1)], v=90, gap=.9)
B.inst = {'lead': 'jazzgtr'}
S.append(B)
chD = bars(['Gm7', 'C7', 'Cm7', 'F7', 'Gm7', 'C7', 'Cm7', 'F7'], N)
D = Sec('D', 'Dessert', 8, N)
comp(D, chD, v=60); walk(D, chD, v=82); kit(D, 2)
for b in (1, 3, 5):  # the piano answers in the gaps
    for i, p in enumerate(sorted(voice(chD[b][1], 62), reverse=True)[:3]): D.n('piano', b * N + 1.5 + i * .5, .45, p, 62 - i * 4)
D.mel('lead', 0, [('D5', 1), ('F5', 1), ('G5', 1), ('Bb5', 2), (None, 1), ('Eb5', 1), ('G5', 1), ('C6', 1), ('A5', 2), (None, 1),
    ('Bb5', 1), ('A5', 1), ('G5', 1), ('E5', 2), ('G5', 1), ('Eb5', 1), ('D5', 1), ('C5', 1), ('A4', 1), ('C5', 1), ('Eb5', 1)], v=84, gap=.92)
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (D, chD)]))
A.vol = {'drums': 1.3}; B.vol = {'drums': 1.3}; D.vol = {'drums': 1.3}
f = OUTC + '/ch5-evening.json'
song(f, 'Soosh: Dinner Service (chapter 5, evening)',
 'Chapter 5, evening, as the lamps come on for dinner. A jazz waltz at 150 in B-flat: grand piano comping on the second and third beats, a double '
 'bass in a slow two that starts walking in the bridge, brushes swinging on the ride, a muted trumpet singing the tune and an archtop guitar '
 'taking the bridge in little runs. A short dessert tag, where the piano answers the trumpet, turns it round. Fully original.',
 150, 3, 4, {'piano': ('salgrand', .95), 'bass': ('dbpizz', .55), 'lead': ('harmon', 1.05)}, S, ['A', 'B', 'A', 'D'],
 feel=.45, fs='swing', rev=.34, swing=.62, spb=2, key={'r': 10, 'sc': 'major'},
 fx={'lead': {'rev': .4, 'pan': .15}, 'piano': {'rev': .32, 'pan': -.18}, 'bass': {'cmp': .25}, 'drums': {'rev': .25}})
lowcheck(f)
