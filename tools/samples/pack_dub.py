"""Build the Dub kit (du_*): a dry, damped 1970s Kingston style kit from real recordings, all CC0:

  Unruly Drums     github.com/sfzinstruments/karoryfer.unruly-drums   kick, hats, crash
  Frankensnare     github.com/sfzinstruments/karoryfer.frankensnare   the 10x6 inch ash snare
  Virtuosity Drums github.com/sfzinstruments/virtuosity_drums         the kick's low body, cross-stick, timbale, floor tom, woodblock, shaker, conga

  cd /tmp/libs && git clone --filter=blob:none --no-checkout <each of the three>
  LIBS=/tmp/libs python3 tools/samples/pack_dub.py

The files each sound needs are read from LIBS/<repo> when it is checked out, and otherwise pulled out of git (only those
files are downloaded) into SRC, by default /tmp/pack-dub/src. Writes s/dr/du_*.mp3 and prints the DR lines for sounds.js.
Needs what common.py needs. Run one sound only: pack_dub.py kick snare
"""
import os, re, sys, subprocess, tarfile, io, numpy as np
from scipy.signal import butter, sosfilt, resample_poly
from common import LIBS, ROOT, SR, load, trim, write_mp3, read_mp3, place, punch, onset

SRC = os.environ.get('SRC', '/tmp/pack-dub/src')
UN, FR, VD = 'karoryfer.unruly-drums', 'karoryfer.frankensnare', 'virtuosity_drums'

# ---- shaping
def filt(d, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output='sos'), d, axis=0).astype('float32')
def low(d, hz, db):
    """Lift (or cut) what is below hz by about db."""
    return d + filt(d, 'low', hz, 1) * (10 ** (db / 20) - 1)
def high(d, hz, db):
    return d + filt(d, 'high', hz, 1) * (10 ** (db / 20) - 1)
def damp(d, start, t60):
    """A hand, or a wallet taped to the head: after start seconds the ring falls away an extra 60 dB in t60 seconds."""
    t = np.maximum(0, np.arange(len(d)) / SR - start)
    return d * (10 ** (-3 * t / t60)).astype('float32')[:, None]
def tape(d, drive):
    """Soft saturation relative to the hit's own peak, so quiet layers are treated alike."""
    pk = np.abs(d).max() + 1e-9
    return (np.tanh(d / pk * drive) / np.tanh(drive) * pk).astype('float32')
def pitch(d, up, down):
    return resample_poly(d, up, down, axis=0).astype('float32')
def monolow(d, hz):
    """Keep everything below hz in the middle."""
    m, s = d.mean(1, keepdims=True), (d[:, :1] - d[:, 1:]) / 2
    s = filt(s, 'high', hz)
    return np.concatenate([m + s, m - s], axis=1)

# ---- sounds. mics: (path with {v} and {r}, gain, pan -1 to 1; a negative gain flips a mic recorded the other way up)
u = 'Samples/%s/rr{r}/%s_vl{v}_rr{r}.flac'
def kick_body(d, sofar):
    """The round low end under the 20 inch kick's knock: a second recorded kick (Virtuosity Drums, snares off), everything above
    110 Hz taken off, tuned to the same 72 Hz as the first (both then go down together) and set 1 dB over it."""
    d = filt(pitch(d[onset(d):], 82, 71), 'low', 110)
    return d * (np.sqrt((filt(sofar, 'low', 110)[:2646] ** 2).mean() / (d[:2646] ** 2).mean()) * 10 ** (1 / 20)).astype('float32')
def shape_kick(d):    # tuned down 2.5 semitones, the top rolled off, the ring damped, sub in the middle
    d = pitch(filt(d, 'high', 36), 52, 45)
    return monolow(tape(damp(filt(low(d, 90, 1.5), 'low', 5200, 1), .15, .6), 1.3), 200)
def shape_snare(d):
    return tape(damp(low(filt(d, 'high', 120), 260, -2), .045, .34), 1.4)
def shape_xstick(d):
    return tape(damp(high(filt(d, 'high', 150), 1200, 2), .05, .45), 1.4)
def shape_hat(d):
    return damp(filt(d, 'high', 450), .06, .5)
def shape_ohh(d):
    return tape(damp(filt(d, 'high', 900), .15, .36), 1.5)
def shape_pedal(d):
    return damp(filt(d, 'high', 450), .05, .4)
def shape_crash(d):
    return damp(filt(filt(d, 'high', 250), 'low', 11000, 1), .4, 3.2)
def shape_timb(d):    # up a tone and a half
    return tape(damp(filt(pitch(d, 37, 44), 'high', 110), .12, .8), 1.25)
def shape_tomlo(d):   # down two semitones
    return monolow(tape(damp(filt(pitch(d, 55, 49), 'high', 45), .12, .9), 1.3), 150)
def shape_wood(d):
    return damp(filt(d, 'high', 400, 4), .05, .5)
