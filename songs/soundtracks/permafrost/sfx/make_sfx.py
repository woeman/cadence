#!/usr/bin/env python3
"""Permafrost's sound effects, all made from scratch (noise, filters, oscillators). python3 make_sfx.py <out dir>
Loops are written with 0.4 s of themselves on each side: play them with loopStart = 0.2 and loopEnd = 0.2 + the length in loops.json,
and they have no seam in any browser, whatever padding its MP3 decoder adds."""
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from sfxlib import *
import sfxlib
from scipy.io import wavfile
OUT = sys.argv[1] if len(sys.argv) > 1 else 'sfx'; os.makedirs(OUT, exist_ok=True)
LOOPS = {}; PRE = .4

def rms_db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
def write(name, x, level, loop=None, kbps=96):
    """level: loudness (RMS of the loud part, dBFS); loop: its length in seconds"""
    if x.ndim == 1: x = np.stack([x, x])
    e = np.sqrt(lp(np.mean(x ** 2, 0), 12, 1).clip(0)); loud = x[:, e > e.max() * .3]
    x = x * 10 ** ((level - rms_db(loud)) / 20); pk = np.abs(x).max()
    if pk > .8: x = np.tanh(x / pk * 1.4) / np.tanh(1.4) * .8
    if loop:
        n = int(round(loop * SR)); assert x.shape[1] == n, (name, x.shape[1], n)
        k = int(PRE * SR); x = np.concatenate([x[:, -k:], x, x[:, :k]], 1); LOOPS[name] = round(n / SR, 5)
    w = os.path.join(OUT, name + '.wav'); wavfile.write(w, SR, x.T.astype(np.float32))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', os.path.join(OUT, name + '.mp3')], check=True); os.remove(w)
    print(f'{name:16s} {x.shape[1] / SR:5.2f}s rms {rms_db(x):6.1f} peak {20 * np.log10(np.abs(x).max()):5.1f} {os.path.getsize(os.path.join(OUT, name + ".mp3")) / 1000:.0f} KB')

def circ(dst, src, at):
    """add src into a loop, wrapping its tail round to the start"""
    n = dst.shape[1]; i = int(at * SR) % n; idx = (i + np.arange(src.shape[1])) % n; np.add.at(dst[0], idx, src[0]); np.add.at(dst[1], idx, src[1])
def loopnoise(L, shape):
    """noise that already repeats: a random spectrum with the given loudness curve shape(f)"""
    n = int(round(L * SR)); f = np.fft.rfftfreq(n, 1 / SR); S = shape(np.maximum(f, 1)) * np.exp(2j * np.pi * R.random(len(f))); x = np.fft.irfft(S, n); return x / x.std()
def wob(L, parts, base=0.):
    """a slow curve made of whole cycles over the loop: parts = [(cycles, depth)]"""
    t = np.arange(int(round(L * SR))) / SR; return base + sum(d * np.sin(2 * np.pi * c * t / L + R.uniform(0, 6.28)) for c, d in parts)

# ---------- snow. Cold dry snow squeaks and crumbles: many tiny grains, thick at first, over a soft low pat
def crunch(dur=.16, grains=60, lo=900, hi=6500, body=140, bodyamp=.5, squeak=.12, front=.35):
    n = int((dur + .08) * SR); x = np.zeros(n)
    for _ in range(grains):
        a = min(R.beta(1.3, 2.4) * dur, dur); k = int(R.uniform(.0008, .004) * SR); i = int(a * SR)
        g = bp(R.standard_normal(k + 64), lo * R.uniform(.7, 1.3), hi * R.uniform(.6, 1.1), 1)[:k] * np.hanning(k); x[i:i + k] += g * R.exponential(.6) * (1 - a / dur * (1 - front))
    t = np.arange(n) / SR; x += bodyamp * np.sin(2 * np.pi * body * t * (1 - t)) * np.exp(-t / .025) * .5
    if squeak:  # the creak of very cold snow: a few packed slips
        f = R.uniform(700, 1100); m = np.exp(-((t - dur * .45) / (dur * .22)) ** 2); x += squeak * m * np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 95 * t)) * (.5 + .5 * R.random())
    return x

