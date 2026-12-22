"""Build the upgraded Cadence sets from free libraries cloned under $LIBS (default /tmp/libs).

python3 tools/samples/upgrade.py [set ...]
Writes s/<set>/<midi>_<layer>_<take>.mp3 and /tmp/upgrade_opts.json with notes, cents and set options.
Each library's own licence file was read before it was used; see CREDITS.md.
"""
import os, re, sys, glob, json, shutil, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from common import LIBS, ROOT, load, mono, onset, write_mp3, ref_rms, yin_cents, SR

PC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}

def midi_name(name, shift=0):
    m = re.match(r'^([A-Ga-g])([#sb]?)(-?\d)$', name)
    if not m:
        return None
    p = PC[m.group(1).lower()] + {'#': 1, 's': 1, 'b': -1, '': 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + p + shift

def midi_sci(name):
    """C4 = 60. Accepts Fs3, A#2, Bb1."""
    m = re.match(r'^([A-Ga-g])([#sb]?)(-?\d)$', name)
    if not m:
        return None
    p = PC[m.group(1).lower()] + {'#': 1, 's': 1, 'b': -1, '': 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + p

def fade_edges(d, fade_in=0.004, fade_out=0.06):
    d = d.copy()
    n_in = min(int(fade_in * SR), len(d) // 4)
    n_out = min(int(fade_out * SR), len(d) // 3)
    if n_in > 1:
        d[:n_in] *= np.linspace(0, 1, n_in, dtype='float32')[:, None]
    if n_out > 1:
        d[-n_out:] *= np.linspace(1, 0, n_out, dtype='float32')[:, None] ** 2
    return d

def cut(d, maxlen, fade_out=0.08):
    d = d[onset(d):]
    end = min(len(d), int(maxlen * SR))
    # stop at the natural end if the tail has already died
    env = np.abs(mono(d[:end]))
    if len(env):
        pk = env.max() + 1e-12
        loud = np.nonzero(env > pk * 10 ** (-58 / 20))[0]
        if len(loud):
            end = min(end, int(loud[-1] + 0.04 * SR))
    d = d[:max(end, int(0.05 * SR))]
    return fade_edges(d, fade_out=fade_out)

def bake_loop(d, start=0.85, hold=3.4, xfade=0.09):
    """Keep the attack, then a crossfaded loop so a held note does not die or click."""
    a = int(start * SR)
    b = int((start + hold) * SR)
    xf = int(xfade * SR)
    if len(d) < b + xf or b - a < int(0.45 * SR):
        return cut(d, start + hold + 0.4, fade_out=0.12), None
    head = d[a:a + xf]
    out = d[:b].copy()
    w = np.linspace(0, 1, xf, dtype='float32')[:, None]
    out[b - xf:b] = out[b - xf:b] * (1 - w) + head * w
    return fade_edges(out, fade_out=0.0), [round(a / SR, 4), round(b / SR, 4)]

def stereo(d):
    if d.shape[1] == 1:
        return np.repeat(d, 2, axis=1)
    return d[:, :2]

def collect(pattern, rx, shift=0, sci=False):
    out = {}
    for f in sorted(glob.glob(os.path.join(LIBS, pattern))):
        m = re.search(rx, os.path.basename(f))
        if not m:
            continue
        g = m.groupdict()
        n = midi_sci(g['note']) if sci else midi_name(g['note'], 0)
        if n is None:
            continue
        n += shift
        out.setdefault(n, {}).setdefault(g.get('layer') or '1', []).append(f)
    return out

def nearest_note(src, n):
    return min(src, key=lambda q: abs(q - n))

def takes_for(src, n, layer, order, rr):
    bag = src.get(n) or src[nearest_note(src, n)]
    files = sorted(bag.get(layer) or [])
    if not files:
        # borrow the nearest recorded layer
        have = [k for k in order if bag.get(k)]
        if not have:
            have = list(bag)
        layer = min(have, key=lambda k: abs(order.index(k) - order.index(layer)) if k in order and layer in order else 9)
        files = sorted(bag[layer])
    files = files[:rr]
    while len(files) < rr:
        files.append(files[len(files) % max(1, len(files))])
    return files

def thin(notes, every):
    if not notes:
        return notes
    kept = [notes[0]]
    for n in notes[1:]:
        if n - kept[-1] >= every:
            kept.append(n)
    if notes[-1] not in kept:
        kept.append(notes[-1])
    return kept

def render_take(path, sp):
    d = load(path)
    if sp.get('loop'):
        d, lp = bake_loop(d, start=sp.get('loop_at', 0.9), hold=sp.get('hold', 3.2))
        return d, lp
    return cut(d, sp['maxlen'], fade_out=sp.get('fade', 0.1)), None

def build_from_files(name, src, order, sp):
    notes = thin(sorted(src), sp.get('every', 3))
    rr = sp.get('rr', 1)
    ref_rel = sp.get('ref')
    ref = None
    if ref_rel:
        try:
            ref = ref_rms(ref_rel)
        except Exception as e:
            print('  no reference', ref_rel, e)
    folder = os.path.join(ROOT, 's', name)
    if os.path.isdir(folder):
        shutil.rmtree(folder)
    os.makedirs(folder)
    cents, loops = {}, []
    built = {}
    for n in notes:
        layers = []
        for layer in order:
            takes = []
            for f in takes_for(src, n, layer, order, rr):
                d, lp = render_take(f, sp)
                if lp:
                    loops.append(lp)
                takes.append(d)
            layers.append(takes)
        built[n] = layers
        mid = layers[len(layers) // 2][0]
        seen = yin_cents(mono(mid), n)
        c = int(round(seen)) if seen is not None and abs(seen) <= 40 else 0
        if c and abs(c) >= 3:
            cents[n] = c
    # one gain for the set, from the middle layer of the note nearest C4, matched to the old sound
    rn = min(notes, key=lambda q: abs(q - 60))
    mid_layer = built[rn][len(order) // 2]
    nat = np.mean([np.sqrt(np.mean(mono(t)[:SR // 2] ** 2)) for t in mid_layer])
    g_all = (ref / nat) if ref and nat > 0 else 1.0
    # keep peaks safe
    peak = max(np.abs(t).max() for layers in built.values() for L in layers for t in L) * g_all
    if peak > 0.98:
        g_all *= 0.98 / peak
    squash = sp.get('squash', 0.45)
    for n in notes:
        layers = built[n]
        nl = [np.mean([np.sqrt(np.mean(mono(t)[:SR // 2] ** 2)) for t in L]) + 1e-9 for L in layers]
        base = nl[len(nl) // 2]
        for l, L in enumerate(layers):
            target = base * (nl[l] / base) ** squash
            for r, t in enumerate(L):
                tr = np.sqrt(np.mean(mono(t)[:SR // 2] ** 2)) + 1e-9
                write_mp3(t * (target / tr) * g_all, os.path.join(folder, '%d_%d_%d.mp3' % (n, l + 1, r + 1)), kbps=sp.get('kbps', 96))
    v = sp.get('v') or {1: [0], 2: [0, 80], 3: [0, 64, 100], 4: [0, 48, 80, 108]}[len(order)]
    opt = {'v': v}
    if rr > 1:
        opt['rr'] = rr
    if loops:
        # one loop window for the set: the median of the baked windows
        a = float(np.median([p[0] for p in loops]))
        b = float(np.median([p[1] for p in loops]))
        opt['lp'] = [round(a, 3), round(b, 3)]
    size = sum(os.path.getsize(os.path.join(folder, f)) for f in os.listdir(folder))
    print('%s notes %s layers %d takes %d %.2f MB loop %s' % (name, notes, len(order), rr, size / 1e6, opt.get('lp')), flush=True)
    if size > 4_000_000:
        print('  OVER 4 MB', name, flush=True)
    return {'notes': notes, 'cents': cents, 'opt': opt, 'bytes': size}

def guitar_clean():
    return collect('electric-guitar-FSBS-clean/samples/bridge/*.flac',
                   r'^(?P<note>[A-G]#?\d)_s\d_(?P<layer>soft_)?\d+\.flac$', sci=True)

def guitar_dist():
    return collect('electric-guitar-FSBS-dist1/samples/bridge/*.flac',
                   r'^(?P<note>[A-G]#?\d)_s\d_(?P<layer>soft_)?\d+\.flac$', sci=True)

def relabel_soft(src):
    """FreePats marks the quiet take with soft_ and the louder take with no layer word."""
    out = {}
    for n, layers in src.items():
        out[n] = {}
        for k, files in layers.items():
            out[n]['soft' if k == 'soft_' else 'hard'] = files
    return out

def shiny(kind):
    # electric files end _2, acoustic _1. Note names are scientific-ish (e2 = E2) — checked by pitch.
    tag = '2' if kind == 'electric' else '1'
    return collect('karoryfer.shinyguitar/Samples/%s/*_vl*_rr*_%s.wav' % (kind, tag),
                   r'^(?P<note>[a-g]b?\d)_vl(?P<layer>\d)_rr\d_%s\.wav$' % tag)

def fashion():
    return collect('karoryfer.fashionbass/notes/*.wav', r'^(?P<note>[a-g]b?\d)_(?P<layer>pp|p|mf|f|ff)_rr\d\.wav$')

def swag():
    return collect('karoryfer.swagbass/notes/*.wav', r'^(?P<note>[a-g]b?\d)_(?P<layer>p|f|fff)_rr\d\.wav$', shift=-12)

def bear():
    # The vl files are half-second attacks. The looped files are the sustained notes, soft and loud.
    # Names sit an octave below the pitch that sounds.
    return collect('karoryfer.bear-sax/Samples/*_looped_*.wav', r'^(?P<note>[a-g]b?\d)_looped_(?P<layer>[pf])\.wav$', shift=12)

def cello():
    # File names sit an octave below the pitch that sounds. d and g are the two recorded takes.
    return collect('karoryfer-bigcat.cello/Samples/sus/*.wav', r'^(?P<note>[A-G]b?\d)_(?P<layer>p|mp|mf|f)_[dg]\.wav$', shift=12, sci=True)

def nylon():
    src = {}
    for f in sorted(glob.glob(os.path.join(LIBS, 'spanish-classical-guitar/samples/*.flac'))):
        n = midi_sci(os.path.basename(f)[:-5])
        if n is not None:
            src.setdefault(n, {}).setdefault('1', []).append(f)
    return src

def choir(vowel):
    """One section sample per note: the voice that owns that register, mixed with its neighbour where they overlap."""
    voices = {
        'B': collect('epic-choir/samples/B/B_%s_*.wav' % vowel, r'^B_%s_(?P<layer>p|mf|f)_(?P<note>[A-G]s?\d)\.wav$' % vowel, sci=True),
        'T': collect('epic-choir/samples/T/T_%s_*.wav' % vowel, r'^T_%s_(?P<layer>p|mf|f)_(?P<note>[A-G]s?\d)\.wav$' % vowel, sci=True),
        'A': collect('epic-choir/samples/A/A_%s_*.wav' % vowel, r'^A_%s_(?P<layer>p|mf|f)_(?P<note>[A-G]s?\d)\.wav$' % vowel, sci=True),
        'S': collect('epic-choir/samples/S/S_%s_*.wav' % vowel, r'^S_%s_(?P<layer>p|mf|f)_(?P<note>[A-G]s?\d)\.wav$' % vowel, sci=True),
    }
    # Fs3 style: the regex uses [A-G]s? which matches Fs but the file is Fs3. midi_sci needs the s form. Good.
    notes = sorted(set().union(*[set(v) for v in voices.values()]))
    # materialise mixes as temporary wavs? build_from_files expects paths. Write mixes to /tmp/choir-mix.
    out_dir = '/tmp/choir-mix-' + vowel
    os.makedirs(out_dir, exist_ok=True)
    mixed = {}
    for n in notes:
        mixed[n] = {}
        for layer in ('p', 'mf', 'f'):
            parts = []
            for voice, src in voices.items():
                if n in src and layer in src[n]:
                    parts.append(stereo(load(src[n][layer][0])))
                elif n in src:
                    # nearest layer of this voice
                    ks = list(src[n])
                    parts.append(stereo(load(src[n][ks[0]][0])))
            if not parts:
                continue
            m = min(len(p) for p in parts)
            acc = np.zeros((m, 2), dtype='float32')
            for p in parts:
                acc += p[:m]
            acc /= max(1, len(parts)) ** 0.5
            path = os.path.join(out_dir, '%d_%s.wav' % (n, layer))
            import soundfile as sf
            sf.write(path, acc, SR)
            mixed[n][layer] = [path]
    return mixed

def vsco_brass():
    """Section made from the VSCO trumpet, horn and trombone, summed where their ranges overlap."""
    trumpet = collect('VSCO-2-CE/Brass/Trumpet/sus/*.wav', r'_sus_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12)
    horn = collect('VSCO-2-CE/Brass/F Horn/sus/*.wav', r'_sus_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12)
    bone = collect('VSCO-2-CE/Brass/Tenor Trombone/sus/*.wav', r'_sus_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12)
    # trumpet layers are 1 and 3; horn and trombone have 1, 2, 3. Map section layers soft/mid/loud.
    want = list(range(40, 85, 3))
    out_dir = '/tmp/brass-mix'
    os.makedirs(out_dir, exist_ok=True)
    mixed = {}
    layer_map = [('1', '1', '1'), ('2', '2', '3'), ('3', '3', '3')]
    import soundfile as sf
    for n in want:
        mixed[n] = {}
        for li, (tb, hn, tp) in enumerate(layer_map, 1):
            parts = []
            for src, key, lo, hi, gain in (
                (bone, tb, 34, 64, 0.9),
                (horn, hn, 41, 72, 0.75),
                (trumpet, tp, 52, 86, 0.8),
            ):
                if not src:
                    continue
                nn = nearest_note(src, n)
                if abs(nn - n) > 4 or not (lo - 2 <= n <= hi + 2):
                    continue
                files = src[nn].get(key) or src[nn][sorted(src[nn])[-1 if li > 1 else 0]]
                d = stereo(load(files[0]))
                # retune the borrowed note onto n
                if nn != n:
                    rate = 2 ** ((n - nn) / 12)  # playback faster to raise pitch; resample shorter
                    idx = np.arange(0, len(d) - 1, rate)
                    i0 = np.floor(idx).astype(int)
                    frac = (idx - i0)[:, None]
                    d = d[i0] * (1 - frac) + d[np.minimum(i0 + 1, len(d) - 1)] * frac
                parts.append(d * gain)
            if not parts:
                continue
            m = min(len(p) for p in parts)
            acc = np.zeros((m, 2), dtype='float32')
            for p in parts:
                acc += p[:m].astype('float32')
            path = os.path.join(out_dir, '%d_%d.wav' % (n, li))
            sf.write(path, acc, SR)
            mixed[n][str(li)] = [path]
    return mixed

def spic():
    """Fast strings from the VSCO section spiccato, cello low, viola middle, violin high."""
    secs = [
        (collect('VSCO-2-CE/Strings/Cello Section/spic/*.wav', r'spic_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12), 0, 50),
        (collect('VSCO-2-CE/Strings/Viola Section/spic/*.wav', r'_spic_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12), 48, 62),
        (collect('VSCO-2-CE/Strings/Violin Section/Spic/*.wav', r'_Spic_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12), 55, 96),
    ]
    out = {}
    for src, lo, hi in secs:
        for n, layers in src.items():
            if lo <= n <= hi and n not in out:
                ks = sorted(layers)
                out[n] = {'1': layers[ks[0]], '2': layers[ks[-1]]}
    return out

def solo_violin():
    # Solo violin names match the pitch that sounds.
    return collect('VSCO-2-CE/Strings/Solo Violin/Arco Vib/*.wav', r'_ArcoVib_(?P<note>[A-G]#?\d)_(?P<layer>[pf])\.wav$', shift=0)

def contrabass():
    return collect('VSCO-2-CE/Strings/Solo Contrabass/SusVib/*.wav', r'_SusVib_(?P<note>[A-G]#?\d)_v(?P<layer>\d)', shift=12)

def accordion():
    src = {}
    for f in sorted(glob.glob(os.path.join(LIBS, 'button-accordion-HN/*.flac'))):
        m = re.search(r'([A-G]#?\d)\.flac$', os.path.basename(f))
        if not m:
            continue
        n = midi_sci(m.group(1)) - 12
        src.setdefault(n, {}).setdefault('1', []).append(f)
    return src

def pasta():
    return collect('karoryfer.pastabass/samples/tagliatelle/*.wav', r'^(?P<note>[a-g]b?\d)_vl(?P<layer>\d)_rr\d\.wav$', shift=-12)

def darkblack():
    return collect('karoryfer.black-and-blue-basses/Samples/darkblack/reg/*.wav',
                   r'^darkblack_(?P<note>[a-g]b?\d)_(?P<layer>p|mp|mf|f)_rr\d\.wav$', shift=-12)

SPECS = {
    'cleangtr': dict(src=lambda: relabel_soft(guitar_clean()), order=['soft', 'hard'], rr=2, every=3, maxlen=3.0, fade=0.12,
                     ref='s/cleangtr/52.mp3', kbps=88, v=[0, 84]),
    'distgtr': dict(src=lambda: relabel_soft(guitar_dist()), order=['soft', 'hard'], rr=2, every=3, maxlen=3.0, fade=0.1,
                    ref='s/distgtr/52.mp3', kbps=88, v=[0, 84]),
    'cleangtr2': dict(src=lambda: shiny('electric'), order=['1', '2', '4'], rr=2, every=3, maxlen=2.8, fade=0.1,
                      ref='s/cleangtr2/52.mp3', kbps=80),
    'fingerbass': dict(src=fashion, order=['pp', 'mf', 'ff'], rr=2, every=3, maxlen=2.6, fade=0.08,
                       ref='s/fingerbass/36.mp3', kbps=80),
    'steelgtr': dict(src=lambda: shiny('acoustic'), order=['1', '2', '4'], rr=2, every=3, maxlen=2.8, fade=0.12,
                     ref='s/steelgtr/52.mp3', kbps=80),
    'nylon': dict(src=nylon, order=['1'], rr=1, every=3, maxlen=2.6, fade=0.14, ref='s/nylon/52.mp3', kbps=80),
    'barigm': dict(src=bear, order=['p', 'f'], rr=1, every=3, loop=True, loop_at=0.6, hold=2.8,
                   ref='s/barigm/48.mp3', kbps=88, v=[0, 84]),
    'gmcello': dict(src=cello, order=['p', 'mf', 'f'], rr=2, every=3, loop=True, loop_at=0.8, hold=3.0,
                    ref='s/gmcello/48.mp3', kbps=88),
    'gmviolin': dict(src=solo_violin, order=['p', 'f'], rr=1, every=3, loop=True, loop_at=0.7, hold=3.0,
                     ref='s/gmviolin/67.mp3', kbps=96, v=[0, 80]),
    'contrabass': dict(src=contrabass, order=['1', '3'], rr=1, every=3, loop=True, loop_at=0.8, hold=3.0,
                       ref='s/contrabass/36.mp3', kbps=96, v=[0, 80]),
    'faststr': dict(src=spic, order=['1', '2'], rr=2, every=3, maxlen=1.6, fade=0.08, ref='s/faststr/60.mp3', kbps=96, v=[0, 80]),
    'brasssec': dict(src=vsco_brass, order=['1', '2', '3'], rr=1, every=3, loop=True, loop_at=0.55, hold=2.8,
                     ref='s/brasssec/52.mp3', kbps=96),
    'choiraah': dict(src=lambda: choir('ah'), order=['p', 'mf', 'f'], rr=1, every=3, loop=True, loop_at=1.0, hold=3.0,
                     ref='s/choiraah/52.mp3', kbps=96),
    'voiceooh': dict(src=lambda: choir('oo'), order=['p', 'mf', 'f'], rr=1, every=3, loop=True, loop_at=1.0, hold=3.0,
                     ref='s/voiceooh/52.mp3', kbps=96),
    'accordbtn': dict(src=accordion, order=['1'], rr=1, every=3, loop=True, loop_at=0.35, hold=1.5,
                      ref=None, kbps=80),
    'archtopmic': dict(src=lambda: shiny('acoustic'), order=['1', '2', '4'], rr=2, every=3, maxlen=2.8, fade=0.12,
                       ref=None, kbps=80),
    'bassvi': dict(src=pasta, order=['1', '2', '3'], rr=2, every=3, maxlen=2.8, fade=0.1, ref=None, kbps=80),
    'flatbass': dict(src=swag, order=['p', 'f', 'fff'], rr=2, every=3, maxlen=2.6, fade=0.08, ref=None, kbps=80),
    'darkbass': dict(src=darkblack, order=['p', 'mf', 'f'], rr=2, every=3, maxlen=2.6, fade=0.08, ref=None, kbps=80),
}

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SPECS)
    res = json.load(open('/tmp/upgrade_opts.json')) if os.path.exists('/tmp/upgrade_opts.json') else {}
    for n in names:
        print('building', n, flush=True)
        src = SPECS[n]['src']()
        print('  source notes', len(src), flush=True)
        res[n] = build_from_files(n, src, SPECS[n]['order'], SPECS[n])
        json.dump(res, open('/tmp/upgrade_opts.json', 'w'))
