# The other nine tunes. Same soft sounds as the first three: a deep, muffled bass and leads that sit back in the mix.
from pf import *
def C_(s):
    """chords from text: name root voicing(+ joined) [fifth]"""
    o = {}
    for l in s.strip().splitlines():
        p = l.split(); o[p[0]] = Ch(p[0].replace('_', '').lstrip('~'), p[1], p[2].replace('+', ' '), fifth=int(p[3]) if len(p) > 3 else 7)
    return o
def prog(cs, text, bar):
    """bars split by |; two chords in a bar share it (Am7:12 sets the length)"""
    out = []
    for b in text.split('|'):
        k = b.split()
        if len(k) == 1: out.append(cs[k[0]]); continue
        n = [(x.split(':')[0], int(x.split(':')[1]) if ':' in x else bar // len(k)) for x in k]; out.append([(cs[a], l) for a, l in n])
    return out
def make(slug, title, why, bpm, num, den, secs, order, chords, lanes, over, keys, bss, beat=None, fx=None, ofx=None, mix=(1., .25, .62, .3), dv=.9, odv=.6, kv=58, bv=80, lv=78, **kw):
    """secs: (id, name, progression, {lead, inst, ov (overdub line), pad (voices), arp, beat, comp, bass, lev, end})"""
    t = Tune(slug, title, why, bpm, num, den, **kw); cs = C_(chords); lv_ = {}
    for id, name, pr, o in secs:
        s = t.sec(id, name, prog(cs, pr, num * t.q))
        if o.get('comp', 1): comp(s, o.get('keys', keys), v=kv + o.get('kv', 0), roll=o.get('roll', 0), bars=o.get('cb'))
        if o.get('bass', 1): bass(s, o.get('bass') if isinstance(o.get('bass'), list) else bss, v=bv, bars=o.get('bb'), hi=o.get('hi', 44))
        if beat and o.get('beat', 1): beat(s, o.get('beat', 1))
        if o.get('lead'): line(s, 'lead', o['lead'], lv + o.get('lv', 0))
        if o.get('inst'): s.inst = {'lead': o['inst']}
        if o.get('ov'): line(s.over, 'lead', o['ov'], 50)
        if o.get('arp'): arp(s.over, 'lead', o['arp'], o.get('step', 2), v=44, d=o.get('ad', 3), shift=o.get('as', 12))
        if o.get('pad') is not None: pad(s.over, v=44, notes=o['pad'] or None, shift=o.get('ps', 0))
        if o.get('end'): end_chord(s, o['end'][0], o['end'][1], v=54, roll=o['end'][2] if len(o['end']) > 2 else 1.)
        if o.get('fn'): o['fn'](s)
        if o.get('lev'): lv_[id] = o['lev']
    levels(t, lv_)
    B = {'cmp': .3, 'flt': -.78}; L = {'flt': -.34, 'rev': .5, 'dly': .3, 'dt': .75, 'fb': .4, 'pan': .08}
    f = {'piano': {'rev': .22, 'pan': -.32}, 'bass': B, 'lead': L, 'drums': {'cmp': .15, 'flt': -.12}}; g = {'piano': {'flt': -.24, 'rev': .45, 'pan': .55}, 'lead': {'dly': .3, 'dt': 1.5, 'fb': .4, 'rev': .45, 'pan': -.6}, 'drums': {'pan': .5, 'rev': .25}}
    for a, b in ((f, fx), (g, ofx)):
        for k, v in (b or {}).items(): a[k] = {**a[k], **v}
    t.write({'piano': (lanes[0], mix[0]), 'bass': ('moogbass', mix[1]), 'lead': (lanes[1], mix[2])}, {'piano': (over[0], .5), 'bass': ('sub', mix[3]), 'lead': (over[1], .5)}, order, dv=dv, odv=odv, fx=f, ofx=g)
    return t

def lamps():
    def beat(s, b):
        hits(s, 'x......g..x.....' + '/' + 'x.....x...x.....', 'lf_kick', 74); hits(s, '....x.......x...', 'du_xstick', 50)
        hits(s, 'x.g.x.gox.g.x.g.' + '/' + 'x.g.x.g.xog.x.go', 'lf_chh', 44); hits(s, '.......g......g.', 'lf_snare', 34)
        if b > 1: hits(s.over, '..x...x...x...x.', 'shaker', 34); hits(s.over, '......x..x......' + '/' + '..............xx', 'conga', 44)
    H = 'Gm9 | C13 | Fmaj9 | Dm11 | Ebmaj9 | Am7b5 D7b13 | Gm9 | Fm9 Bb13'
    return make('every-lamp-you-light', 'Every Lamp You Light', 'Home after dark, one window at a time. Vibes and a worn tape Rhodes over a slow, swung beat. Gm9 brightens to C13 each time round, and the last bar borrows Fm9 and Bb13 to lean into Eb. The bridge drops a half step to Dbmaj9, the coldest bar in the tune, before the lamps come back.', 74, 4, 4, [
        ('A', 'Dusk', 'Gm9 | C13 | Ebmaj9 | Am7b5 D7b13', dict(beat=0, lead='r:16 | r:8 E5:2@58 D5:2@56 A4:4@56 | r:16 | r:8 C5:2@60 D5:2@62 F#5:4@60', pad=[0, 2], keys=[[(0, 15, 0)], [(0, 7, -4), (8, 7, -6)]], bass=[[(0, 8, 'R', 0), (10, 5, '5', -6)]])),
        ('B', 'Theme', H, dict(lead='''r:4 D5:2 F5:2 A5:6 G5:2 | E5:4 D5:2 C5:2 Bb4:4 A4:4 | r:2 A4:2 C5:2 E5:4 D5:2 C5:4 | A4:10 r:2 C5:2 D5:2
            | F5:6 G5:2 Bb5:4 G5:4 | Eb5:4 C5:4 D5:2 C5:2 Bb4:4 | A4:3 Bb4:1 D5:8 r:4 | r:2 C5:2 Eb5:2 G5:2 F5:4 D5:4''', lev=(.95, .95, 1, .9))),
        ('C', 'Theme, warmer', H, dict(beat=2, pad=[1, 3], ps=12, lead='''D5:1 F5:1 A5:4 r:2 Bb5:2 A5:2 F5:4 | E5:6 G5:2 D5:4 r:4 | C5:2 E5:2 G5:6 E5:2 A5:4 | F5:4 E5:2 C5:2 A4:6 r:2
            | G4:2 Bb4:2 D5:2 F5:6 G5:4 | C5:3 Eb5:1 G5:4 F#5:2 D5:2 Bb4:4 | r:2 D5:2 A5:4 G5:2 F5:2 D5:4 | Eb5:4 C5:4 D5:4 F5:4''')),
        ('D', 'Outside the window', 'Ebmaj9 | Dm11 | Cm9 | F13s | Dbmaj9 | Dbmaj9 | Am7b5 | D7b13', dict(beat=1, pad=[], inst='mistlead', arp=[3, None, 1, None, 2, None, None, None], lead='''r:4 G5:4 F5:2 D5:6 | C5:4 A4:8 r:4 | r:4 Eb5:4 D5:2 Bb4:6 | G4:4 C5:8 r:4
            | r:4 F5:4 Ab5:6 F5:2 | Eb5:6 C5:2 Ab4:8 | r:2 C5:2 Eb5:2 G5:6 Eb5:4 | F#5:6 D5:2 ~C5:4 Bb4:4''', lev=(.85, .85, .85, .6))),
        ('E', 'Solo', H, dict(beat=2, inst='mistlead', lead='''r:2 F5:1 A5:1 Bb5:2 ~D6:6 C6:2 A5:2 | ~Bb5:4 A5:2 G5:2 E5:4 r:4 | C5:1 E5:1 G5:2 A5:4 r:2 G5:1 E5:1 C5:4 | r:4 F5:2 A5:2 ~C6:6 A5:2
            | G5:2 Bb5:2 ~D6:4 C6:1 Bb5:1 G5:2 F5:4 | ~Eb5:4 G5:2 Bb5:2 ~A5:4 F#5:4 | ~G5:3 A5:1 Bb5:4 F5:2 D5:6 | C5:2 Eb5:2 G5:4 ~Ab5:4 G5:4''', ov='r:16 | r:12 D6:2 A5:2 | r:16 | r:16 | r:16 | r:16 | r:12 A5:2 D6:2 | r:16', lev=(1, 1.05, 1.1, 1.1))),
        ('F', 'Last lamp', 'Ebmaj9 | Am7b5 D7b13 | Gm9 | Gm9', dict(beat=0, comp=1, cb=[0, 1], bb=[0, 1, 2], pad=[0, 2], keys=[[(0, 15, 0)], [(0, 7, -4), (8, 7, -6)]], bass=[[(0, 9, 'R', 0), (10, 5, '5', -6)], [(0, 7, 'R', 0), (8, 7, 'R', 0)], [(0, 26, 'R', 0)]], lead='G5:6 F5:2 D5:4 Bb4:4 | C5:4 Eb5:4 D5:4 C5:4 | A4:4 Bb4:2 D5:18 r:8', end=(2, 'F3 A3 Bb3 D4 A4'), lev=(.85, .85, .85, .7)))],
        ['A', 'B', 'C', 'D', 'E', 'B', 'F'], '''Gm9 G1 F3+A3+Bb3+D4\nC13 C2 E3+A3+Bb3+D4\nFmaj9 F1 E3+G3+A3+C4\nDm11 D2 F3+A3+C4+G4\nEbmaj9 Eb2 D3+F3+G3+Bb3\nAm7b5 A1 G3+C4+Eb4 6\nD7b13 D2 F#3+Bb3+C4 8\nFm9 F1 Eb3+G3+Ab3+C4\nBb13 Bb1 Ab3+C4+D4+G4\nCm9 C2 Eb3+G3+Bb3+D4\nF13s F1 Eb3+G3+Bb3+D4\nDbmaj9 Db2 C3+Eb3+F3+Ab3''',
        ('taperhodes', 'vibsoft'), ('tapestrings', 'kalimba'), [[(0, 5.5, 0), (7, 1.5, -8), (10, 5, -4)], [(0, 3, 0), (6, 1.4, -8), (8, 7, -4)]],
        [[(0, 5, 'R', 2), (7, 2, '5', -6), (10, 4, 'R', -2), (14, 2, '7', -6)], [(0, 6, 'R', 2), (8, 2, '5', -6), (10, 3, 'R', -2), (14, 2, 'a', -6)]], beat, swing=.58, fs='neo', rev=.34, key={'r': 7, 'sc': 'dorian'}, seed=41, mix=(1., .25, .52, .3))

def dogs():
    def beat(s, b):
        hits(s, 'x.....x.......' + '/' + 'x...o...x.....', 'jb_kick', 74); hits(s, '....x.....x...', 'du_xstick', 48); hits(s, 'x.g.x.g.x.g.g.', 'sw_ride' if b > 1 else 'jb_hat', 42)
        hits(s, '..g.....g...g.', 'jb_ghost', 34); hits(s.over, 'x.g.x.g.x.g.x.', 'shaker', 34)
        if b > 1: hits(s.over, '......x...x.xx' + '/' + '..x...x.....x.', 'bongohi', 38); hits(s.over, 'x.......x.....', 'wd_frame', 42)
    H = 'Em9 | Em9 | A13 | A13 | Cmaj9 | Bm9 | Am9 | B7s'; BR = 'Gmaj9 | Gmaj9 | F#m7b5 | B7b9 | Em9 | C#m7b5 | Cmaj9 | D13s'
    return make('six-dogs-one-road', 'Six Dogs, One Road', 'Running with the team, seven quick beats to the bar (2 + 2 + 3), so the short bar keeps tipping you forward. A hollow, ocarina-like lead over soft Rhodes. Em9 warms into A13 and falls C, B, A by step to a B7sus that never quite resolves. The bridge starts bright in G and slides its bass E, C sharp, C under one held shape.', 204, 7, 8, [
        ('A', 'Harness', 'Em9 | A13 | Em9 | A13', dict(beat=0, keys=[[(0, 13, 0)]], bass=[[(0, 9, 'R', 0)]], arp=[3, None, 2, None, 1, None, None], lead='r:14 | r:6 E5:2@60 G5:2@60 F#5:4@60 | r:14 | r:8 C#5:2@62 B4:4@60')),
        ('B', 'Theme', H, dict(lead='''r:2 B4:2 D5:2 ~F#5:4 E5:4 | D5:2 B4:2 G4:2 ~A4:4 B4:4 | ~C#5:4 E5:2 ~G5:4 F#5:4 | E5:4 C#5:2 B4:8
            | r:2 E5:2 G5:2 ~B5:6 A5:2 | F#5:4 D5:4 C#5:2 A4:4 | ~C5:4 B4:2 E5:4 G5:4 | ~F#5:4 E5:4 D5:2 B4:4''', lev=(.95, .95, 1, .9))),
        ('C', 'Theme, faster water', H, dict(beat=2, pad=[1, 3], ps=12, lead='''E5:1 G5:1 B5:4 ~A5:2 F#5:2 D5:4 | r:2 D5:2 E5:2 ~F#5:4 D5:4 | C#5:2 E5:2 F#5:2 ~A5:8 | G5:2 F#5:2 E5:2 C#5:4 r:4
            | D5:2 E5:2 G5:2 ~B5:8 | ~A5:4 F#5:2 D5:4 B4:4 | C5:2 E5:2 G5:2 ~A5:4 G5:4 | ~F#5:8 A5:2 E5:4''')),
        ('D', 'Over the rise', BR, dict(beat=1, pad=[], arp=[0, 2, 1, 3, 2, 12, 3], lead='''r:4 D5:2 ~F#5:4 A5:4 | ~B5:8 A5:2 F#5:4 | r:4 C5:2 ~E5:4 A5:4 | ~F#5:6 D#5:4 C5:4
            | ~B4:6 D5:4 G5:4 | ~E5:8 B4:2 G4:4 | r:2 E5:2 G5:2 ~B5:4 D6:4 | ~C6:4 B5:4 A5:2 F#5:4''', lev=(.88, .88, .88, .7))),
        ('E', 'Solo', H, dict(beat=2, lead='''r:2 G5:1 A5:1 B5:2 ~D6:4 B5:2 A5:2 | F#5:2 G5:2 E5:2 r:2 D5:2 E5:2 F#5:2 | ~G5:4 F#5:1 E5:1 C#5:4 E5:2 A5:2 | ~C#6:6 B5:2 A5:2 F#5:4
            | E5:1 G5:1 B5:2 ~D6:2 ~C6:4 B5:2 G5:2 | F#5:2 A5:2 D5:2 ~C#5:4 r:4 | E5:2 G5:2 C6:2 ~B5:4 A5:2 G5:2 | ~F#5:6 A5:4 E5:4''', ov='r:14 | r:14 | r:14 | r:14 | r:14 | r:6 F#6:2 D6:2 B5:4 | r:14 | r:14', lev=(1.05, 1.05, 1.12, 1.1))),
        ('F', 'Solo, long stride', BR, dict(beat=2, pad=[0, 2], lead='''~D6:8 B5:2 A5:4 | r:2 G5:2 A5:2 ~B5:4 F#5:4 | ~E5:6 G5:2 A5:2 C6:4 | B5:2 A5:2 F#5:2 ~D#5:4 F#5:4
            | ~G5:8 F#5:2 D5:4 | r:2 E5:2 G5:2 ~B5:8 | ~D6:4 B5:2 G5:4 E5:4 | F#5:2 E5:2 C5:2 ~B4:8''', lev=(1, 1, 1.05, 1.05))),
        ('G', 'Whoa', 'Cmaj9 | Bm9 | Am9 | B7s | Em9 | Em9', dict(beat=0, cb=[0, 1, 2, 3], bb=[0, 1, 2, 3, 4], keys=[[(0, 13, 0)]], bass=[[(0, 13, 'R', 0)]] * 4 + [[(0, 26, 'R', 0)]], pad=[0, 2], lead='G5:6 E5:8 | F#5:6 D5:8 | E5:6 C5:4 B4:4 | A4:6 B4:4 E5:4 | ~F#5:24 r:4', end=(4, 'G3 B3 D4 F#4 B4'), lev=(.85, .85, .85, .7)))],
        ['A', 'B', 'C', 'D', 'B', 'E', 'F', 'C', 'G'], '''Em9 E1 G3+B3+D4+F#4\nA13 A1 G3+B3+C#4+F#4\nCmaj9 C2 E3+G3+B3+D4\nBm9 B1 D3+F#3+A3+C#4\nAm9 A1 G3+B3+C4+E4\nB7s B1 E3+F#3+A3+D4\nGmaj9 G1 F#3+A3+B3+D4\nF#m7b5 F#1 E3+A3+C4 6\nB7b9 B1 D#3+A3+C4+F#4\nC#m7b5 C#2 E3+G3+B3+D4 6\nD13s D2 F#3+B3+C4+E4''',
        ('rhodesdark', 'glowlead'), ('strmachine', 'kalimba'), [[(0, 3.5, 0), (4, 3.5, -5), (8, 5.5, -2)], [(0, 7, 0), (8, 1.6, -7), (10, 4, -5)]],
        [[(0, 4, 'R', 2), (4, 3, '5', -5), (8, 5.5, 'R', 0)], [(0, 6, 'R', 2), (8, 3, '7', -4), (11, 3, 'a', -6)]], beat, dict(lead={'dt': 1.}), swing=.52, fs='jazzfunk', rev=.3, key={'r': 4, 'sc': 'dorian'}, seed=43, mix=(1., .25, .58, .3), group=[2, 2, 3], dv=1.)

def paper():
    def beat(s, b):
        hits(s, 'x.....x.....x.....' + '/' + 'x.........x.......', 'br_kick', 62); hits(s, 'x...g.x...g.x.g.g.', 'br_swirl' if b < 2 else 'br_ride', 40); hits(s, '......x...........' + '/' + '......x.....g.....', 'br_rim', 40)
        hits(s.over, 'x.g.g.x.g.g.x.g.g.', 'cabasa', 30)
        if b > 1: hits(s.over, '....x.......x...x.', 'triangle', 28)
    H = 'Dmaj9 | F#m7 | Gmaj9 | A13s | Bm9 | E9#11 | Em9 | A13s'; BR = 'Bbmaj9 | Am9 | Gm9 | C13 | Fmaj9 | Em7b5:12 A7b9:6 | Dmaj9 | A13s'
    return make('paper-snow', 'Paper Snow', 'A flute out on skis, in nine (3 + 3 + 3), light as torn paper. Nylon guitar and soft strings under it, bass kept low and round. E9 with a sharp eleventh lifts the middle of the tune, and the bridge walks down from Bb through a chain of ii-V changes until it lands softly back in D.', 156, 9, 8, [
        ('A', 'First flakes', 'Dmaj9 | Gmaj9 | Dmaj9 | A13s', dict(beat=0, bass=[[(0, 12, 'R', 0), (12, 6, '5', -6)]], pad=[1, 3], lead='r:18 | r:6 F#5:4@62 E5:2@60 B4:6@60 | r:18 | r:6 D5:4@64 E5:2@64 F#5:6@64')),
        ('B', 'Theme', H, dict(lead='''F#5:4 E5:2 A5:6 F#5:4 E5:2 | C#5:6 E5:4 F#5:2 A4:6 | B4:4 D5:2 F#5:6 A5:4 F#5:2 | E5:12 r:2 F#5:2 G5:2
            | A5:6 F#5:4 D5:2 C#5:6 | D5:4 E5:2 G#5:6 F#5:6 | G5:6 F#5:4 D5:2 B4:6 | B4:4 D5:2 F#5:4 E5:8''', lev=(.95, .95, 1, .9))),
        ('C', 'Theme, higher', H, dict(beat=2, pad=[1, 3], ps=12, lead='''A5:4 B5:2 C#6:6 A5:4 F#5:2 | E5:6 C#5:4 E5:2 A5:6 | D6:6 B5:4 A5:2 F#5:6 | E5:4 F#5:2 B5:8 r:4
            | C#6:4 A5:2 F#5:6 D5:4 F#5:2 | G#5:6 C#6:4 F#5:2 E5:6 | D5:4 G5:2 B5:6 A5:4 F#5:2 | E5:6 D5:4 B4:8''')),
        ('D', 'Down the slope', BR, dict(pad=[], lead='''r:6 D5:4 F5:2 A5:6 | G5:6 E5:4 C5:2 B4:6 | r:2 Bb4:2 D5:2 A5:8 G5:4 | E5:6 D5:4 Bb4:2 A4:6
            | r:6 C5:4 E5:2 G5:6 | G5:6 E5:4 D5:2 C#5:6 | F#5:12 E5:4 C#5:2 | D5:6 B4:12''', lev=(.88, .88, .92, .7))),
        ('E', 'Solo', H, dict(beat=2, lead='''r:2 F#5:1 A5:1 C#6:2 D6:4 C#6:2 A5:4 F#5:2 | G#5:1 A5:1 E5:4 r:2 C#5:2 E5:2 F#5:2 A5:4 | B5:3 A5:1 F#5:2 D5:4 F#5:2 A5:2 B5:2 D6:2 | E6:8 D6:2 B5:2 F#5:4 r:2
            | D5:2 F#5:2 A5:2 C#6:6 B5:2 A5:4 | F#5:2 G#5:2 C#6:2 D6:6 C#6:2 G#5:4 | G5:2 B5:2 F#5:2 E5:4 D5:2 B4:6 | r:2 D5:2 E5:2 F#5:4 A5:2 B5:6''', ov='r:18 | r:18 | r:18 | r:18 | r:18 | r:18 | r:12 F#6:2 D6:4 | r:18', lev=(1, 1, 1.05, 1.05))),
        ('F', 'Settle', 'Em9 | A13s | Bbmaj9 | Dmaj9 | Dmaj9', dict(beat=0, cb=[0, 1, 2], bb=[0, 1, 2, 3], keys=[[(0, 5, 0), (6, 5, -5), (12, 5, -7)]], bass=[[(0, 17, 'R', 0)]] * 3 + [[(0, 34, 'R', 0)]], pad=[0, 2], lead='G5:6 F#5:4 D5:2 B4:6 | D5:6 E5:4 F#5:2 B4:6 | C5:6 D5:4 F5:2 A5:6 | F#5:4 E5:2 A5:24 r:6', end=(3, 'D3 A3 C#4 E4 F#4'), lev=(.85, .85, .88, .7)))],
        ['A', 'B', 'C', 'D', 'E', 'B', 'F'], '''Dmaj9 D2 F#3+A3+C#4+E4\nF#m7 F#1 E3+A3+C#4\nGmaj9 G1 F#3+A3+B3+D4\nA13s A1 G3+B3+D4+F#4\nBm9 B1 D3+F#3+A3+C#4\nE9#11 E1 D3+F#3+G#3+A#3\nEm9 E1 G3+B3+D4+F#4\nBbmaj9 Bb1 D3+F3+A3+C4\nAm9 A1 G3+B3+C4+E4\nGm9 G1 F3+A3+Bb3+D4\nC13 C2 E3+A3+Bb3+D4\nFmaj9 F1 E3+G3+A3+C4\nEm7b5 E1 G3+Bb3+D4 6\nA7b9 A1 G3+Bb3+C#4''',
        ('nylon', 'flute'), ('tapestrings', 'harp'), [[(0, 3, 0), (4, 2, -6), (6, 3, -3), (10, 2, -7), (12, 3, -3), (16, 2, -7)], [(0, 5, 0), (6, 3, -4), (10, 2, -7), (12, 5, -4)]],
        [[(0, 9, 'R', 2), (12, 5, '5', -5)], [(0, 5, 'R', 2), (6, 5, '5', -5), (12, 5, 'a', -6)]], beat, dict(lead={'flt': -.22, 'dly': .2, 'rev': .55}, piano={'flt': -.2}), swing=.5, fs='jazz', rev=.36, key={'r': 2, 'sc': 'major'}, seed=47, group=[3, 3, 3], mix=(.6, .25, .8, .3), dv=.75)

def harp():
    H = 'F#m9 | Dmaj9 | A/C# | E13s | Bm11 | C#7s:16 C#7:8 | F#m9 | B9'; BR = 'Gmaj9#11 | F#m9 | Em9 | A13s | Dmaj9 | C#m7 | Bm11 | C#7'
    wide = [0, 1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 1]; low = [0, 1, 2, 4, 3, 2, 1, 2, 3, 4, 3, 2]
    def hands(order, v=46):
        return lambda s: arp(s, 'piano', order, 2, v=v, d=7, shift=0)
    def fin(s):
        for i, p in enumerate('F#2 C#3 F#3 A3 C#4 E4 G#4 C#5 E5 G#5 C#6'.split()): s.n('piano', 12 + i * .23, 11 - i * .23, p, 50 - i)
        arp(s, 'piano', wide, 2, v=44, d=7, shift=0, bars=[0, 1])
    b = [[(0, 22, 'R', 0)]]
    return make('the-harp-under-the-ice', 'The Harp Under the Ice', 'One harp, six slow beats to the bar, and hardly anything else: a low held note far below and a breath of tape strings. The left hand spreads each chord wide so the notes ring into one another. It goes from F sharp minor to a bright G with a sharp eleventh, and B9 at the end of each verse opens the window for a moment.', 66, 6, 4, [
        ('A', 'Alone', 'F#m9 | Dmaj9 | F#m9 | B9', dict(comp=0, bass=0, fn=hands(wide, 48), lead='r:24 | r:12 E5:4@60 C#5:8@58 | r:24 | r:8 C#5:4@60 D#5:4@62 A5:8@60')),
        ('B', 'Verse', H, dict(comp=0, bass=b, fn=hands(wide), lead='''r:4 C#5:4 E5:4 G#5:8 F#5:4 | E5:6 C#5:2 A4:12 r:4 | r:4 B4:4 C#5:4 E5:8 B4:4 | C#5:6 B4:2 F#4:12 r:4
            | r:4 D5:4 F#5:4 A5:8 E5:4 | F#5:6 E5:2 B4:8 F5:8 | F#5:4 A5:4 C#6:12 B5:4 | A5:4 F#5:4 D#5:4 C#5:12''')),
        ('C', 'Light through it', BR, dict(comp=0, bass=b, fn=hands(low, 48), pad=[2, 3], lead='''r:4 F#5:4 B5:4 C#6:8 B5:4 | A5:6 G#5:2 E5:12 r:4 | r:4 G5:4 F#5:4 D5:8 B4:4 | E5:6 D5:2 F#5:12 r:4
            | r:4 A5:4 C#6:4 E6:8 C#6:4 | B5:6 G#5:2 E5:12 r:4 | D5:4 F#5:4 A5:4 E5:8 D5:4 | C#5:4 F5:4 G#5:4 B5:12''', lev=(1.05, 1, 1.05, 1))),
        ('D', 'Verse, answered', H, dict(comp=0, bass=b, fn=hands(low), pad=[3], lead='''C#5:2 E5:2 G#5:4 C#6:8 r:8 | A5:4 E5:2 C#5:2 F#5:8 r:8 | B4:2 E5:2 A5:4 C#6:8 B5:8 | A5:4 F#5:4 C#5:8 r:8
            | D5:2 F#5:2 A5:4 D6:8 C#6:8 | B5:4 F#5:4 E5:8 F5:4 G#5:4 | A5:6 G#5:2 E5:4 C#5:12 | D#5:4 F#5:4 A5:4 C#6:12''', lev=(1, 1, 1, 1))),
        ('E', 'Ringing', 'Dmaj9 | E13s | F#m9 | F#m9', dict(comp=0, bb=[0, 1, 2], bass=[[(0, 22, 'R', 0)], [(0, 22, 'R', 0)], [(0, 44, 'R', 0)]], fn=fin, pad=[2, 3], lead='r:4 F#5:4 A5:4 E5:12 | r:4 C#5:4 F#5:4 B4:12 | r:24 | r:24', lev=(.9, .8, .9, 1)))],
        ['A', 'B', 'C', 'D', 'E'], '''F#m9 F#1 F#2+C#3+A3+E4+G#4\nDmaj9 D2 D2+A2+F#3+C#4+E4\nA/C# C#2 C#2+A2+E3+B3+C#4\nE13s E1 E2+B2+F#3+A3+C#4\nBm11 B1 B1+F#2+D3+A3+E4\nC#7s C#2 C#2+G#2+F#3+B3+E4\nC#7 C#2 C#2+G#2+F3+B3+G#4\nB9 B1 B1+F#2+D#3+A3+C#4\nGmaj9#11 G1 G2+D3+F#3+B3+C#4\nEm9 E1 E2+B2+G3+D4+F#4\nA13s A1 A2+E3+G3+D4+F#4\nC#m7 C#2 C#2+G#2+E3+B3+D#4''',
        ('harp', 'harp'), ('tapestrings', 'harp'), [[(0, 4, 0)]], b, None, dict(piano={'rev': .4, 'pan': -.18}, lead={'flt': 0, 'dly': .12, 'rev': .45, 'pan': .16}), dict(piano={'flt': -.35}), swing=.5, feel=.7, fs='jazz', rev=.45, key={'r': 6, 'sc': 'minor'}, seed=53, lv=84, mix=(1., .1, .8, .15))

def slip():
    def beat(s, b):
        hits(s, 'x.........x.....' + '/' + 'x.........x..o..', 'sw_kick', 72); hits(s, '....x.......x...', 'jb_tap', 66); hits(s, '....x.......x...', 'du_xstick', 34)
        hits(s, '.......g.g.....g' + '/' + '..g....g.g......', 'jb_ghost', 34); hits(s, 'x.g.x.g.x.g.x.g.', 'jb_hat', 38)
        if b > 1: hits(s, '..g...g...g...g.', 'jb_ride', 34); hits(s.over, 'gxg.gxg.gxg.gxgx', 'shaker', 30)
        if b > 2: hits(s.over, '......x..x....x.' + '/' + '...x......x.....', 'bongohi', 32)
    def P2(x): return ' | '.join(a + ' | ' + a for a in x.split())
    H = P2('Ebmaj9 Dm9 Cm9 F13s Bbmaj9 Gm9 Abmaj9') + ' | Fm9 | Bb13s'; BR = P2('Gbmaj9 Fm9 Ebm9 Abmaj9 Dbmaj9 Cm9 Bmaj9') + ' | Fm9 | Bb13s'
    return make('slipstream', 'Slipstream', 'Drum and bass with the lights down: brushed drums at double speed, chords and tune at half, and a warm sub that holds everything still. Each chord gets two bars to open. The roots walk down from Eb to F, and the bridge moves the whole room a minor third up to Gb, where Bmaj9 stands in for the usual way home.', 170, 4, 4, [
        ('A', 'Lifting off', P2('Ebmaj9 Dm9 Cm9 F13s'), dict(beat=0, bass=0, pad=[], keys=[[(0, 15, 0)], [(0, 15, -8)]], lead='r:16 | r:16 | r:16 | r:8 F5:4@58 A5:4@60 | Bb5:12@60 G5:4@58 | r:16 | r:16 | r:8 F5:4@62 Eb5:4@60', fn=lambda s: hits(s, 'x.g.x.g.x.g.x.g.', 'jb_hat', 32, bars=[4, 5, 6, 7]))),
        ('B', 'Theme', H, dict(pad=[1, 3], lead='''r:8 G5:4 Bb5:4 | D6:12 C6:4 | A5:12 F5:4 | E5:8 r:8 | r:4 Eb5:4 G5:4 Bb5:4 | ~D6:8 Bb5:4 G5:4 | G5:12 Eb5:4 | F5:8 r:8
            | r:4 D5:4 F5:4 A5:4 | ~C6:12 A5:4 | Bb5:8 A5:4 F5:4 | D5:12 r:4 | r:8 Eb5:4 G5:4 | ~C6:8 Bb5:8 | Ab5:8 G5:4 Eb5:4 | F5:12 r:4''', lev=(.95, 1, 1, .92))),
        ('C', 'Theme, wide open', H, dict(beat=2, pad=[0, 1, 3], arp=[3, None, None, 2, None, None, 1, None], lead='''~Bb5:12 G5:4 | F5:8 G5:8 | r:8 A5:4 C6:4 | ~E6:8 D6:4 A5:4 | ~G5:12 Eb5:4 | r:8 Bb5:4 C6:4 | ~D6:12 C6:4 | Bb5:4 G5:4 r:8
            | ~F5:12 A5:4 | C6:4 D6:4 A5:8 | r:8 D5:4 F5:4 | ~A5:8 Bb5:8 | ~G5:12 Eb5:4 | C5:4 Eb5:4 Bb5:8 | ~Ab5:8 C6:4 G5:4 | ~F5:12 r:4''')),
        ('D', 'The still part', BR, dict(beat=1, pad=[], arp=[0, None, 2, None, 3, None, 1, None], keys=[[(0, 15, 0)], [(0, 10, -8)]], lead='''r:8 Db5:4 F5:4 | ~Bb5:12 Ab5:4 | ~G5:12 Eb5:4 | C5:8 r:8 | r:8 Bb4:4 Db5:4 | ~F5:12 Gb5:4 | ~Eb5:12 C5:4 | G5:8 r:8
            | r:8 Ab4:4 C5:4 | ~F5:8 Eb5:8 | ~D5:12 Eb5:4 | G5:8 r:8 | r:8 Eb5:4 F#5:4 | ~A#5:12 F#5:4 | ~G5:8 Ab5:8 | ~Eb5:12 r:4''', lev=(.85, .85, .85, .55))),
        ('E', 'Solo', H, dict(beat=3, pad=[1, 3], lead='''r:4 D6:2 Bb5:2 G5:4 F5:4 | ~G5:6 Bb5:2 C6:4 D6:4 | ~F6:8 E6:4 C6:4 | A5:4 F5:4 r:8 | G5:2 Bb5:2 ~D6:8 C6:4 | Bb5:4 G5:4 Eb5:8 | r:4 G5:2 A5:2 C6:4 D6:4 | ~Eb6:8 D6:4 Bb5:4
            | ~A5:8 F5:4 D5:4 | r:4 C5:2 D5:2 F5:4 A5:4 | ~D6:12 Bb5:4 | A5:4 F5:4 D5:8 | C5:2 Eb5:2 G5:4 ~Bb5:8 | ~C6:6 Bb5:2 G5:8 | Ab5:4 C6:4 ~Eb6:8 | ~D6:6 C6:2 G5:8''', lev=(1, 1.05, 1.1, 1.08))),
        ('F', 'Gliding down', P2('Abmaj9 Bb13s Ebmaj9 Ebmaj9'), dict(beat=0, cb=[0, 1, 2, 3], bb=[0, 2, 4], pad=[0, 1, 3], keys=[[(0, 15, 0)], [(0, 15, -8)]], bass=[[(0, 30, 'R', 0)], [(0, 30, 'R', 0)], [(0, 60, 'R', 0)]], lead='r:8 C6:4 Bb5:4 | ~G5:16 | r:8 Ab5:4 G5:4 | ~F5:16 | r:8 F5:4 G5:4 | ~D6:32 r:8', end=(4, 'G3 Bb3 D4 F4 Bb4', 2.), lev=(.85, .85, .85, .7), fn=lambda s: hits(s, 'x.g.x.g.x.g.x.g.', 'jb_hat', 32, bars=[0, 1, 2, 3])))],
        ['A', 'B', 'C', 'D', 'B', 'E', 'C', 'F'], '''Ebmaj9 Eb1 G3+Bb3+D4+F4\nDm9 D1 F3+A3+C4+E4\nCm9 C2 Eb3+G3+Bb3+D4\nF13s F1 Eb3+G3+Bb3+D4\nBbmaj9 Bb1 D3+F3+A3+C4\nGm9 G1 F3+A3+Bb3+D4\nAbmaj9 Ab1 C4+Eb4+G4+Bb3\nFm9 F1 Eb3+G3+Ab3+C4\nBb13s Bb1 Ab3+C4+Eb4+G4\nGbmaj9 Gb1 F3+Ab3+Bb3+Db4\nEbm9 Eb1 Gb3+Bb3+Db4+F4\nDbmaj9 Db2 C3+Eb3+F3+Ab3\nBmaj9 B1 D#3+F#3+A#3+C#4''',
        ('rhodessoft', 'dusklead'), ('warmpad', 'harp'), [[(0, 6, 0), (10, 5, -5)], [(3, 5, -4), (12, 4, -7)]], [[(0, 9.5, 'R', 2), (10, 5, 'R', -3)], [(0, 8, 'R', 0), (10, 2.5, '5', -6), (13, 3, 'R', -5)]],
        beat, dict(lead={'dt': 1.5, 'rev': .6}, piano={'flt': -.25, 'rev': .35}, bass={'flt': -.85}), dict(piano={'flt': -.4}), swing=.5, feel=.35, fs='neo', rev=.4, key={'r': 3, 'sc': 'major'}, seed=59, mix=(1.1, .25, .8, .28), dv=.8, odv=.55)

def eleven():
    def beat(s, b):
        hits(s, 'x...........x.........' + '/' + 'x.....g.....x.........', 'du_kick', 78); hits(s, '......x...........x...', 'du_xstick', 54); hits(s, 'x.g.g.x.g.g.x.g.g.x.g.', 'du_chh', 40)
        if b > 1: hits(s, '................g...g.', 'du_snare', 34); hits(s.over, '....x.....x.....x...x.' + '/' + '..x.......x.........xx', 'conga', 42); hits(s.over, 'x...........x.........', 'wd_frame', 44)
    H = 'Cm9 | Cm9 | Abmaj9 | Abmaj9 | Fm9 | Dbmaj9 | Cm11 | G7#5'; BR = 'Ebmaj9 | Bbm9 | Dbmaj9 | Abmaj9 | Fm9 | Dbmaj9 | Dm7b5 | G7#5'
    return make('eleven-below', 'Eleven Below', 'The storm, from inside a good coat. Eleven beats to the bar (3 + 3 + 3 + 2), a slow, dark dub with echoes that go off into the snow. Mostly two chords and a lot of room. Dbmaj9 hangs a half step over the home note like weather, and G7 with a raised fifth never sounds quite sure of the road.', 154, 11, 8, [
        ('A', 'Whiteout', 'Cm9 | Cm9 | Abmaj9 | Dbmaj9', dict(beat=0, keys=[[(0, 20, 0)]], bass=[[(0, 11, 'R', 0), (12, 9, 'R', -4)]], pad=[0, 2], lead='r:22 | r:12 G5:2@58 F5:2@56 D5:6@58 | r:22 | r:12 C5:4@60 Ab4:6@58')),
        ('B', 'Theme', H, dict(lead='''r:6 G4:4 C5:2 ~Eb5:6 D5:4 | C5:6 Bb4:4 ~G4:12 | r:6 C5:4 Eb5:2 ~G5:6 F5:4 | Eb5:6 C5:4 Bb4:8 r:4
            | r:4 Ab4:2 C5:6 ~Eb5:4 G5:6 | ~F5:6 Eb5:4 C5:2 Ab4:6 r:4 | F4:6 G4:2 Bb4:4 ~D5:6 Eb5:4 | ~B4:6 Eb5:6 ~F5:6 r:4''', lev=(.95, 1, 1, .92))),
        ('C', 'Theme, leaning in', H, dict(beat=2, pad=[1, 3], lead='''C5:2 Eb5:2 G5:2 ~Bb5:6 G5:6 F5:4 | ~D5:6 Eb5:2 C5:4 r:10 | r:4 G5:2 Bb5:6 ~C6:6 Bb5:4 | G5:6 Eb5:6 C5:6 r:4
            | ~Ab5:6 G5:4 Eb5:2 C5:10 | r:6 Eb5:2 F5:4 ~Ab5:6 F5:4 | ~G5:8 F5:4 D5:4 Bb4:6 | B4:4 Eb5:2 ~G5:6 F5:6 Eb5:4''')),
        ('D', 'A lit window', BR, dict(beat=1, pad=[], arp=[3, None, 2, None, 1, None, 2, None, 0, None, None], lead='''r:6 G5:6 ~Bb5:6 G5:4 | ~F5:12 Db5:6 C5:4 | r:6 Eb5:6 ~Ab5:6 F5:4 | ~G5:12 Eb5:6 C5:4
            | r:6 Ab5:6 G5:6 Eb5:4 | ~F5:12 C5:6 Ab4:4 | r:6 C5:6 ~F5:6 Ab5:4 | ~G5:6 F5:6 Eb5:6 B4:4''', lev=(.88, .85, .88, .65))),
        ('E', 'Solo', H, dict(beat=2, lead='''r:2 G5:2 Bb5:2 ~D6:6 C6:2 Bb5:4 G5:4 | ~F5:6 G5:2 Eb5:4 C5:6 r:4 | C5:2 Eb5:2 G5:2 Bb5:4 ~C6:8 Bb5:4 | ~G5:6 F5:2 Eb5:4 C5:6 Eb5:4
            | Ab5:2 C6:4 ~Eb6:6 C6:2 Ab5:4 G5:4 | ~F5:6 Ab5:4 C6:2 ~Eb5:6 C5:4 | D5:2 F5:2 G5:2 ~Bb5:6 G5:2 F5:4 D5:4 | ~Eb5:6 B4:6 F5:4 G5:6''', ov='r:22 | r:12 Bb5:2 D6:4 G5:4 | r:22 | r:22 | r:22 | r:22 | r:22 | r:22', lev=(1, 1.08, 1.12, 1.1))),
        ('F', 'Door closed', 'Fm9 | Dbmaj9 | Cm9 | Cm9', dict(beat=0, cb=[0, 1], bb=[0, 1, 2], keys=[[(0, 20, 0)]], bass=[[(0, 20, 'R', 0)], [(0, 20, 'R', 0)], [(0, 40, 'R', 0)]], pad=[0, 2], lead='r:4 C5:2 Eb5:6 ~G5:6 Eb5:4 | ~F5:12 Eb5:6 C5:4 | ~D5:6 Eb5:6 ~G4:20 r:12', end=(2, 'Eb3 G3 Bb3 D4 G4'), lev=(.85, .85, .85, .7)))],
        ['A', 'B', 'C', 'D', 'E', 'B', 'F'], '''Cm9 C2 Eb3+G3+Bb3+D4\nAbmaj9 Ab1 G3+Bb3+C4+Eb4\nFm9 F1 Eb3+G3+Ab3+C4\nDbmaj9 Db2 C3+Eb3+F3+Ab3\nCm11 C2 Eb3+F3+Bb3+D4\nG7#5 G1 F3+B3+Eb4 8\nEbmaj9 Eb2 D3+F3+G3+Bb3\nBbm9 Bb1 Db3+F3+Ab3+C4\nDm7b5 D2 F3+Ab3+C4 6''',
        ('warblywurli', 'mistlead'), ('strmachine', 'vibsoft'), [[(6, 2, 0), (18, 2, -5)], [(6, 2, 0), (10, 1.5, -8), (18, 3, -3)]], [[(0, 6, 'R', 2), (8, 3, '5', -5), (12, 6, 'R', 0), (18, 4, '7', -6)], [(0, 9, 'R', 2), (12, 5, 'R', 0), (18, 4, 'a', -6)]],
        beat, dict(piano={'dly': .4, 'dt': 3., 'fb': .5, 'flt': -.3, 'rev': .35}, lead={'dt': 3., 'dly': .35, 'rev': .55}, drums={'dly': .1, 'dt': 3., 'fb': .35, 'flt': -.2}), swing=.5, fs='soul', rev=.38, key={'r': 0, 'sc': 'minor'}, seed=61, mix=(.6, .25, .7, .3), group=[3, 3, 3, 2])

def chairs():
    def beat(s, b):
        hits(s, 'x.....xx......x.', 'jb_kick', 58); hits(s, 'x..x..x...x..x..' + '/' + '..x...x..x..x...', 'jb_xstick', 40); hits(s, 'x.g.x.g.x.g.x.g.', 'jb_hat', 34); hits(s, '....g.......g...', 'jb_sweepl', 36)
        if b > 1: hits(s.over, 'x.x.x.x.x.x.x.x.', 'cabasa', 30); hits(s.over, '....x.....x.....' + '/' + '......x.....x.x.', 'conga', 40)
    H = 'Fmaj9 | D7b9 | Gm9 | C13 | Am9 | Db9 | Gm9 | Gbmaj9'; BR = 'Bbmaj9 | Eb9#11 | Am9 | D13 | Abm9 | Db13 | Gm9 | C7b9'
    return make('the-good-chairs', 'The Good Chairs', 'Lounge music for people with a very deep bunker and nowhere to be. A soft bossa on nylon guitar with a round archtop taking the tune. Every turn is a half step slide somebody paid extra for: Db9 between Am and Gm, Gbmaj9 in place of the plain way home.', 112, 4, 4, [
        ('A', 'Please, sit', 'Fmaj9 | Gbmaj9 | Fmaj9 | Gbmaj9', dict(lead='r:16 | r:8 F5:2@60 Ab5:2@60 Bb5:4@58 | r:16 | r:8 Db5:4@62 C5:4@60', beat=1, pad=[1, 3])),
        ('B', 'Theme', H, dict(lead='''r:2 C5:2 E5:2 G5:4 A5:2 G5:4 | r:2 Eb5:4 C5:2 A4:4 F#5:4 | r:2 Bb4:2 D5:2 F5:4 A5:2 G5:4 | E5:6 D5:2 A4:6 r:2
            | r:2 E5:2 G5:2 B5:4 A5:2 G5:4 | F5:4 Eb5:2 B4:4 Ab4:4 r:2 | Bb4:2 D5:2 A5:6 G5:2 F5:4 | Db5:4 F5:4 Ab4:4 Bb4:4''', lev=(.95, .95, 1, .92))),
        ('C', 'Theme, second glass', H, dict(beat=2, pad=[1, 3], ps=12, lead='''A5:4 G5:2 E5:4 C5:6 | F#5:2 A5:2 C6:4 Eb5:4 r:4 | D5:2 F5:2 A5:2 Bb5:4 A5:2 F5:4 | r:2 E5:2 A5:4 D5:4 Bb4:4
            | C5:2 E5:2 G5:4 B5:4 r:4 | Ab5:4 F5:4 Eb5:4 B4:4 | D5:6 F5:2 A5:4 Bb5:4 | Ab5:4 F5:2 Db5:6 r:4''')),
        ('D', 'The view, if there were one', BR, dict(beat=1, pad=[], lead='''r:2 D5:2 F5:2 A5:6 C6:4 | A5:4 G5:2 F5:6 r:4 | r:2 C5:2 E5:2 G5:6 B5:4 | F#5:4 E5:2 B4:6 r:4
            | r:2 Eb5:2 Gb5:2 Bb5:6 Ab5:4 | F5:4 Eb5:2 Bb4:6 r:4 | r:2 D5:2 F5:2 A5:4 G5:6 | E5:4 Db5:4 Bb4:4 C5:4''', lev=(.88, .88, .9, .75))),
        ('E', 'Solo', H, dict(beat=2, lead='''r:2 A5:1 C6:1 E5:2 G5:2 A5:2 G5:2 E5:2 C5:2 | Eb5:1 F#5:1 A5:2 C6:2 A5:2 F#5:2 Eb5:2 C5:4 | D5:2 F5:1 A5:1 D6:4 C6:2 A5:2 F5:4 | r:2 G5:1 A5:1 Bb5:2 A5:2 E5:4 D5:4
            | G5:1 B5:1 E6:4 D6:2 B5:2 G5:2 E5:4 | F5:2 Ab5:2 B5:2 Eb5:4 F5:2 Ab4:4 | r:2 Bb4:1 D5:1 F5:2 A5:2 G5:2 F5:2 D5:4 | Db5:2 F5:2 Ab5:4 Bb5:4 F5:4''', ov='r:16 | r:16 | r:16 | r:8 A5:2 D6:2 r:4 | r:16 | r:16 | r:16 | r:16', lev=(1, 1.05, 1.08, 1.08))),
        ('F', 'Nobody leaves', 'Gm9 | Gbmaj9 | Fmaj9 | Fmaj9', dict(beat=0, cb=[0, 1], bb=[0, 1, 2], bass=[[(0, 7, 'R', 0), (8, 7, '5', -4)], [(0, 14, 'R', 0)], [(0, 28, 'R', 0)]], pad=[0, 2], lead='Bb4:2 D5:2 F5:4 A5:4 G5:4 | F5:4 Db5:4 Bb4:4 Ab4:4 | G4:4 A4:2 C5:2 E5:16 r:8', end=(2, 'A3 C4 E4 G4 D5'), lev=(.9, .85, .85, .7)))],
        ['A', 'B', 'C', 'D', 'E', 'B', 'D', 'F'], '''Fmaj9 F1 E3+G3+A3+C4\nD7b9 D2 F#3+A3+C4+Eb4\nGm9 G1 F3+A3+Bb3+D4\nC13 C2 E3+A3+Bb3+D4\nAm9 A1 G3+B3+C4+E4\nDb9 Db2 F3+Ab3+B3+Eb4\nGbmaj9 Gb1 F3+Ab3+Bb3+Db4\nBbmaj9 Bb1 D3+F3+A3+C4\nEb9#11 Eb2 Db3+F3+G3+A3\nD13 D2 F#3+B3+C4+E4\nAbm9 Ab1 Gb3+Bb3+B3+Eb4\nDb13 Db2 F3+Bb3+B3+Eb4\nC7b9 C2 E3+G3+Bb3+Db4''',
        ('nylon', 'jazzgtr'), ('halopad', 'vibsoft'), [[(0, 2.5, 0), (3, 2.5, -4), (6, 3.5, -3), (10, 2.5, -4), (13, 2.5, -5)], [(2, 3, -3), (6, 2.5, -2), (9, 2.5, -5), (12, 3.5, -3)]],
        [[(0, 5, 'R', 2), (6, 1.8, '5', -5), (8, 5, '5', -2), (14, 2, 'R', -6)], [(0, 5, 'R', 2), (6, 1.8, 'R', -6), (8, 5, '5', -2), (14, 2, 'a', -6)]], beat, dict(lead={'flt': -.25, 'dly': .12, 'rev': .4}, piano={'flt': -.25}), swing=.5, fs='jazz', rev=.3, key={'r': 5, 'sc': 'major'}, seed=67, mix=(.56, .25, .82, .3))

def tea():
    H = 'Dmaj9 | Gmmaj9 | Bm9 | A13s | F#m7 | Bbmaj9#11 | Em9 | A13b9'; BR = 'Fmaj9 | Em7 | Ebmaj9 | Dmaj9 | Bbmaj9#11 | Am9 | Gmmaj9 | A13s'
    roll = [0, 1, 2, 3, 2, 1, 2, 3, 2, 1]
    def hand(v=48): return lambda s: arp(s, 'piano', roll, 2, v=v, d=5, shift=0)
    b = [[(0, 18, 'R', 0)]]
    return make('tea-at-the-window', 'Tea at the Window', 'A kind room, a warm cup, five slow beats to the bar and one chord that is not quite right. A hushed piano rolls, a celesta tells the story and voices hum along behind the door. D major keeps meeting G minor with a raised seventh, a borrowed shadow in an otherwise lovely house, and nobody mentions it.', 76, 5, 4, [
        ('A', 'Come in', 'Dmaj9 | Gmmaj9 | Dmaj9 | Gmmaj9', dict(comp=0, bass=0, fn=hand(50), pad=[], lead='r:20 | r:20 | r:8 F#5:4@60 A5:8@58 | r:8 Bb5:4@62 F#5:8@60')),
        ('B', 'The story', H, dict(comp=0, bass=b, fn=hand(), pad=[0, 2], lead='''F#5:6 A5:2 C#6:4 B5:4 A5:4 | Bb5:8 A5:4 F#5:8 | r:2 D5:2 F#5:4 A5:4 C#6:4 B5:4 | G5:4 F#5:4 E5:12
            | r:4 E5:4 A5:4 C#6:8 | D6:6 C6:2 A5:4 E5:8 | B5:4 F#5:4 D5:4 B4:8 | Bb4:4 C#5:4 F#5:4 E5:8''')),
        ('C', 'Down the corridor', BR, dict(comp=0, bass=b, fn=hand(46), pad=[], inst='mistlead', lv=-4, lead='''r:4 C5:4 E5:4 ~G5:8 | ~F#5:6 E5:2 D5:4 B4:8 | r:4 Bb4:4 D5:4 ~F5:8 | ~E5:6 F#5:2 C#5:4 A4:8
            | r:4 D5:4 F5:4 ~A5:8 | ~G5:6 E5:2 D5:4 B4:8 | r:4 D5:4 F#5:4 ~Bb5:8 | ~A5:6 F#5:2 D5:4 B4:8''', lev=(.95, .9, .9, 1))),
        ('D', 'The story again', H, dict(comp=0, bass=b, fn=hand(50), pad=[0, 2], lead='''A5:4 F#5:2 E5:2 C#6:8 A5:4 | F#5:4 Bb5:4 D6:4 A5:8 | F#5:2 A5:2 C#6:4 D6:4 A5:8 | B5:4 G5:4 F#5:4 D5:8
            | C#5:2 E5:2 A5:4 E6:8 C#6:4 | D6:4 A5:4 E5:4 F5:8 | B5:6 G5:2 F#5:4 D5:8 | C#5:4 F#5:4 G5:4 Bb5:8''', lev=(1.05, 1, 1.05, 1))),
        ('E', 'Mind the step', 'Bbmaj9#11 | A13b9 | Dmaj9 | Gmmaj9 | D6', dict(comp=0, bb=[0, 1, 2, 3, 4], bass=[[(0, 18, 'R', 0)]], fn=lambda s: arp(s, 'piano', roll, 2, v=44, d=5, shift=0, bars=[0, 1, 2, 3]), pad=[0, 2], lead='D6:4 C6:4 A5:4 E5:8 | G5:4 E5:4 C#5:4 Bb4:8 | A4:4 C#5:4 F#5:12 | Bb5:8 A5:4 F#5:8 | r:20', end=(4, 'D3 A3 E4 F#4 B4 F#5'), lev=(.9, .85, .9, 1)))],
        ['A', 'B', 'C', 'D', 'E'], '''Dmaj9 D2 D3+A3+C#4+F#4\nGmmaj9 G1 G2+D3+Bb3+F#4\nBm9 B1 B2+F#3+C#4+D4\nA13s A1 A2+G3+D4+F#4\nF#m7 F#1 F#2+E3+A3+C#4\nBbmaj9#11 Bb1 Bb2+F3+C4+E4\nEm9 E1 E3+B3+D4+F#4\nA13b9 A1 A2+G3+Bb3+C#4\nFmaj9 F1 F2+E3+A3+C4\nEm7 E1 E2+B2+G3+D4\nEbmaj9 Eb2 Eb2+D3+G3+Bb3\nAm9 A1 A2+G3+B3+E4\nD6 D2 D3+A3+B3+F#4''',
        ('salwarm', 'celesta2'), ('tapechoir', 'vibsoft'), [[(0, 4, 0)]], b, None, dict(piano={'flt': -.2, 'rev': .35}, lead={'flt': -.18, 'dly': .15, 'rev': .55}), dict(piano={'rev': .6}), swing=.5, feel=.6, fs='jazz', rev=.42, key={'r': 2, 'sc': 'major'}, seed=71, group=[3, 2], lv=80, mix=(.85, .13, 1., .18))

def last():
    def beat(s, b):
        hits(s, 'x...........' + '/' + 'x.......x...', 'br_kick', 54); hits(s, 'x...x.g.x...', 'br_ride', 36); hits(s, '....x...x...', 'br_swirl', 36)
        if b > 1: hits(s.over, 'x.g.x.g.x.g.', 'shaker', 28)
    H = 'Ebmaj9 | Ebmaj9 | Cm9 | Cm9 | Abmaj9 | Abmaj9 | Fm9 | Bb13s | Gm7 | C7b9 | Fm9 | Db9#11 | Ebmaj9 | Cm9 | Fm9 | Bb13s'; BR = 'Cbmaj9 | Cbmaj9 | Bbm9 | Bbm9 | Abmaj9 | Abmaj9 | Gm7 | C7b9 | Fm9 | Fm9 | Abm6 | Abm6 | Gm7 | C7b9 | Fm9 | Bb13s'
    return make('last-of-the-light', 'Last of the Light', 'A slow waltz for the end of the day, when the snow holds the light longer than the sky does. A clarinet sings low over a suitcase Rhodes. The chords fall by thirds, Eb, C minor, Ab, F minor, like steps down to a warm room, and one bar of Ab minor turns the colour before it settles.', 92, 3, 4, [
        ('A', 'Blue snow', 'Ebmaj9 | Ebmaj9 | Cm9 | Cm9 | Abmaj9 | Abmaj9 | Bb13s | Bb13s', dict(beat=0, keys=[[(0, 11, 0)], [(4, 7, -6)]], bass=[[(0, 11, 'R', 0)]], pad=[1, 3], lead='r:12 | r:12 | r:12 | r:12 | r:4 C5:4@62 Eb5:4@62 | G5:8@62 F5:4@60 | ~Eb5:12@60 | r:12')),
        ('B', 'Theme', H, dict(lead='''Bb4:4 D5:4 G5:4 | F5:8 D5:4 | Eb5:8 D5:4 | Bb4:12 | C5:4 Eb5:4 G5:4 | ~Bb5:8 G5:4 | Ab5:8 G5:4 | Eb5:8 r:4
            | D5:4 F5:4 Bb5:4 | ~G5:4 E5:4 Db5:4 | C5:8 Eb5:4 | ~F5:8 G5:4 | Bb5:8 G5:4 | D5:8 Eb5:4 | Ab4:4 C5:4 Eb5:4 | ~G5:8 F5:4''', lev=(.95, .95, 1, .92))),
        ('C', 'Theme, further off', H, dict(beat=2, pad=[1, 3], arp=[3, None, 2, None, 1, None], lead='''r:4 G5:4 Bb5:4 | ~D6:8 Bb5:4 | ~G5:8 Eb5:4 | F5:4 D5:8 | r:4 Eb5:4 G5:4 | ~C6:8 Bb5:4 | ~G5:8 Ab5:4 | F5:12
            | ~D5:8 F5:4 | E5:4 G5:4 Bb5:4 | ~Ab5:8 G5:4 | F5:4 Eb5:8 | r:4 D5:4 F5:4 | ~G5:8 Eb5:4 | C5:4 Eb5:4 Ab5:4 | ~F5:12''')),
        ('D', 'The colour turns', BR, dict(beat=1, pad=[], lead='''r:4 Eb5:4 Gb5:4 | ~Bb5:12 | ~Ab5:8 F5:4 | Db5:12 | r:4 C5:4 Eb5:4 | ~G5:12 | F5:8 D5:4 | ~E5:8 Db5:4
            | ~C5:8 Eb5:4 | G5:8 Ab5:4 | ~B5:8 Ab5:4 | F5:4 Eb5:8 | ~D5:8 F5:4 | Bb5:4 G5:4 E5:4 | Eb5:8 C5:4 | ~Eb5:4 F5:8''', lev=(.88, .85, .9, .7))),
        ('F', 'Lamp on', 'Abmaj9 | Fm9 | Bb13s | Bb13s | Ebmaj9 | Ebmaj9 | Eb69 | Eb69', dict(beat=0, cb=[0, 1, 2, 3, 4, 5], bb=[0, 1, 2, 4, 6], keys=[[(0, 11, 0)], [(0, 11, -4)]], bass=[[(0, 11, 'R', 0)], [(0, 11, 'R', 0)], [(0, 22, 'R', 0)], [(0, 22, 'R', 0)], [(0, 22, 'R', 0)]], pad=[0, 2], lead='C5:4 Eb5:4 G5:4 | ~Ab5:8 G5:4 | ~F5:12 | Eb5:4 C5:4 D5:4 | ~G5:8 F5:4 | ~D5:12 | ~Bb4:20 r:4', end=(6, 'G3 C4 F4 Bb4 D5'), lev=(.85, .85, .85, .7)))],
        ['A', 'B', 'C', 'D', 'B', 'F'], '''Ebmaj9 Eb2 D3+F3+G3+Bb3\nCm9 C2 Eb3+G3+Bb3+D4\nAbmaj9 Ab1 G3+Bb3+C4+Eb4\nFm9 F1 Eb3+G3+Ab3+C4\nBb13s Bb1 Ab3+C4+Eb4+G4\nGm7 G1 F3+Bb3+D4\nC7b9 C2 E3+G3+Bb3+Db4\nDb9#11 Db2 F3+G3+B3+Eb4\nCbmaj9 B1 Bb3+Db4+Eb4+Gb4\nBbm9 Bb1 Ab3+C4+Db4+F4\nAbm6 Ab1 F3+B3+Eb4\nEb69 Eb2 G3+C4+F4''',
        ('rhodestrem', 'clarinet'), ('slowstr2', 'harp'), [[(0, 3.5, -2), (4, 7, -3)], [(4, 3.5, -5), (8, 3.5, -7)]], [[(0, 7, 'R', 2), (8, 4, '5', -5)], [(0, 11, 'R', 0)]], beat, dict(lead={'flt': -.3, 'dly': .12, 'rev': .5}, piano={'flt': -.15, 'rev': .3}), dict(piano={'flt': -.35}), swing=.54, fs='jazz', rev=.36, key={'r': 3, 'sc': 'major'}, seed=73, mix=(.64, .25, .68, .3), dv=.7)

ALL = dict(lamps=lamps, dogs=dogs, paper=paper, harp=harp, slip=slip, eleven=eleven, chairs=chairs, tea=tea, last=last)
if __name__ == '__main__':
    for n in sys.argv[1:] or ALL:
        t = ALL[n]()
        for x in check(t, ('lead',)): print('  ', x)
