// The beat diary's night shift: reads what Will rated and asked for, briefs every bot separately, and files what they write.
//
//   node tools/diary.mjs prepare              fetch ratings and answers from the song library service, write diary/ratings.json
//   node tools/diary.mjs make                 prompt each 'api' bot whose key is set (GEMINI_API_KEY, XAI_API_KEY, OPENAI_API_KEY)
//   node tools/diary.mjs collect              take Claude's beats from origin/claude/* branches (diary/in/<date>/<bot>.json)
//   node tools/diary.mjs tonight [date]      who writes that night
//   node tools/diary.mjs brief <bot> [date]   print the whole brief one bot gets
//   node tools/diary.mjs check <file> <bot> [date]   check a song file against the format and that bot's limits
//
// Every bot is asked on its own, sees only the sounds it may use, and is told what the others made lately so it can stay away from it:
// the 808 library was written in one go and every style came out alike. Dates are Sydney dates. Nothing a bot sends back is ever run.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { soundLib } from './song-format.mjs';

const root = process.env.DIARY_ROOT || fileURLToPath(new URL('..', import.meta.url)), code = fileURLToPath(new URL('..', import.meta.url)), dir = root + 'diary/';
const songFile = (() => { const w = {}; new Function('window', readFileSync(code + 'songfile.js', 'utf8'))(w); return w.cadenceSongFile; })();
const L = soundLib(), FEELS = ['straight', 'funk', 'jazzfunk', 'swing', 'walk', 'blues', 'soul', 'neo', 'dilla', 'rock', 'reggae', 'latin', 'afro', 'house', 'dnb', 'trap', 'bounce', 'garage', 'memphis', 'sludge'], SCALES = ['major', 'minor', 'dorian', 'mixo', 'lydian', 'harm', 'melmin', 'pmaj', 'pmin', 'blues'];
const MAX = 400e3, DAY = 864e5, get = (p, d) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return d; } }, put = (p, o) => writeFileSync(p, JSON.stringify(o, null, 1) + '\n');
export const sydney = (t = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
const shift = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10), isDay = d => /^20\d\d-\d\d-\d\d$/.test(d);
const bots = () => get(dir + 'bots.json', { bots: [] }).bots, botOf = id => bots().find(b => b.id === id), kept = () => get(dir + 'ratings.json', { ratings: [], answers: [] });
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const dayOf = d => get(`${dir}${d}/day.json`, null), days = () => existsSync(dir) ? readdirSync(dir).filter(isDay).sort() : [];

// A bot with "nights" (dates) is a guest: it writes on those nights only, and every other bot rests, so that one style gets the whole night
export const tonight = date => { const B = bots().filter(b => b.on), guests = B.filter(b => b.nights && b.nights.includes(date)); return guests.length ? guests : B.filter(b => !b.nights); };

