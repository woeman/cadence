// The Cadence song library: a tiny web service where anyone with the app can share a song they or an AI made,
// and everyone can play and like it. No sign-up: people just type a name. This file is the logic only; worker.js wires it to Cloudflare (D1),
// and tests/library.mjs runs it against an in-memory store.
//
// GET    /songs?before=<created>      newest shared songs, 50 at a time (hidden and reported ones left out)
// GET    /songs?sort=top&skip=<n>     the leaderboard: most liked first, then most played
// GET    /songs/<id>                  one song's JSON
// POST   /songs                       share: {song, by, ai, basedOn} -> {id}
// POST   /songs/<id>/play  {me}       count a play (once per listener) -> {plays}
// POST   /songs/<id>/like  {me, on}   like or unlike (once per listener) -> {likes}
// POST   /songs/<id>/report           report a song; 3 reports from different people hide it
// "me" is a random id the app keeps on the phone, so two friends on the same wifi count as two listeners.
// Admin (header "Authorization: Bearer <ADMIN_KEY>"):
// GET    /admin/songs                 every song, hidden ones too
// POST   /songs/<id>/hide  {hidden}   hide or show a song
// DELETE /songs/<id>                  delete a song
// The beat diary (diary.js in the app, tools/diary.mjs at night). Anyone can read it; only the diary's owner can write:
// GET    /diary                       {ratings: [{day, id, score, tags, note, at}], answers: [{day, q, tags, note, at}]}
// POST   /diary {key, kind: 'rate' | 'answer', day, id or q, score, tags, note}   saving the same track or day again replaces it

export const LIMITS = { perDay: 10, votesPerDay: 300, maxBytes: 100e3, text: 40, page: 50, reportsToHide: 3 };
export const AIS = ['Grok', 'ChatGPT', 'Claude', 'Gemini', 'Another AI', 'A person'];
// the SHA-256 of the diary owner's private key. The key itself is only in the link that opens the diary on their phone;
// to change it, make a new long random key and put its hash here
export const DIARY_OWNER = 'f10643d4d13350039deb50752d13a8352beb1bfc9d0fa6aaeb41758410ab3467';
// words that can't appear in a title or name; extend as needed
const BAD = /\b(fuck\w*|shit\w*|cunt\w*|nigg\w*|fag\w*|retard\w*|rape\w*|whore\w*|slut\w*|kys|nazi\w*|hitler)\b/i;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...CORS } });
const fail = (status, error) => json({ error }, status);
export const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '86400' };
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const newId = () => { const a = new Uint8Array(6); crypto.getRandomValues(a); return [...a].map(b => (b % 36).toString(36)).join(''); };
async function hash(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''); }

