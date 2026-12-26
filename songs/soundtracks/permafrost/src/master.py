#!/usr/bin/env python3
"""Mixes a tune's two passes, sets the loudness and writes the files. python3 master.py <wav dir> <out dir> name [name...]
<wav dir>/name.wav is the band, <wav dir>/over/name.wav the overdubs. Prints what can be measured without ears."""
import sys, os, subprocess, re, json, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
LUFS = -18.0
def rd(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def lufs(x, sr=48000):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True)
    e = p.stderr.decode(); g = lambda k: float(re.findall(k, e)[-1])
    return g(r'I:\s+(-?[\d.]+) LUFS'), g(r'LRA:\s+(-?[\d.]+) LU'), g(r'Peak:\s+(-?[\d.]+) dBFS')
def bands(x, sr=48000):
    m = x.mean(1); S = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / sr); t = S.sum()
    return {k: round(10 * np.log10(S[(f >= a) & (f < b)].sum() / t + 1e-12), 1) for k, a, b in [('sub<60', 0, 60), ('60-150', 60, 150), ('150-400', 150, 400), ('400-1k', 400, 1000), ('1-3k', 1000, 3000), ('3-8k', 3000, 8000), ('8k+', 8000, 24000)]}
def soft(x, c=.8):  # a gentle knee for the odd tall peak
    a = np.abs(x); y = x.copy(); k = a > c; y[k] = np.sign(x[k]) * (c + (1 - c) * np.tanh((a[k] - c) / (1 - c))); return y
def main():
    wd, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]; os.makedirs(out, exist_ok=True)
    for n in names:
        a = rd(f'{wd}/{n}.wav'); o = f'{wd}/over/{n}.wav'
        if os.path.exists(o):
            b = rd(o); L = max(len(a), len(b)); a = np.pad(a, ((0, L - len(a)), (0, 0))) + np.pad(b, ((0, L - len(b)), (0, 0)))
        a = sosfilt(butter(2, 28, 'high', fs=48000, output='sos'), a, axis=0)
        i, _, _ = lufs(a); a = soft(a * 10 ** ((LUFS - i) / 20), .7)
        e = np.abs(a).max(1); end = np.where(e > 3e-4)[0][-1] + 1; a = a[:end]; k = int(1.2 * 48000); a[-k:] *= (np.cos(np.linspace(0, np.pi, k)) / 2 + .5)[:, None]
        k = 240; a[:k] *= np.linspace(0, 1, k)[:, None]
        i, lra, pk = lufs(a); wavfile.write(f'{out}/{n}.wav', 48000, a.astype(np.float32))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{out}/{n}.wav', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-metadata', 'title=' + n.replace('-', ' ').title(), '-metadata', 'artist=Cadence', f'{out}/{n}.mp3'], check=True)
        d = np.abs(np.diff(a, axis=0)).max(); s = 48000 * 5; r = [round(20 * np.log10(np.sqrt((a[j:j + s] ** 2).mean()) + 1e-9)) for j in range(0, len(a), s)]
        mono = np.sqrt((a.mean(1) ** 2).mean() / (a ** 2).mean())
        sil = max([len(z) for z in re.findall('0+', ''.join('1' if np.abs(a[j:j + 2400]).max() > 2e-3 else '0' for j in range(0, len(a), 2400)))] or [0]) * .05
        print(f'{n}: {len(a) / 48000:.1f}s {i} LUFS range {lra} peak {pk} | biggest step {d:.2f} | mono {mono:.2f} | quietest gap {sil:.2f}s | {os.path.getsize(f"{out}/{n}.mp3") / 1e6:.2f} MB\n   {bands(a)}\n   5 s levels {r}')
if __name__ == '__main__': main()