// ---------- what Will said and rated
export async function prepare() {
  const base = String(get(root + 'library.json', {}).url || '').replace(/\/+$/, ''); if (!base) throw new Error('library.json has no address');
  const r = await fetch(base + '/diary', { signal: AbortSignal.timeout(30e3) }); if (!r.ok) throw new Error('the library answered ' + r.status);
  const j = await r.json(), by = (a, b) => a.day.localeCompare(b.day) || String(a.id || '').localeCompare(String(b.id || ''));
  put(dir + 'ratings.json', { ratings: (j.ratings || []).sort(by), answers: (j.answers || []).sort(by) }); console.log(`${j.ratings.length} ratings, ${j.answers.length} answers`);
}
// what tonight's briefs start from: an answer or a wish from the day before (or later), else the latest day anything was rated
export function heard(date) {
  const K = kept(), from = Date.parse(date + 'T00:00:00Z') - 34 * 36e5; // about 1 am the day before in Sydney
  const answers = K.answers.filter(a => a.at >= from && a.day < date && (a.tags.length || a.note)).sort((a, b) => b.at - a.at).slice(0, 1).map(a => ({ text: clip([a.tags.length ? `Asked "${a.q}", Will said: ${a.tags.join(', ')}.` : '', a.note].filter(Boolean).join(' '), 600), say: clip([a.tags.join(', '), a.note].filter(Boolean).join('. '), 200) }));
  const wishes = get(dir + 'wishes.json', { wishes: [] }).wishes.filter(w => w.for === date).map(w => ({ text: clip(w.text, 600), say: clip(w.text, 200), bots: w.bots }));
  const fresh = K.ratings.filter(r => r.at >= from && r.day < date), last = Math.max(0, ...K.ratings.filter(r => r.day < date).map(r => r.at)), ratings = fresh.length ? fresh : K.ratings.filter(r => r.day < date && r.at > last - DAY);
  return { said: [...wishes, ...answers], ratings: ratings.map(r => { const d = dayOf(r.day), t = d && d.tracks.find(t => t.id === r.id); return t && { ...r, name: t.name, by: t.by, group: d.groups && (d.groups.find(g => g.id === t.g) || {}).name, what: [t.m, t.bpm && t.bpm + ' bpm', t.inst && t.inst.join(', ')].filter(Boolean).join(', ') }; }).filter(Boolean).sort((a, b) => b.score - a.score || b.at - a.at) };
}
const line = r => `- ${r.score}/5: "${r.name}"${r.group ? ` (${r.group})` : ''}${r.what ? `, ${r.what}` : ''}${r.tags.length ? `. Will said: ${r.tags.join(', ')}` : ''}${r.note ? `. In Will's words: "${clip(r.note, 300)}"` : ''}`;
// the line at the top of the day, so Will can see what it came from
export function publicBrief(date) { const h = heard(date); if (h.said.length) return `Made from what you said: ${h.said.map(s => s.say).join(' / ')}`; const r = h.ratings; if (!r.length) return 'No ratings yet, so each bot went its own way.'; const a = r[0], z = r[r.length - 1]; return `Made from your ratings. Most liked: ${a.name}.${z !== a && z.score < a.score ? ` Least: ${z.name}.` : ''}`; }

// what was made lately, so nobody makes it again
const recent = date => days().filter(d => d <= date && d >= shift(date, -2)).flatMap(d => { const x = dayOf(d); return x && !x.groups ? x.tracks.map(t => ({ ...t, day: d })) : []; });
// ---------- the brief
export function brief(bot, date) {
  const h = heard(date), guest = !!bot.nights; if (guest) { h.said = h.said.filter(s => (s.bots || []).includes(bot.id)); h.ratings = h.ratings.filter(r => r.by === bot.id); } // nothing from the other styles
  const mine = h.ratings.filter(r => r.by === bot.id), other = h.ratings.filter(r => r.by !== bot.id), near = recent(date).filter(t => !(t.day === date && t.by === bot.id)), lim = bot.limits || {}, out = [];
  out.push(`You are writing one new piece of music for Will's beat diary in Cadence. They play it in the morning on a phone and rate it from 1 to 5. ${guest ? 'Tonight is about one style only, and nobody else is writing.' : 'Several other bots are each writing one too, all with very different briefs.'}`, '', '# Who you are', bot.brief);
  for (const s of h.said) { const pick = s.bots && s.bots.length; out.push('', '# What Will asked for', s.text, pick ? s.bots.includes(bot.id) ? 'This one is for you: do exactly this, with everything you have.' : 'Another bot is doing exactly this tonight. Do not make it too: stay yourself, and take at most one quality from it.' : 'Answer it in your own character. The others heard the same thing, so find the answer only you would give.'); }
  if (mine.length) out.push('', '# What Will thought of your last pieces', ...mine.slice(0, 6).map(line), 'Keep what Will liked about these and change what did not work. Do not remake them.');
  if (other.length) { const hi = other.filter(r => r.score >= 4).slice(0, 6), lo = other.filter(r => r.score <= 2).slice(-5); if (hi.length || lo.length) out.push('', '# What Will thought of the others\' music', ...[...hi, ...lo].map(line), 'Learn Will\'s taste from this. Do not copy any of it.'); }
  out.push('', '# Rules for everyone', '- It must sound nothing like the rest. Will\'s complaint about the last batch was that "pretty much every genre sounded like it was really quite similar".',
    ...(near.length ? ['- These were made in the last days. Stay well away from their tempo, meter and instruments:', ...near.map(t => `  - "${t.name}": ${[t.m, t.bpm + ' bpm', (t.inst || []).join(', ')].filter(Boolean).join(', ')}`)] : []),
    '- Original music. Never an existing melody, and no artist or song names in the title.', '- No cheese: no risers, no snare rolls into a drop, no cowbell tunes, no jingle.', '- Sound from the very first beat.', '- Between 1:10 and 3:00 long when the whole order is played, with at least three different sections, and a form that is not simply quiet, loud, quiet, loud.', '- People play it: varied velocities, small leans off the grid ("o"), and no bar of drums copied unchanged for long.', '- Up to 1200 notes and hits in all. Do not hold back detail where it matters.');
  const fam = lim.fams && lim.fams.map(f => (L.FAMS.find(x => x[0] === f) || [f, f])[1]); if (lim.bpm || lim.num || fam) out.push('', '# Your limits tonight (checked)', ...(lim.bpm ? [`- Tempo from ${lim.bpm[0]} to ${lim.bpm[1]} bpm.`] : []), ...(lim.num ? [`- Meter: ${lim.num.join(', ')}.`] : []), ...(fam ? [`- Instruments only from: ${fam.join(', ')}.`] : []), ...(lim.noKits ? ['- No drum machine or electronic drum sounds.'] : []), ...(lim.maxHitsPerBar ? [`- At most ${lim.maxHitsPerBar} drum hits in any bar, on average.`] : []));
  out.push('', '# What to send back', 'One JSON object in the song format below and nothing else. Put the music in "sec" with "order" and "songPlay": true. "title" is a short, plain, unusual name. "why" is one sentence to Will, under 110 characters, about what to listen for.');
  return out.join('\n');
}
// the song format, with only the sounds this bot may use
export function guide(bot) {
  const doc = readFileSync(code + 'SONG_FORMAT.md', 'utf8'), a = doc.indexOf('## The short version'), s = doc.indexOf('<!-- sound lists'), e = doc.indexOf('<!-- end of sound lists'), ex = doc.indexOf('## A full worked example'), lim = bot.limits || {};
  const head = doc.slice(a, ex > a && ex < s ? ex : s).replace(/- Keep the reply under about 400 notes[^\n]*\n/, ''), inst = L.FAMS.filter(f => !lim.fams || lim.fams.includes(f[0])).flatMap(f => [`**${f[1]}**`, ...Object.keys(L.I).filter(k => L.I[k].f === f[0]).map(k => `- \`${k}\` ${L.I[k].n}: ${L.I[k].d}`)]);
  const dr = L.DGRP.filter(g => !(lim.noKits || []).includes(g[0])).map(g => [g[1], Object.keys(L.DR).filter(k => L.DR[k][3] === g[0])]).filter(g => g[1].length).map(([n, k]) => `- **${n}**: ${k.map(k => `\`${k}\` ${L.DR[k][0]}`).join(', ')}`);
  return `# The song format\n\n${head}\n\n## Instruments you may use\n\n${inst.join('\n')}\n\n## Drum sounds you may use\n\n${dr.join('\n')}`;
}

