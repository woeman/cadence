# Weefling sound effects, synthesised from scratch (see ../../sfxlib.py). Usage: python3 make_sfx.py <out dir>
# Bubbles, the brass diving helmet, boots on sand, creature voices and an underwater bed. The musical ones
# (friendship chime, coral bloom, shell pickup) are Cadence songs: ../stings.json.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from sfxlib import *

OUT = sys.argv[1] if len(sys.argv) > 1 else 'sfx-out'

def bloop(f0=900, dur=.09, rise=1.7, tau=.03, v=1.):
    """one cartoon bubble: a sine whose pitch jumps up as it pops (a bubble's Minnaert ring, exaggerated)"""
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + (rise - 1) * (1 - np.exp(-t / (dur * .45))))
    x = osc(f) * np.exp(-t / tau) * np.minimum(1, t / .002)
    k = int(n * .3); x[-k:] *= np.linspace(1, 0, k) ** 2  # die away to nothing, no click
    return x * v

def stream(dur=1.6, rate=14, lo=500, hi=1600, spread=.6, grow=0.):
    """bubbles rising: random bloops, smaller ones higher, spread across the stereo field"""
    y = silence(dur + .2); tcur = 0
    while tcur < dur:
        f = R.uniform(lo, hi) * (1 + grow * tcur / dur)
        b = bloop(f, dur=R.uniform(.05, .11), rise=R.uniform(1.3, 2.0), tau=R.uniform(.015, .04), v=R.uniform(.35, 1))
        y = place(y, pan(b, R.uniform(-spread, spread)), tcur)
        tcur += R.exponential(1 / rate)
    return y

print('Weefling sfx ->', OUT)
# --- bubbles
for i, (f, r) in enumerate([(700, 1.8), (950, 1.6), (1250, 1.7), (520, 2.0)]):
    seed(10 + i); save(f'bubble-pop-{i + 1}', verb(bloop(f, rise=r, dur=.12, tau=.035), t60=.5, wet=.18, damp=3000), OUT, peak=-4)
seed(20); save('bubbles-rise', verb(stream(1.6, rate=16, grow=.5), t60=.8, wet=.2, damp=3000), OUT, peak=-4)
seed(21)
ex = stream(1.1, rate=40, lo=300, hi=1100, spread=.8)
rumble = lp(noise(1.2), 400) * env(int(1.2 * SR), a=.03, d=.9, s=0, r=.2) * .5
ex = place(ex, pan(rumble, 0), 0)
save('bubbles-exhale', verb(ex, t60=.9, wet=.22, damp=2500), OUT, peak=-3)
seed(22)
tiny = silence(.6)
for k in range(5): tiny = place(tiny, pan(bloop(R.uniform(1400, 2300), dur=.05, rise=1.5, tau=.012, v=R.uniform(.5, 1)), R.uniform(-.4, .4)), k * R.uniform(.06, .1))
save('bubbles-tiny', verb(tiny, t60=.5, wet=.2, damp=4000), OUT, peak=-6)

# --- the brass helmet
def brass(dur=1.4, base=310, bright=6000, amp=1.):
    """an old copper-and-brass helmet: a few inharmonic shell modes with long, slightly beating decays"""
    ratios = [1, 1.59, 2.14, 2.77, 3.52, 4.41, 5.33]
    modes = [(base * r * R.uniform(.995, 1.005), 0.9 / (1 + k * .6), (1 / (1 + k * .5))) for k, r in enumerate(ratios)]
    modes += [(base * r * 1.012, 0.7 / (1 + k * .6), .4 / (1 + k)) for k, r in enumerate(ratios[:3])]  # the beat of a dented shell
    return lp(modal(dur, modes, strike=bright), bright) * amp
