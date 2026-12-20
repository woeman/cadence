from jz import *
# Mirror pose mode: "Miroir". Pépin strikes poses in a hallway mirror. A slinky 5/4 at 168 in A dorian, counted
# 2+3, the ride swinging in five with cross-stick clicks like finger snaps. A: vibes over an archtop vamp and a
# bass ostinato. B: the guitar takes a tune in octaves while a piano comps. C: a vibes solo. D: the tune on
# Harmon-muted trumpet.
N = 5
S = []
G = (2, 3)
chA = bars(['Am9', 'Am9', 'D9', 'D9', 'Am9', 'Am9', 'Fmaj7#11', 'E7#9'], N)
tune = [('E5', 3), ('A5', 3), (None, 2), ('G5', 1), ('B5', 3), ('A5', 3),   ('G5', 6), ('E5', 3), ('C5', 2), ('B4', 1), (None, 3),
        ('F#5', 3), ('A5', 3), (None, 2), ('C6', 1), ('E6', 3), ('D6', 3),   ('C6', 6), ('A5', 3), ('F#5', 2), ('E5', 1), (None, 3),
        ('E5', 3), ('A5', 3), (None, 2), ('G5', 1), ('C6', 3), ('B5', 3),   ('A5', 6), ('G5', 3), ('E5', 2), ('G5', 1), (None, 3),
        ('B5', 3), ('A5', 3), ('E5', 3), ('C5', 3), ('A4', 3),              ('G5', 6), ('G#5', 3), (None, 6)]
def ostinato(s, ch, v=92):
    for b in range(s.bars):
        t = b * N; sym = at(ch, t); r = root(sym, 33); f = fifth(sym, 33)
        sev = r + chord(sym)[1][3] - 12 if len(chord(sym)[1]) > 3 else r + 10 - 12
        for x, p, d, vv in [(0, r, .9, v), (1 + T, f, .3, v - 18), (2, sev if sev >= 28 else sev + 12, .9, v - 6), (3 + T, r, .3, v - 20), (4, f, .8, v - 10)]:
            s.n('bass', t + x, d, p, vv + rnd.randint(-3, 3))
def comp5(s, ch, v=60, low=54):
    for b in range(s.bars):
        t = b * N; vo = shell(at(ch, t), low)
        s.ch('piano', t, .5, vo, v); s.ch('piano', t + 2 + T, .35, vo, v - 6, c=.9); s.ch('piano', t + 4 + T, .25, vo, v - 14, c=.45)
def kit5(s, v=82):
    ride(s, kit='rm', v=v, num=5, groups=G)
    for b in range(s.bars):
        for x in (1, 3): s.h(b * N + x, 'rm_xstick', 52 + rnd.randint(-4, 4))
A = Sec('A', 'Pose', 8, N)
m3(A, 'lead', 0, tune, v=90, gap=.9)
comp5(A, chA); ostinato(A, chA); kit5(A)
S.append(A)
chB = bars(['Fmaj7#11', 'Fmaj7#11', 'Em7', 'Am9', 'Dm9', 'G13', 'Fmaj7#11', 'E7#9'], N)
B = Sec('B', 'Strut', 8, N)
m3(B, 'lead', 0, [('A4', 6), ('B4', 3), ('C5', 3), ('E5', 3),   ('D5', 9), (None, 6),   ('G4', 3), ('B4', 3), ('D5', 3), ('E5', 3), ('G5', 3),
                  ('E5', 9), (None, 6),   ('F5', 3), ('A5', 3), ('C6', 3), ('A5', 3), ('E5', 3),   ('F5', 6), ('E5', 3), ('B4', 3), ('D5', 3),
                  ('C5', 3), ('E5', 3), ('B5', 6), ('A5', 3),   ('G#5', 6), ('G5', 3), (None, 6)], v=86, gap=.95)
# the guitar plays its tune in octaves, the Django way
for n in list(B.notes['lead']): B.n('lead', n['t'], n['d'], n['p'] - 12, n['v'] - 10)
comp5(B, chB, v=58, low=55); ostinato(B, chB); kit5(B, v=84)
B.inst = {'lead': 'jazzgtr', 'piano': 'salgrand'}
S.append(B)
C = Sec('C', 'Solo', 8, N)
hot_solo(C, chA, lo=64, hi=86, v=84, seed=5)
comp5(C, chA, v=56); ostinato(C, chA); kit5(C, v=84); comp_snare(C, v=34, density=.25)
S.append(C)
D = Sec('D', 'Pose again', 8, N)
m3(D, 'lead', 0, tune, v=92, gap=.94)
comp5(D, chA); ostinato(D, chA); kit5(D, v=86)
fill(D, 7, v=66)
D.inst = {'lead': 'harmon'}
S.append(D)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB), (D, chA)]))
B.vol = {'lead': 1.2, 'piano': 1.0}
D.vol = {'lead': .9}
song(OUT + '/mirror-miroir.json', 'Minuit: Miroir (mirror pose mode)',
 'Pépin strikes poses in a hallway mirror. A slinky 5/4 at 168 in A dorian, counted 2+3, with the ride swinging in five and cross-stick '
 'clicks like finger snaps. A: vibes over an archtop vamp and a bass ostinato. B: the guitar takes a tune in octaves while a piano comps. '
 'C: a vibes solo. D: the tune again on Harmon-muted trumpet. Fully original.',
 168, 5, 4, {'piano': ('jazzgtr', 1.2), 'bass': ('dbpizz', .55), 'lead': ('vibhard', .8)}, S, ['A', 'B', 'C', 'D'],
 feel=.35, fs='swing', rev=.3, swing=.5, spb=3, group=[2, 3], key={'r': 9, 'sc': 'dorian'}, drumVol=1.1,
 fx={'lead': {'rev': .3, 'pan': .12}, 'piano': {'rev': .22, 'pan': -.22}, 'bass': {'cmp': .25}, 'drums': {'rev': .22}})
