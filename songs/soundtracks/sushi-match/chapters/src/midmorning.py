from ch import *
# Chapter 2, Mid-morning: "Market Basket". G major at 112 with a little swing: a strummed ukulele, a bouncing
# plucked double bass, a clarinet tune, a mandolin bridge, and the kitchen kit tapping along (wooden bowl, spoon,
# coffee beans). A call-and-answer haggle where pots and corks answer the clarinet turns it round.
N = 4
def strum(s, ch, v=70, low=60):
    pat = [(0, 'd', 1.0), (1, 'd', .8), (1.5, 'u', .7), (2.5, 'u', .75), (3, 'd', .9), (3.5, 'u', .7)]
    for b in range(s.bars):
        for (x, dr, k) in pat:
            t = b * N + x; vo = voice(at(ch, t), low)[:4]
            if dr == 'u': vo = vo[::-1]
            for i, p in enumerate(vo): s.n('piano', t + i * .02, .55 if dr == 'd' else .4, p, int(v * k) - i * 3, c=(1 if x != 2.5 else .75))
def kit(s, level):
    for b in range(s.bars):
        t = b * N
        s.h(t, 'kt_bowl', 84); s.h(t + 2, 'kt_bowl', 74); s.h(t + 2.5, 'kt_bowl', 50, c=.45)
        s.h(t + 1, 'kt_spoon', 62); s.h(t + 3, 'kt_spoon', 66)
        for e in range(8): s.h(t + e * .5, 'kt_beans', 50 if e % 2 else 34)
        if level >= 2: s.h(t + 3, 'kt_drawer', 52, c=.5)
        if level >= 3:
            s.h(t + 1, 'kt_pan', 58); s.h(t + 3, 'kt_pan', 62)
            for e in (1, 3, 5, 7): s.h(t + e * .5, 'kt_held', 40, c=.85)
bass = [(0, .8, 'r', 1), (1.5, .4, '5', .6), (2, .8, '5', 1), (3.5, .4, '8', .5)]
chA = bars(['G', 'Cmaj7', 'Am7', 'D7', 'Bm7', 'E7', 'Am7', 'D7'], N)
tuneA = [(None, .5), ('D5', .5), ('G5', .5), ('A5', .5), ('B5', 1), ('G5', 1), ('E5', 1.5), ('G5', .5), ('B5', 1), ('A5', 1),
    ('C6', .5), ('B5', .5), ('A5', .5), ('G5', .5), ('E5', 1), ('C5', 1), ('D5', 1.5), ('F#5', .5), ('A5', 1), ('C6', 1),
    ('B5', 1.5), ('A5', .5), ('F#5', 1), ('D5', 1), ('G#5', 1.5), ('B5', .5), ('D6', 1), ('B5', 1),
    ('C6', .5), ('B5', .5), ('A5', .5), ('E5', .5), ('G5', 1), ('A5', 1), ('F#5', 1.5), ('A5', .5), ('C6', 1), (None, 1)]
S = []
A = Sec('A', 'Off to market', 8, N)
strum(A, chA); roots(A, chA, bass, v=90, low=36); kit(A, 1)
A.mel('lead', 0, tuneA, v=86, gap=.9)
S.append(A)
chB = bars(['Cmaj7', 'D', 'Bm7', 'Em7', 'Am7', 'D7', 'G', ['Am7', 'D7']], N)
B = Sec('B', 'Fruit stall', 8, N)
strum(B, chB, v=66); roots(B, chB, bass, v=88, low=36); kit(B, 2)
B.mel('lead', 0, [('E5', .5), ('G5', .5), ('B5', .5), ('C6', .5), ('B5', 1), ('G5', 1), ('F#5', .5), ('A5', .5), ('D6', 1), ('A5', 1), ('F#5', 1),
    ('D5', .5), ('F#5', .5), ('B5', .5), ('A5', .5), ('F#5', 1), ('D5', 1), ('G5', .5), ('B5', .5), ('E6', 1), ('D6', 1), ('B5', 1),
    ('C6', .5), ('E6', .5), ('C6', .5), ('A5', .5), ('G5', 1), ('E5', 1), ('F#5', .5), ('A5', .5), ('C6', .5), ('A5', .5), ('F#5', 1), ('D5', 1),
    ('B4', .5), ('D5', .5), ('G5', .5), ('B5', .5), ('D6', 1), ('B5', 1), ('C6', 1), ('A5', 1), ('F#5', 1), ('D5', 1)], v=92, gap=.9)
