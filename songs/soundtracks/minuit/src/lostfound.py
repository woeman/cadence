from jz import *
# Lost and found: "Objets trouvés", the photo screen when Pépin is caught. A small musette waltz in E minor at 132,
# sad and a little comic, with the ride brushing along. A: the accordion tune over guitar pah-pahs. B: the tune
# turns into a music-box memory on celesta.
N = 3
S = []
t3 = 1 / 3
chA = bars(['Em', 'B7', 'Em', 'E7', 'Am', 'Em', 'F#7', 'B7', 'Em', 'B7', 'Em', 'E7', 'Am', 'Em', 'B7', 'Em'], N)
A = Sec('A', 'Photo', 16, N)
m3(A, 'lead', 0, [('B4', 3), ('E5', 2), ('F#5', 1), ('G5', 3),   ('F#5', 6), ('D#5', 3),   ('E5', 2), ('D#5', 1), ('E5', 3), ('G5', 3),   ('B5', 6), ('G#5', 3),
                  ('A5', 2), ('G5', 1), ('E5', 3), ('C5', 3),   ('B4', 6), ('G4', 3),   ('A#4', 3), ('C#5', 3), ('E5', 3),   ('D#5', 6), (None, 3),
                  ('B4', 3), ('E5', 2), ('F#5', 1), ('G5', 3),   ('A5', 6), ('F#5', 3),   ('G5', 2), ('F#5', 1), ('E5', 3), ('B4', 3),   ('D5', 6), ('G#4', 3),
                  ('C5', 3), ('E5', 3), ('A5', 3),   ('G5', 6), ('B4', 3),   ('A5', 2), ('G5', 1), ('F#5', 3), ('D#5', 3),   ('E5', 6), (None, 3)], v=84, gap=.94)
waltz_pah(A, chA, v=52, low=52)
for b in range(16):
    sym = at(chA, b * N); A.n('bass', b * N, 1.6, root(sym, 33), 86)
ride(A, kit='lf', v=72, feather=False)
S.append(A)
chB = bars(['Cmaj7', 'B7', 'Em', 'A7', 'Am', 'B7', 'Em', 'B7'], N)
B = Sec('B', 'Memory', 8, N)
m3(B, 'lead', 0, [('E6', 3), ('G6', 3), ('B6', 3),   ('A6', 6), ('F#6', 3),   ('G6', 3), ('E6', 3), ('B5', 3),   ('C#6', 6), ('E6', 3),
                  ('C6', 3), ('E6', 3), ('A6', 3),   ('F#6', 6), ('D#6', 3),   ('E6', 9),   ('D#6', 3), ('F#6', 3), ('B5', 3)], v=78, gap=1)
waltz_pah(B, chB, v=50, low=52)
walk(B, chB, v=84, lo=31, hi=47)
ride(B, kit='lf', v=74, feather=False)
B.inst = {'lead': 'celesta2'}
S.append(B)
print('clashes', sum(check(s, c) for s, c in [(A, chA), (B, chB)]))
B.vol = {'lead': 2.0}
song(OUT + '/lost-and-found-objets-trouves.json', 'Minuit: Objets trouvés (lost and found)',
 'The lost-and-found photo screen when Pépin is caught. A small musette waltz in E minor at 132, sad and a little comic, with the ride '
 'brushing along on every beat. A: the accordion tune over archtop guitar pah-pahs. B: the tune turns into a music-box memory on celesta '
 'over a walking bass. Fully original.',
 132, 3, 4, {'piano': ('jazzgtr', 1.1), 'bass': ('dbpizz', .5), 'lead': ('gmaccord', .6)}, S, ['A', 'B'],
 feel=.35, fs='swing', rev=.34, swing=.5, spb=3, key={'r': 4, 'sc': 'minor'}, drumVol=1.1,
 fx={'lead': {'rev': .32, 'pan': .1}, 'piano': {'rev': .25, 'pan': -.22}, 'bass': {'cmp': .2}, 'drums': {'rev': .25}})
