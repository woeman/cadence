"""Build the Kitchen kit (kt_*): real pans, glasses, a wooden bowl, a spoon on a cup and so on, cut from
CC0 and CC BY field recordings in Rez SFX (github.com/RezAIT00/rezsfx).

python3 tools/samples/pack_kitchen.py   ->  s/dr/kt_*.mp3, and prints the DR entries to paste into sounds.js

LIBS (default /tmp/libs) must hold a clone of rezsfx. A clone without files checked out is enough, only the clips
named below are fetched:  git clone --filter=blob:none --no-checkout https://github.com/RezAIT00/rezsfx $LIBS/rezsfx
Sources, Freesound ids and licences: CREDITS.md.
"""
import io, os, subprocess, sys, tarfile, tempfile, numpy as np
from scipy.signal import butter, sosfilt, resample
from common import LIBS, ROOT, load, write_mp3, read_mp3, onset, SR

BOWL = 'game/audio/accessory-wood-bowl-'
CLANG = 'game/audio/clang-cast-iron-clangs-%d.ogg'
CORK = 'game/audio/accessory-bottle-glass-uncork-0%d.ogg'
BEANS = 'game/audio/accessory-bottle-coffee-shake-0%d.ogg'
CUP = 'field/audio/colher-na-xicara-spoon-hit-cup-studio-429494.ogg'
FS = 'foleyset/audio/%s.ogg'

# id -> name, role, layers (soft to hard) of takes (file, seconds to start looking for the hit),
#   v: lowest velocity of each layer, len: longest seconds, hp: high-pass Hz, cents: retune by resampling,
#   sq: share of the recorded level difference between layers that is kept (or a list of dB per layer when the
#   source clips were levelled by their publisher), ref: the shipped sound it is matched to, db: offset from it.
S = {
 'bowl': dict(name='Wooden bowl thump', role='kick', v=[0, 88], len=.42, hp=32, low=5, step=[-2.5, 0], ref='st_kick', db=0,
   L=[[(BOWL+'put-wood-03.ogg', 0), (BOWL+'put-wood-11.ogg', 0), (BOWL+'put-wood-02.ogg', 0, .27), (BOWL+'put-wood-10.ogg', 0, .24)],
      [(BOWL+'put-wood-04.ogg', 0), (BOWL+'put-wood-08.ogg', 0), (BOWL+'put-wood-05.ogg', 0, .32), (BOWL+'put-wood-01.ogg', .33)]]),
 'pan': dict(name='Frying pan', role='snare', width=.55, v=[0, 62, 98], len=.75, hp=130, sq=.35, ref='st_snare', db=-1,
   L=[[(CLANG % i, 0) for i in (3, 1, 5, 4)], [(CLANG % 6, 0), (CLANG % 2, 0), (CLANG % 29, 0), (CLANG % 23, 0)],
      [(CLANG % i, 0) if i != 25 else (CLANG % 25, 0, .33) for i in (26, 32, 25, 27)]]),
 'panhi': dict(name='Small pan', width=.55, role='perc', v=[0], len=.6, hp=250, ref='st_snare', db=-5,
   L=[[(CLANG % 13, 0), (CLANG % 15, 0), (CLANG % 14, 0), (CLANG % 16, 0, .36)]]),
 'skillet': dict(name='Skillet edge', width=.55, role='perc', v=[0, 85], len=.7, hp=250, cents=-50, sq=.35, ref='st_snare', db=-5,
   L=[[(CLANG % 9, 0, .42), (CLANG % 22, 0)], [(CLANG % 8, 0, .66), (CLANG % 33, 0)]]),
 'knock': dict(name='Table knock', role='tomhi', v=[0], len=.28, hp=60, ref='st_tomhi', db=-1,
   L=[[(FS % '00625', 0), (FS % '03605', 0)]]),
 'cork': dict(name='Cork pop', role='tomlo', v=[0], len=.4, hp=50, cents=32, ref='st_tomlo', db=-2,
   L=[[(CORK % 3, 0), (CORK % 4, 0), (CORK % 5, 0), (CORK % 2, 0)]]),
 'spoon': dict(name='Wooden spoon on bowl', role='rim', v=[0], len=.13, hp=200, ref='st_xstick', db=-1,
   L=[[(BOWL+'hit-wood-spoon-01.ogg', 0), (BOWL+'drop-wood-spoon-07.ogg', 0), (BOWL+'drop-wood-spoon-08.ogg', 0),
       ('game/audio/equipment-wood-bowl-spoon-03.ogg', .07, .11)]]),
 'cup': dict(name='Spoon on cup', role='chh', v=[0, 60, 96], len=.12, hp=500, sq=.35, ref='st_chh', db=0,
   L=[[(CUP, t) for t in (.985, 2.232, 3.070, 3.941)], [(CUP, t) for t in (4.744, 4.941, 5.160, .267)],
      [(CUP, t) for t in (.768, 2.876, 3.300, 1.219)]]),
 'held': dict(name='Glass, held', role='ride', v=[0, 80], len=.17, hp=600, cents=-55, sq=.6, ref='st_chh', db=-2,
   L=[[(FS % '07446', t) for t in (.219, 1.564, 2.245, .666)], [(FS % '07446', t) for t in (1.778, 2.928, 2.005, 3.152)]]),
 'glass': dict(name='Glass, ringing', role='ohh', v=[0], len=.9, hp=500, cents=-55, ref='st_ohh', db=-3,
   L=[[(FS % '04496', 0), (FS % '04496', 3.225), (FS % '03674', .643)]]),
 'wine': dict(name='Wine glass', role='bell', v=[0], len=1.0, hp=400, cents=-47, ref='st_ohh', db=-3,
   L=[[(FS % '08572', 0), (FS % '08572', 3.497), (FS % '08137', 0), (FS % '08137', 3.140)]]),
 'beans': dict(name='Coffee beans in a bottle', role='perc', v=[0], len=.16, hp=700, at=.4, ref='st_chh', db=0,
   L=[[(BEANS % 1, .415), (BEANS % 2, .462), (BEANS % 3, .19), (BEANS % 5, .188)]]),
 'drawer': dict(name='Cutlery drawer', role='clap', v=[0], len=.5, hp=70, ref='st_snare', db=-2,
   L=[[(FS % '02355', .462), (FS % '02355', 3.480)]]),
}
# what each reference drum plays at velocity 100: (layer, DR gain); mono sounds get 3 dB for the app's panner
REF = {'st_kick': (3, .8), 'st_snare': (4, .897), 'st_xstick': (3, .87), 'st_chh': (3, 1.576), 'st_ohh': (2, 1.584),
       'st_tomhi': (2, .566), 'st_tomlo': (2, 1.213)}

