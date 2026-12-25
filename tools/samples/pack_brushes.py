"""Build the Jazz brushes pack (jb_*): a small-club brush kit, in stereo, with velocity layers and round robins.

Sources (all CC0 1.0, cloned under LIBS):
  karoryfer.unruly-drums     14" snare with brushes, stirs, hi-hat, foot chick, crash and ride with brushes
  karoryfer.swirly-drums     two toms played with brushes (recorded with one mic)
  virtuosity_drums           kick with the snares off, side stick

Fetch only the folders used (each library can be a clone made with --filter=blob:none --no-checkout):
  mkdir -p $SRC/karoryfer.unruly-drums
  python3 tools/samples/pack_brushes.py --list unruly | xargs git -C $LIBS/karoryfer.unruly-drums archive HEAD | tar -x -C $SRC/karoryfer.unruly-drums
  (then the same with "swirly" and karoryfer.swirly-drums, and with "virt" and virtuosity_drums)
Then:
  SRC=/path/to/those/folders python3 tools/samples/pack_brushes.py [name ...]   ->  s/dr/jb_*.mp3, and prints the DR lines for sounds.js
SRC defaults to LIBS, for libraries checked out in full.

Almost everything is one kit in one room (Unruly Drums). To seat the rest in it, the one-mic toms are given that room's
overheads: the close-to-overhead response is measured from 100 or so hits on the 14" snare, and the toms are played through it.
The sweeps are single strokes cut from the library's continuous stirs, where the recorded swell already has a stroke's shape
(quick rise, then falling away); a short fade in and a longer fade out make each one start promptly and end within a beat.
"Left" and "right" are two groups of different strokes, leaned to either side; the library does not say which hand played what.
"""
import os, sys, json, glob, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from common import LIBS, ROOT, load, mono, write_mp3, read_mp3, place, punch, SR

SRC = os.environ.get('SRC', LIBS)
U = os.path.join(SRC, 'karoryfer.unruly-drums', 'Samples')
W = os.path.join(SRC, 'karoryfer.swirly-drums', 'Samples')
V = os.path.join(SRC, 'virtuosity_drums', 'Samples')
R4 = (1, 2, 3, 4)
FETCH = {
    'unruly': ['Samples/s14/%s/rr%d' % (m, r) for m in ('top', 'btm', 'ohl', 'ohr') for r in R4]
              + ['Samples/h14/%s/rr%d' % (m, r) for m in ('cl', 'ohl', 'ohr') for r in R4]
              + ['Samples/%s/%s/rr%d' % (p, m, r) for p in ('c16', 'r20') for m in ('cl', 'oh') for r in R4],
    'swirly': ['Samples/tom_mhi', 'Samples/tom_mlow'],
    'virt': ['Samples/%s/%s' % (m, p) for m in ('kickmic', 'snaremic', 'oh', 'room') for p in ('kick', 'snareoff')],
}

# ---------- small tools
def fit(d, n):
    return d[:n] if len(d) >= n else np.pad(d, ((0, n - len(d)), (0, 0)))

def add(*parts):
    """Sum (frames x 2, gain) pairs of different lengths."""
    n = max(len(p) for p, g in parts)
    return sum(fit(p, n) * g for p, g in parts)

def pan(m, x):
    th = (x + 1) * np.pi / 4
    m = m[:, 0] if m.ndim == 2 else m
    return np.stack([m * np.cos(th), m * np.sin(th)], axis=1) * np.sqrt(2)

def width(d, w, lean=0.0):
    """Narrow or widen a stereo mix, then lean it to one side (dB between the channels)."""
    m, s = d.mean(1, keepdims=True), (d[:, :1] - d[:, 1:]) / 2 * w
    g = 10 ** (lean / 40)
    return np.concatenate([(m + s) / g, (m - s) * g], axis=1)

def hp(d, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), d, axis=0).astype('float32')

def shelf(d, f, db):
    """Gentle first-order high shelf: what lies above f, turned up by db."""
    hi = sosfilt(butter(1, f, 'high', fs=SR, output='sos'), d, axis=0)
    return (d + hi * (10 ** (db / 20) - 1)).astype('float32')

def env(d, ms):
    n = max(1, int(ms / 1000 * SR))
    return np.sqrt(np.convolve((d ** 2).mean(1), np.ones(n) / n, mode='same'))

def cut(d, start_db=-30, maxlen=1.0, fade=0.12, tail_db=-55):
    """Start where the hit rises past start_db under its peak (1.5 ms kept before it), end at tail_db or maxlen, fade out."""
    e = env(d, 1.5)
    i = int(np.argmax(e > e.max() * 10 ** (start_db / 20)))
    d = d[max(0, i - int(0.0015 * SR)):].copy()
    e = env(d, 12)
    loud = np.nonzero(e > e.max() * 10 ** (tail_db / 20))[0]
    d = d[:min(int(loud[-1]) + int(0.02 * SR), int(maxlen * SR))]
    return fades(d, 0.0008, min(fade, len(d) / SR / 2))