B.inst = {'lead': 'mandolin'}
S.append(B)
C = Sec('C', 'Full basket', 8, N)
strum(C, chA, v=72); roots(C, chA, bass, v=94, low=36); kit(C, 3)
C.mel('lead', 0, tuneA[:-1] + [('D6', 1)], v=96, gap=.9)
C.inst = {'lead': 'mandolin'}
C.h(0, 'kt_skillet', 60)
S.append(C)
chD = bars(['Em7', 'A7', 'Am7', 'D7', 'Em7', 'A7', 'Am7', 'D7'], N)
D = Sec('D', 'Haggling', 8, N)
strum(D, chD, v=60); roots(D, chD, [(0, .8, 'r', 1), (2, .8, '5', 1)], v=86, low=36)
for b in range(8):
    t = b * N
    for e in range(8): D.h(t + e * .5, 'kt_beans', 46 if e % 2 else 30)
    D.h(t + 1, 'kt_spoon', 56); D.h(t + 3, 'kt_spoon', 60)
for b in (0, 1, 4):  # the pots answer
    t = b * N
    for x, k, v in [(2, 'kt_knock', 74), (2.5, 'kt_cork', 70), (3, 'kt_panhi', 72), (3.5, 'kt_cork', 66)]: D.h(t + x, k, v)
D.mel('lead', 0, [('B5', .5), ('G5', .5), ('E5', 1), (None, 2), ('C#6', .5), ('A5', .5), ('G5', 1), (None, 2),
    ('C6', .5), ('A5', .5), ('E5', .5), ('G5', .5), ('A5', 1), (None, 1), ('F#5', .5), ('A5', .5), ('C6', .5), ('D6', .5), ('C6', 1), ('A5', 1),
    ('G5', .5), ('B5', .5), ('E5', 1), (None, 2), ('C#5', 1), ('E5', 1), ('G5', 1), ('A5', 1), ('C6', 1.5), ('B5', .5), ('A5', 1), ('G5', 1),
    ('F#5', 1), ('A5', 1), ('D5', 1), (None, 1)], v=86, gap=.9)
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (C, chA), (D, chD)]))
A.vol = {}; B.vol = {'lead': 1.1}; C.vol = {'lead': 1.1, 'drums': 1.1}
f = OUTC + '/ch2-mid-morning.json'
song(f, 'Soosh: Market Basket (chapter 2, mid-morning)',
 'Chapter 2, mid-morning, the chef back from the market with a full basket. G major at 112 with a little swing: a strummed ukulele, a bouncing '
 'plucked double bass and a clarinet tune that skips up the chords, with a mandolin taking the bridge and then the tune. The kitchen kit '
 'taps along on a wooden bowl, a spoon and coffee beans, and in the haggling bit at the end the pots and corks answer the clarinet. Fully original.',
 112, 4, 4, {'piano': ('ukulele', .66), 'bass': ('dbpizz', .52), 'lead': ('clarinet', 1.05)}, S, ['A', 'B', 'C', 'D'],
 feel=.35, fs='soul', rev=.28, swing=.56, spb=2, key={'r': 7, 'sc': 'major'},
 fx={'lead': {'rev': .3, 'pan': .15}, 'piano': {'rev': .22, 'pan': -.22}, 'bass': {'cmp': .3}, 'drums': {'rev': .2}})
lowcheck(f)