// ---------- checking what comes back. hard: it can't go in the diary. soft: ask again, but take it if that is the best there is
export function judge(text, bot, date) {
  if (String(text).length > MAX) return { hard: ['The file is too big to be a song.'], soft: [] }; let r; try { r = songFile.read(text, L, { feels: FEELS, scales: SCALES }); } catch { return { hard: ['Cadence couldn\'t read this.'], soft: [] }; }
  if (r.errors.length) return { hard: r.errors, soft: r.notes }; const s = r.song, soft = r.notes.filter(n => !/^Fixed small|named its sound|was read as/.test(n)), hard = [], lim = bot.limits || {}, sec = s.sec || [], m = s.num + '/' + s.den;
  const order = sec.length ? s.order : [], secs = order.reduce((n, id) => n + sec.find(x => x.id === id).bars * s.num, 0) * 60 / s.bpm, used = new Set(), all = h => h.length;
  for (const k of ['piano', 'bass', 'lead']) for (const x of sec) if (x.notes[k].length) used.add(x.inst && x.inst[k] || s.lanes[k].inst); const kinds = new Set(sec.flatMap(x => x.hits.map(h => h.k)));
  if (!sec.length) hard.push('Put the music in sections ("sec") with an "order".'); else if (secs < 45) hard.push(`It lasts ${Math.round(secs)} seconds. It needs at least 70.`); else if (secs < 70 || secs > 200) soft.push(`It lasts ${Math.round(secs)} seconds. Aim for 70 to 180.`);
  if (sec.length && new Set(order).size < 3) soft.push('Use at least three different sections.');
  if (!clip(r.title, 60)) soft.push('Give it a "title".'); if (!clip(s.why, 200)) soft.push('Say what to listen for in "why".');
  const first = sec.find(x => x.id === order[0]); if (first && ![...first.hits, ...Object.values(first.notes).flat()].some(e => e.t < .6)) soft.push('It starts with silence. Something must sound on the first beat.');
  if (lim.bpm && (s.bpm < lim.bpm[0] || s.bpm > lim.bpm[1])) soft.push(`${s.bpm} bpm is outside your limits, ${lim.bpm[0]} to ${lim.bpm[1]}.`); if (lim.num && !lim.num.includes(m)) soft.push(`${m} is not one of your meters: ${lim.num.join(', ')}.`);
  if (lim.fams) for (const i of used) if (!lim.fams.includes((L.I[i] || {}).f)) soft.push(`The instrument ${i} is not one of yours.`); if (lim.noKits) for (const k of kinds) if (lim.noKits.includes((L.DR[k] || [])[3])) soft.push(`The drum ${k} is electronic, which you don't use.`);
  if (lim.maxHitsPerBar) { const bars = order.reduce((n, id) => n + sec.find(x => x.id === id).bars, 0), hits = order.reduce((n, id) => n + all(sec.find(x => x.id === id).hits), 0); if (bars && hits / bars > lim.maxHitsPerBar) soft.push(`${Math.round(hits / bars)} drum hits a bar is too busy for you. At most ${lim.maxHitsPerBar}.`); }
  const inst = [...used].map(i => (L.I[i] || { n: i }).n); for (const t of recent(date)) { if (t.day === date && t.by === bot.id) continue; const same = (t.inst || []).filter(n => inst.includes(n)); if (t.by !== bot.id && t.m === m && Math.abs(t.bpm - s.bpm) <= 3) soft.push(`"${t.name}" is already in ${m} at ${t.bpm} bpm. Change your tempo or meter.`); if (same.length >= 2) soft.push(`"${t.name}" already used ${same.join(' and ')}. Use different instruments.`); }
  return { hard, soft: [...new Set(soft)], song: s, row: { id: bot.id, by: bot.id, name: clip(r.title, 60) || bot.name, say: clip(s.why, 160), m, bpm: Math.round(s.bpm), len: Math.round(secs), inst } };
}

