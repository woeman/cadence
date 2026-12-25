# Minuit sound effects, synthesised from scratch (see ../../sfxlib.py). Usage: python3 make_sfx.py <out dir>
# Paws, meows, a purr, doors, the bus, and French voices (espeak-ng, which must be installed: apt install espeak-ng).
# The voices are robotic up close, so they are best as a far-off murmur; the single lines are placeholders until
# real voices are recorded (Cadence's phone-mic sampler is one way).
import os, sys, subprocess, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from sfxlib import *
from scipy.signal import resample_poly

OUT = sys.argv[1] if len(sys.argv) > 1 else 'sfx-out'
print('Minuit sfx ->', OUT)

# ---------- paws
def paw(surface='wood', v=1.):
    n = int(.12 * SR)
    if surface == 'wood':
        x = lp(noise(.12), 900) * expdec(n, .010) * 1.2
        x += modal(.12, [(R.uniform(170, 210), .03, .5), (R.uniform(400, 470), .02, .25)])
    elif surface == 'tile':
        x = lp(noise(.12), 1500) * expdec(n, .007)
        claw = modal(.05, [(R.uniform(4200, 5200), .006, 1), (R.uniform(7000, 8000), .004, .5)], strike=12000) * .25
        x[int(R.uniform(.004, .012) * SR):][:len(claw)] += claw[:n - int(.012 * SR)]
    else:  # carpet
        x = lp(noise(.12), 500) * expdec(n, .014) * .8
    return x * v
for surf, cnt in [('wood', 4), ('tile', 4), ('carpet', 3)]:
    for i in range(cnt):
        seed(100 + i + (10 if surf == 'tile' else 20 if surf == 'carpet' else 0))
        save(f'paw-{surf}-{i + 1}', verb(paw(surf), t60=.35, wet=.12, damp=4000), OUT, peak=-8)
def walk(surface, steps, gap, jitter=.02, spread=.15):
    y = silence(steps * gap + .5)
    for k in range(steps):
        t = k * gap + (gap * .18 if k % 2 else 0) + R.uniform(-jitter, jitter)  # a cat sets its paws down in pairs
        y = place(y, pan(paw(surface, R.uniform(.6, 1)), spread * (1 if k % 2 else -1)), t)
    return y
seed(130); save('paws-walk-wood', verb(walk('wood', 10, .22), t60=.45, wet=.15), OUT, peak=-8)
seed(131); save('paws-walk-tile', verb(walk('tile', 10, .22), t60=.9, wet=.22, damp=5000), OUT, peak=-8)
seed(132); save('paws-run-wood', verb(walk('wood', 14, .11, jitter=.01), t60=.45, wet=.15), OUT, peak=-7)
seed(133)
land = silence(.6)
land = place(land, pan(lp(noise(.2), 400) * expdec(int(.2 * SR), .03) * 1.4, 0), 0)
for k, d in enumerate([0, .018, .05, .07]): land = place(land, pan(paw('wood', .8), (-1) ** k * .2), d)
save('jump-land', verb(land, t60=.4, wet=.12), OUT, peak=-5)
seed(134)
n = int(.35 * SR)
take = bp(noise(.35), 300, 2500) * env(n, a=.12, d=.2, s=0, r=.02) * .25
take = place(pan(take, 0), pan(paw('wood', .6), 0), 0)
save('jump-takeoff', verb(take, t60=.4, wet=.1), OUT, peak=-9)