def steps():
    seed(40)
    for i in range(1, 6):
        heel = crunch(.13, 70, 700, 5200, R.uniform(95, 125), .55, .1); toe = crunch(.12, 48, 1100, 6500, 160, .12, .14)
        x = np.zeros((2, int(.5 * SR))); x = place(x, pan(heel, -.1 if i % 2 else .1), .004); x = place(x, pan(toe * .7, -.05 if i % 2 else .05), .115 + R.uniform(-.01, .015))
        write(f'step-{i}', trim(verb(x, .25, .1, 5000), 2e-3), -25)

def huskies():
    """six dogs at a gallop, 2.6 strides a second at full speed: paws in quick fours, breath once a stride, harness bells and the lines"""
    seed(52); L = 4.6; x = np.zeros((2, int(round(L * SR)))); strides = 12; T = L / strides
    dogs = [(p, r, R.uniform(0, T), R.uniform(.96, 1.04)) for r in range(3) for p in (-.45, .45)]
    for p, row, ph, size in dogs:
        near = [.72, .86, 1.0][row]
        for s in range(strides):
            t0 = s * T + ph + R.normal(0, .006)
            for j, off in enumerate((0, .055, .15, .20)):  # hind, hind, fore, fore
                c = crunch(R.uniform(.045, .07), 20, 800, 5200, R.uniform(120, 175) / size, .7 if j > 1 else .5, 0)
                circ(x, pan(c * near * R.uniform(.6, 1), np.clip(p + R.normal(0, .06), -1, 1)), t0 + off * T / .38 + R.normal(0, .003))
    bre = np.zeros_like(x)
    for p, row, ph, size in dogs:
        fo = R.uniform(1250, 1700)
        for s in range(strides):  # a running dog breathes with its stride: out short and strong, in softer and higher
            for off, d, a, up in ((.12, .13, 1., 1.), (.62, .10, .5, 1.35)):
                n = int(d * SR); b = R.standard_normal(n + 400); y = bp(b, fo * up * .75, fo * up * 1.3, 2) + .55 * bp(b, 2500 * up, 3600 * up, 2) + .3 * bp(b, 450, 800, 2)
                y = y[200:200 + n] * np.hanning(n) ** .8 * a * [.5, .7, 1.][row] * R.uniform(.7, 1.1); circ(bre, pan(y, p * .8), s * T + ph + off * T + R.normal(0, .008))
    bell = np.zeros_like(x)
    for i in range(3):
        fs = [R.uniform(2500, 3300) * m for m in (1, 1.51, 2.16, 2.83)]
        for s in range(strides * 2):
            a = R.uniform(.25, 1); m = modal(.22, [(f * R.uniform(.997, 1.003), R.uniform(.03, .07), 1 / (k + 1)) for k, f in enumerate(fs)]); circ(bell, pan(m * a, (i - 1) * .4), s * T / 2 + i * .06 + R.normal(0, .012))
    x = x / np.abs(x).std() ; bre = bre / bre.std(); bell = bell / bell.std()
    write('huskies-run', x * 1.0 + bre * .5 + bell * .16, -24, loop=L)

def runners():
    seed(61); L = 7.0
    hiss = loopnoise(L, lambda f: (f > 500) * (f / 2200) ** -.7 * (1 / (1 + (f / 5200) ** 4))); low = loopnoise(L, lambda f: (f > 50) * (f < 420) * (f / 120) ** -1.1)
    hiss2 = loopnoise(L, lambda f: (f > 500) * (f / 2200) ** -.7 * (1 / (1 + (f / 5200) ** 4))); a = wob(L, [(9, .12), (17, .1), (31, .08)], 1); b = wob(L, [(7, .12), (19, .1), (29, .08)], 1)
    x = np.stack([hiss * a, hiss2 * b]) * .6 + low * .5 * wob(L, [(5, .2), (11, .15)], 1)
    for _ in range(26):  # little ridges under the runners
        circ(x, pan(crunch(.09, 26, 700, 4200, 90, .8, 0) * R.uniform(1, 2.6), R.uniform(-.5, .5)), R.uniform(0, L))
    for _ in range(5):  # the frame creaks
        d = .3; n = int(d * SR); f = glide(n, [(0, R.uniform(210, 260)), (1, R.uniform(170, 230))]); y = bp(osc(f, 'saw') * (np.sin(np.cumsum(f) / SR * 2 * np.pi / 7) > .2), 380, 1500) * np.hanning(n) * .9; circ(x, pan(y, R.uniform(-.3, .3)), R.uniform(0, L))
    write('runners', x, -26, loop=L)