// store: { list(before, limit, all, top, skip) -> rows with plays and likes, play(id, who) -> plays, like(id, who, on) -> likes, get(id), add(row), bump(key) -> count, report(id, who) -> reports, hide(id, hidden), del(id) }
// read: songfile.js's read(text, lib, opts); lib: the sound library. env: { ADMIN_KEY? }
export function makeLibrary({ store, read, lib, env, now = () => Date.now() }) {
  const admin = req => !!env.ADMIN_KEY && req.headers.get('authorization') === 'Bearer ' + env.ADMIN_KEY;
  const ip = req => req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'local';
  const who = req => hash(ip(req) + '|' + (env.ADMIN_KEY || 'cadence'));
  const pub = r => ({ id: r.id, title: r.title, by: r.by, ai: r.ai, summary: r.summary, created: r.created, basedOn: r.basedOn || null, plays: r.plays || 0, likes: r.likes || 0, ...(r.hidden || r.reports ? { hidden: !!r.hidden, reports: r.reports } : {}) });

  async function share(req) {
    const raw = await req.text();
    if (raw.length > LIMITS.maxBytes * 1.5) return fail(413, 'That song is too big to share.');
    let b; try { b = JSON.parse(raw); } catch { return fail(400, 'That wasn\'t a song Cadence could read.'); }
    const text = typeof b.song == 'string' ? b.song : JSON.stringify(b.song || null);
    if (text.length > LIMITS.maxBytes) return fail(413, 'That song is too big to share. Ask the AI for a shorter one.');
    const r = read(text, lib, {});
    if (r.errors.length) return fail(400, 'Cadence can\'t play it: ' + r.errors[0]);
    const title = clip(r.title || b.title, LIMITS.text) || 'Untitled', by = clip(b.by, LIMITS.text) || 'Someone';
    if (BAD.test(title) || BAD.test(by)) return fail(400, 'Please pick a different title or name.');
    const ai = AIS.includes(b.ai) ? b.ai : 'Another AI';
    const day = new Date(now()).toISOString().slice(0, 10), n = await store.bump(day + ':' + await who(req));
    if (n > LIMITS.perDay) return fail(429, `You've shared ${LIMITS.perDay} songs today, which is the limit. Try again tomorrow.`);
    const song = Object.assign({}, r.song, { title, by }); delete song.label;
    const row = { id: newId(), title, by, ai, summary: r.summary, created: now(), basedOn: clip(b.basedOn, 20) || null, json: JSON.stringify(song), reports: 0, hidden: 0 };
    await store.add(row);
    return json({ id: row.id, title, summary: row.summary }, 201);
  }

  // plays and likes: one per listener (the app's random id, mixed with the address), and a daily cap per address
  async function vote(req, id, kind) {
    let b = {}; try { b = JSON.parse(await req.text() || '{}'); } catch {}
    const r = await store.get(id); if (!r || r.hidden) return fail(404, 'That song isn\'t in the library any more.');
    const day = new Date(now()).toISOString().slice(0, 10), addr = await hash(ip(req) + '|' + (env.ADMIN_KEY || 'cadence'));
    if (await store.bump(day + ':v:' + addr) > LIMITS.votesPerDay) return fail(429, 'Too many taps today. Try again tomorrow.');
    const me = await hash(addr + '|' + clip(b.me, 40));
    if (kind === 'play') return json({ plays: await store.play(id, me) });
    return json({ likes: await store.like(id, me, b.on !== false) });
  }

  // the beat diary: one person's ratings and answers, which the nightly job turns into the next briefs
  async function diaryWrite(req) {
    const raw = await req.text(); if (raw.length > 4000) return fail(413, 'That note is too long.');
    let b; try { b = JSON.parse(raw); } catch { return fail(400, 'That wasn\'t a rating.'); }
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(b && b.key || ''))), h = [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
    if (h !== (env.DIARY_OWNER || DIARY_OWNER)) return fail(401, 'This phone isn\'t linked to the diary.');
    if (!/^20\d\d-\d\d-\d\d$/.test(b.day)) return fail(400, 'Which day?');
    const tags = (Array.isArray(b.tags) ? b.tags : []).slice(0, 8).map(t => clip(t, 40)).filter(Boolean), note = clip(b.note, 500), at = now();
    if (b.kind === 'rate') {
      if (!/^[a-z0-9-]{1,60}$/.test(b.id) || !Number.isInteger(b.score) || b.score < 1 || b.score > 5) return fail(400, 'A rating is a track and a score from 1 to 5.');
      await store.diarySet(`rate:${b.day}:${b.id}`, JSON.stringify({ day: b.day, id: b.id, score: b.score, tags, note, at }), at);
    } else if (b.kind === 'answer') await store.diarySet('answer:' + b.day, JSON.stringify({ day: b.day, q: clip(b.q, 120), tags, note, at }), at);
    else return fail(400, 'Not something the diary keeps.');
    return json({ saved: true, at });
  }
  async function diaryRead() {
    const rows = await store.diaryAll(), of = k => rows.filter(r => r.k.startsWith(k + ':')).map(r => JSON.parse(r.json));
    return json({ ratings: of('rate'), answers: of('answer') });
  }

  return async function handle(req) {
    const url = new URL(req.url), p = url.pathname.replace(/\/+$/, '') || '/', m = req.method;
    if (m === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      if (p === '/songs' && m === 'GET') {
        const before = +url.searchParams.get('before') || 0, top = url.searchParams.get('sort') === 'top';
        const skip = Math.max(0, Math.min(1e4, +url.searchParams.get('skip') || 0));
        return json({ songs: (await store.list(top ? 0 : before, LIMITS.page, false, top, top ? skip : 0)).map(pub) });
      }
      if (p === '/songs' && m === 'POST') return await share(req);
      if (p === '/diary' && m === 'GET') return await diaryRead();
      if (p === '/diary' && m === 'POST') return await diaryWrite(req);
      if (p === '/admin/songs' && m === 'GET') { if (!admin(req)) return fail(401, 'Wrong admin key.'); return json({ songs: (await store.list(+url.searchParams.get('before') || 0, 200, true)).map(pub) }); }
      const s = p.match(/^\/songs\/([a-z0-9]{4,20})(\/report|\/hide|\/play|\/like)?$/);
      if (s) {
        const [, id, act] = s;
        if (!act && m === 'GET') { const r = await store.get(id); if (!r || (r.hidden && !admin(req))) return fail(404, 'That song isn\'t in the library any more.'); return new Response(r.json, { headers: { 'content-type': 'application/json', ...CORS } }); }
        if ((act === '/play' || act === '/like') && m === 'POST') return await vote(req, id, act.slice(1));
        if (act === '/report' && m === 'POST') { const r = await store.get(id); if (!r) return fail(404, 'No such song.'); const n = await store.report(id, await who(req)); return json({ reports: n, hidden: n >= LIMITS.reportsToHide }); }
        if (act === '/hide' && m === 'POST') { if (!admin(req)) return fail(401, 'Wrong admin key.'); let h = 1; try { h = (await req.json()).hidden ? 1 : 0; } catch {} await store.hide(id, h); return json({ id, hidden: !!h }); }
        if (!act && m === 'DELETE') { if (!admin(req)) return fail(401, 'Wrong admin key.'); await store.del(id); return json({ id, deleted: true }); }
      }
      if (p === '/' && m === 'GET') return json({ name: 'Cadence song library', songs: '/songs' });
      return fail(404, 'Not found.');
    } catch (e) { return fail(500, 'The library had a problem. Try again in a minute.'); }
  };
}