# ---------- cat voice
def cat(f0pts, vowels, dur, amp=None, breath=.12, trill=0., v=1.):
    """a small mouth: f0 curve, moving formants [(frac, F1, F2, F3, open 0..1)], optional rolled-r trill (Hz)"""
    n = int(dur * SR)
    jit = 1 + .012 * lp(R.standard_normal(n), 30) * 8
    f0 = glide(n, f0pts) * jit
    src = osc(f0, 'saw') + breath * hp(noise(dur), 1500)
    fr = [glide(n, [(p[0], p[k]) for p in vowels]) for k in (1, 2, 3)]
    opn = glide(n, [(p[0], p[4]) for p in vowels])
    y = formants(src, [(fr[0], 160 + 0 * fr[0], 1.), (fr[1], 220 + 0 * fr[1], .7), (fr[2], 320 + 0 * fr[2], .35)])
    closed = lp(src, 900) * .35  # the "m": mouth shut, the sound comes through the nose
    y = y * opn + closed * (1 - opn)
    e = glide(n, amp or [(0, 0), (.08, .5), (.35, 1), (.75, .8), (1, 0)])
    if trill: e = e * (1 - .7 * (.5 + .5 * np.sin(2 * np.pi * trill * np.arange(n) / SR)))
    return y * e * v
VI, VA, VU, VM = (650, 2900, 4300), (1250, 2100, 4000), (750, 1350, 3700), (450, 1600, 3600)
def vw(fr, f, o): return (fr, f[0], f[1], f[2], o)
seed(140)
save('meow-hello', verb(cat([(0, 560), (.3, 820), (.6, 760), (1, 520)], [vw(0, VM, 0), vw(.15, VI, .7), vw(.45, VA, 1), vw(.8, VU, .9), vw(1, VU, .4)], .75), t60=.5, wet=.14), OUT, peak=-4)
seed(141)
save('meow-question', verb(cat([(0, 520), (.4, 620), (.8, 900), (1, 960)], [vw(0, VM, 0), vw(.2, VI, .8), vw(.6, VA, 1), vw(1, VI, .8)], .6, amp=[(0, 0), (.1, .6), (.5, .9), (.9, 1), (1, 0)]), t60=.5, wet=.14), OUT, peak=-4)
seed(142)
save('meow-plead', verb(cat([(0, 640), (.2, 900), (.45, 840), (.7, 760), (1, 480)], [vw(0, VM, 0), vw(.12, VI, .8), vw(.4, VA, 1), vw(.75, VA, .9), vw(1, VU, .3)], 1.3, breath=.18), t60=.5, wet=.14), OUT, peak=-4)
seed(143)
save('meow-tiny', verb(cat([(0, 900), (.4, 1150), (1, 850)], [vw(0, VI, .5), vw(.5, VA, 1), vw(1, VU, .5)], .32), t60=.4, wet=.12), OUT, peak=-5)
seed(144)
save('cat-mrrp', verb(cat([(0, 420), (.5, 520), (1, 700)], [vw(0, VM, .1), vw(.6, VU, .5), vw(1, VI, .7)], .32, trill=28, breath=.06), t60=.4, wet=.12), OUT, peak=-5)
seed(145)
n = int(1.0 * SR)
hs = bp(noise(1.0), 2500, 9000) * glide(n, [(0, 0), (.04, 1), (.6, .8), (1, 0)])
spit = bp(noise(.06), 1500, 6000) * env(int(.06 * SR), a=.001, d=.05, s=0, r=.005) * 2
hs[:len(spit)] += spit
save('cat-hiss', verb(hs, t60=.4, wet=.1), OUT, peak=-5)
# purr: about 26 rumbles a second, out-breath stronger than in-breath, as a seamless loop
seed(146)
def purr_phase(dur, rate, strength):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = (t * rate) % 1
    pulses = np.exp(-ph / .18) * (1 + .15 * R.standard_normal(n).cumsum() / np.sqrt(np.arange(1, n + 1)))
    body = lp(noise(dur), 300) * pulses * 1.4 + .4 * np.sin(2 * np.pi * rate * t) * pulses
    return body * glide(n, [(0, 0), (.15, 1), (.85, 1), (1, 0)]) * strength
pr = silence(4.6)
for k in range(2):
    pr = place(pr, pan(purr_phase(1.25, 25.5, 1.0), 0), k * 2.3)
    pr = place(pr, pan(purr_phase(.95, 27.0, .6), 0), k * 2.3 + 1.3)
