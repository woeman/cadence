# Small sound-effect synthesiser for the game soundtracks (numpy + scipy + ffmpeg). Every sound is made from
# scratch here (oscillators, noise, filters, modal resonators), so the results are original and free to use.
# Usage from a game's sfx script: from sfxlib import *; ...; save('bubble-pop-1', x, out_dir, peak=-3)
import os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
from scipy.io import wavfile

SR = 48000
R = np.random.default_rng(1)

def seed(n):
    # reseed in place, so scripts that did `from sfxlib import *` share the same generator
    R.bit_generator.state = np.random.default_rng(n).bit_generator.state

def tt(dur): return np.arange(int(dur * SR)) / SR
def noise(dur): return R.standard_normal(int(dur * SR))
def pink(dur):
    w = noise(dur)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
    return lfilter(b, a, w) * 4

def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)

def env(n, a=.005, d=.1, s=0., r=.05, hold=0.):
    """attack, decay to sustain level s, hold, release (seconds) -> array of length n samples"""
    e = np.zeros(n); i = 0
    for seg, (start, end) in [(a, (0, 1)), (d, (1, s)), (hold, (s, s)), (r, (s, 0))]:
        k = int(seg * SR)
        if k <= 0: continue
        k2 = min(k, n - i)
        if k2 <= 0: break
        e[i:i + k2] = np.linspace(start, end, k, endpoint=False)[:k2]; i += k2
    return e

def expdec(n, tau): return np.exp(-np.arange(n) / SR / tau)

def osc(freq, kind='sine', phase=0.):
    """freq: array (Hz per sample) or number; returns the waveform with continuous phase"""
    f = np.asarray(freq, dtype=float)
    ph = 2 * np.pi * np.cumsum(f) / SR + phase
    if kind == 'sine': return np.sin(ph)
    if kind == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == 'saw':  # a softened saw: a few harmonics, so it never aliases
        return sum(np.sin(k * ph) / k for k in range(1, 9)) * .6
    raise ValueError(kind)

def glide(n, pts):
    """piecewise-linear curve through (fraction 0..1, value) points over n samples"""
    xs, ys = zip(*pts)
    return np.interp(np.linspace(0, 1, n), xs, ys)

def modal(dur, modes, strike=None):
    """a struck object: modes = [(freq, decay seconds, amp)]; strike adds a filtered noise click"""
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f, dec, a in modes:
        x += a * np.sin(2 * np.pi * f * t + R.uniform(0, 6.28)) * np.exp(-t / dec)
    if strike:
        k = int(.006 * SR); c = noise(k / SR) * np.linspace(1, 0, k) ** 2
        x[:k] += lp(c, strike) * .6
    k = int(n * .25); x[-k:] *= np.linspace(1, 0, k) ** 2  # ring out to silence, so a short dur never clicks
    return x

def formants(src, tracks, block=256):
    """time-varying formant filter: tracks = [(freq array, bandwidth array, gain)], one array per formant,
    each the length of src. Uses 2-pole resonators updated every block with their state carried."""
    out = np.zeros_like(src)
    for fr, bw, g in tracks:
        zi = np.zeros(2); y = np.zeros_like(src)
        for i in range(0, len(src), block):
            f = fr[i]; b = bw[i]
            r = np.exp(-np.pi * b / SR); th = 2 * np.pi * f / SR
            a = [1, -2 * r * np.cos(th), r * r]
            seg, zi = lfilter([1 - r], a, src[i:i + block], zi=zi)
            y[i:i + block] = seg
        out += g * y
    return out

def ir(t60=1.2, damp=4000, pre=.01, stereo=True, sr=SR):
    n = int(t60 * sr); t = np.arange(n) / sr
    chans = []
    for k in range(2 if stereo else 1):
        w = R.standard_normal(n) * np.exp(-6.9 * t / t60)
        w = lp(w, damp, 1)
        w[:int(pre * sr)] = 0
        chans.append(w / np.sqrt(np.sum(w * w)))
    return chans

def verb(x, t60=1.0, wet=.25, damp=4500, pre=.012):
    """mono or stereo in -> stereo out with a little room"""
    if x.ndim == 1: x = np.stack([x, x])
    L, Rr = ir(t60, damp, pre)
    tail = int(t60 * SR)
    y = np.zeros((2, x.shape[1] + tail))
    y[0, :x.shape[1]] = x[0] * (1 - wet); y[1, :x.shape[1]] = x[1] * (1 - wet)
    for c, h in ((0, L), (1, Rr)):
        w = fftconvolve(x[c], h); y[c, :len(w)] += w[:y.shape[1]] * wet
    return y

def pan(x, p):
    """p -1 left .. 1 right, equal power; mono in -> stereo"""
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)])

def place(dst, src, at):
    """add src (stereo) into dst (stereo) starting at time `at` seconds, growing dst if needed"""
    i = max(0, int(at * SR))
    if src.ndim == 1: src = np.stack([src, src])
    need = i + src.shape[1]
    if need > dst.shape[1]: dst = np.concatenate([dst, np.zeros((2, need - dst.shape[1]))], 1)
    dst[:, i:i + src.shape[1]] += src
    return dst

def silence(dur): return np.zeros((2, int(dur * SR)))

def trim(x, thresh=1e-4, fade=.02):
    if x.ndim == 1: x = np.stack([x, x])
    m = np.max(np.abs(x), 0); idx = np.where(m > thresh)[0]
    if len(idx) == 0: return x
    x = x[:, :idx[-1] + 1].copy()
    k = min(int(fade * SR), x.shape[1]); x[:, -k:] *= np.linspace(1, 0, k)
    return x

def loopify(x, xf=.25):
    """make a stereo buffer loop seamlessly: crossfade its last xf seconds into its start, then cut them off"""
    if x.ndim == 1: x = np.stack([x, x])
    k = int(xf * SR); head = x[:, :k].copy(); tail = x[:, -k:]
    w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    x = x[:, :-k].copy()
    x[:, :k] = head * w + tail * (1 - w)
    return x

def save(name, x, out, peak=-3.0, loop=False, fmts=('ogg', 'mp3')):
    """normalise to a peak in dBFS and write <out>/<name>.wav, then OGG and MP3 beside it (the WAV is removed
    unless 'wav' is in fmts). Loops are left untrimmed so they stay seamless."""
    os.makedirs(out, exist_ok=True)
    if x.ndim == 1: x = np.stack([x, x])
    if not loop: x = trim(x)
    pk = np.max(np.abs(x)) + 1e-12
    x = x / pk * 10 ** (peak / 20)
    w = os.path.join(out, name + '.wav')
    wavfile.write(w, SR, x.T.astype(np.float32))
    for f in fmts:
        if f == 'ogg': subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', w, '-c:a', 'libvorbis', '-q:a', '6', os.path.join(out, name + '.ogg')], check=True)
        if f == 'mp3': subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(out, name + '.mp3')], check=True)
    if 'wav' not in fmts: os.remove(w)
    print(f'  {name:28s} {x.shape[1] / SR:5.2f} s{"  loop" if loop else ""}')