def shape_shaker(d):
    return filt(d, 'high', 1200)
def shape_conga(d):
    return monolow(damp(filt(d, 'high', 85), .12, .8), 150)

V = lambda mic, piece, art: 'Samples/%s/%s/%s_%s_vl{v}.flac' % (mic, piece, mic, art)
S = {
 # id: name, role, sound to match in the Studio kit, dB against it, layers' lowest velocity, recorded layers (or loudness-ordered takes), takes, longest s
 'kick':   ('Kick, damped', 'kick', 'st_kick', 0, [0, 60, 90, 112], [2, 4, 6, 8], 4, .6, shape_kick,
            [(UN, u % ('k20/out', 'kick_clean'), 1, 0), (UN, u % ('k20/in', 'kick_clean'), .7, 0), (UN, u % ('k20/oh', 'kick_clean'), -.3, 0), (VD, 'Samples/kickmic/kick/kickmic_kick_snoff_vl{h}_rr{r}.flac', 1, 0, kick_body)]),
 'snare':  ('Snare, tight', 'snare', 'st_snare', 0, [0, 48, 80, 108], [1, 3, 5, 6], 4, .55, shape_snare,
            [(FR, 'Samples/10_basic/top/sn_vl{v}_rr{r}.flac', 1, .05), (FR, 'Samples/10_basic/btm/sn_vl{v}_rr{r}.flac', -.55, .05), (FR, 'Samples/10_basic/oh/sn_vl{v}_rr{r}.flac', -.9, 0)]),
 'xstick': ('Cross-stick', 'rim', 'st_xstick', 1, [0, 60, 100], [[2, 3, 4], [5, 6, 7], [8, 9, 10]], 3, .45, shape_xstick,
            [(VD, V('snaremic', 'snareoff', 'snareoff_crossstick'), 1, .06), (VD, V('oh', 'snareoff', 'snareoff_crossstick'), .8, 0)]),
 'chh':    ('Hat closed, tight', 'chh', 'st_chh', 0, [0, 60, 88, 110], [2, 4, 5, 6], 4, .4, shape_hat,
            [(UN, u % ('h14/cl', 'hh_tight_tip'), .8, .3), (UN, u % ('h14/ohl', 'hh_tight_tip'), .8, -.6), (UN, u % ('h14/ohr', 'hh_tight_tip'), .8, .9)]),
 'ohh':    ('Hat open, short', 'ohh', 'st_ohh', -1, [0, 70, 105], [2, 4, 6], 3, .5, shape_ohh,
            [(UN, u % ('h14/cl', 'hh_loose_tip'), .8, .3), (UN, u % ('h14/ohl', 'hh_loose_tip'), .8, -.6), (UN, u % ('h14/ohr', 'hh_loose_tip'), .8, .9)]),
 'pedal':  ('Hat foot', 'pedal', 'st_pedal', 0, [0, 60, 95], [2, 4, 6], 3, .35, shape_pedal,
            [(UN, u % ('h14/cl', 'hh_footchik'), .8, .25), (UN, u % ('h14/ohl', 'hh_footchik'), .8, -.6), (UN, u % ('h14/ohr', 'hh_footchik'), .8, .9)]),
 'crash':  ('Crash, dark', 'crash', 'st_crash', 0, [0, 90], [3, 5], 3, 2.6, shape_crash,
            [(UN, u % ('c16/cl', 'cr_bow'), .5, -.3), (UN, u % ('c16/oh', 'cr_bow'), 1, 0)]),
 'timb':   ('Timbale', 'tomhi', 'st_tomhi', 0, [0, 60, 90, 112], [1, 3, 4, 5], 4, .7, shape_timb,
            [(VD, 'Samples/perc/oh/timbales/timb13_vl{v}_rr{r}.wav', 1, 0)]),
 'tomlo':  ('Floor tom, damped', 'tomlo', 'st_tomlo', 0, [0, 70, 105], [[4, 5, 6], [9, 10, 11], [14, 15, 16]], 3, .8, shape_tomlo,
            [(VD, V('kickmic', 'ltom', 'ltom_muted'), -.8, -.2), (VD, V('snaremic', 'ltom', 'ltom_muted'), .7, 0), (VD, V('oh', 'ltom', 'ltom_muted'), 1, 0)]),
 'wood':   ('Woodblock, dry', 'perc', 'st_snare', -5, [0, 60, 100], [3, 5, 6], 3, .4, shape_wood,
            [(VD, 'Samples/perc/oh/woodblock/woodblock_hi_vl{v}_rr{r}.wav', 1, 0)]),
 'shaker': ('Shaker, big', 'perc', 'st_snare', -9, [0], ['D'], 6, .4, shape_shaker,
            [(VD, 'Samples/perc/oh/shaker/LShaker_Shake1{v}_rr{r}_Overhead.wav', 1, 0), (VD, 'Samples/perc/close/shaker/LShaker_Shake1{v}_rr{r}_Close.wav', .6, .3)]),
 'conga':  ('Hand drum', 'perc', 'st_snare', -4, [0, 60, 100], ['1_50', '51_100', '101_127'], 4, .6, shape_conga,
            [(VD, 'Samples/perc/close/conga/Conga_22_HitN_{v}_rr{r}_Close.wav', .6, .25), (VD, 'Samples/perc/oh/conga/Conga_22_HitN_{v}_rr{r}_Overhead.wav', 1.3, 0)]),
}