def spray():
    seed(66)
    for i in (1, 2, 3):
        d = 1.0; n = int(d * SR); y = [bp(noise(d), 900, 7000, 1) * env(n, .015 + .01 * i, .5, .0, .1) ** 1.5 for _ in range(2)]; x = np.stack(y)
        for _ in range(70): x = place(x, pan(crunch(.02, 5, 1500, 7000, 200, 0, 0) * R.uniform(1, 4), R.uniform(-.9, .9)), R.beta(1.4, 3) * .9)
        t = np.arange(x.shape[1]) / SR; x = x + np.sin(2 * np.pi * (70 - 22 * t) * t) * np.exp(-t / .07) * 2.2
        write(f'snow-spray-{i}', trim(verb(x, .5, .15, 5000), 2e-3), -23)

# ---------- wind
def res(x, f, q):
    """a resonance whose pitch wanders: f is a curve (Hz)"""
    return formants(x, [(f, f / q, 1.)], 128)
def flywind():
    """windswept: a broad rush with two whistling edges that slide about, different in each ear"""
    seed(71); L = 14.0; out = []
    body = loopnoise(L, lambda f: (f > 40) * (f / 200) ** -.95 / (1 + (f / 3500) ** 3)); sw = wob(L, [(1, .22), (2, .18), (5, .12), (9, .06)], 1)
    for k in (0, 1):
        n1 = loopnoise(L, lambda f: (f > 100) * (f / 500) ** -.4); a = wob(L, [(1, .3), (3, .25), (7, .12)], .75).clip(.05)
        f1 = 620 * 2 ** wob(L, [(1, .28), (2, .2), (5, .08)]); f2 = 1350 * 2 ** wob(L, [(2, .22), (3, .18), (7, .06)])
        two = lambda y, f, q: res(np.concatenate([y, y]), np.concatenate([f, f]), q)[len(y):]  # run in, so the loop's start knows its end
        e1 = two(n1, f1, 14); e2 = two(n1, f2, 20); air = loopnoise(L, lambda f: (f > 1800) * (f / 3000) ** -1.2)
        out.append(body * sw * .8 + e1 / e1.std() * .42 * a + e2 / e2.std() * .2 * a ** 2 + air * .13 * sw ** 2)
    write('fly-wind', np.stack(out), -24, loop=L)

def valley():
    """the valley when nothing is happening: thin air over snow, a gust now and then, flakes ticking on your hood"""
    seed(77); L = 18.0; out = []
    for k in (0, 1):
        b = loopnoise(L, lambda f: (f > 60) * (f / 200) ** -1.3 / (1 + (f / 1500) ** 2)); s = loopnoise(L, lambda f: (f > 1500) * (f / 4000) ** -.8 / (1 + (f / 9000) ** 4))
        g = (wob(L, [(1, .35), (2, .25), (3, .2)], .6)).clip(.12); out.append(b * g + s * .1 * g ** 2)
    x = np.stack(out)
    for _ in range(90): circ(x, pan(crunch(.006, 2, 2500, 8000, 200, 0, 0) * R.uniform(.6, 3), R.uniform(-1, 1)), R.uniform(0, L))
    write('valley-air', x, -30, loop=L)

# ---------- magic. Pitches fit what the game already rings: a bell in G at the launch, a bell in D above the clouds, then the tune in E
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def glass(m, d=2.2, a=1.):
    f = hz(m); return modal(d, [(f, d * .32, a), (f * 2.003, d * .2, a * .35), (f * 2.76, d * .11, a * .22), (f * 5.4, d * .05, a * .1)])