pr = np.stack([lp(pr[0], 900), lp(pr[1], 900)])[:, :int(4.6 * SR)]
save('purr-loop', loopify(pr, .1), OUT, peak=-6, loop=True)

# ---------- doors
def creak(dur, f0a=90, f0b=160, res=(700, 1400, 2300)):
    """stick-slip: a jittery pulse train through the wood's resonances"""
    n = int(dur * SR); f0 = glide(n, [(0, f0a), (.5, f0b), (1, f0a * 1.2)]) * (1 + .25 * lp(R.standard_normal(n), 20) * 6)
    ph = np.cumsum(f0) / SR; pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float) * (.5 + R.random(n))
    y = sum(bp(pulses, f * .9, f * 1.1) * (1 / (i + 1)) for i, f in enumerate(res)) * 8
    return y * env(n, a=.05, d=.1, s=.8, r=.15, hold=dur - .3)
def thud(depth=1., f=(85, 130, 210)):
    x = modal(.6, [(f[0], .18, 1), (f[1], .12, .6), (f[2], .08, .35)])
    x += lp(noise(.6), 500) * expdec(int(.6 * SR), .03) * .8
    return x * depth
def latch(): return modal(.2, [(2600, .025, 1), (4100, .018, .6), (6100, .012, .3)], strike=10000) * .5
seed(150)
d = silence(2.0)
d = place(d, pan(creak(.7), -.2), 0)
d = place(d, pan(thud(), 0), .72)
d = place(d, pan(latch(), .15), .74)
d = place(d, pan(modal(.3, [(3300, .05, .3), (5200, .03, .2)]) * .3, .2), .8)  # the handle rattles
save('door-apartment-close', verb(d, t60=.6, wet=.16, damp=4500), OUT, peak=-3)
seed(151)
d = silence(1.4)
d = place(d, pan(latch(), .15), 0)
d = place(d, pan(creak(1.0, 70, 140) * .8, -.15), .1)
save('door-apartment-open', verb(d, t60=.6, wet=.16), OUT, peak=-4)
def closer(dur):
    n = int(dur * SR)
    return bp(pink(dur), 400, 2200) * glide(n, [(0, 0), (.1, .5), (.8, .35), (1, 0)]) * .4
seed(152)
d = silence(3.2)
d = place(d, pan(closer(1.2), .1), 0)
d = place(d, pan(thud(1.3, (62, 96, 150)), 0), 1.15)
d = place(d, pan(latch(), .1), 1.17)
save('door-lobby-close', verb(d, t60=1.8, wet=.3, damp=3500), OUT, peak=-3)
seed(153)  # the slow swing Pépin has to beat: about 3 seconds of closer before the thud
d = silence(5)
d = place(d, pan(closer(3.0), .1), 0)
d = place(d, pan(creak(2.6, 50, 70, (500, 1100, 1900)) * .25, -.1), .2)
d = place(d, pan(thud(1.3, (62, 96, 150)), 0), 2.95)
d = place(d, pan(latch(), .1), 2.97)
save('door-lobby-closing-slow', verb(d, t60=1.8, wet=.3, damp=3500), OUT, peak=-3)

# ---------- the bus
def engine(dur, rpm_pts, load=1.):
    """a diesel: one bump per cylinder firing (rpm curve in firings per second), with an uneven, rattly body"""
    n = int(dur * SR); f = glide(n, rpm_pts)
    ph = np.cumsum(f) / SR; fire = (np.diff(np.floor(ph), prepend=0) > 0).astype(float) * (.7 + .6 * R.random(n))
    kern = lp(noise(.03), 700) * expdec(int(.03 * SR), .006)
    body = fftconvolve(fire, kern)[:n] * 3
    hum = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3, 4)) * .25
    rattle = bp(noise(dur), 1500, 4000) * (.02 + .03 * load) * (1 + np.sin(2 * np.pi * np.cumsum(f) / SR))
    return lp(body + hum, 1800) * (.7 + .3 * load) + rattle