def cells(s):
    """[[(v, r), ...] per layer]: a list of recorded takes counted by loudness, or a layer with numbered takes."""
    return [[(v, 0) for v in L] if isinstance(L, list) else [(L, r) for r in (range(2, 8) if L == 'D' else range(1, s[6] + 1))] for L in s[5]]

def fetch(names):
    want = {}
    for n in names:
        for L in cells(S[n]):
            for v, r in L:
                for lib, p, *_ in S[n][9]:
                    p = name(p, v, r)
                    if not os.path.exists(where(lib, p)):
                        want.setdefault(lib, set()).add(p)
    for lib, ps in want.items():
        print('getting', len(ps), 'files from', lib, flush=True)
        out = subprocess.run(['git', '-C', os.path.join(LIBS, lib), 'archive', 'HEAD', *sorted(ps)], capture_output=True, check=True).stdout
        os.makedirs(os.path.join(SRC, lib), exist_ok=True)
        tarfile.open(fileobj=io.BytesIO(out)).extractall(os.path.join(SRC, lib), filter='data')

def name(p, v, r):
    return p.format(v=v, r=r, h=v // 2 if isinstance(v, int) else v)

def where(lib, p):
    a = os.path.join(LIBS, lib, p)
    return a if os.path.exists(a) else os.path.join(SRC, lib, p)

def take(s, v, r):
    out = np.zeros((0, 2), 'float32')
    for lib, p, g, pan, *fn in s[9]:
        d = load(where(lib, name(p, v, r)))
        assert np.abs(d).max() < .999, 'clipped source take: ' + name(p, v, r)
        if fn:
            d = fn[0](d, out)
        if d.shape[1] == 1:
            th = (pan + 1) * np.pi / 4
            d = np.concatenate([d * np.cos(th), d * np.sin(th)], axis=1)
        n = max(len(out), len(d))
        out = np.pad(out, ((0, n - len(out)), (0, 0))) + g * np.pad(d, ((0, n - len(d)), (0, 0)))
    return out

def start(d, which):
    """These libraries cut some files right on the attack, and a few strokes swell in: begin just before the hit itself."""
    if which in ('shaker', 'pedal'):
        e = np.convolve(np.abs(d).max(1), np.ones(220) / 220, 'same')
        i = int(np.argmax(e > e.max() * (.3 if which == 'shaker' else .12)))
        d = d[max(0, i - 90):]
    n = 200 if which == 'shaker' else 20
    d = d.copy(); d[:n] *= np.linspace(0, 1, n, dtype='float32')[:, None]
    return d

def studio(ref):
    """How loud the Studio kit's version plays at velocity 100: the layer that plays then, times its level in sounds.js."""
    txt = open(os.path.join(ROOT, 'sounds.js')).read()
    g, vs, rr = re.search(r'"%s":\["[^"]*",([\d.]+),.*?v:\[([\d,]+)\],rr:(\d)' % ref, txt).groups()
    l = max(i for i, v in enumerate(vs.split(',')) if int(v) <= 100) + 1
    fs = [read_mp3(os.path.join(ROOT, 's/dr/%s_%d_%d.mp3' % (ref, l, r + 1))) for r in range(int(rr))]
    return float(g) * np.mean([punch(d[onset(d):]) for d in fs])

def build(which):
    label, role, ref, db, vels, _, R, longest, shape, _ = s = S[which]
    layers = []
    for L in cells(s):
        layers.append([trim(shape(start(take(s, v, r), which)), maxlen=longest, floor_db=-60, fade=min(.35, longest / 4)) for v, r in L])
    refl = max(i for i, v in enumerate(vels) if v <= 100)
    layers = place(layers, 1.0, refl, squash=.35, measure=punch)
    pk = max(float(np.abs(t).max()) for L in layers for t in L)
    k = .8 / pk   # MP3 can overshoot a little
    for l, L in enumerate(layers):
        for r, t in enumerate(L):
            write_mp3(t * k, os.path.join(ROOT, 's/dr/du_%s_%d_%d.mp3' % (which, l + 1, r + 1)))
    gain = studio(ref) * 10 ** (db / 20) / k
    print(' "du_%s":["%s",%.3f,\'%s\',\'dub\',{v:%s,rr:%d,st:1}],' % (which, label, gain, role, str(vels).replace(' ', ''), len(layers[0])), flush=True)

if __name__ == '__main__':
    names = sys.argv[1:] or list(S)
    fetch(names)
    for n in names:
        build(n)
