"""Shared helpers for building Cadence's deep-sampled sets (stereo, velocity layers, round robins).

Every build script reads the original recordings from a sample library cloned under LIBS,
trims each take, level-matches it and writes MP3s into the app's s/ folder.
Needs: numpy, scipy, soundfile, and ffmpeg with libmp3lame on the PATH.
"""
import os, subprocess, numpy as np, soundfile as sf
from scipy.signal import resample_poly

LIBS = os.environ.get('LIBS', '/tmp/libs')
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SR = 44100

def load(path):
    """Read a file as float32 frames x channels at 44.1 kHz."""
    try:
        d, sr = sf.read(path, dtype='float32', always_2d=True)
    except Exception:
        # some libraries write WAV headers libsndfile refuses; ffmpeg reads them
        ch = int(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=channels', '-of', 'csv=p=0', path],
                                capture_output=True, text=True).stdout.split()[0])
        p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True)
        return np.frombuffer(p.stdout, dtype='<f4').reshape(-1, ch).copy()
    if sr != SR:
        g = np.gcd(sr, SR)
        d = resample_poly(d, SR // g, sr // g, axis=0).astype('float32')
    return d

def mono(d):
    return d.mean(axis=1)

def rms(d, a=0.0, b=0.5):
    m = mono(d) if d.ndim == 2 else d
    seg = m[int(a * SR):int(b * SR)]
    return float(np.sqrt(np.mean(seg ** 2)) + 1e-12)

def onset(d, thresh_db=-40):
    m = np.abs(mono(d))
    pk = m.max() + 1e-12
    i = int(np.argmax(m > pk * 10 ** (thresh_db / 20)))
    return max(0, i - int(0.002 * SR))

def trim(d, maxlen=6.0, floor_db=-62, fade=0.05):
    """Cut the silence before the attack, end where the tail falls below floor_db (or at maxlen), fade out."""
    d = d[onset(d):]
    env = np.abs(mono(d))
    pk = env.max() + 1e-12
    hop = 512
    blocks = env[: len(env) // hop * hop].reshape(-1, hop).max(axis=1)
    loud = np.nonzero(blocks > pk * 10 ** (floor_db / 20))[0]
    end = (loud[-1] + 2) * hop if len(loud) else len(d)
    end = min(end, int(maxlen * SR), len(d))
    d = d[:end].copy()
    n = min(int(fade * SR), len(d) // 3)
    if n > 0:
        d[-n:] *= np.linspace(1, 0, n, dtype='float32')[:, None] ** 2
    return d

def write_mp3(d, path, kbps=112):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ch = d.shape[1]
    pk = np.abs(d).max()
    if pk > 0.99:
        d = d * (0.99 / pk)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '%dk' % (kbps if ch == 2 else max(64, kbps * 2 // 3)),
                        '-joint_stereo', '1', path], input=np.ascontiguousarray(d, dtype='<f4').tobytes())
    assert p.returncode == 0, path

def read_mp3(path):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                       capture_output=True)
    return np.frombuffer(p.stdout, dtype='<f4').reshape(-1, 2)

def punch(d, win=0.03):
    """Loudness of a short hit: the loudest 30 ms stretch (RMS over a fixed window misjudges hits of different length)."""
    m = mono(d) if d.ndim == 2 else d
    m = m[:int(0.4 * SR)] ** 2
    n = int(win * SR)
    c = np.convolve(m, np.ones(n) / n, mode='valid') if len(m) > n else m
    return float(np.sqrt(c.max()) + 1e-12)

def ref_rms(rel, measure=None):
    """RMS of the first half second of a file the app ships now, so a rebuilt sound keeps its place in the mix."""
    # OLD holds the files as they were before any rebuild (git archive main s | tar -x -C $OLD)
    d = read_mp3(os.path.join(os.environ.get('OLD', ROOT), rel))
    return (measure or rms)(d[onset(d):])

def place(layers, ref, ref_layer, squash=0.5, measure=None):
    """layers: list (soft to hard) of lists of takes. Scale every take so the layer ref_layer sits at ref RMS and the
    other layers keep part of their natural level difference (squash 0 = all equal, 1 = fully natural).
    The app's own velocity curve supplies the rest of the loudness, so old songs keep their balance."""
    measure = measure or rms
    nat = [np.mean([measure(t) for t in L]) for L in layers]
    out = []
    for L, n in zip(layers, nat):
        target = ref * (n / nat[ref_layer]) ** squash
        # each take is matched to its layer's target so round robins never jump in level
        out.append([t * (target / measure(t)) for t in L])
    return out

def yin_cents(x, midi, sr=SR):
    """How many cents sharp a recorded note is (positive = sharp): the median over a few windows after the attack,
    or None when they disagree (noisy or very short notes)."""
    dur = len(x) / sr
    starts = [0.1, 0.2, 0.3, 0.45] if dur > 0.9 else [0.03, 0.06, 0.09]
    seen = [_yin(x, midi, int(t * sr), sr) for t in starts]
    seen = [c for c in seen if c is not None]
    if len(seen) < 2 or np.ptp(seen) > 20:
        return None
    return float(np.median(seen))

def _yin(x, midi, a, sr):
    f0 = 440 * 2 ** ((midi - 69) / 12)
    n = 8192 if midi < 50 else 4096
    seg = x[a:a + n]
    if len(seg) < n:
        return None
    W = len(seg) // 2
    tmin, tmax = int(sr / (f0 * 1.5)), min(W - 1, int(sr / (f0 / 1.5)))
    d = np.array([np.sum((seg[:W] - seg[t:t + W]) ** 2) for t in range(tmax + 1)])
    cm = d[1:] * np.arange(1, len(d)) / (np.cumsum(d[1:]) + 1e-12)
    cm = np.concatenate([[1], cm])
    t = tmin + int(np.argmin(cm[tmin:tmax + 1]))
    if 0 < t < len(cm) - 1:
        a, b, c = cm[t - 1], cm[t], cm[t + 1]
        t = t + 0.5 * (a - c) / (a - 2 * b + c + 1e-12)
    f = sr / t
    if cm[int(round(t))] > 0.3:
        return None
    return 1200 * np.log2(f / f0)