def fetch(dst):
    want = sorted({'packs/' + t[0] for s in S.values() for L in s['L'] for t in L})
    tar = subprocess.run(['git', '-C', os.path.join(LIBS, 'rezsfx'), 'archive', 'HEAD'] + want, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(dst, filter='data')

def cut(d, at, maxlen, spec):
    """One hit: from 2 ms before it speaks, high-passed, faded where the tail nears the noise."""
    if spec.get('width') and d.shape[1] == 2:   # narrower, so nothing cancels on a mono phone speaker
        m = d.mean(axis=1, keepdims=True); d = m + (d - m) * spec['width']
    if spec.get('cents'):
        n = int(round(len(d) / 2 ** (spec['cents'] / 1200)))
        d, at = resample(d, n, axis=0).astype('float32'), at * n / len(d)
    d = np.concatenate([np.zeros((2205, d.shape[1]), 'float32'), d[int(at * SR):]])
    d = sosfilt(butter(2, spec['hp'], 'hp', fs=SR, output='sos'), d, axis=0)
    if spec.get('low'):   # a gentle shelf for the kick
        d = d + (10 ** (spec['low'] / 20) - 1) * sosfilt(butter(1, 95, 'lp', fs=SR, output='sos'), d, axis=0)
    e = np.abs(d).max(axis=1)
    near = e[:2205 + int(.06 * SR)]
    i = max(0, int(np.argmax(near > spec.get('at', .12) * near.max())) - int(.002 * SR))
    d = d[i:i + int(maxlen * SR)].copy()
    env = np.abs(d).max(axis=1); hop = 441
    b = env[:len(env) // hop * hop].reshape(-1, hop).max(axis=1)
    loud = np.nonzero(b > b.max() * 10 ** (-48 / 20))[0]
    d = d[:min(len(d), (loud[-1] + 2) * hop)]
    n = min(int(.35 * len(d)), int(.12 * SR))
    d[-n:] *= (np.cos(np.linspace(0, np.pi, n)) / 2 + .5)[:, None]
    a = int(.0008 * SR); d[:a] *= np.linspace(0, 1, a)[:, None]
    return d.astype('float32')

def punch(d, win=.03):
    """common.punch, but adding the two channels' power: the pans were recorded so wide that a mono sum reads them low."""
    m = (d[:int(.4 * SR)] ** 2).mean(axis=1); n = int(win * SR)
    return float(np.sqrt((np.convolve(m, np.ones(n) / n, mode='valid') if len(m) > n else m).max()) + 1e-12)

def refpunch(rid):
    lay, g = REF[rid]
    x = [read_mp3(os.path.join(ROOT, 's/dr/%s_%d_%d.mp3' % (rid, lay, r))) for r in (1, 2, 3)]
    return g * np.mean([punch(t[onset(t):]) for t in x])

def main():
    src = os.path.join(sys.argv[1], 'packs') if len(sys.argv) > 1 else None
    if not src:
        tmp = tempfile.mkdtemp(); fetch(tmp); src = os.path.join(tmp, 'packs')
    for key, s in S.items():
        layers = [[cut(load(os.path.join(src, t[0])), t[1], t[2] if len(t) > 2 else s['len'], s) for t in L] for L in s['L']]
        ch = layers[0][0].shape[1]
        nat = [20 * np.log10(np.mean([punch(t) for t in L])) for L in layers]
        step = s.get('step') or [(n - nat[-1]) * s.get('sq', 0) for n in nat]
        layers = [[t * (10 ** (st / 20) / punch(t)) for t in L] for L, st in zip(layers, step)]
        pk = max(np.abs(t).max() for L in layers for t in L)
        scale = .84 / pk
        for l, L in enumerate(layers):
            for r, t in enumerate(L):
                write_mp3(t * scale, os.path.join(ROOT, 's/dr/kt_%s_%d_%d.mp3' % (key, l + 1, r + 1)), kbps=112 if ch == 2 else 120)
        # loudness as shipped: the layer that velocity 100 lands in, decoded from the MP3
        lay = max(i for i, v in enumerate(s['v']) if v <= 100)
        got = np.mean([punch(read_mp3(os.path.join(ROOT, 's/dr/kt_%s_%d_%d.mp3' % (key, lay + 1, r + 1)))) for r in range(len(layers[lay]))])
        gain = refpunch(s['ref']) * 10 ** (s['db'] / 20) / got * (1 if ch == 2 else 2 ** .5)
        print(' "kt_%s":["%s",%s,\'%s\',\'kitchen\',{v:%s,rr:%d%s}],' % (key, s['name'], round(gain, 3), s['role'],
              str(s['v']).replace(' ', ''), len(layers[0]), ',st:1' if ch == 2 else ''), ' // natural dB', [round(float(n), 1) for n in nat])

if __name__ == '__main__':
    main()
