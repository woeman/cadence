// Writes the sound lists in SONG_FORMAT.md from sounds.js, so the guide an AI reads always matches the app.
// Run `node tools/song-format.mjs` after changing sounds.js. The smoke test checks the lists are current.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
export function soundLib(tracks) { const w = {}; for (const f of tracks ? ['sounds.js', 'samples808.js'] : ['sounds.js']) new Function('window', readFileSync(root + f, 'utf8'))(w); return w.CadenceSoundLib; }
export function lists(L = soundLib()) {
  const out = [];
  out.push(`### Instruments (${Object.keys(L.I).length})`, '', 'Use the id in backticks as a track\'s "inst". Any instrument can go on any of the three tracks.', '');
  for (const [f, name] of L.FAMS) {
    const ids = Object.keys(L.I).filter(k => L.I[k].f === f);
    if (!ids.length) continue;
    out.push(`**${name}**`, '');
    for (const k of ids) out.push(`- \`${k}\` ${L.I[k].n}: ${L.I[k].d}`);
    out.push('');
  }
  out.push(`### Drum kits (${L.KITS.length})`, '', 'Each kit is a set of drum ids that sound good together. The first list is what each id is for; "rows" are the drums a new beat with that kit starts with.', '');
  const ROLE = { kick: 'kick', snare: 'snare', ghost: 'ghost snare', clap: 'clap', rim: 'rim or side stick', chh: 'closed hi-hat', ohh: 'open hi-hat', pedal: 'hi-hat foot', ride: 'ride', bell: 'ride bell', crash: 'crash', tom: 'tom', tomhi: 'high tom', tomlo: 'low tom', perc: 'percussion', boom: '808 boom (a long tuned kick)', fx: 'effect' };
  for (const K of L.KITS) {
    const m = Object.entries(K.map).map(([r, id]) => `${ROLE[r] || r} \`${id}\``).join(', ');
    out.push(`- **${K.n}**: ${m}. Rows: ${K.rows.map(r => '`' + r + '`').join(', ')}`);
  }
  out.push('', `### Every drum and percussion sound (${Object.keys(L.DR).length})`, '', 'Use the id in backticks as a hit\'s "k". You can mix sounds from different groups in one song.', '');
  for (const [g, name] of L.DGRP) {
    const ids = Object.keys(L.DR).filter(k => L.DR[k][3] === g);
    if (ids.length) out.push(`- **${name}**: ` + ids.map(k => `\`${k}\` ${L.DR[k][0]}`).join(', '));
  }
  return out.join('\n').trim();
}
export const START = '<!-- sound lists: written by tools/song-format.mjs, do not edit by hand -->', END = '<!-- end of sound lists -->';
export function current() { const doc = readFileSync(root + 'SONG_FORMAT.md', 'utf8'); const a = doc.indexOf(START), b = doc.indexOf(END); return a < 0 || b < a ? null : doc.slice(a + START.length, b).trim(); }
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const doc = readFileSync(root + 'SONG_FORMAT.md', 'utf8'), a = doc.indexOf(START), b = doc.indexOf(END);
  if (a < 0 || b < a) throw new Error('SONG_FORMAT.md has no sound list markers');
  writeFileSync(root + 'SONG_FORMAT.md', doc.slice(0, a + START.length) + '\n\n' + lists() + '\n\n' + doc.slice(b));
  console.log('SONG_FORMAT.md sound lists updated');
}
