// Checks tools/render.mjs, the command-line export for game soundtracks: a seamless loop is exactly one pass of the song long
// and joins end to start with no jump, stems line up with the mix, --sections and --once work, and a broken song is refused.
// Uses CHROME_PATH like the smoke test. Run with `node tests/render.mjs` (npm test runs it too).
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tool = fileURLToPath(new URL('../tools/render.mjs', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'cadence-render-test-'));
const failures = [];
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) failures.push(msg); };

// feel 0, because with feel on every pass is played a little differently on purpose, which would hide what this compares.
// 120 bpm 4/4: section A is 1 bar (2 s), B is 1 bar, played A B, so one pass is 4 s. A long pad note crosses the loop point.
const bar = (root, kick) => ({
  piano: [{ t: 0, d: 3.9, p: root, v: 80 }, { t: 0, d: 3.9, p: root + 4, v: 80 }, { t: 0, d: 3.9, p: root + 7, v: 80 }],
  bass: [{ t: 0, d: 1, p: root - 24, v: 100 }, { t: 2, d: 1, p: root - 17, v: 95 }],
  lead: [{ t: 3, d: 1, p: root + 12, v: 90 }],
});
const song = {
  title: 'Render test', bpm: 120, num: 4, den: 4, bars: 1, songPlay: true, feel: 0, rev: 0.4,
  lanes: { piano: { inst: 'piano', notes: [] }, bass: { inst: 'ebass', notes: [] }, lead: { inst: 'sax', notes: [] } },
  fx: { lead: { dly: 0.5, dt: 0.75, fb: 0.5 } },
  drumRows: ['st_kick', 'st_snare', 'st_chh'], hits: [],
  sec: [
    { id: 'A', name: 'One', bars: 1, notes: bar(60), hits: [0, 1, 2, 3].flatMap(b => [{ t: b, k: b % 2 ? 'st_snare' : 'st_kick', v: 100 }, { t: b + 0.5, k: 'st_chh', v: 70 }]) },
    { id: 'B', name: 'Two', bars: 1, notes: bar(65), hits: [0, 1, 2, 3].flatMap(b => [{ t: b, k: b % 2 ? 'st_snare' : 'st_kick', v: 100 }]) },
  ],
  order: ['A', 'B'],
};
const f = join(dir, 'render-test.json');
writeFileSync(f, JSON.stringify(song));
const run = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8', env: process.env });

function readWav(file) {
  const b = readFileSync(file), sr = b.readUInt32LE(24), n = b.readUInt32LE(40) / 6, a = new Float32Array(n * 2);
  for (let i = 0; i < n * 2; i++) a[i] = b.readIntLE(44 + i * 3, 3) / 8388607;
  return { a, sr, n };
}
const rms = a => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);

