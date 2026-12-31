#!/usr/bin/env node
// Writes samples808.js: the sounds made for single tracks in the 808 library (chopped vocals, resampled phrases, one-shots), from
// the lists in tracks808/smp/*.json. Each list is {"inst": {name: {n, notes, g, r, v}}, "dr": {name: {n, type, g}}}; the file's name is
// the track's. An instrument's recordings are s/x/<track>/<name>/<midi note>.mp3 and its id is x_<track>_<name>; a drum's
// recording is s/dr/x_<track>_<name>.mp3, with the same kind of id. Run it after changing a list: node tools/samples808.mjs
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, dir = root + 'tracks808/smp/', I = [], D = [], bad = [];
for (const f of existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.json')).sort() : []) {
  const t = f.slice(0, -5), j = JSON.parse(readFileSync(dir + f, 'utf8')), id = n => `x_${t}_${n}`; if (!/^[a-z0-9]+$/.test(t)) bad.push(f + ': name it with a-z and 0-9 only');
  for (const [n, x] of Object.entries(j.inst || {})) { for (const p of x.notes) if (!existsSync(`${root}s/x/${t}/${n}/${p}.mp3`)) bad.push(`s/x/${t}/${n}/${p}.mp3 is missing`); I.push([id(n), `x/${t}/${n}`, x]); }
  for (const [n, x] of Object.entries(j.dr || {})) { if (!existsSync(`${root}s/dr/${id(n)}.mp3`)) bad.push(`s/dr/${id(n)}.mp3 is missing`); D.push([id(n), [x.n, x.g ?? .8, x.type || 'fx', 'x808']]); }
}
writeFileSync(root + 'samples808.js', `// Sounds made for single tracks in the 808 library. Written by tools/samples808.mjs from tracks808/smp/*.json; don't edit by hand.
(() => { const L = window.CadenceSoundLib;
for (const [id, set, x] of [
${I.map(x => ' ' + JSON.stringify(x)).join(',\n')}
]) { L.SETS[set] = [x.notes, {}]; L.I[id] = { n: x.n, f: 'x808', d: 'Made for a track in the 808 library', s: set, g: x.g ?? .8, r: x.r ?? .06, v: x.v ?? 0 }; }
Object.assign(L.DR, {
${D.map(([k, x]) => ` ${JSON.stringify(k)}: ${JSON.stringify(x)}`).join(',\n')}
});
})();
`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`samples808.js: ${I.length} instruments, ${D.length} drum sounds`);