def choirpad(ms, d, a=.6, r=1.2):
    n = int(d * SR); x = np.zeros((2, n))
    for m in ms:
        for c in (-1, 0, 1):
            v = osc(hz(m) * 2 ** ((c * 7 + 4 * np.sin(2 * np.pi * (.3 + .13 * c) * np.arange(n) / SR + R.uniform(0, 6))) / 1200), 'tri'); x += pan(v, c * .7)
    x = np.stack([lp(y, 1900, 1) for y in x]); e = np.ones(n); k = int(a * SR); e[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2; k = int(r * SR); e[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; return x * e / len(ms)
def lift():
    """the reindeer leave the ground: a breath in, glass notes climbing faster and faster, and the air opening"""
    seed(81); x = silence(4.6); n = int(2.4 * SR); br = np.stack([res(noise(2.4), glide(n, [(0, 300), (.8, 1500), (1, 2300)]), 5) for _ in range(2)]); x = place(x, br / br.std() * .22 * np.linspace(0, 1, n) ** 2 * np.minimum(1, (n - np.arange(n)) / (.25 * SR)), 0)
    t = .15; dt = .27
    for i, m in enumerate([62, 66, 67, 71, 74, 78, 79, 83, 86, 90, 91, 95, 98]): x = place(x, pan(glass(m, 1.8, .34 * (.55 + i * .035)), .7 * np.sin(i * 1.9)), t); t += dt; dt *= .88
    x = place(x, choirpad([50, 55, 62, 66, 69, 74], 2.6, .5, 1.6) * 1.1, 1.75); write('magic-lift', trim(verb(x, 2.6, .35, 6500)), -22)
def clouds():
    """breaking out above the clouds: everything lets go into one wide chord with gold dust falling through it"""
    seed(83); x = choirpad([45, 52, 59, 64, 66, 69, 76], 5.6, .9, 3.2) * 1.5
    for i in range(34): x = place(x, pan(glass(R.choice([76, 78, 81, 83, 88, 90, 93, 95, 100]), 1.6, .16 * R.uniform(.3, 1)), R.uniform(-.9, .9)), .3 + 3.9 * R.beta(1.1, 2))
    write('magic-clouds', trim(verb(x, 3.2, .4, 6000)), -22)
def touchdown():
    """back on the snow: the same glass, coming down and going out"""
    seed(85); x = silence(2.6); t = 0; dt = .09
    for i, m in enumerate([93, 91, 88, 86, 84, 81, 79, 76, 74, 69]): x = place(x, pan(glass(m, 1.6, .34 * (1 - i * .055)), -.7 * np.sin(i * 1.7)), t); t += dt; dt *= 1.1
    write('magic-land', trim(verb(x, 2.0, .35, 5000)), -24)
def find():
    seed(87); x = silence(1.6)
    for i, m in enumerate([76, 81, 83, 88]): x = place(x, pan(glass(m, 1.7, .4), (-.4, .3, -.2, .5)[i]), i * .085)
    write('magic-find', trim(verb(x, 1.6, .3, 6000)), -25)

def howl():
    """one husky a long way off, answered by another. Far away a howl is nearly a pure note, which is why this one can be made by hand"""
    seed(91); x = silence(6.5)
    def one(base, d, top, a, p, at):
        nonlocal x
        n = int(d * SR); c = glide(n, [(0, .72), (.07, .86), (.2, 1.), (.55, top), (.85, .97), (1, .78)]); c = lp(np.concatenate([np.full(4000, c[0]), c]), 9, 1)[4000:]; t = np.arange(n) / SR
        f = base * c * (1 + .006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t - .8, 0, 1) + .004 * lp(noise(d), 12, 1) * 8); s = sum(np.sin(k * 2 * np.pi * np.cumsum(f) / SR) * g for k, g in ((1, 1), (2, .42), (3, .2), (4, .07), (5, .03)))
        s = formants(s, [(np.full(n, 560.) * (1 + .5 * (c - .8)), np.full(n, 260.), 1), (np.full(n, 1150.), np.full(n, 300.), .35)]) + .012 * bp(noise(d), 500, 2000); e = np.minimum(1, t / .16) * np.minimum(1, (d - t) / .5).clip(0) ** 1.3; s = lp(s * e, 2300, 1); x = place(x, pan(s / np.abs(s).max() * a, p), at)
    one(455, 3.0, 1.09, .8, -.45, .1); one(540, 2.5, 1.05, .5, .55, 1.9); write('howl-far', trim(verb(x, 3.6, .62, 2600, .04)), -29)

if __name__ == '__main__':
    for f in (steps, huskies, runners, spray, flywind, valley, lift, clouds, touchdown, find, howl): f()
    json.dump(LOOPS, open(os.path.join(OUT, 'loops.json'), 'w'), indent=1)