seed(160)
idle = engine(6.3, [(0, 30), (1, 30)], .3)
idle = np.stack([idle, np.roll(idle, 900)])
save('bus-idle-loop', loopify(idle, .3), OUT, peak=-6, loop=True)
def air(dur, lo=1500, hi=8000, shape=((0, 0), (.03, 1), (.4, .5), (1, 0))):
    return bp(noise(dur), lo, hi) * glide(int(dur * SR), list(shape))
seed(161)
pa = silence(5)
pa = place(pa, pan(air(.6) * .5, .3), 0)
pa = place(pa, pan(engine(4.6, [(0, 30), (.35, 52), (.45, 40), (.8, 60), (1, 64)], 1.) * glide(int(4.6 * SR), [(0, .6), (.2, 1), (1, .7)]), 0), .2)
save('bus-pull-away', pa, OUT, peak=-4)
seed(162)
bs = silence(4)
n = int(3.0 * SR); tq = np.arange(n) / SR
eng = engine(3.0, [(0, 55), (1, 30)], .6) * glide(n, [(0, 1), (1, .5)])
squeal = np.sin(2 * np.pi * np.cumsum(2900 + 40 * np.sin(2 * np.pi * 6 * tq)) / SR) * glide(n, [(0, 0), (.45, 0), (.6, .12), (.85, .1), (.92, 0), (1, 0)])
bs = place(bs, pan(eng + squeal, 0), 0)
bs = place(bs, pan(air(.8, shape=((0, 0), (.02, 1), (.3, .6), (1, 0))) * .55, .25), 2.9)
save('bus-brake-stop', bs, OUT, peak=-4)
seed(163)
do = silence(1.6)
do = place(do, pan(air(.7, 1200, 7000) * .7, .3), 0)
do = place(do, pan(thud(.5, (110, 180, 290)), .3), .55)
do = place(do, pan(modal(.4, [(1900, .06, .4), (3100, .04, .3)]) * .3, .35), .58)
save('bus-doors-open', verb(do, t60=.4, wet=.1), OUT, peak=-4)
seed(164)
dc = silence(1.6)
dc = place(dc, pan(air(.45, 1200, 7000, ((0, 0), (.05, 1), (1, 0))) * .6, .3), 0)
dc = place(dc, pan(thud(.6, (110, 180, 290)), .3), .42)
dc = place(dc, pan(modal(.3, [(2300, .05, .4)]) * .3, .35), .44)
save('bus-doors-close', verb(dc, t60=.4, wet=.1), OUT, peak=-4)
seed(165)
ding = modal(1.4, [(1318, .6, 1), (2637, .35, .4), (3160, .25, .3), (3954, .2, .15)])
dong = modal(1.6, [(1046, .7, 1), (2093, .4, .4), (2510, .3, .3), (3140, .2, .15)])
bell = place(pan(ding, 0), pan(dong, 0), .32)
save('bus-stop-bell', verb(bell, t60=.6, wet=.12), OUT, peak=-5)

# ---------- French voices (espeak-ng), always a little distant
def say(text, voice='fr+m3', speed=160, pitch=50, amp=1.):
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'v.wav')
        subprocess.run(['espeak-ng', '-v', voice, '-s', str(speed), '-p', str(pitch), '-g', '2', '-w', w, text], check=True)
        sr, x = wavfile.read(w)
    x = x.astype(float) / 32768
    x = resample_poly(x, SR, sr)
    return bp(x, 160, 4200) * amp
