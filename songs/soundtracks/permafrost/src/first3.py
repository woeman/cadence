# The first three: the sleigh run (4/4), walking by the lake (5/4), above the clouds (7/4)
from pf import *

def low_pass():
    t = Tune('the-low-pass', 'The Low Pass', 'The sleigh run by day. A deep, muffled bass leaves holes for the snow, a suitcase Rhodes pushes the changes, and a one-voice synth thinks out loud on top. Dm9 slips to Ebmaj9 a half step up and walks home through a ii-V in Bb; the bridge moves by whole steps (Abmaj9, Gbmaj9) until Em9 turns into A13sus by changing only its bass note. It ends in D major, a half step down from Ebmaj9.',
             88, 4, swing=.55, feel=.5, fs='soul', rev=.3, key={'r': 2, 'sc': 'dorian'}, seed=11)
    Dm = Ch('Dm9', 'D2', 'F3 A3 C4 E4'); F = Ch('Fmaj9', 'F1', 'E3 G3 A3 C4'); Eb = Ch('Ebmaj9', 'Eb2', 'D3 F3 G3 Bb3')
    Cm = Ch('Cm9', 'C2', 'Eb3 G3 Bb3 D4'); F13 = Ch('F13', 'F1', 'Eb3 G3 A3 D4'); Bb = Ch('Bbmaj9', 'Bb1', 'D3 F3 A3 C4')
    Gm = Ch('Gm9', 'G1', 'F3 A3 Bb3 D4'); Eh = Ch('Em7b5', 'E1', 'G3 Bb3 D4', fifth=6); A7 = Ch('A7#5', 'A1', 'G3 C#4 F4', fifth=8)
    A = [Dm, F, Eb, [(Cm, 8), (F13, 8)], Bb, Gm, [(Eh, 8), (A7, 8)], Dm]
    Ab = Ch('Abmaj9', 'Ab1', 'C4 Eb4 G4 Bb3'.replace('Bb3', '') + ' Bb3'); Gb = Ch('Gbmaj9', 'Gb1', 'Bb3 Db4 F4 Ab3'.replace(' Ab3', '') + ' Ab3')
    Em = Ch('Em9', 'E1', 'G3 B3 D4 F#4'); As = Ch('A13sus', 'A1', 'G3 B3 D4 F#4'); D = Ch('Dmaj9', 'D2', 'F#3 A3 C#4 E4'); Bbx = Ch('Bb7#11', 'Bb1', 'Ab3 D4 E4')
    B = [Ab, Ab, Gb, Gb, Em, As, D, [(Bbx, 8), (A7, 8)]]
    b1 = [(0, 3.2, 'R', 4), (3, 1, 'g', 0), (6, 1.4, 'O', 0), (7.5, .5, 'g', 0), (10, 2.6, 'R', -4), (13, 1, '5', -8), (14, 2, '7', -4)]
    b2 = [(0, 2.4, 'R', 3), (4, 1, 'g', 0), (6, 1.3, '5', -4), (7, 2.2, 'O', 0), (10, 1.6, '7', -3), (12, 1.6, '5', -5), (14, 1.8, 'a', -6)]
    bs = [(0, 2.8, 'R', 3), (3, 1, 'g', 0), (6, 1.6, '7', -4), (8, 2.8, 'R', 2), (11, 1, 'g', 0), (12, 1.6, '5', -4), (14, 1.8, 'b', -6)]
    c1 = [(0, 5.5, 2), (7, 1.4, -8), (10, 5, -3)]; c2 = [(0, 3, 0), (6, 1.3, -8), (8, 5.5, -4), (14, 1.8, -8)]
    def beat(s, full=True, open_=False):
        hits(s, 'x......x..x.....' + '/' + 'x.....g...x....o', 'du_kick', 84)
        hits(s, '....x.......x...', 'du_snare', 70)
        hits(s, '.......g.g......' + '/' + '..g......g.....g', 'du_snare', 40)
        hits(s, 'x.g.x.g.x.gxx.g.' + '/' + 'x.gox.g.x.g.x.go', 'du_chh', 56)
        if full:
            hits(s.over, '......x..x....xx' + '/' + '...x..x.....x.xx', 'conga', 54)
            hits(s.over, '..x.......x.....', 'congamute', 46); hits(s.over, '..............x.' + '/' + '...........x....', 'tumba', 50)
            hits(s.over, 'g.x.g.x.g.x.g.x.', 'cabasa', 36)
        if open_: hits(s, '..............x.', 'du_ohh', 46)
    # A intro
    s = t.sec('A', 'Snow light', [Dm, F, Eb, [(Cm, 8), (F13, 8)]]); comp(s, [[(0, 14, -4)], [(0, 6, -6), (8, 6, -8)]], v=58)
    bass(s, [[(0, 5, 'R', -4), (10, 4, '5', -10)], [(0, 5, 'R', -6), (12, 3.6, 'a', -12)]], v=80)
    hits(s, 'x.g.x.g.x.g.x.g.', 'du_chh', 46, bars=[2, 3]); hits(s, '....x.......x...', 'du_xstick', 52, bars=[2, 3]); hits(s, 'x.........x.....', 'du_kick', 70, bars=[2, 3])
    line(s, 'lead', 'r:16 | r:8 A5:2@58 G5:2@54 E5:4@56 | r:16 | r:12 A4:1@60 C5:1@62 ~D5:2@66', 60)
    pad(s.over, v=40, notes=[0, 2])
    # B theme
    s = t.sec('B', 'Theme', A); beat(s); comp(s, [c1, c2]); bass(s, [b1, b2, b1, bs, b1, b2, bs, b1])
    line(s, 'lead', '''r:2 A4:2 C5:2 ~D5:6 C5:1 D5:1 E5:2 | ~E5:6 D5:2 C5:4 A4:2 r:2 | r:2 Bb4:2 D5:2 ~F5:6 G5:2 F5:2 | Eb5:4 D5:2 Bb4:2 ~D5:4 C5:2 A4:2
        | C5:8 r:2 F4:2 A4:2 C5:2 | D5:6 Bb4:2 ~A4:6 r:2 | G4:2 Bb4:2 D5:2 E5:2 F5:3 ~Eb5:1 C#5:4 | ~D5:2 E5:10 r:4''', 82)
    # C theme again, answering higher
    s = t.sec('C', 'Theme, higher', A); beat(s, open_=True); comp(s, [c2, c1]); bass(s, [b1, b2, b2, bs, b1, b1, bs, b2])
    line(s, 'lead', '''r:2 A4:1 C5:1 D5:2 ~F5:6 E5:2 D5:2 | C5:2 ~E5:6 r:2 G5:2 E5:2 C5:2 | ~D5:4 F5:2 G5:4 ~Bb5:4 r:2 | G5:4 Eb5:2 D5:2 ~A5:3 G5:1 D5:4
        | ~C5:6 D5:2 F5:4 r:4 | Bb5:3 A5:1 F5:4 D5:4 r:4 | D5:4 Bb4:2 G4:2 C#5:4 ~F5:2 C#5:2 | D5:11 r:5''', 82)
    pad(s.over, v=34, notes=[1, 3], shift=12)
    # D bridge
    s = t.sec('D', 'Over the top', B); beat(s, full=True); comp(s, [[(0, 9, 0), (10, 5, -6)], [(0, 4, -4), (6, 9, -4)]], v=58)
    bass(s, [[(0, 6, 'R', 2), (6, 2, '5', -6), (10, 4, 'O', -6), (14, 2, '5', -10)], [(0, 5, 'R', 0), (8, 2, '7', -8), (10, 3, '5', -6), (14, 1.8, 'a', -8)]] * 3 + [b1, bs])
    line(s, 'lead', '''r:4 Eb5:4 ~G5:6 F5:2 | Eb5:2 C5:4 ~Bb4:6 r:4 | r:4 Db5:4 ~F5:6 Eb5:2 | Db5:2 Bb4:4 ~Ab4:6 r:4
        | r:2 B4:2 D5:2 ~F#5:6 G5:2 F#5:2 | E5:4 D5:2 B4:4 r:2 D5:2 E5:2 | ~F#5:10 E5:2 C#5:4 | E5:4 D5:4 C#5:4 ~F5:4''', 76)
    pad(s.over, v=44); arp(s.over, 'lead', [2, None, None, 0, None, 1, None, None], 2, v=44, d=3)
    # E, F solo
    s = t.sec('E', 'Solo', A); beat(s); comp(s, [c1, c2], v=58); bass(s, [b1, b2, b1, bs, b2, b1, bs, b1])
    line(s, 'lead', '''r:3 A5:1 C6:2 A5:1 G5:1 F5:2 D5:2 ~E5:4 | r:2 C5:1 D5:1 E5:1 G5:1 A5:2 ~C6:4 A5:2 G5:2 | F5:3 G5:1 ~Bb5:4 r:2 D5:1 F5:1 G5:1 F5:1 D5:1 C5:1
        | Bb4:2 C5:1 Eb5:1 G5:2 F5:1 Eb5:1 D5:3 C5:1 A4:2 r:2 | r:4 A5:6 F5:1 G5:1 ~A5:4 | Bb5:2 A5:1 G5:1 F5:2 D5:2 r:2 Bb4:1 D5:1 F5:1 A5:1 G5:2
        | E5:1 G5:1 Bb5:2 ~A5:2 G5:2 F5:2 Eb5:1 C#5:1 B4:2 C#5:2 | ~D5:6 r:4 A4:1 C5:1 D5:1 E5:1 F5:2''', 80)
    line(s.over, 'lead', 'r:16 | r:16 | r:10 F5:2 Bb5:4 | r:16 | F5:2 C6:2 r:12 | r:16 | r:16 | r:8 E6:2 A5:2 C6:4', 48)
    s = t.sec('F', 'Solo, further out', A); beat(s, open_=True); comp(s, [c2, c1], v=58); bass(s, [b2, b1, b2, bs, b1, b2, bs, b1])
    line(s, 'lead', '''~A5:6 C6:2 D6:1 C6:1 A5:2 F5:4 | ~G5:3 A5:1 E5:4 r:2 G5:1 A5:1 C6:2 E6:2 | ~D6:6 C6:1 Bb5:1 G5:2 F5:2 ~G5:4 | r:2 G5:1 Bb5:1 D6:2 C6:2 ~A5:4 r:4
        | ~D6:4 C6:2 A5:2 ~F5:4 r:4 | Bb4:1 D5:1 F5:1 A5:1 ~Bb5:4 A5:2 F5:2 D5:4 | G5:3 E5:1 D5:2 Bb4:2 ~C#5:6 F5:2 | ~E5:10 r:6''', 82)
    pad(s.over, v=36, notes=[0, 2, 3], shift=12); line(s.over, 'lead', 'r:16 | r:16 | r:16 | r:12 D6:2 A5:2 | r:12 C6:2 F5:2 | r:16 | r:16 | r:10 E6:2 C6:2 A5:2', 46)
    # G ending
    s = t.sec('G', 'Home', [Gm, Eb, D, D]); hits(s, 'x.g.x.g.x.g.x.g.', 'du_chh', 46, bars=[0, 1]); hits(s, '....x.......x...', 'du_xstick', 54, bars=[0, 1]); hits(s, 'x.........x.....', 'du_kick', 72, bars=[0, 1])
    comp(s, [[(0, 14, -2)]], v=56, bars=[0, 1]); end_chord(s, 2, 'F#3 A3 C#4 E4 A4', v=58)
    bass(s, [[(0, 5, 'R', -2), (10, 3, '5', -8), (14, 2, 'a', -10)], [(0, 6, 'R', -4), (12, 3.6, 'b', -10)], [(0, 30, 'R', -4)]], v=80, bars=[0, 1, 2])
    line(s, 'lead', 'Bb4:6 D5:2 ~F5:6 D5:2 | ~G5:6 F5:2 D5:4 Bb4:4 | ~C#5:3 E5:1 ~F#5:20 r:8', 74)
    pad(s.over, v=36, bars=[0, 1]); s.over.ch('piano', 8, 7, [66, 69, 73], 38); line(s.over, 'lead', 'r:16 | r:16 | r:8 E6:2 C#6:2 A5:4 | r:16', 42)
    s.h(8, 'du_crash', 34); s.over.h(7.5, 'belltree', 30)
    levels(t, {'B': (.95, .95, 1, .92), 'D': (.9, .85, .85, .55), 'E': (.95, 1, 1.05, 1), 'F': (1.1, 1.08, 1.15, 1.15), 'G': (.9, .85, .8, .7)})
    t.write({'piano': ('rhodesbark', 1.15), 'bass': ('moogbass', .32), 'lead': ('mistlead', .62)}, {'piano': ('strmachine', .55), 'bass': ('sub', .4), 'lead': ('vibsoft', .5)},
            ['A', 'B', 'C', 'D', 'E', 'F', 'B', 'G'], dv=.74, odv=.55,
            fx={'piano': {'rev': .2, 'pan': -.34, 'dly': .1, 'dt': .5, 'fb': .2}, 'bass': {'cmp': .3, 'flt': -.78}, 'lead': {'flt': -.34, 'rev': .5, 'dly': .34, 'dt': .75, 'fb': .42, 'pan': .1}, 'drums': {'cmp': .2, 'flt': -.1}},
            ofx={'piano': {'flt': -.22, 'rev': .4, 'pan': .6}, 'lead': {'dly': .3, 'dt': 1.5, 'fb': .4, 'rev': .4, 'pan': -.65}, 'drums': {'pan': .55, 'rev': .2}})
    return t