// a day made by hand in groups (the 808 library) is complete as it is
const taken = (date, id) => !!(dayOf(date) || {}).groups || existsSync(`${dir}${date}/${id}.json`);

// ---------- filing. A beat that is already in the day stays: it may be rated already
function file(date, bot, text) {
  const j = judge(text, bot, date); if (j.hard.length) { console.log(`${bot.id}: ${j.hard.join(' ')}`); return false; } const p = `${dir}${date}/`; if (taken(date, bot.id)) return false; mkdirSync(p, { recursive: true });
  writeFileSync(p + bot.id + '.json', JSON.stringify({ ...j.song, title: j.row.name, by: `${bot.name}, ${bot.ai}` }) + '\n'); const d = dayOf(date) || { date, brief: publicBrief(date), tracks: [] }; d.tracks.push(j.row); d.brief = publicBrief(date); const B = bots().map(b => b.id); d.tracks.sort((a, b) => B.indexOf(a.by) - B.indexOf(b.by)); put(p + 'day.json', d);
  const I = get(dir + 'index.json', { days: [] }); I.days = I.days.filter(x => x.date !== date).concat({ date, n: d.tracks.length }).sort((a, b) => a.date.localeCompare(b.date)); put(dir + 'index.json', I); console.log(`${bot.id}: filed "${j.row.name}", ${j.row.m} at ${j.row.bpm} bpm, ${j.row.len} s, on ${j.row.inst.join(', ')}${j.soft.length ? '. Let through: ' + j.soft.join(' ') : ''}`); return true;
}