VOX_M = ['fr+male1', 'fr+male2', 'fr+male3', 'fr+klatt2', 'fr+Michel', 'fr+Gustave', 'fr+Denis']
VOX_F = ['fr+female1', 'fr+female2', 'fr+female3', 'fr+klatt4', 'fr+Annie', 'fr+Alicia', 'fr+Linda']
CHAT = ["Tu as vu le temps ce matin ?", "Oui, il pleut encore, comme d'habitude.", "On prend un café après ?",
        "Le métro était bondé, c'était l'enfer.", "Je descends au prochain, je crois.", "Mais non, c'est pas possible.",
        "Elle m'a dit qu'elle viendrait vers huit heures.", "Bon, on verra bien.", "Tu connais la boulangerie au coin ?",
        "Il a encore oublié ses clés.", "C'est vrai ? Je ne savais pas.", "Allez, à demain.", "Oh là là, quelle journée.",
        "Il faut que je rappelle ma mère.", "Les croissants étaient délicieux.", "Ça fait combien de temps ?"]
def crowd(dur, voices, dist_lp=1800, wet=.4, t60=1.2, seed_=0):
    seed(seed_); y = silence(dur + 3)
    for k in range(voices):
        t = R.uniform(-1, dur - 1)
        while t < dur:
            fem = R.random() < .5
            v = say(R.choice(CHAT), R.choice(VOX_F if fem else VOX_M), int(R.uniform(140, 175)), int(R.uniform(30, 70)))
            v = lp(v, dist_lp) * R.uniform(.25, .6)
            y = place(y, pan(v, R.uniform(-.8, .8)), max(0, t))
            t += len(v) / SR + R.uniform(.4, 2.5)
    y = y[:, :int((dur + .5) * SR)]
    room = np.stack([lp(pink(dur + .5), 500), lp(pink(dur + .5), 500)]) * .04
    return verb(y + room, t60=t60, wet=wet, damp=2500)[:, :int((dur + .5) * SR)]
save('french-murmur-crowd-loop', loopify(crowd(16, 7, seed_=170), .5), OUT, peak=-8, loop=True)
save('french-murmur-lobby-loop', loopify(crowd(16, 2, dist_lp=1400, wet=.55, t60=2.0, seed_=171), .5), OUT, peak=-10, loop=True)
LINES = [('oh-un-chat', "Oh ! Un chat !", 'fr+female2', 170, 70), ('mais-quest-ce-que', "Mais qu'est-ce que c'est que ça ?", 'fr+male3', 165, 45),
         ('pepin', "Pépin ?!", 'fr+female3', 150, 62), ('attrapez-le', "Attrapez-le !", 'fr+male2', 175, 50),
         ('minou-minou', "Minou, minou, minou...", 'fr+female1', 140, 72), ('oh-la-la', "Oh là là...", 'fr+male1', 140, 40),
         ('bonjour', "Bonjour !", 'fr+female2', 160, 60), ('pardon', "Pardon, excusez-moi.", 'fr+male3', 160, 48),
         ('trop-mignon', "Il est trop mignon !", 'fr+female3', 165, 68), ('cest-le-chat-de-qui', "C'est le chat de qui ?", 'fr+male2', 160, 50),
         ('souriez', "Ne bouge plus... souriez !", 'fr+male1', 150, 55)]
for i, (nm, text, vx, sp, pt) in enumerate(LINES):
    seed(180 + i); save(f'voice-{nm}', verb(say(text, vx, sp, pt), t60=.7, wet=.18, damp=4000), OUT, peak=-4)
seed(195)  # the bus's announcement, through a small speaker
ann = say("Prochain arrêt : Opéra.", 'fr+female1', 150, 55)
ann = np.tanh(bp(ann, 450, 3200) * 3) * .5
chime = place(pan(modal(1.0, [(1568, .4, 1), (3136, .2, .3)]), 0), pan(modal(1.0, [(1318, .4, 1), (2637, .2, .3)]), 0), .25)
save('bus-announcement', verb(place(chime * .5, pan(ann, 0), .7), t60=.8, wet=.2, damp=3000), OUT, peak=-4)