seed(30)
thud = lp(noise(.25), 260) * expdec(int(.25 * SR), .04) * 2.2
clunk = brass(1.5, 290)
on = silence(2.2)
on = place(on, pan(thud + clunk[:len(thud)] * 0, 0), 0)
on = place(on, pan(clunk, -.05), 0)
latch = modal(.25, [(2400, .03, 1), (3900, .02, .6), (5600, .015, .4)], strike=9000) * .5
on = place(on, pan(latch, .3), .42); on = place(on, pan(latch * .8, .32), .5)
hiss = hp(noise(.7), 3000) * env(int(.7 * SR), a=.04, d=.15, s=.4, r=.4) * .035
on = place(on, pan(hiss, 0), .62)
save('helmet-on', verb(on, t60=.6, wet=.12, damp=5000), OUT, peak=-3)
seed(31)
off = silence(1.6)
off = place(off, pan(latch, .3), 0); off = place(off, pan(latch * .7, .28), .07)
pop = hp(noise(.35), 900) * env(int(.35 * SR), a=.002, d=.3, s=0, r=.02) * .5
off = place(off, pan(pop, 0), .2)
off = place(off, pan(brass(1.2, 330, 4500, .6), .05), .34)
save('helmet-off', verb(off, t60=.6, wet=.12, damp=5000), OUT, peak=-3)
for i, b in enumerate([300, 345]):
    seed(32 + i); save(f'helmet-knock-{i + 1}', verb(brass(1.1, b, 5000), t60=.4, wet=.1), OUT, peak=-4)
seed(34)
valve = bp(noise(1.4), 1800, 7000) * env(int(1.4 * SR), a=.02, d=.15, s=.7, r=.8) * .5
vs = place(pan(valve, 0), stream(1.0, rate=22, lo=400, hi=1300), .3)
save('helmet-valve', verb(vs, t60=.6, wet=.15, damp=4000), OUT, peak=-5)
# a slow breath inside the helmet: air in, air out with a puff of bubbles, as a seamless 4.4 s loop
seed(35)
def breath(dur, lo, hi, a, r):
    n = int(dur * SR); x = bp(pink(dur), lo, hi) * env(n, a=a, d=.1, s=.8, r=r, hold=dur - a - r - .1)
    # the helmet's cavity: a soft comb resonance
    d = int(SR / 420); y = x.copy(); y[d:] += .5 * x[:-d]
    return y
br = silence(4.6)
br = place(br, pan(breath(1.5, 500, 3500, .5, .8) * .5, 0), .1)
br = place(br, pan(breath(1.7, 300, 2200, .3, 1.1) * .6, 0), 2.0)
br = place(br, stream(.9, rate=18, lo=350, hi=1000, spread=.5) * .5, 2.4)
save('helmet-breath-loop', loopify(verb(br, t60=.5, wet=.12, damp=3500)[:, :int(4.6 * SR)], .2), OUT, peak=-8, loop=True)

# --- heavy diving boots on sand
for i in range(4):
    seed(40 + i); n = int(.45 * SR)
    th = lp(noise(.45), 180) * expdec(n, .05) * 1.6
    crunch = bp(noise(.45), 900, 3200) * env(n, a=.01, d=.18, s=0, r=.02) * R.uniform(.12, .2)
    clank = brass(.45, R.uniform(520, 600), 3000, .12)
    save(f'boot-sand-{i + 1}', verb(th + crunch + clank, t60=.4, wet=.12, damp=2500), OUT, peak=-6)

# --- creatures
seed(50)
def blip(f0, f1, dur, wob=0., wf=9., v=1., kind='sine'):
    n = int(dur * SR); t = np.arange(n) / SR
    f = glide(n, [(0, f0), (.35, f1), (1, f1 * .92)]) * (1 + wob * np.sin(2 * np.pi * wf * t))
    return osc(f, kind) * env(n, a=.006, d=dur * .5, s=.5, r=dur * .4, hold=0) * v
fish = silence(.5); fish = place(fish, pan(blip(700, 1300, .09), -.1), 0); fish = place(fish, pan(blip(900, 1600, .08, v=.8), .1), .12)
save('creature-fish-blip', verb(fish, t60=.7, wet=.22, damp=4000), OUT, peak=-5)
seed(51)
crab = silence(.6)
for k in range(6):
    c = modal(.05, [(R.uniform(2800, 3400), .012, 1), (R.uniform(5200, 6000), .008, .6), (R.uniform(7800, 8600), .006, .3)], strike=10000)
    crab = place(crab, pan(c * R.uniform(.5, 1), R.uniform(-.2, .2)), k * .055 + (0.12 if k > 2 else 0))
