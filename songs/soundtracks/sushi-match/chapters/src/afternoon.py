from ch import *
# Chapter 4, Afternoon: "Tea Break". 5/4 (3+2) at 116 in F: the quiet hour after lunch. Soft Rhodes comping with a
# bossa push, an acoustic bass, jazz brushes, teacup clinks, and a vibes tune that strolls over the odd bar so
# smoothly you only notice the extra beat when you try to count it. A marimba takes the bridge.
N = 5
def split(spec):
    """[[sym] or [sym3, sym2]] per bar: one chord, or one for the 3-group and one for the 2-group"""
    out = []
    for b, c in enumerate(spec):
        if isinstance(c, list): out += [(b * N, c[0]), (b * N + 3, c[1])]
        else: out.append((b * N, c))
    return out
def comp(s, ch, v=66, low=55):
    for b in range(s.bars):
        for x, d, k, c in [(0, 1.2, 1, 1), (1.5, .45, .8, .85), (3, .9, .95, 1), (4.5, .4, .75, .6)]:
            t = b * N + x; look = t + (.5 if x == 4.5 else 0)
            s.ch('piano', t, d, voice(at(ch, look), low, drop_root=True), int(v * k), c=c)
def walk(s, ch, v=86):
    for b in range(s.bars):
        for x, d, k, c in [(0, 1.4, 'r', 1), (1.5, .45, '5', .8), (3, .9, 'r', 1), (4.5, .4, '5', .6)]:
            t = b * N + x; sym = at(ch, t); r = root(sym, 33)
            s.n('bass', t, d, r if k == 'r' else (fifth(sym, 33) if fifth(sym, 33) < r + 9 else fifth(sym, 33) - 12), v - (0 if x in (0, 3) else 14), c=c)
def kit(s, cups=1):
    for b in range(s.bars):
        t = b * N
        s.h(t, 'jb_kick', 70); s.h(t + 3, 'jb_kick', 58)
        for x in (0, 1, 1.5, 2, 3, 4, 4.5): s.h(t + x, 'jb_ride', 58 if x in (0, 3) else 40, c=(1 if x == int(x) else .7))
        s.h(t + 1, 'jb_pedal', 44); s.h(t + 4, 'jb_pedal', 48)
        s.h(t + 2, 'jb_tap', 40, c=.6); s.h(t + 4, 'jb_ghost', 30, c=.5)
        if cups and b % 2 == 1: s.h(t + 4, 'kt_cup', 44, c=.7)
chA = split(['Fmaj7', ['Gm7', 'C7'], 'Am7', 'D7', 'Gm7', ['Bbmaj7', 'C7'], 'Fmaj7', ['Gm7', 'C7']])
tune = [('A5', 1.5), ('G5', .5), ('F5', 1), ('C5', 1), ('E5', 1), ('D5', 1), ('F5', 1), ('Bb5', 1), ('A5', 1), ('G5', 1),
    ('C6', 1.5), ('A5', .5), ('E5', 1), ('G5', 1), ('A5', 1), ('F#5', 1.5), ('A5', .5), ('C6', 1), ('D6', 1), ('C6', 1),
    ('Bb5', 1.5), ('A5', .5), ('G5', 1), ('D5', 1), ('F5', 1), ('D5', 1), ('F5', 1), ('A5', 1), ('G5', 1), ('E5', 1),
    ('F5', 2), ('A5', 1), (None, 1), ('C5', 1), ('D5', 1), ('G5', 1), ('Bb5', 1), ('A5', .5), ('G5', .5), ('E5', 1)]
S = []
A = Sec('A', 'Kettle boiled', 8, N)
comp(A, chA); walk(A, chA); kit(A)
A.mel('lead', 0, tune, v=86, gap=.92)
S.append(A)
chB = split(['Bbmaj7', 'Am7', 'Dm7', 'G7', 'Gm7', 'C7', ['Am7', 'D7'], ['Gm7', 'C7']])
B = Sec('B', 'Biscuit', 8, N)
comp(B, chB, v=68); walk(B, chB); kit(B)
B.mel('lead', 0, [('D6', 1.5), ('C6', .5), ('A5', 1), ('F5', 1), ('D5', 1), ('E5', 1.5), ('G5', .5), ('C6', 1), ('A5', 1), ('E5', 1),
    ('F5', 1.5), ('A5', .5), ('C6', 1), ('D6', 1), ('C6', 1), ('B5', 1.5), ('A5', .5), ('G5', 1), ('F5', 1), ('D5', 1),
    ('Bb5', 1.5), ('A5', .5), ('G5', 1), ('F5', 1), ('D5', 1), ('E5', 1.5), ('G5', .5), ('Bb5', 1), ('C6', 1), ('E6', 1),
    ('C6', 1), ('A5', 1), ('E5', 1), ('F#5', 1), ('A5', 1), ('Bb5', 1), ('G5', 1), ('D5', 1), ('E5', 1), ('C5', 1)], v=90, gap=.9)
B.inst = {'lead': 'marimba'}
B.h(0, 'kt_wine', 40)
S.append(B)
C = Sec('C', 'Second cup', 8, N)
comp(C, chA, v=64, low=58); walk(C, chA, v=82); kit(C)
C.mel('lead', 0, tune[:30] + [('F5', 1.5), ('A5', .5), ('C6', 1), ('A5', 1), ('F5', 1), ('D5', 1), ('G5', 1), ('Bb5', 1), ('A5', .5), ('G5', .5), ('E5', 1)], v=82, gap=.92)
S.append(C)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA)]))
A.vol = {'drums': 1.5}; B.vol = {'lead': .85, 'drums': 1.5}; C.vol = {'drums': 1.5}
f = OUTC + '/ch4-afternoon.json'
song(f, 'Soosh: Tea Break (chapter 4, afternoon)',
 'Chapter 4, the quiet hour after lunch. 5/4, grouped 3+2, at 116 in F major: soft Rhodes comping with a bossa push, an acoustic bass, '
 'jazz brushes on the ride and teacup clinks. The vibes tune strolls over the odd bar so smoothly you only notice the extra beat when you try '
 'to count it, and a marimba takes the bridge. Fully original.',
 116, 5, 4, {'piano': ('rhodessoft', 1.15), 'bass': ('acbass', .5), 'lead': ('vibsoft', .62)}, S, ['A', 'B', 'C'],
 group=[3, 2], feel=.4, fs='latin', rev=.32, swing=.56, spb=2, key={'r': 5, 'sc': 'major'},
 fx={'lead': {'rev': .38, 'pan': .18}, 'piano': {'rev': .3, 'pan': -.18}, 'bass': {'cmp': .25}, 'drums': {'rev': .22}})
lowcheck(f)