def fades(d, a, b):
    d = d.copy()
    n, k = max(1, int(a * SR)), int(b * SR)
    d[:n] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n)))[:, None]
    d[-k:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k)))[:, None]
    return d

# ---------- Unruly Drums, one mic mix per piece
def u(piece, mic, name, r):
    return load(os.path.join(U, piece, mic, 'rr%d' % r, '%s_rr%d.flac' % (name, r)))

def snare(name, r, top=0.55, btm=0.45, oh=1.0, w=0.6):
    # the bottom mic faces the other way, so its polarity is flipped to add to the top one
    o = np.concatenate([u('s14', 'ohl', name, r), u('s14', 'ohr', name, r)], axis=1)
    return width(add((pan(u('s14', 'top', name, r), 0.04), top), (pan(u('s14', 'btm', name, r), 0.04), -btm), (o, oh)), w)

def hat(name, r):
    o = np.concatenate([u('h14', 'ohl', name, r), u('h14', 'ohr', name, r)], axis=1)
    return add((pan(u('h14', 'cl', name, r), 0.3), 0.6), (width(o, 0.8, 1.2), 1.0))

def cym(piece, name, r, side):
    return add((pan(u(piece, 'cl', name, r), side), 0.45), (width(u(piece, 'oh', name, r), 0.9, side * 3), 1.0))

# ---------- sweeps: find strokes inside the stirs
SWEEP = 0.48
_strokes = {}
def strokes(dl, want):
    """The `want` best separate strokes at stir strength dl, over all four recordings: windows whose own swell
    rises fast, peaks 60 to 130 ms in and falls away."""
    if dl in _strokes:
        return _strokes[dl]
    n = int(SWEEP * SR)
    t = np.arange(0, SWEEP, 0.005)
    shape = np.interp(t, [0, 0.03, 0.08, 0.13, 0.25, SWEEP], [-13, -4, 0, 0, -5, -14])
    cand = []
    for r in R4:
        d = hp(snare('s14_stir_dl%d' % dl, r, top=0.7, btm=0.35, oh=1.0, w=0.85), 180)
        e = 20 * np.log10(env(d, 25) + 1e-9)[::int(0.005 * SR)]
        for i in range(4, len(e) - len(t) - 4):
            w = e[i:i + len(t)]
            w = w - np.sort(w)[-8:].mean()
            pk = t[int(np.argmax(w))]
            if not 0.05 <= pk <= 0.16:
                continue
            cand.append((float(np.sqrt(np.mean(np.minimum(np.abs(w - shape), 14) ** 2))), r, i * int(0.005 * SR), d))
    cand.sort(key=lambda c: c[0])
    out = []
    for c in cand:
        if all(c[1] != o[1] or abs(c[2] - o[2]) > n * 0.9 for o in out):
            out.append(c)
        if len(out) == want:
            break
    print('  strokes dl%d fit (dB):' % dl, ' '.join('%.1f' % c[0] for c in out))
    _strokes[dl] = [fades(c[3][c[2]:c[2] + n], 0.016, 0.30) for c in out]
    return _strokes[dl]

def sweep(side):
    L = []
    for dl in (2, 3, 4):
        s = strokes(dl, 8)
        # brighter strokes to the right, darker to the left, so the two rows answer each other
        s = sorted(s, key=centroid)
        L.append([width(x, 0.7, 3.0 if side else -3.0) for x in (s[4:] if side else s[:4])])
    return L

def centroid(d):
    X = np.abs(np.fft.rfft(mono(d))) ** 2
    f = np.fft.rfftfreq(len(d), 1 / SR)
    return float((X * f).sum() / X.sum())

STIR = 2.8
def stir():
    """Long stirs at two strengths: the stretch of each recording with the fullest, steadiest sound."""
    out = []
    for dl in (2, 3):
        c = []
        for r in R4:
            d = hp(snare('s14_stir_dl%d' % dl, r, top=0.7, btm=0.35, oh=1.0, w=0.85), 180)
            e = 20 * np.log10(env(d, 60) + 1e-9)
            n = int(STIR * SR)
            best = min(range(0, len(d) - n, int(0.05 * SR)), key=lambda i: np.std(e[i:i + n:400]) - 0.5 * np.mean(e[i:i + n:400]) + 0.5 * np.max(e))
            c.append((np.std(e[best:best + n:400]), r, best, width(d[best:best + n], 0.8)))
        c.sort(key=lambda x: x[0])
        out.append([fades(x[3], 0.05, 0.9) for x in c[:3]])
    return out