def kettle_lake():
    t = Tune('kettle-lake', 'Kettle Lake', 'Walking on the ice in a good mood, five beats to the bar (3 + 2). The bass falls a scale from A to E under a run of soft ninth chords, so the odd bar always feels like it is going somewhere. The bridge steps sideways into F, a third away, and climbs back through Emaj9. It ends on a wink: Bbmaj9, then down a half step to A.',
             98, 5, group=[3, 2], swing=.56, feel=.5, fs='jazzfunk', rev=.28, key={'r': 9, 'sc': 'major'}, seed=23)
    A_ = Ch('Amaj9', 'A1', 'G#3 B3 C#4 E4'); Gs = Ch('G#m7', 'G#1', 'F#3 B3 D#4'); Cs7 = Ch('C#7#5#9', 'C#2', 'F3 B3 E4 A4'.replace(' A4', ''), fifth=8); Fs = Ch('F#m9', 'F#1', 'E3 G#3 A3 C#4')
    B13 = Ch('B13', 'B1', 'D#3 G#3 A3 C#4'); D = Ch('Dmaj9', 'D2', 'C#3 E3 F#3 A3'); Cs = Ch('C#m9', 'C#2', 'B2 D#3 E3 G#3'); Bm = Ch('Bm9', 'B1', 'D3 F#3 A3 C#4'); Es = Ch('E13sus', 'E1', 'D3 F#3 A3 C#4')
    H = [A_, [(Gs, 12), (Cs7, 8)], Fs, B13, D, Cs, Bm, Es]
    F = Ch('Fmaj9', 'F1', 'E3 G3 A3 C4'); Em = Ch('Em9', 'E1', 'D3 F#3 G3 B3'); Dm = Ch('Dm9', 'D2', 'E3 F3 A3 C4'); G13 = Ch('G13', 'G1', 'F3 A3 B3 E4'); C = Ch('Cmaj9', 'C2', 'E3 G3 B3 D4')
    Fh = Ch('F#m7b5', 'F#1', 'E3 A3 C4', fifth=6); B7 = Ch('B7b9', 'B1', 'D#3 A3 C4 F#4'.replace('F#4', '')); E = Ch('Emaj9', 'E1', 'D#3 F#3 G#3 B3'); BbM = Ch('Bbmaj9', 'Bb1', 'A3 C4 D4 F4')
    BR = [F, Em, Dm, G13, C, [(Fh, 12), (B7, 8)], E, Es]
    b1 = [(0, 4, 'R', 4), (5, 1, 'g', 0), (6, 1.6, '5', -4), (8, 3, 'O', 0), (12, 2.8, 'R', 0), (15, 1, 'g', 0), (16, 1.8, '5', -4), (18, 1.8, 'a', -6)]
    b2 = [(0, 2.8, 'R', 4), (3, 1.6, '5', -6), (6, 1, 'g', 0), (8, 3, '7', -2), (12, 1.6, 'O', 0), (14, 1.6, '7', -4), (16, 1.8, '5', -4), (18, 1.8, 'b', -6)]
    bs = [(0, 4, 'R', 4), (6, 1.6, '7', -5), (8, 3, '5', -2), (12, 3, 'R', 2), (16, 1.8, '3', -5), (18, 1.8, 'a', -6)]
    c1 = [(0, 5, 0), (8, 1.4, -8), (12, 3.5, -2), (18, 1.6, -8)]; c2 = [(0, 2, -2), (3, 4.5, -4), (12, 6, -2)]
    def beat(s, ride=False):
        hits(s, 'x.....x.....x.......' + '/' + 'x..o..x.....x.....g.', 'br_kick', 76); hits(s, '........x.......x...', 'br_rim', 62)
        hits(s, 'x.g.x.gox.g.x.g.x.g.' + '/' + 'x.g.x.g.x.gox.g.x.go', 'br_ride' if ride else 'br_chh', 46 if ride else 58); hits(s, '...g.......g.......g', 'br_snare', 36)
        hits(s.over, '..x.....x.....x.....' + '/' + '....x.....x......x..', 'kt_cup' if not ride else 'triangle', 34); hits(s.over, 'g.x.g.x.g.x.g.x.g.x.', 'shaker', 34)
    s = t.sec('A', 'First steps', [A_, D, A_, D]); comp(s, [[(0, 5, -4), (12, 6, -6)], [(3, 6, -6), (12, 6, -8)]], v=58); beat(s)
    s.hits = [h for h in s.hits if h['t'] >= 10]
    bass(s, [[(0, 6, 'R', 0), (12, 5, '5', -6)], [(0, 6, 'R', -2), (12, 5, 'l', -6)]], v=78)
    arp(s.over, 'lead', [3, 2, 1, 2, 0, None, 3, 1, 2, None], 2, v=48, d=1.8)
    th = '''r:2 E5:2 ~C#5:4 E5:2 ~G#5:6 F#5:2 E5:2 | D#5:4 B4:2 D#5:2 ~F#5:4 E5:4 F5:4 | ~E5:2 C#5:4 r:2 A4:2 C#5:2 ~E5:4 G#5:4 | ~F#5:6 D#5:2 C#5:4 r:8
        | r:4 A5:2 F#5:2 ~E5:6 C#5:2 F#5:4 | E5:4 D#5:2 ~B4:6 r:4 G#4:2 B4:2 | ~D5:6 C#5:2 A4:4 F#4:4 r:4 | A4:2 B4:2 C#5:2 D5:2 F#5:4 ~E5:4 r:4'''
    s = t.sec('B', 'Theme', H); beat(s); comp(s, [c1, c2]); bass(s, [b1, bs, b2, b1, b1, b2, b1, b2]); line(s, 'lead', th, 80)
    s = t.sec('C', 'Theme, skipping', H); beat(s, True); comp(s, [c2, c1]); bass(s, [b2, bs, b1, b2, b1, b1, b2, b1])
    line(s, 'lead', '''E5:1 G#5:1 B5:2 ~G#5:4 E5:2 C#5:4 ~E5:4 r:2 | F#5:3 D#5:1 B4:4 r:2 D#5:2 F5:4 B4:4 | A4:2 C#5:2 E5:2 G#5:2 ~A5:6 G#5:2 E5:4 | C#5:4 r:4 D#5:2 F#5:2 A5:4 ~G#5:4
        | F#5:6 E5:2 C#5:4 A4:4 r:4 | ~B4:4 D#5:2 E5:2 ~G#5:8 r:4 | F#5:2 A5:2 ~C#6:4 B5:2 A5:2 F#5:4 r:4 | E5:4 F#5:2 D5:2 C#5:4 B4:4 r:4''', 80)
    arp(s.over, 'lead', [3, None, 1, None, 2, None, None, 0, None, None], 2, v=46, d=1.8)
    s = t.sec('D', 'Out on the ice', BR); beat(s, True); comp(s, [[(0, 11, -2), (12, 7, -4)], [(0, 4, -4), (6, 6, -6), (12, 7, -4)]], v=56); bass(s, [b1, b2, b1, b2, b1, bs, b1, b2], v=80)
    line(s, 'lead', '''r:4 E5:4 G5:4 ~C6:6 A5:2 | B5:4 G5:4 F#5:4 ~D5:8 | r:4 C5:2 E5:2 ~F5:4 A5:4 G5:4 | ~E5:10 D5:2 B4:4 r:4
        | r:2 G4:2 B4:2 D5:2 ~G5:6 F#5:2 E5:4 | E5:4 C5:4 A4:4 D#5:4 ~F#5:4 | ~G#5:8 F#5:4 D#5:4 B4:4 | A4:2 C#5:2 D5:2 F#5:2 ~A5:4 F#5:4 r:4''', 78)
    pad(s.over, v=40, notes=[0, 1, 2, 3])
    s = t.sec('E', 'Solo', H); beat(s); comp(s, [c1, c2], v=57); bass(s, [b1, bs, b2, b1, b2, b1, b1, b2])
    line(s, 'lead', '''r:2 C#5:1 E5:1 G#5:2 B5:2 ~A5:1 G#5:3 E5:2 C#5:1 B4:1 C#5:4 | r:2 D#5:2 F#5:1 G#5:1 ~B5:4 F#5:2 A5:2 G#5:1 F5:1 E5:2 B4:2 | C#5:1 E5:1 A5:4 G#5:2 E5:2 r:2 C#5:2 E5:1 G#5:1 A5:2 B5:2
        | ~C#6:6 A5:2 G#5:2 F#5:2 D#5:4 r:4 | F#5:1 A5:1 C#6:2 ~B5:2 A5:2 F#5:2 E5:2 r:2 C#5:2 E5:2 F#5:2 | G#5:3 F#5:1 E5:2 D#5:2 B4:4 r:4 B4:1 D#5:1 E5:1 G#5:1
        | ~A5:6 F#5:2 D5:2 C#5:2 r:2 D5:2 F#5:2 A5:2 | ~C#6:3 B5:1 A5:2 F#5:2 ~E5:6 D5:2 B4:4''', 80)
    line(s.over, 'lead', 'r:16 B5:2 E6:2 | r:20 | r:20 | r:12 A5:2 C#6:2 G#5:4 | r:20 | r:12 E6:2 B5:2 G#5:4 | r:20 | r:20', 46)
    s = t.sec('F', 'Home', [Bm, Es, BbM, A_, A_]); beat(s); s.hits = [h for h in s.hits if h['t'] < 14]; s.over.hits = [h for h in s.over.hits if h['t'] < 12]
    comp(s, [c1, [(0, 8, -2), (12, 5, -6)], [(0, 18, -4)]], v=56, bars=[0, 1, 2]); bass(s, [b1, b2, [(0, 11, 'R', 0), (12, 7, '5', -8)]], bars=[0, 1, 2]); s.n('bass', 15, 8, 'A1', 78)
    end_chord(s, 3, 'G#3 B3 C#4 E4 B4', v=56)
    line(s, 'lead', 'r:2 F#5:2 A5:2 ~C#6:6 A5:2 F#5:6 | E5:4 D5:2 B4:6 r:4 A4:2 C5:2 | ~D5:8 F5:4 ~A5:8 | ~G#5:3 E5:1 ~B4:16 | r:20', 74)
    pad(s.over, v=36, bars=[0, 1, 2]); line(s.over, 'lead', 'r:20 | r:20 | r:20 | r:8 B5:2 E6:2 G#6:8 | r:20', 42); s.over.h(15, 'triangle', 40)
    levels(t, {'B': (.95, .95, 1, .9), 'C': (1, 1, 1.02, 1), 'D': (.85, .85, .85, .6), 'E': (1.05, 1.08, 1.15, 1.12), 'F': (.9, .85, .8, .75)})
    t.write({'piano': ('wurli', .66), 'bass': ('moogbass', .32), 'lead': ('glowlead', .6)}, {'piano': ('tapestrings', .5), 'bass': ('sub', .4), 'lead': ('kalimba', .5)},
            ['A', 'B', 'C', 'D', 'E', 'B', 'F'], dv=1.0, odv=.7,
            fx={'piano': {'flt': -.18, 'rev': .18, 'pan': .34}, 'bass': {'cmp': .3, 'flt': -.78}, 'lead': {'flt': -.34, 'rev': .5, 'dly': .3, 'dt': .75, 'fb': .38, 'pan': -.1}, 'drums': {'cmp': .15}},
            ofx={'piano': {'flt': -.15, 'rev': .4, 'pan': -.6}, 'lead': {'dly': .35, 'dt': 1.5, 'fb': .4, 'rev': .35, 'pan': -.6}, 'drums': {'pan': -.5, 'rev': .25}})
    return t

