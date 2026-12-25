"""Build the Flamenco kit (fl_*): cajon, palmas, zapateado, snaps and castanets, all from real recordings.

Sources (all CC0 1.0), one folder each under SRC (default /tmp/pack-flamenco/src). LIBS holds partial clones of the libraries:
  mkdir -p $SRC/ggz $SRC/bp $SRC/rez $SRC/VCSL
  git -C $LIBS/karoryfer.gogodze-phu-vol-i archive HEAD Samples/cajon | tar -x -C $SRC/ggz
  git -C $LIBS/body_percussion archive HEAD Samples/body | tar -x -C $SRC/bp
  git -C $LIBS/VCSL archive HEAD "Idiophones/Struck Idiophones/Claps" | tar -x -C $SRC/VCSL
  git -C $LIBS/rezsfx archive HEAD packs/field/audio/wood-footstep-leather-boot-405112.ogg | tar -x -C $SRC/rez
  git clone https://github.com/freepats/world-percussion $SRC/fpwp

What each source articulation is (from its sfz mapping, readme and spectrum):
  gogodze cajon  sl1..sl5 = five strike spots on the front, from the low centre (sl1, sl2) to the top edge (sl5), each 4
                 strengths x 5 takes; cnd = front condenser, dyn = rear dynamic mic; sl6/sl7 = the sides; sr = snares off.
  body_percussion fingerclap = fingers on the palm (how bright palmas are clapped); handclap vl2 = loud flat clap;
                 handclap vl1 = soft clap, darker and hollow (most energy 250 Hz to 1 kHz); halfstomp = ball of the foot;
                 stomp = whole foot; snap_r = right-hand snap. Its `heel` is left out: a barefoot thud with no attack.
  405112         a leather boot walking on wood (monte32). Only the heel strike of each step is kept, cut before the toe lands.

python3 tools/samples/pack_flamenco.py   ->  s/dr/fl_*.mp3, and prints the DR entries for sounds.js
"""
import os, numpy as np
from scipy.signal import butter, sosfiltfilt, sosfilt
from common import ROOT, SR, load, write_mp3, read_mp3

SRC = os.environ.get('SRC', '/tmp/pack-flamenco/src')
GGZ = SRC + '/ggz/Samples/cajon/'
BP = SRC + '/bp/Samples/body/'
CL = SRC + '/VCSL/Idiophones/Struck Idiophones/Claps/'
FP = SRC + '/fpwp/samples/'
BOOT = SRC + '/rez/packs/field/audio/wood-footstep-leather-boot-405112.ogg'
rng = np.random.default_rng(12)

def hp(d, f, n=2):
    return sosfiltfilt(butter(n, f, 'hp', fs=SR, output='sos'), d, axis=0).astype('float32')

def shelf(d, f, db, high=True):
    """RBJ shelf: a gentle tone control."""
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; c = np.cos(w); al = np.sin(w) / 2 * np.sqrt(2); s = 1 if high else -1
    q = 2 * np.sqrt(A) * al
    b = [A * ((A + 1) + s * (A - 1) * c + q), -2 * s * A * ((A - 1) + s * (A + 1) * c), A * ((A + 1) + s * (A - 1) * c - q)]
    a = [(A + 1) - s * (A - 1) * c + q, 2 * s * ((A - 1) - s * (A + 1) * c), (A + 1) - s * (A - 1) * c - q]
    return sosfilt(np.array([[b[0] / a[0], b[1] / a[0], b[2] / a[0], 1, a[1] / a[0], a[2] / a[0]]]), d, axis=0).astype('float32')

def loud(d):
    """Loudest 30 ms, by power over the channels (a plain mono sum under-reads the wide palmas recordings)."""
    p = (d[:int(.4 * SR)] ** 2).mean(1); n = int(.03 * SR)
    return float(np.sqrt(np.convolve(p, np.ones(n) / n, 'valid').max()) + 1e-12)