// an in-memory store, for tests and local runs
export function memoryStore() {
  const rows = [], limits = {}, reps = {}, plays = {}, likes = {}, diary = new Map();
  const n = (o, id) => (o[id] ? o[id].size : 0), withCounts = r => Object.assign({}, r, { plays: n(plays, r.id), likes: n(likes, r.id) });
  const vis = (r, all) => all || (!r.hidden && r.reports < LIMITS.reportsToHide);
  return {
    rows,
    async list(before, limit, all, top, skip = 0) {
      const out = rows.filter(r => vis(r, all) && (!before || r.created < before)).map(withCounts);
      out.sort(top ? (a, b) => b.likes - a.likes || b.plays - a.plays || b.created - a.created : (a, b) => b.created - a.created);
      return out.slice(skip, skip + limit);
    },
    async diarySet(k, json, at) { diary.set(k, { k, json, at }); },
    async diaryAll() { return [...diary.values()]; },
    async play(id, w) { (plays[id] = plays[id] || new Set()).add(w); return n(plays, id); },
    async like(id, w, on) { const s = (likes[id] = likes[id] || new Set()); on ? s.add(w) : s.delete(w); return n(likes, id); },
    async get(id) { return rows.find(r => r.id === id) || null; },
    async add(r) { rows.push(r); },
    async bump(k) { return (limits[k] = (limits[k] || 0) + 1); },
    async report(id, w) { (reps[id] = reps[id] || new Set()).add(w); const r = rows.find(x => x.id === id); r.reports = reps[id].size; return r.reports; },
    async hide(id, h) { const r = rows.find(x => x.id === id); if (r) r.hidden = h; },
    async del(id) { const i = rows.findIndex(x => x.id === id); if (i >= 0) rows.splice(i, 1); delete plays[id]; delete likes[id]; },
  };
}
