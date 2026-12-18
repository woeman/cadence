// The AI songs shelf on the title page: song files that a chatbot (Grok, for now) saved in songs/ai/.
//
//   node tools/ai-songs.mjs           rebuild songs/ai/index.json from the files in songs/ai/
//   node tools/ai-songs.mjs collect   first copy songs/ai/*.json from every grok/songs-* branch
//                                     (fetched by the GitHub Action), then rebuild the index
//
// Versions: a song's first file is songs/ai/<song>.json; each later version is a new file,
// songs/ai/<song>--<n>-<who>.json (e.g. seven-lanterns--2-will.json), so no version overwrites another.
// A pushed file whose name is already taken by different content is saved as the next version instead.
//
// Each file is checked with songfile.js, the same reader the app uses for Song from an AI, so the
// index says in plain words why a song won't play instead of the shelf breaking. Only data is copied:
// nothing from those branches is run.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { soundLib } from './song-format.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = root + 'songs/ai/';
const MAX = 400e3; // a song file is a few KB; anything this big isn't one
const NAME = /^[a-z0-9][a-z0-9-]{0,80}\.json$/;
// songfile.js is a plain browser script (the package is ESM), so run it with a stand-in window
const songFile = (() => { const w = {}; new Function('window', readFileSync(root + 'songfile.js', 'utf8'))(w); return w.cadenceSongFile; })();

// a file name the shelf can serve: lower case, letters, digits and dashes
export function safeName(n) {
  const part = x => x.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const [song, ...rest] = String(n).toLowerCase().replace(/\.json$/, '').split('--');
  const a = part(song).slice(0, 60), b = part(rest.join('-')).slice(0, 20);
  return a ? a + (b ? '--' + b : '') + '.json' : null;
}

// "seven-lanterns--2-will.json" -> {song:'seven-lanterns', ver:2, who:'will'}; "seven-lanterns.json" is version 1
export function parseName(f) {
  const b = f.replace(/\.json$/, ''), m = b.match(/^(.+?)--(\d{1,3})(?:-([a-z0-9-]+))?$/);
  return m ? { song: m[1], ver: +m[2], who: m[3] || '' } : { song: b, ver: 1, who: '' };
}
export const versionName = (song, ver, who) => `${song}--${ver}${who ? '-' + safeName(who).replace(/\.json$/, '') : ''}.json`;
// the next free version number of a song, from the files in songs/ai
function nextVer(song) { let n = 1; for (const f of readdirSync(dir)) { const p = parseName(f); if (f !== 'index.json' && p.song === song) n = Math.max(n, p.ver); } return n + 1; }

// check one song's text the way the app does; returns what the shelf shows
export function check(text, lib = soundLib()) {
  let r;
  try { r = songFile.read(text, lib, {}); } catch { return { error: 'Cadence couldn\'t read this file.' }; }
  if (r.errors.length) return { error: r.errors[0], title: r.title || '' };
  let by = '';
  try { const o = songFile.dig(text).obj; if (o && typeof o.by == 'string') by = o.by.trim().slice(0, 40); } catch {}
  return { title: r.title || '', by, summary: r.summary, changed: r.notes.length };
}

export function build(today = new Date().toISOString().replace(/\.\d+Z$/, 'Z')) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  let old = [];
  try { old = JSON.parse(readFileSync(dir + 'index.json', 'utf8')).songs || []; } catch {}
  const lib = soundLib(), songs = [];
  for (const f of readdirSync(dir).sort()) {
    if (f === 'index.json' || !f.endsWith('.json')) continue;
    if (!NAME.test(f)) { console.log(`skip ${f}: file names are lower case letters, digits and dashes`); continue; }
    const text = readFileSync(dir + f, 'utf8');
    const c = text.length > MAX ? { error: 'This file is too big to be a song.' } : check(text, lib);
    const was = old.find(x => x.file === f);
    const v = parseName(f);
    const e = { file: f, song: v.song, ver: v.ver, title: c.title || v.song.replace(/-/g, ' '), added: (was && was.added) || today };
    if (c.by || v.who) e.by = c.by || v.who;
    if (c.error) e.error = c.error; else e.summary = c.summary;
    songs.push(e);
    console.log(`${c.error ? 'BAD ' : 'ok  '}${f}: ${c.error || c.summary}`);
  }
  // newest song first, each song's versions together, newest version first
  const latest = {};
  for (const x of songs) if (!latest[x.song] || x.added > latest[x.song]) latest[x.song] = x.added;
  songs.sort((a, b) => latest[b.song].localeCompare(latest[a.song]) || a.song.localeCompare(b.song) || b.ver - a.ver);
  writeFileSync(dir + 'index.json', JSON.stringify({ songs }, null, 1) + '\n');
  return songs;
}

// Grok sometimes saves a stand-in ("PLACEHOLDER") first and the real song a moment later. A file with no song
// in it at all is left on its branch, so the next run (when the real file is pushed) takes the song instead.
export function worthTaking(text) {
  const t = String(text || '').trim();
  if (t.length < 60) return false;
  try { return !songFile.dig(t).err; } catch { return false; }
}

// copy song files from the grok/songs-* branches the Action fetched into origin/grok/songs-*
export function collect() {
  const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64e6 });
  const refs = git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin/grok/').split('\n').filter(r => /^origin\/grok\/songs-/.test(r));
  const took = [];
  for (const ref of refs) {
    const files = git('ls-tree', '--name-only', ref, 'songs/ai/').split('\n').filter(p => p.endsWith('.json') && !p.endsWith('/index.json'));
    for (const p of files) {
      const name = safeName(p.slice('songs/ai/'.length));
      const size = +git('cat-file', '-s', `${ref}:${p}`).trim();
      if (!name || size > MAX) { console.log(`skip ${ref} ${p}: ${name ? 'too big' : 'bad name'}`); continue; }
      const text = git('show', `${ref}:${p}`);
      if (!worthTaking(text)) { console.log(`wait ${ref} ${p}: no song in it yet (a placeholder?), so the branch stays for the next run`); continue; }
      let path = dir + name;
      if (existsSync(path) && readFileSync(path, 'utf8') === text) { took.push(ref); continue; }
      if (existsSync(path)) {
        // that name is taken by another version: keep both, this one as the song's next version
        const v = parseName(name), who = v.who || (check(text).by || 'grok').toLowerCase();
        const already = readdirSync(dir).find(f => f !== 'index.json' && parseName(f).song === v.song && readFileSync(dir + f, 'utf8') === text);
        if (already) { took.push(ref); continue; }
        path = dir + versionName(v.song, nextVer(v.song), who);
      }
      writeFileSync(path, text); console.log(`took ${path.slice(dir.length)} from ${ref}`);
      took.push(ref);
    }
  }
  return [...new Set(took)];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (process.argv[2] === 'collect') {
    const refs = collect();
    writeFileSync(root + '.ai-songs-branches', refs.map(r => r.replace(/^origin\//, '') + '\n').join(''));
  }
  build();
}