// ---------- asking. Each provider takes a system text and the turns so far, and gives back text
const post = async (url, headers, body) => { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(480e3) }), t = await r.text(); if (!r.ok) { const e = new Error(`${r.status}: ${clip(t, 300)}`); e.status = r.status; throw e; } return JSON.parse(t); };
const chat = url => async (model, key, sys, turns) => (await post(url, { authorization: 'Bearer ' + key }, { model, messages: [{ role: 'system', content: sys }, ...turns] })).choices[0].message.content;
const ASK = {
  gemini: async (model, key, sys, turns) => ((await post(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { 'x-goog-api-key': key }, { systemInstruction: { parts: [{ text: sys }] }, contents: turns.map(t => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.content }] })), generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 60000 } })).candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''),
  grok: chat('https://api.x.ai/v1/chat/completions'), openai: chat('https://api.openai.com/v1/chat/completions'),
};
export async function write(bot, date, key, ask = ASK[bot.provider], wait = 20e3) {
  const sys = guide(bot), turns = [{ role: 'user', content: brief(bot, date) }]; let best = null, model = bot.model;
  for (let n = 0; n < 3; n++) {
    let text; try { text = await ask(model, key, sys, turns); } catch (e) { console.log(`${bot.id}: ${model} said ${e.message}`); if (e.status === 401 || e.status === 403 || e.status === 400) break; if (bot.fallback) model = bot.fallback; await new Promise(r => setTimeout(r, wait)); continue; }
    const j = judge(text, bot, date), bad = [...j.hard, ...j.soft]; if (!j.hard.length && (!best || j.soft.length < best.n)) best = { text, n: j.soft.length }; if (!bad.length) break; console.log(`${bot.id}, try ${n + 1}: ${bad.slice(0, 6).join(' ')}`);
    turns.push({ role: 'assistant', content: clip(text, 120000) || '(nothing)' }, { role: 'user', content: 'Cadence checked it and found:\n' + bad.slice(0, 12).map(x => '- ' + x).join('\n') + '\nFix these and send the whole song again as one JSON object.' });
  } return best && best.text;
}
export async function make(date = sydney()) {
  let failed = 0; for (const b of tonight(date)) { // one at a time, so each is told what the one before it made
    if (b.via !== 'api' || taken(date, b.id)) continue; const key = (process.env[b.key] || '').trim();
    if (!key) { console.log(`::notice::${b.name} (${b.ai}) sat this one out: add the repository secret ${b.key}.`); continue; }
    const text = await write(b, date, key); if (!text || !file(date, b, text)) { failed++; console.log(`::warning::${b.name} (${b.ai}) didn't manage a beat tonight.`); } } return failed;
}
// Claude's beats and what Will said in chats, from the branches its night shift pushed. Only for today or tomorrow, and only as data
export function collect(now = sydney()) {
  const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64e6 }); let n = 0;
  for (const ref of git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin/claude/').split('\n').filter(Boolean)) for (const p of git('ls-tree', '-r', '--name-only', ref, 'diary/in/').split('\n')) {
    const m = p.match(/^diary\/in\/(20\d\d-\d\d-\d\d)\/([a-z0-9-]+)\.json$/); if (!m || (m[1] !== now && m[1] !== shift(now, 1)) || +git('cat-file', '-s', `${ref}:${p}`) > MAX) continue; const text = git('show', `${ref}:${p}`);
    if (m[2] === 'wish') { let w; try { w = JSON.parse(text); } catch { continue; } const W = get(dir + 'wishes.json', { wishes: [] }), t = clip(w.text, 600), B = Array.isArray(w.bots) ? w.bots.filter(botOf) : []; if (t && !W.wishes.some(x => x.for === m[1] && x.text === t)) { W.wishes.push({ for: m[1], text: t, ...(B.length ? { bots: B } : {}) }); put(dir + 'wishes.json', W); n++; } continue; }
    const b = botOf(m[2]); if (b && b.via === 'claude' && tonight(m[1]).some(x => x.id === b.id) && file(m[1], b, text)) n++; } return n;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [, , cmd, a, b, c] = process.argv, date = d => { if (d && !isDay(d)) throw new Error(d + ' is not a date'); return d || sydney(); };
  if (cmd === 'prepare') await prepare(); else if (cmd === 'make') process.exitCode = await make(date(a)) ? 1 : 0; else if (cmd === 'collect') console.log(collect() + ' new');
  else if (cmd === 'tonight') for (const x of tonight(date(a))) console.log(`${x.id}  ${x.name}, ${x.ai}`);
  else if (cmd === 'brief') console.log(brief(botOf(a), date(b)) + '\n\n' + guide(botOf(a)));
  else if (cmd === 'check') { const j = judge(readFileSync(a, 'utf8'), botOf(b), date(c)); for (const x of j.hard) console.log('must fix: ' + x); for (const x of j.soft) console.log('fix: ' + x); if (j.row) console.log(JSON.stringify(j.row)); process.exitCode = j.hard.length || j.soft.length ? 1 : 0; }
  else { console.log('prepare | make [date] | collect | tonight [date] | brief <bot> [date] | check <file> <bot> [date]'); process.exitCode = 1; }
}
