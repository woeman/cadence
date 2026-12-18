// The Cadence song library: a tiny web service where anyone with the app (and the share code) can share a song
// an AI wrote, and everyone can play it. This file is the logic only; worker.js wires it to Cloudflare (D1),
// and tests/library.mjs runs it against an in-memory store.
//
// GET    /songs?before=<created>      newest shared songs, 50 at a time (hidden and reported ones left out)
// GET    /songs/<id>                  one song's JSON
// POST   /songs                       share: {song, by, ai, code, basedOn} -> {id}
// POST   /songs/<id>/report           report a song; 3 reports from different people hide it
// Admin (header "Authorization: Bearer <ADMIN_KEY>"):
// GET    /admin/songs                 every song, hidden ones too
// POST   /songs/<id>/hide  {hidden}   hide or show a song
// DELETE /songs/<id>                  delete a song

export const LIMITS = { perDay: 10, maxBytes: 100e3, text: 40, page: 50, reportsToHide: 3 };
export const AIS = ['Grok', 'ChatGPT', 'Claude', 'Gemini', 'Another AI', 'A person'];
// words that can't appear in a title or name; extend as needed
const BAD = /\b(fuck\w*|shit\w*|cunt\w*|nigg\w*|fag\w*|retard\w*|rape\w*|whore\w*|slut\w*|kys|nazi\w*|hitler)\b/i;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...CORS } });
const fail = (status, error) => json({ error }, status);
export const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '86400' };
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const newId = () => { const a = new Uint8Array(6); crypto.getRandomValues(a); return [...a].map(b => (b % 36).toString(36)).join(''); };
async function hash(s) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join(''); }

// store: { list(before, limit, all), get(id), add(row), bump(key) -> count, report(id, who) -> reports, hide(id, hidden), del(id) }
// read: songfile.js's read(text, lib, opts); lib: the sound library. env: { SHARE_CODE?, ADMIN_KEY? }
export function makeLibrary({ store, read, lib, env, now = () => Date.now() }) {
  const admin = req => !!env.ADMIN_KEY && req.headers.get('authorization') === 'Bearer ' + env.ADMIN_KEY;
  const who = req => hash((req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'local') + '|' + (env.ADMIN_KEY || 'cadence'));
  const pub = r => ({ id: r.id, title: r.title, by: r.by, ai: r.ai, summary: r.summary, created: r.created, basedOn: r.basedOn || null, ...(r.hidden || r.reports ? { hidden: !!r.hidden, reports: r.reports } : {}) });

  async function share(req) {
    const raw = await req.text();
    if (raw.length > LIMITS.maxBytes * 1.5) return fail(413, 'That song is too big to share.');
    let b; try { b = JSON.parse(raw); } catch { return fail(400, 'That wasn\'t a song Cadence could read.'); }
    if (env.SHARE_CODE && clip(b.code, 40).toLowerCase() !== String(env.SHARE_CODE).toLowerCase()) return fail(403, 'The share code is missing or wrong. Ask whoever sent you Cadence for the link with the code in it.');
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

  return async function handle(req) {
    const url = new URL(req.url), p = url.pathname.replace(/\/+$/, '') || '/', m = req.method;
    if (m === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      if (p === '/songs' && m === 'GET') {
        const before = +url.searchParams.get('before') || 0;
        return json({ songs: (await store.list(before, LIMITS.page, false)).map(pub) });
      }
      if (p === '/songs' && m === 'POST') return await share(req);
      if (p === '/admin/songs' && m === 'GET') { if (!admin(req)) return fail(401, 'Wrong admin key.'); return json({ songs: (await store.list(+url.searchParams.get('before') || 0, 200, true)).map(pub) }); }
      const s = p.match(/^\/songs\/([a-z0-9]{4,20})(\/report|\/hide)?$/);
      if (s) {
        const [, id, act] = s;
        if (!act && m === 'GET') { const r = await store.get(id); if (!r || (r.hidden && !admin(req))) return fail(404, 'That song isn\'t in the library any more.'); return new Response(r.json, { headers: { 'content-type': 'application/json', ...CORS } }); }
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
  const rows = [], limits = {}, reps = {};
  const vis = (r, all) => all || (!r.hidden && r.reports < LIMITS.reportsToHide);
  return {
    rows,
    async list(before, limit, all) { return rows.filter(r => vis(r, all) && (!before || r.created < before)).sort((a, b) => b.created - a.created).slice(0, limit); },
    async get(id) { return rows.find(r => r.id === id) || null; },
    async add(r) { rows.push(r); },
    async bump(k) { return (limits[k] = (limits[k] || 0) + 1); },
    async report(id, w) { (reps[id] = reps[id] || new Set()).add(w); const r = rows.find(x => x.id === id); r.reports = reps[id].size; return r.reports; },
    async hide(id, h) { const r = rows.find(x => x.id === id); if (r) r.hidden = h; },
    async del(id) { const i = rows.findIndex(x => x.id === id); if (i >= 0) rows.splice(i, 1); },
  };
}