def above_the_weather():
    t = Tune('above-the-weather', 'Above the Weather', 'Flying over the clouds, seven slow beats to the bar (4 + 3). A deep, slow bass, a string machine and a synth that takes its time. Emaj9 opens onto Cmaj9 with a sharp eleventh and drifts through G before F#m11 and B13sus lead it back, two notes held over each time. The middle goes round a circle of major thirds (G, Eb, B flat side), like banking in a wide turn, and it settles on E with an added sixth.',
             84, 7, group=[4, 3], swing=.5, feel=.45, fs='neo', rev=.4, key={'r': 4, 'sc': 'major'}, seed=31)
    E = Ch('Emaj9', 'E1', 'G#3 B3 D#4 F#4'); Cs = Ch('C#m11', 'C#2', 'E3 F#3 B3 D#4'); C = Ch('Cmaj9#11', 'C2', 'E3 F#3 B3 D4'); Am = Ch('Am9', 'A1', 'G3 B3 C4 E4'); D13 = Ch('D13', 'D2', 'F#3 B3 C4 E4')
    G = Ch('Gmaj9', 'G1', 'F#3 A3 B3 D4'); Fs = Ch('F#m11', 'F#1', 'E3 A3 B3 C#4'.replace('C#4', 'E4').replace('E3', 'C#3')); Bs = Ch('B13sus', 'B1', 'A3 C#4 E4 G#4'); Eb = Ch('Ebmaj9', 'Eb2', 'D3 F3 G3 Bb3'); Bb = Ch('Bbmaj9', 'Bb1', 'D3 F3 A3 C4')
    H = [E, Cs, C, C, Am, D13, G, [(Fs, 16), (Bs, 12)]]; BR = [G, G, Eb, Eb, Bb, Am, Fs, Bs]
    b1 = [(0, 7, 'R', 2), (8, 5, '5', -4), (13, 3, 'O', -2), (16, 6, 'R', 0), (22, 3, '5', -6), (25, 2.8, 'a', -8)]
    b2 = [(0, 9, 'R', 2), (10, 1.6, '5', -8), (12, 4, '7', -4), (16, 4, 'O', -2), (20, 4, '5', -4), (24, 4, 'b', -8)]
    b3 = [(0, 6, 'R', 2), (6, 2, '3', -6), (8, 7, '5', -2), (16, 8, 'R', 0), (24, 2, '5', -8), (26, 2, 'O', -6)]
    def beat(s, busy=False):
        hits(s, 'x.........x.....x...........', 'rm_kick', 66); hits(s, '........x...............x...', 'rm_xstick', 50)
        hits(s, 'x...x.g.x...x.g.x...x.g.x.g.', 'rm_ride', 40); hits(s.over, 'x.g.g.g.x.g.g.g.x.g.g.g.x.g.', 'shaker', 34)
        if busy: hits(s.over, '......x...x...........x...xx' + '/' + '..x.......x.....x.....x.....', 'conga', 46); hits(s.over, '............x...............' + '/' + '..............x.............', 'tumba', 46); hits(s, '..............g..g........g.', 'rm_snare', 34)
    cA = [[(0, 15, 0), (16, 11, -4)], [(0, 9, -2), (10, 5, -6), (16, 11, -4)]]
    up = [0, 1, 2, 3, 12, 3, 2, 1, 0, 2, 3, 12, 3, 1]
    s = t.sec('A', 'Climbing', [E, Cs, C, C]); pad(s, v=50); bass(s, [[(0, 14, 'R', -4), (16, 10, '5', -8)]], v=76, bars=[1, 2, 3]); arp(s.over, 'lead', up, 2, v=42, d=3, shift=12)
    line(s, 'lead', 'r:28 | r:28 | r:16 B4:4@60 D5:4@62 ~F#5:4@64 | ~E5:12@62 r:16', 62); s.over.h(27, 'fx_revcym', 40)
    hits(s, 'x...x.g.x...x.g.x...x.g.x.g.', 'rm_ride', 34, bars=[2, 3])
    th = '''r:4 B4:4 D#5:4 ~F#5:10 E5:2 D#5:4 | ~B4:12 r:4 C#5:2 D#5:2 E5:4 F#5:4 | ~G5:8 F#5:4 D5:4 ~E5:12 | r:8 B4:4 D5:4 ~F#5:8 r:4
        | E5:6 D5:2 C5:4 ~B4:10 r:6 | B4:4 C5:4 E5:4 ~F#5:12 r:4 | D5:4 F#5:4 ~A5:12 G5:4 F#5:4 | E5:8 C#5:4 A4:4 C#5:4 E5:4 ~G#5:4'''
    s = t.sec('B', 'Theme', H); comp(s, cA, v=54); bass(s, [b1, b3, b1, b2, b3, b1, b2, [(0, 7, 'R', 0), (8, 6, '5', -4), (16, 6, 'R', 0), (22, 6, '5', -6)]]); beat(s); line(s, 'lead', th, 78); pad(s.over, v=38, notes=[1, 3])
    s = t.sec('C', 'Theme, in the sun', H); comp(s, cA, v=56); bass(s, [b3, b1, b2, b1, b1, b3, b1, [(0, 7, 'R', 0), (8, 6, '5', -4), (16, 6, 'R', 0), (22, 6, '5', -6)]]); beat(s, True)
    line(s, 'lead', '''r:2 D#5:2 F#5:4 ~G#5:8 F#5:4 ~B5:8 | A5:2 G#5:2 E5:8 r:4 D#5:2 E5:2 F#5:4 B4:4 | ~D5:10 E5:2 F#5:4 ~B5:12 | r:4 A5:2 F#5:2 ~E5:8 D5:4 B4:8
        | C5:4 E5:4 ~G5:8 B5:4 ~A5:4 r:4 | F#5:6 E5:2 C5:4 ~B4:8 r:4 C5:2 D5:2 | ~F#5:8 D5:4 B4:4 A4:4 B4:4 D5:4 | ~C#5:8 E5:4 A5:4 ~G#5:8 E5:4''', 80)
    pad(s.over, v=40, notes=[1, 3]); 
    s = t.sec('D', 'The wide turn', BR); comp(s, [[(0, 27, 0)], [(0, 13, -4), (14, 13, -6)]], v=54); bass(s, [b3, b2], v=80); beat(s, True); arp(s.over, 'lead', up, 2, v=42, d=3)
    line(s, 'lead', '''r:4 D5:4 ~F#5:8 A5:4 B5:8 | ~A5:12 F#5:4 D5:8 r:4 | r:4 Bb4:4 ~D5:8 F5:4 G5:8 | ~F5:12 D5:4 Bb4:8 r:4
        | r:4 A4:4 C5:4 ~F5:12 D5:4 | ~E5:12 C5:4 B4:8 r:4 | r:4 C#5:2 E5:2 F#5:4 ~A5:8 B5:4 A5:4 | ~G#5:16 E5:4 C#5:8''', 76)
    s = t.sec('E', 'Solo', H); comp(s, cA, v=54); bass(s, [b1, b3, b2, b1, b3, b1, b2, [(0, 7, 'R', 0), (8, 6, '5', -4), (16, 6, 'R', 0), (22, 6, '5', -6)]]); beat(s, True)
    line(s, 'lead', '''r:4 F#5:1 G#5:1 B5:2 ~D#6:6 B5:2 G#5:2 F#5:2 ~G#5:8 | r:2 E5:2 F#5:2 B5:2 ~A5:1 G#5:5 F#5:2 E5:2 D#5:2 ~E5:4 r:4 | B4:2 D5:2 F#5:2 E5:2 ~B5:8 A5:1 B5:1 A5:2 F#5:4 E5:4 | r:4 D5:1 E5:1 F#5:1 A5:1 ~D6:8 B5:4 ~F#5:8
        | E5:2 G5:2 B5:4 ~C6:4 B5:2 G5:2 E5:4 D5:2 C5:2 B4:4 | r:4 F#5:2 A5:2 ~C6:3 B5:1 A5:4 F#5:2 E5:2 C5:4 B4:4 | D5:1 F#5:1 A5:2 ~D6:10 B5:2 A5:4 F#5:4 D5:4 | ~E5:4 F#5:2 A5:2 ~C#6:8 B5:2 A5:2 G#5:4 ~E5:4''', 80)
    pad(s.over, v=36, notes=[0, 2])
    s = t.sec('F', 'Settling', [C, [(Fs, 16), (Bs, 12)], E, E]); comp(s, cA, v=52, bars=[0, 1]); bass(s, [b1, [(0, 7, 'R', 0), (8, 6, '5', -4), (16, 11, 'R', 0)], [(0, 48, 'R', -2)]], bars=[0, 1, 2], v=78); beat(s); s.hits = [h for h in s.hits if h['t'] < 13]; s.over.hits = [h for h in s.over.hits if h['t'] < 11]
    line(s, 'lead', 'r:4 B4:4 D5:4 ~G5:8 F#5:8 | ~E5:12 C#5:4 A4:4 C#5:4 D#5:4 | ~B4:4 C#5:4 ~F#5:20 | r:28', 72); end_chord(s, 2, 'G#3 B3 C#4 F#4 B4', v=52)
    pad(s.over, v=36, bars=[0, 1]); s.over.ch('piano', 14, 12, [63, 66, 68], 34); line(s.over, 'lead', 'r:28 | r:28 | r:12 B5:2 F#6:2 G#6:12 | r:28', 40); s.over.h(14, 'or_windchime', 34)
    levels(t, {'B': (.92, .92, .95, .8), 'C': (1, 1, 1.05, 1.05), 'D': (.85, .85, .82, .7), 'E': (1.08, 1.05, 1.18, 1.15), 'F': (.85, .85, .8, .7)})
    t.write({'piano': ('belltine', .78), 'bass': ('moogbass', .32), 'lead': ('dusklead', .88)}, {'piano': ('strmachine', .55), 'bass': ('sub', .4), 'lead': ('harp', .5)},
            ['A', 'B', 'C', 'D', 'E', 'F'], dv=1.15, odv=.75,
            fx={'piano': {'rev': .3, 'pan': -.32}, 'bass': {'cmp': .3, 'flt': -.78}, 'lead': {'flt': -.34, 'rev': .6, 'dly': .4, 'dt': 1.5, 'fb': .45, 'pan': .08}, 'drums': {'rev': .15}},
            ofx={'piano': {'flt': -.2, 'rev': .5, 'pan': .6}, 'lead': {'dly': .35, 'dt': .75, 'fb': .4, 'rev': .5, 'pan': -.6}, 'drums': {'pan': .5, 'rev': .3}})
    return t

if __name__ == '__main__':
    for f in (low_pass, kettle_lake, above_the_weather):
        t = f()
        for x in check(t, ('lead',)): print('  ', x)