# ---------- Swirly toms in the Unruly room
_room = None
def room():
    """Close mic to overheads in the Unruly room: the average response over the 14" snare's hits."""
    global _room
    if _room is None:
        N = 1 << 15
        num, den = 0, 0
        for r in R4:
            for nm in ['s14_b_center_vl%d' % v for v in (3, 4, 5, 6)] + ['s14_b_rimshot_vl%d' % v for v in (2, 3, 4, 5)] \
                    + ['s14_b_dig_vl%d' % v for v in (3, 4, 5)] + ['s14_sstick_vl%d' % v for v in (4, 5, 6)]:
                x = mono(u('s14', 'top', nm, r))
                g = 1 / (np.sqrt((x ** 2).sum()) + 1e-9)
                X = np.fft.rfft(x * g, N)
                Y = np.stack([np.fft.rfft(mono(u('s14', m, nm, r)) * g, N) for m in ('ohl', 'ohr')], 1)
                num = num + Y * np.conj(X)[:, None]
                den = den + np.abs(X) ** 2
        h = np.fft.irfft(num / (den + den.mean() * 0.02)[:, None], N, axis=0)
        h = h[:int(0.16 * SR)]
        h *= np.interp(np.arange(len(h)) / SR, [0, 0.03, 0.16], [1, 1, 0])[:, None]
        _room = (h / np.sqrt((h ** 2).sum(0).mean())).astype('float32')
    return _room

def tom(name, v, r, side):
    d = load(os.path.join(W, name, '%s_vl%d_rr%d.wav' % (name, v, r)))
    air = np.stack([fftconvolve(d[:, 0], room()[:, k]) for k in (0, 1)], 1).astype('float32')
    air *= np.sqrt((d ** 2).mean()) / (np.sqrt((air ** 2).mean()) + 1e-12)
    return add((pan(d, side), 0.8), (width(air, 0.9, side * 2), 0.6))

# ---------- Virtuosity Drums
def virt(piece, art, v, r, mix, w=1.0, lean=0.0):
    parts = []
    for mic, g in mix.items():
        d = load(os.path.join(V, mic, piece, '%s_%s_vl%d_rr%d.flac' % (mic, art, v, r)))
        parts.append((d if d.shape[1] == 2 else np.repeat(d, 2, 1), g))
    return width(add(*parts), w, lean)

def xstick(v):
    # snares off, so it is wood and not buzz. Recorded as one run of ten hits, soft to loud: a layer's takes are neighbours in it
    parts = []
    for mic, g in {'snaremic': 0.6, 'oh': 1.4, 'room': 0.6}.items():
        d = load(os.path.join(V, mic, 'snareoff', '%s_snareoff_crossstick_vl%d.flac' % (mic, v)))
        parts.append((d if d.shape[1] == 2 else np.repeat(d, 2, 1), g))
    return add(*parts)

# ---------- the kit: id -> (name, role, [lowest velocity per layer], reference sound, dB against it, squash, builder)
def grid(f, vls, takes=R4):
    return [[f(v, r) for r in takes] for v in vls]

