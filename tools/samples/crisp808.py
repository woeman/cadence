#!/usr/bin/env python3
"""The crisp snares and clap for the 808 styles, made from nothing but sines and noise.

Each is three layers: a short pitched body, a crack (2 to 7 kHz, gone in a few hundredths of a second, which is what makes
a snare read as crisp on a phone) and a thin tail of air. They peak within a millisecond or so; the plain 808 snare takes 7.
  python3 tools/samples/crisp808.py    writes s/dr/snare_*.mp3 and s/dr/clap_crisp.mp3 (needs numpy, scipy and ffmpeg)
"""
import os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 's', 'dr')
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def high(x, f): return sosfilt(butter(4, f, 'high', fs=SR, output='sos'), x)
def env(n, t60, hold=0): t = np.arange(n) / SR; return np.where(t < hold, 1, 10 ** (-3 * np.maximum(0, t - hold) / t60))
def norm(x): return x / np.abs(x).max()
def finish(x, name, length):
    n = int(length * SR); x = x[:n]; f = int(.012 * SR); x[-f:] *= np.linspace(1, 0, f) ** 2; x = high(x, 90); x = norm(x) * .94
    pcm = (x * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', os.path.join(OUT, name + '.mp3')], input=pcm, check=True)
def snare(name, f, body, crack, air, bt, ct, at, drive, length, seed, crush=0):
    r = np.random.default_rng(seed); n = SR; t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 1.1 * np.exp(-t / .006))) / SR
    b = (np.sin(ph) + .45 * np.sin(1.72 * ph + .4)) * env(n, bt)
    c = norm(band(r.standard_normal(n), 2000, 7000) * env(n, ct, .002)); c[:22] += np.linspace(1, 0, 22) * .8
    a = norm(high(r.standard_normal(n), 6500) * env(n, at)) * (1 - np.exp(-t / .0015))
    x = np.tanh(drive * (body * b + crack * c + air * a)) / np.tanh(drive)
    if crush: x = np.repeat(x[::crush], crush)[:n] * .5 + x * .5
    finish(x, name, length)
snare('snare_dry', 205, .40, .95, .55, .17, .19, .30, 2.4, .30, 3)
snare('snare_tight', 250, .34, 1.0, .60, .13, .15, .24, 2.4, .24, 5)
snare('snare_tape', 190, .36, .95, .70, .19, .22, .42, 2.6, .40, 7, 2)
snare('snare_torn', 180, .46, 1.0, .75, .22, .26, .42, 4.5, .42, 9)
# the clap: three quick hands and a fourth that rings, each with a hard edge
r = np.random.default_rng(11); x = np.zeros(SR)
for at, g, t60 in [(0, .75, .022), (.0095, .7, .022), (.019, .8, .024), (.0285, 1, .16)]:
    i = int(at * SR); n = SR - i; h = norm((band(r.standard_normal(n), 900, 2600) * 1.3 + .8 * band(r.standard_normal(n), 2600, 8000)) * env(n, t60)); x[i:] += g * h
finish(np.tanh(1.6 * x), 'clap_crisp', .3)
