"""Rebuild Cadence's main sampled instruments as deep-sampled sets: stereo where the recording is stereo,
several velocity layers, and round robins where the library has them.

python3 tools/samples/instruments.py [set ...]   ->  s/<set>/<midi>_<layer>_<take>.mp3, and /tmp/inst_opts.json
with each set's notes, tuning (cents sharp) and options for sounds.js. Sources and licences: CREDITS.md.
"""
import os, re, sys, glob, json, shutil, numpy as np
from common import LIBS, ROOT, load, trim, write_mp3, ref_rms, place, yin_cents, mono, SR

PC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
def midi(name, shift=0):
    m = re.match(r'^([a-gA-G])([#sb]?)(-?\d)$', name)
    p = PC[m.group(1).lower()] + {'#': 1, 's': 1, 'b': -1, '': 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + p + shift

def scan(pattern, rx, shift=0):
    """Collect files into {midi: {layer key: [takes]}} using a regex with groups note, layer (optional), take (optional)."""
    out = {}
    for f in sorted(glob.glob(os.path.join(LIBS, pattern))):
        m = re.search(rx, os.path.basename(f))
        if not m:
            continue
        g = m.groupdict()
        n = midi(g['note'], shift)
        out.setdefault(n, {}).setdefault(g.get('layer') or '1', []).append(f)
    return out

def vels(n):
    return {1: [0], 2: [0, 80], 3: [0, 64, 100], 4: [0, 48, 80, 108], 5: [0, 48, 73, 96, 112]}[n]

V = 'VSCO-2-CE/'
SPECS = {
    # VCSL and VSCO 2 name most notes an octave low (the pitch check flags it), hence the +12 shifts.
    # Rhodes: jRhodes3d stereo, five touch layers (file _5 is the softest)
    'rhodes': dict(src=lambda: scan('jlearman.jRhodes3d/jRhodes3d-st/*.flac', r'A_\d+__(?P<note>[A-G]b?\d)_(?P<layer>\d)-ST'),
                   order=['5', '4', '3', '2', '1'], v=[0, 48, 73, 96, 112], maxlen=6, squash=0, kbps=112),
    'dbpizz': dict(src=lambda: scan('dsmolken.double-bass/pizz/pizz_*.wav', r'pizz_(?P<note>[a-g]b?\d)_(?P<layer>[pmf])[a-d]'),
                   order=['p', 'm', 'f'], rr=3, maxlen=3.5, squash=0.4),
    'ebass': dict(src=lambda: scan('karoryfer.growlybass/sustain/*.wav', r'^(?P<note>[a-g]b?\d)_(?P<layer>pp|p|f|ff)_rr', -12),
                  order=['pp', 'p', 'f', 'ff'], rr=2, maxlen=4, squash=0.4),
    'ebassst': dict(src=lambda: scan('karoryfer.growlybass/staccato/*.wav', r'^(?P<note>[a-g]b?\d)_staccato_rr', -12),
                    order=['1'], rr=4, maxlen=1.2, squash=0),
    'gtrmute': dict(src=lambda: scan('karoryfer.black-and-green-guitars/Samples/black/stac/*.wav', r'^staccato_(?P<note>[a-g]b?\d)_rr', -12),
                    order=['1'], rr=4, maxlen=1.2, squash=0, every=3),
    'hofner': dict(src=lambda: scan('karoryfer.black-and-green-guitars/Samples/black/ord/*.wav', r'^twang_(?P<note>[a-g]b?\d)_(?P<layer>p|mf|f)_rr', -12),
                   order=['p', 'mf', 'f'], rr=2, maxlen=4, squash=0.4, every=3),
    'gretsch': dict(src=lambda: scan('karoryfer.black-and-green-guitars/Samples/green/ord/*.wav', r'^twang_(?P<note>[a-g]b?\d)_(?P<layer>p|mf|f)_rr', -12),
                    order=['p', 'mf', 'f'], rr=2, maxlen=4, squash=0.4, every=3),
    'jazzgtr': dict(src=lambda: scan('karoryfer.emilyguitar/notes/*.wav', r'^(?P<note>[a-g]b?\d)_(?P<layer>p|mp|mf|f)_rr'),
                    order=['p', 'mp', 'mf', 'f'], pick_layers=['p', 'mf', 'f'], rr=2, maxlen=4, squash=0.4),
    'vibsoft': dict(src=lambda: scan('VCSL/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets/*.wav', r'Vibes_soft_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12),
                    order=['1', '2'], maxlen=6, squash=0.4, notune=1),
    'vibhard': dict(src=lambda: scan('VCSL/Idiophones/Struck Idiophones/Vibraphone/Hard Mallets/*.wav', r'Vibes_hard_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12),
                    order=['1', '2'], maxlen=6, squash=0.4, notune=1),
    'harp': dict(src=lambda: scan(V + 'Strings/Harp/*.wav', r'KSHarp_(?P<note>[A-G]#?\d)_m?[pf]'), order=['1'], maxlen=6, squash=0),
    'strings': dict(src=lambda: strings(), order=['1', '2'], maxlen=9, squash=0.5, kbps=112),
    'trumpet': dict(src=lambda: scan(V + 'Brass/Trumpet/sus/*.wav', r'_sus_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12), order=['1', '3'], maxlen=6, squash=0.5),
    'trombone': dict(src=lambda: scan(V + 'Brass/Tenor Trombone/sus/*.wav', r'_sus_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12), order=['1', '2'], maxlen=6, squash=0.5),
    'horn': dict(src=lambda: scan(V + 'Brass/F Horn/sus/*.wav', r'_sus_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12), order=['1', '2', '3'], maxlen=6, squash=0.5),
    'tenorst': dict(src=lambda: scan('VCSL/Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato/*.wav', r'_NV_Main_(?P<note>[A-G]#?\d)_vl(?P<layer>\d)', 12),
                    order=['2', '3'], maxlen=5, squash=0.5),
}

def strings():
    """Ensemble from the three VSCO 2 sections: cellos low, violas in the middle, violins on top."""
    secs = [(V + 'Strings/Cello Section/susvib/*.wav', r'susvib_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12, 0, 47),
            (V + 'Strings/Viola Section/susvib/*.wav', r'_susvib_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12, 48, 54),
            (V + 'Strings/Violin Section/susVib/*.wav', r'_susVib_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', 12, 55, 127)]
    out = {}
    for pat, rx, sh, lo, hi in secs:
        for n, L in scan(pat, rx, sh).items():
            if lo <= n <= hi:
                # cellos and violas mark layers 1 and 3 (or 1 and 2): keep soft and loud
                ks = sorted(L)
                out[n] = {'1': L[ks[0]], '2': L[ks[-1]]}
    return out

def wide_pitch(x):
    """Rough f0 over 30-2000 Hz, to catch libraries whose file names are an octave out."""
    seg = x[int(0.2 * SR):int(0.2 * SR) + 8192]
    seg = seg - seg.mean()
    W = 4096
    d = np.array([np.sum((seg[:W] - seg[t:t + W]) ** 2) for t in range(1, 1500)])
    cm = d * np.arange(1, 1500) / (np.cumsum(d) + 1e-12)
    t = int(np.argmax(cm < 0.15)) + 1 if (cm < 0.15).any() else int(np.argmin(cm)) + 1
    return SR / t

def build(name, sp, dry=False):
    src = sp['src']()
    notes = sorted(src)
    if sp.get('every'):
        notes = [n for n in notes if (n - notes[0]) % sp['every'] == 0]
    keys = sp.get('pick_layers') or sp['order']
    R = sp.get('rr', 1)
    old = SETS_OLD.get(name)
    refnote = min(old, key=lambda n: abs(n - 60)) if old else None
    fixes, cents, data = [], {}, {}
    for n in notes:
        L = src[n]
        layers = []
        for k in keys:
            fs = sorted(L.get(k, []))
            if not fs:
                # a missing layer borrows the nearest one so every note has the same count
                near = min(L, key=lambda q: abs(sp['order'].index(q) - sp['order'].index(k)) if q in sp['order'] else 9)
                fs = sorted(L[near])
            layers.append([trim(load(f), maxlen=sp['maxlen']) for f in fs[:R]])
            while len(layers[-1]) < R:
                layers[-1].append(layers[-1][len(layers[-1]) % len(fs[:R])])
        mid = layers[len(layers) // 2][0]
        f0 = wide_pitch(mono(mid))
        exp = 440 * 2 ** ((n - 69) / 12)
        oc = round(np.log2(f0 / exp))
        if oc:
            fixes.append((n, oc))
        seen = [c for c in (yin_cents(mono(t), n) for L in layers for t in L) if c is not None]
        c = round(float(np.median(seen))) if seen else 0
        if not seen or abs(c) > 40 or sp.get('notune'):
            c = 0
            if not sp.get('notune'):
                print('  tuning unclear for', n, 'kept at 0', flush=True)
        if abs(c) >= 3:
            cents[n] = c
        data[n] = layers
    print(name, 'notes', notes, 'octave flags', fixes, flush=True)
    if dry:
        return None
    nv = len(keys)
    v = sp.get('v') or vels(nv)
    refl = max(i for i, x in enumerate(v) if x <= 100)
    folder = os.path.join(ROOT, 's', name)
    ref = ref_rms('s/%s/%d.mp3' % (name, refnote)) if old else None
    rn = min(notes, key=lambda q: abs(q - (refnote or 60)))
    # one gain for the whole instrument, from the note nearest the old reference note
    nat_ref = np.mean([np.sqrt(np.mean(mono(t)[:SR // 2] ** 2)) for t in data[rn][refl]])
    g_all = (ref / nat_ref) if ref else 1.0
    if os.path.isdir(folder):
        shutil.rmtree(folder)
    for n in notes:
        layers = data[n]
        # within a note, layers keep part of their natural difference; across notes the library's own balance stays
        nl = [np.mean([np.sqrt(np.mean(mono(t)[:SR // 2] ** 2)) for t in L]) for L in layers]
        base = nl[refl]
        for l, L in enumerate(layers):
            target = base * (nl[l] / base) ** sp['squash']
            for r, t in enumerate(L):
                tr = np.sqrt(np.mean(mono(t)[:SR // 2] ** 2))
                write_mp3(t * (target / tr) * g_all, os.path.join(folder, '%d_%d_%d.mp3' % (n, l + 1, r + 1)), kbps=sp.get('kbps', 112))
    o = {'v': v}
    if R > 1:
        o['rr'] = R
    return {'notes': notes, 'cents': cents, 'opt': o}

def old_sets():
    txt = open(os.path.join(ROOT, 'sounds.js')).read()
    out = {}
    for m in re.finditer(r'^ (\w+):\[\[([\d,]+)\]', txt, re.M):
        a = [int(x) for x in m.group(2).split(',')]
        if len(a) == 3 and a[1] > a[0] and a[2] <= 12:
            a = list(range(a[0], a[1] + 1, a[2]))
        out[m.group(1)] = a
    return out

SETS_OLD = old_sets()

if __name__ == '__main__':
    dry = '--dry' in sys.argv
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SPECS)
    res = json.load(open('/tmp/inst_opts.json')) if os.path.exists('/tmp/inst_opts.json') else {}
    for n in names:
        r = build(n, SPECS[n], dry)
        if r:
            res[n] = r
            json.dump(res, open('/tmp/inst_opts.json', 'w'))