def KIT():
    air = lambda d: shelf(hp(d, 70), 3500, 3)       # a little of the low drum note out, a little more wire
    return {
        'tap':    ('Brush tap', 'snare', [0, 50, 80, 105], 'st_snare', -1.0, 0.4,
                   lambda: grid(lambda v, r: cut(air(snare('s14_b_center_vl%d' % v, r)), start_db=-20, maxlen=0.55), (2, 3, 4, 5))),
        'ghost':  ('Brush tap, soft', 'ghost', [0, 45, 75], 'st_snare', -5.0, 0.4,
                   lambda: grid(lambda v, r: cut(air(snare('s14_b_dig_vl%d' % v, r)), start_db=-20, maxlen=0.4), (1, 2, 3))),
        'slap':   ('Brush slap', 'clap', [0, 70, 100], 'st_snare', 0.0, 0.4,
                   lambda: grid(lambda v, r: cut(air(snare('s14_b_rimshot_vl%d' % v, r)), maxlen=0.7), (2, 3, 5))),
        'sweepl': ('Brush sweep left', 'perc', [0, 55, 90], 'st_snare', -10.0, 0.5, lambda: sweep(0)),
        'sweepr': ('Brush sweep right', 'perc', [0, 55, 90], 'st_snare', -10.0, 0.5, lambda: sweep(1)),
        'stir':   ('Brush stir, long', 'perc', [0, 75], 'st_snare', -13.0, 0.4, stir),
        'xstick': ('Side stick', 'rim', [0, 60, 95], 'st_xstick', 0.0, 0.4,
                   lambda: [[cut(width(hp(xstick(v), 90), 0.6), maxlen=0.35) for v in L] for L in ((2, 3, 4), (5, 6, 7), (8, 9, 10))]),
        'kick':   ('Kick, open', 'kick', [0, 45, 80, 108], 'st_kick', 0.0, 0.6,
                   lambda: grid(lambda v, r: cut(virt('kick', 'kick_snoff', v, r, {'kickmic': 1.0, 'oh': 4.0, 'room': 2.0}), maxlen=0.9, fade=0.35, start_db=-34), (1, 2, 3, 4))),
        'hat':    ('Hat closed, brush', 'chh', [0, 50, 80, 105], 'st_chh', 0.0, 0.4,
                   lambda: grid(lambda v, r: cut(hp(hat('hh_tight_brush_vl%d' % v, r), 220), maxlen=0.35, fade=0.2), (2, 3, 4, 6))),
        'pedal':  ('Hat foot', 'pedal', [0, 60, 95], 'st_pedal', 0.0, 0.4,
                   lambda: grid(lambda v, r: cut(hp(hat('hh_footchik_vl%d' % v, r), 160), start_db=-13, maxlen=0.4, fade=0.15), (2, 4, 5))),
        'ride':   ('Ride, brush', 'ride', [0, 60, 95], 'st_ride', 0.0, 0.4,
                   lambda: grid(lambda v, r: cut(hp(cym('r20', 'ride_brush_vl%d' % v, r, -0.35), 180), maxlen=1.9, fade=1.1), (3, 4, 6))),
        'crash':  ('Crash, brush', 'crash', [0, 70, 100], 'st_crash', -2.0, 0.4,
                   lambda: grid(lambda v, r: cut(hp(cym('c16', 'cr_brush_vl%d' % v, r, 0.25), 150), maxlen=3.0, fade=1.6), (3, 4, 5), (1, 2, 3))),
        'tomhi':  ('Tom high, brush', 'tomhi', [0, 60, 95], 'st_tomhi', 0.0, 0.4,
                   lambda: grid(lambda v, r: cut(hp(tom('tom_mhi', v, r, 0.22), 60), maxlen=1.0, fade=0.5), (4, 7, 10), (1, 2, 3))),
        'tomlo':  ('Tom low, brush', 'tomlo', [0, 60, 95], 'st_tomlo', 0.0, 0.4,
                   lambda: grid(lambda v, r: cut(hp(tom('tom_mlow', v, r, -0.3), 50), maxlen=1.2, fade=0.6), (6, 9, 12), (1, 2, 3))),
    }

def shipped_level(did):
    """How loud the shipped Studio kit's hit is at velocity 100: punch of its files times its gain in sounds.js."""
    import re
    s = open(os.path.join(ROOT, 'sounds.js')).read()
    m = re.search(r'"%s":\["[^"]*",\s*([\d.]+).*?v:\[([\d,]+)\]' % did, s)
    vels = [int(x) for x in m.group(2).split(',')]
    lay = max(i for i, v in enumerate(vels) if v <= 100) + 1
    fs = glob.glob(os.path.join(ROOT, 's', 'dr', '%s_%d_*.mp3' % (did, lay)))
    return float(m.group(1)) * np.mean([punch(read_mp3(f)) for f in fs])

def main(only):
    for key, (name, role, vels, ref, off, squash, build) in KIT().items():
        if only and key not in only:
            continue
        did = 'jb_' + key
        layers = build()
        refl = max(i for i, v in enumerate(vels) if v <= 100)
        layers = place(layers, 0.1, refl, squash=squash, measure=punch)
        # one scale for the whole sound, so no file peaks over 0.9; MP3 can overshoot, so steady noise (sweeps) gets more room
        pk = max(float(np.abs(t).max()) for L in layers for t in L)
        layers = [[t * ((0.75 if key in ('sweepl', 'sweepr', 'stir') else 0.84) / pk) for t in L] for L in layers]
        for f in glob.glob(os.path.join(ROOT, 's', 'dr', did + '_*.mp3')):
            os.remove(f)
        file = lambda l, r: os.path.join(ROOT, 's', 'dr', '%s_%d_%d.mp3' % (did, l + 1, r + 1))
        now = []
        for l, L in enumerate(layers):
            # the MP3 drops the very top of the cymbals, so even the takes out again by what comes back from the file
            for r, t in enumerate(L):
                write_mp3(t, file(l, r), kbps=112)
            got = [punch(read_mp3(file(l, r))) for r in range(len(L))]
            for r, t in enumerate(L):
                write_mp3(t * (np.mean(got) / got[r]), file(l, r), kbps=112)
            now.append(np.mean(got))
        gain = shipped_level(ref) * 10 ** (off / 20) / now[refl]
        print(' "%s":["%s",%.3f,\'%s\',\'brushes\',{v:%s,rr:%d,st:1}],' % (did, name, gain, role, json.dumps(vels, separators=(',', ':')), len(layers[0])), flush=True)

if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--list':
        print('\n'.join(FETCH[sys.argv[2]]))
    else:
        main(sys.argv[1:])