save('creature-crab-click', verb(crab, t60=.5, wet=.15), OUT, peak=-5)
seed(52)
n = int(.55 * SR); t = np.arange(n) / SR
sh = osc(glide(n, [(0, 1250), (.3, 1850), (.7, 1650), (1, 1500)]) * (1 + .015 * np.sin(2 * np.pi * 7 * t))) * env(n, a=.04, d=.2, s=.7, r=.2, hold=.1)
sh += .25 * osc(glide(n, [(0, 2500), (.3, 3700), (.7, 3300), (1, 3000)])) * env(n, a=.05, d=.2, s=.5, r=.2, hold=.1)
save('creature-seahorse-whistle', verb(sh * .7, t60=.9, wet=.25, damp=5000), OUT, peak=-6)

def voiced(f0pts, vowels, dur, breath=.08, v=1.):
    """a tiny voice: a buzzy source through vowel formants that move (vowels: [(frac, F1, F2, F3)])"""
    n = int(dur * SR)
    f0 = glide(n, f0pts) * (1 + .006 * R.standard_normal(n).cumsum() / np.sqrt(np.arange(1, n + 1)))
    src = osc(f0, 'saw') + breath * noise(dur)
    fr = [glide(n, [(p[0], p[k]) for p in vowels]) for k in (1, 2, 3)]
    y = formants(src, [(fr[0], fr[0] * 0 + 90, 1.), (fr[1], fr[1] * 0 + 130, .6), (fr[2], fr[2] * 0 + 200, .25)])
    return y * env(n, a=.03, d=.08, s=.85, r=dur * .3, hold=dur * .3) * v
seed(53)
boop = voiced([(0, 240), (.4, 300), (1, 200)], [(0, 300, 700, 2400), (.5, 380, 850, 2400), (1, 300, 650, 2300)], .32, breath=.04)
save('creature-octopus-boop', verb(lp(boop, 3000), t60=.8, wet=.22, damp=3000), OUT, peak=-5)
seed(54)
n = int(1.6 * SR); t = np.arange(n) / SR
jel = np.zeros(n)
for f, a in [(1568, 1), (1576, .8), (2349, .5), (2361, .4), (3136, .25), (4699, .12)]:
    jel += a * np.sin(2 * np.pi * f * t) * np.exp(-t / .7) * np.minimum(1, t / .06)
save('creature-jellyfish-shimmer', verb(jel * .5, t60=1.6, wet=.35, damp=7000), OUT, peak=-7)
seed(55)
wh = voiced([(0, 150), (.3, 195), (.65, 185), (1, 140)], [(0, 280, 600, 2200), (.4, 520, 950, 2300), (1, 300, 620, 2100)], 2.0, breath=.05)
wh = lp(wh, 1400)
save('creature-whale-call', verb(wh, t60=2.5, wet=.45, damp=1800, pre=.05), OUT, peak=-5)
seed(56)  # a happy little trill, for any creature that likes you
tr = silence(.6)
for k, f in enumerate([1200, 1500, 1350, 1700, 1500, 1900]):
    tr = place(tr, pan(blip(f, f * 1.15, .07, v=.9 - k * .05), -.2 + k * .08), k * .06)
save('creature-happy-trill', verb(tr, t60=.8, wet=.25, damp=5000), OUT, peak=-5)

# --- the underwater bed: deep hum, slow swell, far-off bubbles, a seamless 24 s loop
seed(60)
D = 24.5
bed = lp(pink(D), 220) * .6
swell = 1 + .4 * np.sin(2 * np.pi * tt(D) / (D - .5) * 3)
bed = bed * swell
amb = pan(bed, 0)
amb[1] = lp(pink(D), 220) * .6 * swell
for k in range(9):
    amb = place(amb, stream(R.uniform(.5, 1.2), rate=12, lo=350, hi=900, spread=.9) * .12, R.uniform(.5, D - 2))
amb = verb(amb, t60=2.2, wet=.35, damp=1500)[:, :int(D * SR)]
save('underwater-bed-loop', loopify(amb, .5), OUT, peak=-10, loop=True)
