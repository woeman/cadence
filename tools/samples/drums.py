"""Rebuild the Studio, Room and Lo-fi kits (st_*, rm_*, lf_*) from Virtuosity Drums
(github.com/sfzinstruments/virtuosity_drums, CC0) as deep-sampled drums: velocity layers and round robins,
the Studio and Room kits in stereo, mixed from the close mics, overheads and room mics.

python3 tools/samples/drums.py   ->  s/dr/<id>_<layer>_<take>.mp3, and prints the DR options to paste into sounds.js
"""
import os, re, glob, json, numpy as np
from common import LIBS, ROOT, load, trim, write_mp3, ref_rms, place, punch, SR

VD = os.path.join(LIBS, 'virtuosity_drums', 'Samples')
# id suffix -> (piece folder, articulation, layer velocities, takes per layer, longest seconds)
PIECES = {
    'kick':   ('kick',  'kick_snon',        [0, 60, 90, 112],      3, 1.4),
    'snare':  ('snare', 'snare_center',     [0, 48, 76, 100, 118], 3, 1.6),
    'rim':    ('snare', 'snare_rimshot',    [0, 70, 105],          3, 1.6),
    'xstick': ('snare', 'snare_crossstick', [0, 60, 100],          3, 0.9),
    'chh':    ('hh',    'hh_closed',        [0, 60, 88, 110],      4, 0.8),
    'ohh':    ('hh',    'hh_open',          [0, 70, 105],          3, 2.6),
    'pedal':  ('hh',    'hh_pedal',         [0, 70, 105],          3, 0.8),
    'ride':   ('ride',  'ride_ride',        [0, 70, 105],          3, 3.5),
    'bell':   ('ride',  'ride_bell',        [0, 70, 105],          3, 3.5),
    'crash':  ('crash', 'crash_crash',      [0, 70, 105],          3, 4.5),
    'tomhi':  ('htom',  'htom_center',      [0, 70, 105],          3, 2.2),
    'tomlo':  ('ltom',  'ltom_center',      [0, 70, 105],          3, 2.6),
}
# kit prefix -> mic gains; mono mics are panned (audience view, as the app's DPAN), stereo mics widened
KITS = {
    'st': {'kickmic': 1.0, 'snaremic': 1.0, 'oh': 1.6},
    'rm': {'kickmic': 0.45, 'snaremic': 0.45, 'oh': 1.0, 'room': 1.8},
    'lf': {'lofi': 1.0},
}
PAN = {'snaremic': 0.06}
# how much wider than recorded each stereo mic is spread (the overheads are a little narrow; the room is wide already)
WIDTH = {'oh': 1.25, 'room': 1.0, 'mid': 1.0}

def takes(mic, folder, art):
    """Return the takes as [[take, ...] per recorded layer] for one mic, soft to hard."""
    fs = glob.glob(os.path.join(VD, mic, folder, '%s_%s_vl*.flac' % (mic, art)))
    by = {}
    for f in fs:
        m = re.search(r'_vl(\d+)(?:_rr(\d+))?\.flac$', f)
        by.setdefault(int(m.group(1)), {})[int(m.group(2) or 0)] = f
    return [[by[v][r] for r in sorted(by[v])] for v in sorted(by)]

def pick(groups, L, R):
    """Choose L layers of R takes. Sampled as vl/rr: spread layers over the recorded ones.
    Sampled as one long run of takes by loudness: cut the run into L parts and take R from the middle of each."""
    if all(len(g) > 1 for g in groups):
        idx = np.round(np.linspace(0, len(groups) - 1, L)).astype(int)
        return [[(i, r) for r in range(min(R, len(groups[i])))] for i in idx]
    n = len(groups)
    out = []
    for k in range(L):
        a, b = n * k // L, n * (k + 1) // L
        mid = (a + b) // 2
        sel = sorted(range(a, b), key=lambda i: abs(i - mid))[:R]
        out.append([(i, 0) for i in sorted(sel)])
    return out

def mixed(kit, folder, art, sel):
    mics = KITS[kit]
    out = None
    for mic, g in mics.items():
        grp = takes(mic, folder, art)
        i, r = sel
        d = load(grp[i][r])
        if d.shape[1] == 1:
            th = (PAN.get(mic, 0.0) + 1) * np.pi / 4
            d = d if kit == 'lf' else np.concatenate([d * np.cos(th), d * np.sin(th)], axis=1)
        else:
            m, s = d.mean(1, keepdims=True), (d[:, :1] - d[:, 1:]) / 2
            s = s * WIDTH.get(mic, 1.0)
            d = np.concatenate([m + s, m - s], axis=1)
        d = d * g
        if out is None:
            out = d
        else:
            n = max(len(out), len(d))
            out = np.pad(out, ((0, n - len(out)), (0, 0))) + np.pad(d, ((0, n - len(d)), (0, 0)))
    return out

def main():
    opts = {}
    for kit in KITS:
        for key, (folder, art, vels, R, maxlen) in PIECES.items():
            did = '%s_%s' % (kit, key)
            first = list(KITS[kit])[0]
            sel = pick(takes(first, folder, art), len(vels), R)
            layers = [[trim(mixed(kit, folder, art, s), maxlen=maxlen, floor_db=-60, fade=0.04) for s in L] for L in sel]
            ref = ref_rms('s/dr/%s.mp3' % did, punch)
            # the layer that velocity 100 lands in matches the old one-shot, so songs keep their balance
            refl = max(i for i, v in enumerate(vels) if v <= 100)
            layers = place(layers, ref, refl, squash=0.35, measure=punch)
            # one scale for the whole drum keeps the peaks under full scale; the app's drum gain makes up the rest
            pk = max(float(np.abs(t).max()) for L in layers for t in L)
            boost = max(1.0, pk / 0.98)
            layers = [[t / boost for t in L] for L in layers]
            for l, L in enumerate(layers):
                for r, t in enumerate(L):
                    write_mp3(t, os.path.join(ROOT, 's', 'dr', '%s_%d_%d.mp3' % (did, l + 1, r + 1)), kbps=112)
            o = {'v': vels, 'rr': len(sel[0]), 'boost': round(boost, 3)}
            if kit != 'lf':
                o['st'] = 1
            opts[did] = o
            print(did, o, flush=True)
    json.dump(opts, open('/tmp/drum_opts.json', 'w'))

if __name__ == '__main__':
    main()
