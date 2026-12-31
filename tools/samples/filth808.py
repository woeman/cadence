#!/usr/bin/env python3
"""The filth kit: dusty, clipped drums and tape grit for the 808 styles, made from nothing but sines and noise.

Every sound goes the way a dirty record goes: a clean hit, a small dark room, a clipper, an old sampler (12 bits, 26 kHz),
then worn tape. Hits that repeat have three takes, each a little different, so a bar of hats never sounds typed in.
  python3 tools/samples/filth808.py [folder]    writes s/dr/f_*.mp3 (needs numpy, scipy and ffmpeg)
"""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 's', 'dr')
R = np.random.default_rng(808)
def flt(x, f, kind, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def lp(x, f, o=2): return flt(x, f, 'low', o)
def hp(x, f, o=2): return flt(x, f, 'high', o)
def bp(x, a, b, o=2): return flt(x, [a, b], 'band', o)
def noise(n): return R.standard_normal(n)
def env(n, t60, hold=0): t = np.arange(n) / SR; return np.where(t < hold, 1, 10 ** (-3 * np.maximum(0, t - hold) / t60))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def clip(x, k, bias=.0): return norm(np.clip(np.tanh(k * x + bias) - np.tanh(bias), -.86, .86))  # rounded, then cut flat
def fold(x, k): return norm(np.sin(k * x))
def room(x, secs=.22, wet=.25, top=2600):  # a small ugly room: a dozen hard echoes and a dark tail
    n = int(secs * SR); ir = noise(n) * env(n, secs) * .5
    for _ in range(12): ir[int(R.uniform(.002, .035) * SR)] += R.uniform(3, 9) * R.choice([-1, 1])
    ir = lp(hp(ir, 220), top); ir /= np.sqrt((ir ** 2).sum()); return x + wet * fftconvolve(x, ir)[:len(x)]
def sampler(x, bits=12, sr=26040, amt=.6):  # hold each value like an old sampler, and keep some of the clean edge
    k = SR / sr; i = (np.floor(np.arange(len(x)) / k) * k).astype(int); return amt * np.round(x[i] * 2 ** (bits - 1)) / 2 ** (bits - 1) + (1 - amt) * x
def tape(x, top, hiss=.004): y = np.tanh(1.5 * x) / np.tanh(1.5); return lp(y, top, 1) + hiss * bp(noise(len(x)), 600, 7000) * np.minimum(1, np.maximum(0, sosfilt(butter(1, 18, 'low', fs=SR, output='sos'), np.abs(x))) * 6)
def save(x, name, length, br='112k'):
    x = x[:int(length * SR)]; f = int(min(.03, length * .2) * SR); x = hp(x, 28); x[-f:] *= np.linspace(1, 0, f) ** 2; x = norm(x) * .94
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, os.path.join(OUT, name + '.mp3')], input=(x * 32767).astype('<i2').tobytes(), check=True)
def takes(name, length, make, n=3, layer=1):
    for i in range(n): save(make(i), f'{name}_{layer}_{i + 1}', length)
def sweep(n, f, up, t): a = np.arange(n) / SR; return 2 * np.pi * np.cumsum(f * (1 + up * np.exp(-a / t))) / SR

# ---- kicks: the click and the knock (100 to 900 Hz) are what a phone plays, so the clipper makes plenty of both
def kick(f, up, t, t60, k, knock, dirt, top, seed):
    n = SR; ph = sweep(n, f, up, t); b = np.sin(ph) * env(n, t60, .02); c = hp(noise(n), 1800) * env(n, .012); kn = bp(noise(n), 180, 700) * env(n, .06)
    x = clip(b + .10 * c + knock * norm(kn), k, .12); x = x * (1 - dirt) + dirt * fold(x, 3.1) * env(n, t60 * .55); return tape(sampler(room(x, .14, .10, 1400), 12, 26040, .5), top)
save(kick(52, 4.2, .018, .34, 3.2, .20, .10, 9000, 1), 'f_kick', .42)
save(kick(47, 5.5, .014, .40, 7.5, .32, .22, 8000, 2), 'f_kick_hard', .5)
save(kick(58, 3.2, .022, .22, 4.2, .42, .06, 6000, 3), 'f_kick_dust', .3)

# ---- snares: crisp first (a hard edge inside a millisecond), then the dirt behind it
def snare(f, body, crack, air, bt, ct, at, k, wet, top, bits):
    def make(i):
        n = SR; d = R.uniform(.96, 1.05); ph = sweep(n, f * d, 1.2, .006); t = np.arange(n) / SR
        b = (np.sin(ph) + .5 * np.sin(1.71 * ph + .4) + .25 * np.sin(2.43 * ph)) * env(n, bt); c = norm(bp(noise(n), 1700, 6800) * env(n, ct * R.uniform(.88, 1.1), .002)); c[:20] += np.linspace(1, 0, 20) * .9
        a = norm(hp(noise(n), 5500) * env(n, at)); rattle = 1 + .35 * np.sin(2 * np.pi * R.uniform(38, 55) * t) * (t > .02)
        x = clip(body * b + crack * c * rattle + air * a, k, .1); return tape(sampler(room(x, .26, wet, 3400), bits, 26040, .55), top)
    return make
# layer 1 is the quiet ghost a hand leaves between the hits, layer 2 the hit
for name, length, ghost, hit in (
    ('f_snare', .30, (230, .35, .8, .4, .06, .07, .1, 2.2, .25, 9000, 11), (215, .36, 1, .95, .11, .17, .26, 3.0, .18, 17000, 12)),
    ('f_snare_fat', .42, (185, .5, .8, .3, .08, .08, .12, 2.4, .35, 7000, 11), (172, .5, 1, .85, .2, .24, .36, 4.2, .28, 16000, 11)),
    ('f_snare_torn', .44, (200, .4, .9, .4, .07, .08, .11, 3.2, .35, 8000, 9), (188, .42, 1.1, 1.1, .18, .30, .44, 8, .24, 17500, 9))):
    takes(name, .16, snare(*ghost), 3, 1); takes(name, length, snare(*hit), 3, 2)