try {
  const r = run(f, '--out', dir, '--format', 'wav', '--lufs', 'off', '--stems');
  check(r.status === 0, 'renders a song with stems' + (r.status ? ': ' + r.stdout + r.stderr : ''));
  const mix = readWav(join(dir, 'render-test.wav')), meta = JSON.parse(readFileSync(join(dir, 'render-test.meta.json'), 'utf8'));
  check(Math.abs(mix.n - 4 * mix.sr) <= 1 && meta.frames === mix.n && meta.loop && meta.loop.endFrame === mix.n, `the loop is exactly one pass long (${mix.n} frames at ${mix.sr} Hz)`);
  check(rms(mix.a) > 0.02, 'the loop is not silent');
  // the join: render A B twice in a row (A,B,A,B) and the middle of that, where one pass runs into the next with nothing cut,
  // must be the same sound as the loop's end followed by its start
  const two = run(f, '--out', dir, '--format', 'wav', '--lufs', 'off', '--sections', 'twice:A,B,A,B');
  const y = two.status === 0 && readWav(join(dir, 'render-test-twice.wav')), w = Math.round(mix.sr * 0.25) * 2, mid = mix.n * 2;
  const close = (p, q) => { let e = 0, s = 0; for (let i = 0; i < p.length; i++) { e += (p[i] - q[i]) ** 2; s += q[i] ** 2; } return Math.sqrt(e / s); };
  const head = y && close(mix.a.subarray(0, w), y.a.subarray(mid, mid + w)), tail = y && close(mix.a.subarray(mix.a.length - w), y.a.subarray(mid - w, mid));
  check(y && head < 0.05 && tail < 0.05, `the end runs into the start exactly as one pass runs into the next (differences ${y ? (head * 100).toFixed(2) + '% and ' + (tail * 100).toFixed(2) + '%' : 'not rendered'})`);
  // the first 20 ms already hold the reverb and delay tail of the end of the song, so the loop doesn't start dead
  check(rms(mix.a.subarray(0, Math.round(mix.sr * 0.004) * 2)) > 1e-4, 'the loop starts with the tail of its own end, not silence');
  const stems = ['piano', 'bass', 'lead', 'drums'].map(k => join(dir, `render-test-${k}.wav`));
  check(stems.every(existsSync) && meta.stems.length === 4, 'writes a stem for each part');
  const sum = new Float32Array(mix.a.length);
  for (const s of stems) { const x = readWav(s).a; for (let i = 0; i < sum.length; i++) sum[i] += x[i]; }
  let dot = 0, aa = 0, bb = 0; for (let i = 0; i < sum.length; i++) { dot += sum[i] * mix.a[i]; aa += sum[i] * sum[i]; bb += mix.a[i] * mix.a[i]; }
  const corr = dot / Math.sqrt(aa * bb);
  check(corr > 0.95, `the stems line up with the mix (correlation ${corr.toFixed(3)})`);

  const s = run(f, '--out', dir, '--format', 'wav', '--lufs', 'off', '--sections', 'calm:B');
  const cut = existsSync(join(dir, 'render-test-calm.wav')) && readWav(join(dir, 'render-test-calm.wav'));
  check(s.status === 0 && cut && Math.abs(cut.n - 2 * cut.sr) <= 1, '--sections calm:B makes a 2 s loop of section B alone');

  const o = run(f, '--out', join(dir, 'once'), '--format', 'wav,mp3', '--lufs', 'off', '--once');
  const one = existsSync(join(dir, 'once', 'render-test.wav')) && readWav(join(dir, 'once', 'render-test.wav'));
  check(o.status === 0 && one && one.n > 4 * one.sr && one.n < 9 * one.sr && JSON.parse(readFileSync(join(dir, 'once', 'render-test.meta.json'))).loop === null,
    '--once plays the song once and lets it ring out');
  check(existsSync(join(dir, 'once', 'render-test.mp3')) && readFileSync(join(dir, 'once', 'render-test.mp3')).length > 10000, 'makes an MP3 too');
  const small = run(f, '--out', join(dir, 'small'), '--format', 'mp3', '--lufs', 'off', '--once', '--rate', '44100', '--kbps', '96');
  const big = readFileSync(join(dir, 'once', 'render-test.mp3')).length, sm = small.status === 0 && readFileSync(join(dir, 'small', 'render-test.mp3')).length;
  check(sm && sm < big * 0.5, `--kbps 96 makes a smaller MP3 (${sm} bytes against ${big})`);
  // the silence after the ring-out is cut off: the file ends where the sound fades, not seconds later
  const tailPeak = x => { let m = 0; for (let i = Math.max(0, x.a.length - Math.round(0.25 * x.sr) * 2); i < x.a.length; i++) m = Math.max(m, Math.abs(x.a[i])); return m; };
  check(one && tailPeak(one) > 1e-5, '--once cuts the silence after the ring-out');
  const os = run(f, '--out', join(dir, 'oncestems'), '--format', 'wav', '--lufs', 'off', '--once', '--stems');
  const om = existsSync(join(dir, 'oncestems', 'render-test.wav')) && readWav(join(dir, 'oncestems', 'render-test.wav'));
  const ob = existsSync(join(dir, 'oncestems', 'render-test-bass.wav')) && readWav(join(dir, 'oncestems', 'render-test-bass.wav'));
  check(os.status === 0 && om && ob && om.n === ob.n, '--once --stems: the stems are as long as the mix');

  const v = run(f, '--out', join(dir, 'radio'), '--format', 'wav', '--lufs', 'off', '--vintage', 'radio');
  const rad = existsSync(join(dir, 'radio', 'render-test.wav')) && readWav(join(dir, 'radio', 'render-test.wav'));
  // an old radio has no deep bass: compare the low end (a one-pole low-pass at about 100 Hz) of the plain and the radio versions
  const low = x => { let y = 0, e = 0; for (let i = 0; i < x.length; i += 2) { y += 0.013 * (x[i] - y); e += y * y; } return Math.sqrt(e / (x.length / 2)) / rms(x); };
  check(v.status === 0 && rad && rad.n === mix.n && low(rad.a) < low(mix.a) * 0.6, `--vintage radio keeps the loop length and thins out the bass (${rad ? (low(rad.a) / low(mix.a)).toFixed(2) : '-'} of the low end left)`);

  // a stereo sound ending under a mono one on the same track must not tick: a tick is a corner in the wave far sharper than the sound around it
  const seam = join(dir, 'seam-test.json');
  writeFileSync(seam, JSON.stringify({ ...song, rev: 0, fx: {}, sec: [
    { id: 'A', name: 'One', bars: 1, hits: [], notes: { piano: [{ t: 3, d: 1, p: 60, v: 80 }], bass: [], lead: [] } },
    { id: 'B', name: 'Two', bars: 1, hits: [], inst: { piano: 'wurli' }, notes: { piano: [{ t: 0, d: 3.9, p: 45, v: 110 }], bass: [], lead: [] } }] }));
  const se = run(seam, '--out', join(dir, 'seam'), '--format', 'wav', '--lufs', 'off'), sx = se.status === 0 && readWav(join(dir, 'seam', 'seam-test.wav'));
  const corners = []; if (sx) for (let i = Math.round(2.2 * sx.sr); i < 3.8 * sx.sr; i += 480) { let m = 0; for (let j = i; j < i + 480; j++) m = Math.max(m, Math.abs(sx.a[2 * j] - 3 * sx.a[2 * j - 2] + 3 * sx.a[2 * j - 4] - sx.a[2 * j - 6])); corners.push(m); }
  const usual = corners.slice().sort((x, y) => x - y)[corners.length >> 1], sharp = Math.max(...corners) / usual;
  check(sx && rms(sx.a) > 0.005 && sharp < 20, `a stereo sound ending under a mono one leaves no tick (sharpest corner ${sx ? sharp.toFixed(1) : '-'} times the usual)`);

  // a section can swap a track's sound: B plays its chords on vibes, A keeps the piano
  const swap = join(dir, 'swap-test.json');
  writeFileSync(swap, JSON.stringify({ ...song, sec: song.sec.map(x => x.id === 'B' ? { ...x, inst: { piano: 'vibes' } } : x) }));
  const sw = run(swap, '--out', join(dir, 'swap'), '--format', 'wav', '--lufs', 'off', '--once');
  const plain = readWav(join(dir, 'once', 'render-test.wav')), swp = sw.status === 0 && readWav(join(dir, 'swap', 'swap-test.wav'));
  const part = (x, a, b) => x.a.subarray(Math.round(a * x.sr) * 2, Math.round(b * x.sr) * 2);
  const inA = swp && close(part(swp, 0.1, 1.9), part(plain, 0.1, 1.9)), inB = swp && close(part(swp, 2.1, 3.9), part(plain, 2.1, 3.9));
  check(swp && inA < 0.05 && inB > 0.3, `a section's own sound plays only in that section (A differs by ${swp ? (inA * 100).toFixed(1) : '-'}%, B by ${swp ? (inB * 100).toFixed(1) : '-'}%)`);
  const swm = swp && JSON.parse(readFileSync(join(dir, 'swap', 'swap-test.meta.json'), 'utf8'));
  check(swm && swm.sectionSounds && swm.sectionSounds.B && swm.sectionSounds.B.piano === 'vibes', 'the meta file lists the sounds a section swaps in');

  // a section can set its own mix: B plays everything at half volume, A is untouched
  const lv = join(dir, 'level-test.json');
  writeFileSync(lv, JSON.stringify({ ...song, sec: song.sec.map(x => x.id === 'B' ? { ...x, vol: { piano: 0.5, bass: 0.5, lead: 0.5, drums: 0.5 } } : x) }));
  const lr = run(lv, '--out', join(dir, 'level'), '--format', 'wav', '--lufs', 'off', '--once');
  const lvw = lr.status === 0 && readWav(join(dir, 'level', 'level-test.wav'));
  const lA = lvw && close(part(lvw, 0.1, 1.9), part(plain, 0.1, 1.9)), ratio = lvw && rms(part(lvw, 2.2, 3.8)) / rms(part(plain, 2.2, 3.8));
  check(lvw && lA < 0.05 && ratio > 0.4 && ratio < 0.62, `a section's levels change only that section (A differs by ${lvw ? (lA * 100).toFixed(1) : '-'}%, B plays at ${lvw ? (ratio * 100).toFixed(0) : '-'}% of its level)`);
  const lvm = lvw && JSON.parse(readFileSync(join(dir, 'level', 'level-test.meta.json'), 'utf8'));
  check(lvm && lvm.sectionLevels && lvm.sectionLevels.B && lvm.sectionLevels.B.drums === 0.5, 'the meta file lists the levels a section sets');

  const bad = join(dir, 'bad.json'); writeFileSync(bad, '{"bpm": 120, "lanes": "nope"}');
  const c = run(bad, '--check');
  check(c.status === 1 && /WON'T PLAY/.test(c.stdout), '--check refuses a broken song and says why');
  check(run(f, '--check').status === 0, '--check passes a good song');
} finally { rmSync(dir, { recursive: true, force: true }); }

if (failures.length) { console.log(`\n${failures.length} render check(s) failed`); process.exit(1); }
console.log('\nall render checks passed');
