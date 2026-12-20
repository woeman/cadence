from sm import *
# Cutscene: "Forty Winks". The chef nods off in the kitchen. A 3/4 lullaby in G at 80: a music box sings, a harp
# rocks the cradle, a kitchen clock tick-tocks on temple blocks and a low bassoon snores on every other bar (soft, long
# low notes, with a little puff on the way out). The middle yawns through C minor and E-flat before it drifts home.
N = 3
def cradle(s, ch, v=58):
    for b in range(s.bars):
        t0 = b * N
        sym = [c for c in ch if c[0] <= t0 + 1e-6][-1][1]
        r = root(sym, 43); vo = voice(sym, r + 1)
        seq = [r, r + 7, r + 12, vo[1] + 12 if vo[1] < r + 12 else vo[1], r + 19, r + 24]
        for i, p in enumerate(seq): s.n('piano', t0 + i * .5, 1.6, p, v + (8 if i == 0 else 0) - (i % 2) * 6)
def snore(s, ch, v=60):
    for b in range(s.bars):
        t0 = b * N
        sym = [c for c in ch if c[0] <= t0 + 1e-6][-1][1]
        r = root(sym, 38)
        if b % 2 == 0: s.n('bass', t0, 2.8, r, v)          # zzz
        else:
            s.n('bass', t0, 1.2, r, v - 14)
            s.n('bass', t0 + 2, .5, r + 9, v - 26, c=.75)    # puff
def clock(s, v=34):
    for b in range(s.bars):
        for x in range(3): s.h(b * N + x, 'or_temple5' if (b * N + x) % 2 == 0 else 'or_temple4', v if x == 0 else v - 6)
S = []
chA = bars(['G', 'Em7', 'Cmaj7', 'D7', 'G', 'E7', 'Am7', 'D7'], N)
mA = [('B5', 1.5), ('A5', .5), ('G5', 1), ('E5', 2), ('G5', 1), ('G5', 1.5), ('E5', .5), ('C5', 1), ('D5', 1), ('F#5', 1), ('A5', 1),
      ('B5', 1.5), ('A5', .5), ('G5', 1), ('G#5', 1.5), ('F#5', .5), ('E5', 1), ('C6', 1.5), ('B5', .5), ('A5', 1)]
A = Sec('A', 'Nodding off', 8, N)
cradle(A, chA); snore(A, chA); clock(A)
A.mel('lead', 0, mA + [('F#5', 1.5), ('E5', .5), ('D5', 1)], v=78, gap=.98)
A.h(0, 'or_windchime', 44)
S.append(A)
B = Sec('B', 'Big yawn', 8, N)
chB = bars(['C', 'Cm6', 'Bm7', 'E7', 'Am7', 'Ebmaj7', 'D7sus4', 'D7'], N)
cradle(B, chB, v=54); snore(B, chB, v=58); clock(B, v=30)
B.mel('lead', 0, [('E5', 1), ('G5', 1), ('C6', 1), ('C6', 1.5), ('A5', .5), ('Eb5', 1), ('D5', 1), ('F#5', 1), ('A5', 1),
    ('G#5', 1.5), ('B5', .5), ('D6', 1), ('C6', 1), ('A5', 1), ('E5', 1), ('Bb5', 1.5), ('G5', .5), ('D5', 1), ('G5', 2), ('A5', 1), ('F#5', 2), (None, 1)], v=74, gap=.98)
B.h(15, 'or_marktree', 36); B.h(23, 'triangle', 34)
S.append(B)
C = Sec('C', 'Sweet dreams', 8, N)
cradle(C, chA, v=52); snore(C, chA, v=56); clock(C, v=28)
C.mel('lead', 0, mA + [('A5', 1), ('F#5', 1), ('D5', 1)], v=72, gap=.98)
C.inst = {'lead': 'vibsoft'}; C.vol = {'lead': .8}
C.h(0, 'triangle', 36); C.h(21, 'or_windchime', 38)
S.append(C)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA)]))
song(OUT + '/cutscene-forty-winks.json', 'Sushi match: Forty Winks (sleepy chef)',
 'The chef nods off in the kitchen. A 3/4 lullaby in G at 80: a music box sings, a harp rocks the cradle in rising arpeggios, a kitchen clock '
 'tick-tocks on temple blocks, and a low bassoon snores every other bar, a long soft low note with a little puff on the way out. '
 'The middle yawns through C minor and E-flat before drifting home, and the vibes dream the tune the second time. Fully original.',
 80, 3, 4, {'piano': ('harp', .7), 'bass': ('bassoon', .9), 'lead': ('musicbox2', 1.05)}, S, ['A', 'B', 'C'],
 feel=.35, fs='straight', rev=.5, swing=.5, spb=2, key={'r': 7, 'sc': 'major'},
 fx={'lead': {'rev': .5, 'pan': .15}, 'piano': {'rev': .5, 'pan': -.2}, 'bass': {'rev': .35, 'flt': -.2}, 'drums': {'rev': .3, 'pan': .25}})