def clap(i):
    n = SR; x = np.zeros(n); at = 0
    for g, t60 in [(.7, .018), (.8, .02), (.65, .022), (1, .15)]:
        k = int(at * SR); m = n - k; x[k:] += g * norm(bp(noise(m), 800, 2700) * env(m, t60) + .9 * bp(noise(m), 2700, 11000) * env(m, t60 * .8)); at += R.uniform(.006, .012)
    return tape(sampler(room(clip(x, 3.4), .3, .3, 4000), 11, 30000, .5), 16000)
takes('f_clap', .36, clap)

# ---- metal: six clashing squares like the real machine, rung through a clipper, never the same twice
def metal(n, base, spread): return sum(np.sign(np.sin(2 * np.pi * base * r * (1 + spread * R.uniform(-1, 1)) * np.arange(n) / SR + R.uniform(0, 6))) for r in (2, 3.0, 4.16, 5.43, 6.79, 8.21))
def hat(t60, lo, top, k, wet, hold=0):
    def make(i): n = SR; x = hp(metal(n, 204, .012), lo, 4) * .5 + .9 * hp(noise(n), lo * .8, 3); x = clip(x / 4 * env(n, t60 * R.uniform(.85, 1.15), hold), k); return tape(sampler(room(x, .1, wet, 6000), 11, 30000, .5), top)
    return make
takes('f_chh', .11, hat(.07, 5200, 13500, 2.4, .12)); takes('f_ohh', .42, hat(.40, 4600, 12500, 2.6, .12, .03), 2)
def ride(i): n = 2 * SR; x = bp(metal(n, 331, .02), 2600, 9500) * .5 * env(n, .9) + hp(noise(n), 6000) * env(n, .5) * .25 + norm(bp(noise(n), 2500, 6000) * env(n, .02)) * 1.2; return tape(sampler(clip(x / 3, 1.8), 12, 26040, .6), 9500)
takes('f_ride', .8, ride, 2)
def shaker(i): n = SR; t = np.arange(n) / SR; x = bp(noise(n), 3800, 9500) * (np.minimum(1, t / .012) * env(n, .10, .015)) * (1 + .5 * np.sign(np.sin(2 * np.pi * 180 * t + noise(n) * .8))); return tape(clip(x / 3, 1.5), 9500)
takes('f_shaker', .15, shaker)

# ---- knocks: a key on a radiator, a box, a low tom through a torn speaker
def rim(i): n = SR; x = sum(g * np.sin(2 * np.pi * f * R.uniform(.985, 1.015) * np.arange(n) / SR) * env(n, t) for f, g, t in ((417, 1, .05), (1130, .8, .03), (1853, .6, .022), (3320, .3, .014))) + .5 * hp(noise(n), 3000) * env(n, .006); return tape(sampler(room(clip(x, 2.6), .2, .3, 3500), 11, 26040, .5), 10000)
takes('f_rim', .16, rim)
def pipe(i): n = SR; x = sum(g * np.sin(2 * np.pi * f * R.uniform(.99, 1.01) * np.arange(n) / SR + np.sin(2 * np.pi * f * 1.41 * np.arange(n) / SR) * 1.2 * env(n, .05)) * env(n, t) for f, g, t in ((311, 1, .16), (742, .7, .12), (1187, .45, .08))); return tape(sampler(room(clip(x, 3), .35, .35, 2500), 10, 22050, .7), 6500)
takes('f_pipe', .32, pipe)
def tom(i): n = SR; x = np.sin(sweep(n, 74 * R.uniform(.98, 1.02), 1.1, .03)) * env(n, .42) + .3 * bp(noise(n), 200, 1200) * env(n, .05); return tape(room(clip(x, 5, .2), .3, .25, 1500), 4500)
takes('f_tom', .5, tom, 2)

# ---- grit: what lives between the hits. Six seconds each, fading in and out so two can overlap
def bed(x, name): n = len(x); f = int(.5 * SR); w = np.ones(n); w[:f] = np.sin(np.linspace(0, np.pi / 2, f)); w[-f:] = np.cos(np.linspace(0, np.pi / 2, f)); save(x * w, name, n / SR + .001, '96k')
n = int(6.5 * SR); t = np.arange(n) / SR; cr = np.zeros(n)
for _ in range(330): i = R.integers(0, n - 400); m = R.integers(20, 220); cr[i:i + m] += R.exponential(.35) * noise(m) * env(m, m / SR)
bed(clip(.5 * bp(cr, 400, 5200) + .05 * lp(noise(n), 900) + .03 * bp(noise(n), 1500, 6000), 1.6), 'f_grit_dust')
wob = 1 + .3 * np.sin(2 * np.pi * .7 * t) + .15 * lp(noise(n), 6) * 30; bed(bp(noise(n), 500, 5200) * np.clip(wob, .3, 2) * .3 + .25 * np.sin(2 * np.pi * 50 * t) * .2 + .1 * np.sign(np.sin(2 * np.pi * 100 * t)) * .1, 'f_grit_tape')
rm = lp(noise(n), 260) * 2.2 + .12 * bp(noise(n), 700, 2400)
for _ in range(7): i = R.integers(0, n - 9000); rm[i:i + 9000] += R.uniform(.2, .8) * bp(noise(9000), 150, 900) * env(9000, .12)
bed(clip(rm, 1.2), 'f_grit_room')