def cut(d, length, lead=.0015, th=-26, floor=-58, fade=None):
    """Start just before the attack passes th dB of the peak, stop at `length` or where the tail is gone, fade out smoothly."""
    m = np.abs(d).max(1); i = int(np.argmax(m > m.max() * 10 ** (th / 20)))
    d = d[max(0, i - int(lead * SR)):][:int(length * SR)].copy()
    m = np.abs(d).max(1); h = 441; b = m[:len(m) // h * h].reshape(-1, h).max(1)
    d = d[:min(len(d), (np.nonzero(b > m.max() * 10 ** (floor / 20))[0][-1] + 3) * h)]
    k = int((fade or .35 * len(d) / SR) * SR); d[-k:] *= (np.cos(np.linspace(0, np.pi, k)) * .5 + .5)[:, None].astype('float32')
    k = int(.0007 * SR); d[:k] *= np.linspace(0, 1, k, dtype='float32')[:, None]
    return d

def place(d, pan=0.0, width=1.0):
    """Put a recording at a spot in the room: narrow or keep its width, then lean it left (-1) or right (1)."""
    if d.shape[1] == 1:
        d = np.repeat(d, 2, 1)
    m, s = d.mean(1, keepdims=True), (d[:, :1] - d[:, 1:]) / 2 * width
    d = np.concatenate([m + s, m - s], 1); a = (pan + 1) * np.pi / 4
    return (d * np.array([np.cos(a), np.sin(a)]) * np.sqrt(2)).astype('float32')

def cajon(spot, v, r, front=1.0, rear=1.0, top=0.0, low=0.0, length=.6):
    """Both cajon mics, summed as they were recorded (they add in the lows), kept mono."""
    c, d = (load('%s%s/cajon_%s_vl%d_rr%d_%s.wav' % (GGZ, m, spot, v, r, m)) for m in ('cnd', 'dyn'))
    n = min(len(c), len(d)); x = hp(c[:n] * front + d[:n] * rear, 32)
    if top: x = shelf(x, 1800, top)
    if low: x = shelf(x, 220, low, False)
    return cut(x, length)

def body(name, f=120, length=.55, pan=0, width=.6, lead=.0015, th=-26):
    return place(cut(hp(load(BP + name + '.wav'), f), length, lead, th), pan, width)

def group(l, k):
    """Five clappers who aren't quite together: each is a different recorded take, with its own moment and place."""
    s = ['handclap_vl1_rr%d', 'handclap_vl2_rr%d'][l]
    f = 'fingerclap_vl%d_rr%d' % (l + 1, k % 4 + 1)
    solo = ['01_03', '01_05', '01_06', '01_09'], ['01_02', '01_08', '01_07', '02_02']
    P = [body(f, pan=-.35, width=.5), body(s % (k % 4 + 1), pan=.3, width=.5), body(s % ((k + 1) % 4 + 1), pan=-.75, width=.3),
         place(cut(hp(load(FP + 'HandClap/%s.flac' % solo[l][k]), 150), .4), .75),
         place(cut(hp(load(CL + 'SoloClap_vl%d.wav' % ([1, 2, 1, 2] if l == 0 else [3, 4, 3, 4])[k]), 150), .4), 0)]
    g = [1, .9, .75, .6, .55]
    # nobody is exactly with anybody; who arrives first changes from take to take
    t = rng.permutation([0, .004, .008, .013, .019]) + rng.uniform(0, .0015, 5); t -= t.min()
    out = np.zeros((int(.62 * SR), 2), 'float32')
    for p, a, s0 in zip(P, g, t):
        i = int(s0 * SR); q = p * (a * .1 / loud(p)); n = min(len(q), len(out) - i); out[i:i + n] += q[:n]
    return cut(out, .55)

def heel(t):
    d = load(BOOT); i = int((t - .01) * SR)
    return cut(shelf(hp(d[i:i + int(.13 * SR)], 60), 1300, 4), .115, fade=.05)

def stomp(name):
    """The floor's slow 30 Hz bounce peaks 80 ms late and would blur the beat, so keep the foot and let the bounce go."""
    d = cut(hp(load(BP + name + '.wav'), 100), .3, th=-20)
    t = np.arange(len(d)) / SR
    return place(d * np.minimum(1, np.exp(-(t - .05) / .07))[:, None].astype('float32'), -.12, .5)

R4 = range(1, 5)
# id -> (name, role, layer velocities, loudness against the Studio snare in dB, layers of takes soft to hard, stereo)
def sounds():
    return {
     'fl_bass':   ('Caj\u00f3n bass', 'kick', [0, 56, 84, 108], -.5, [[cajon('sl2', v, r, .8, 1.1) for r in (2, 3, 4, 5)] for v in R4]),
     'fl_tone':   ('Caj\u00f3n middle', 'tom', [0, 60, 88, 110], -3.5, [[cajon('sl3', v, r, 1, .8, 1.5) for r in R4] for v in R4]),
     'fl_slap':   ('Caj\u00f3n slap', 'snare', [0, 52, 80, 106], -2, [[cajon('sl5', v, r, 1, .35, 5, -3) for r in R4] for v in R4]),
     'fl_touch':  ('Caj\u00f3n fingertips', 'ghost', [0, 64], -6, [[cajon('sl4', v, r, 1, .3, 4, -4, .35) for r in R4] for v in (1, 2)]),
     'fl_claras': ('Palmas claras', 'clap', [0, 70], -4.5, [[body('fingerclap_vl%d_rr%d' % (v, r), 200, pan=-.4) for r in R4] for v in (1, 2)]),
     'fl_contra': ('Palmas contra', 'clap', [0], -4.5, [[body('handclap_vl2_rr%d' % r, 180, pan=.45) for r in (1, 2, 3, 4, 5, 6)]]),
     'fl_sordas': ('Palmas sordas', 'chh', [0], -6, [[shelf(body('handclap_vl1_rr%d' % r, 110, .4, pan=.12, width=.5), 2600, -7) for r in R4]]),
     'fl_group':  ('Palmas, small group', 'clap', [0, 84], -2.5, [[group(l, k) for k in range(4)] for l in (0, 1)]),
     'fl_heel':   ('Boot heel on wood', 'rim', [0, 84], -3.5, [[heel(t) for t in L] for L in ((1.122, 3.133, 8.765), (.115, 6.475, 7.313))]),
     'fl_toe':    ('Ball of the foot', 'perc', [0, 76], -5.5, [[shelf(body('halfstomp_%s_rr%d' % (a, r), 75, .33, pan=.18, width=.5), 2800, -3 if a[0] == 'r' else -8) for a, r in L]
                    for L in ((('r_vl2', 1), ('r_vl2', 2), ('r_vl2', 4), ('r_vl2', 6)), (('l_vl2', 1), ('l_vl2', 2), ('l_vl2', 3), ('l_vl2', 4)))]),
     'fl_stomp':  ('Foot stomp', 'tomlo', [0], -3, [[stomp('stomp_' + n) for n in ('l_vl2_rr3', 'l_vl2_rr4', 'l_vl2_rr6', 'r_vl2_rr1', 'r_vl2_rr2', 'r_vl2_rr6')]]),
     'fl_snap':   ('Finger snap', 'perc', [0], -6.5, [[body('snap_r_rr%d' % r, 300, .45, pan=.3, lead=.001, th=-9) for r in (1, 2, 3, 4, 5, 6)]]),
     'fl_cast':   ('Castanets', 'bell', [0], -8, [[cut(hp(load(FP + 'Castanets/%02d.flac' % r), 300), .3) for r in (5, 7, 12, 13, 15, 16)]]),
    }

def main():
    # the Studio snare as velocity 100 plays it: every sound here is set against it
    ref = np.mean([loud(read_mp3(ROOT + '/s/dr/st_snare_4_%d.mp3' % r)) for r in (1, 2, 3)]) * .897
    for did, (name, role, vels, db, layers) in sounds().items():
        nat = [np.mean([loud(t) for t in L]) for L in layers]; top = len(layers) - 1
        at = max(i for i, v in enumerate(vels) if v <= 100)
        # takes in a layer are level-matched; layers keep about a third of their natural difference (velocity does the rest)
        layers = [[t * ((n / nat[at]) ** .35 / loud(t)) for t in L] for L, n in zip(layers, nat)]
        k = .93 / max(float(np.abs(t).max()) for L in layers for t in L)
        st = layers[0][0].shape[1] == 2
        for l, L in enumerate(layers):
            for r, t in enumerate(L):
                write_mp3(t * k, '%s/s/dr/%s_%d_%d.mp3' % (ROOT, did, l + 1, r + 1), kbps=128)
        gain = ref * 10 ** (db / 20) / k * (1 if st else 2 ** .5)  # a mono hit loses 3 dB in the app's panner
        o = '{v:%s,rr:%d%s}' % (str(vels).replace(' ', ''), len(layers[0]), ',st:1' if st else '')
        print(' "%s":["%s",%.3g,\'%s\',\'flamenco\',%s],' % (did, name.replace('\u00f3', '\\u00f3'), gain, role, o), flush=True)

if __name__ == '__main__':
    main()
