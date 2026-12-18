// The AI songs shelf on the title page: song files that a chatbot (Grok, for now) saved in songs/ai/.
//
//   node tools/ai-songs.mjs           rebuild songs/ai/index.json from the files in songs/ai/
//   node tools/ai-songs.mjs collect   first copy songs/ai/*.json from every grok/songs-* branch
//                                     (fetched by the GitHub Action), then rebuild the index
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
const NAME = /^[a-z0-9][a-z0-9-]{0,60}\.json$/;
// songfile.js is a plain browser script (the package is ESM), so run it with a stand-in window
const songFile = (() => { const w = {}; new Function('window', readFileSync(root + 'songfile.js', 'utf8'))(w); return w.cadenceSongFile; })();

// a file name the shelf can serve: lower case, letters, digits and dashes
export function safeName(n) {
  const base = String(n).toLowerCase().replace(/\.json$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return base ? base + '.json' : null;
}

// check one song's text the way the app does; returns what the shelf shows
export function check(text, lib = soundLib()) {
  let r;
  try { r = songFile.read(text, lib, {}); } catch { return { error: 'Cadence couldn\'t read this file.' }; }
  if (r.errors.length) return { error: r.errors[0], title: r.title || '' };
  let by = '';
  try { const o = songFile.dig(text).obj; if (o && typeof o.by == 'string') by = o.by.trim().slice(0, 40); } catch {}
  return { title: r.title || '', by, summary: r.summary, changed: r.notes.length };
}

export function build(today = new Date().toISOString().slice(0, 10)) {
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
    const e = { file: f, title: c.title || f.replace(/\.json$/, '').replace(/-/g, ' '), added: (was && was.added) || today };
    if (c.by) e.by = c.by;
    if (c.error) e.error = c.error; else e.summary = c.summary;
    songs.push(e);
    console.log(`${c.error ? 'BAD ' : 'ok  '}${f}: ${c.error || c.summary}`);
  }
  songs.sort((a, b) => b.added.localeCompare(a.added) || a.title.localeCompare(b.title));
  writeFileSync(dir + 'index.json', JSON.stringify({ songs }, null, 1) + '\n');
  return songs;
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
      const path = dir + name;
      if (!existsSync(path) || readFileSync(path, 'utf8') !== text) { writeFileSync(path, text); console.log(`took ${name} from ${ref}`); }
      took.push(ref);
    }
  }
  return [...new Set(took)];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (process.argv[2] === 'collect') {
    const refs = collect();
    writeFileSync(root + '.ai-songs-branches', refs.map(r => r.replace(/^origin\//, '')).join('\n'));
  }
  build();
}
