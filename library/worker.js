// Cloudflare Worker entry for the Cadence song library: core.js's logic over a D1 database (binding DB).
// Secret: ADMIN_KEY (hide and delete). Anyone can share; there is no share code.
import './shim.js';
import '../sounds.js';
import '../songfile.js';
import { makeLibrary, LIMITS } from './core.js';

const songFile = globalThis.cadenceSongFile;
const lib = globalThis.CadenceSoundLib;

function d1Store(db) {
  const vis = all => all ? '' : `AND hidden = 0 AND reports < ${LIMITS.reportsToHide}`;
  return {
    async list(before, limit, all, top, skip = 0) {
      const { results } = await db.prepare(`SELECT id, title, by, ai, summary, created, basedOn, reports, hidden,
          (SELECT COUNT(*) FROM plays WHERE song = songs.id) AS plays, (SELECT COUNT(*) FROM likes WHERE song = songs.id) AS likes
        FROM songs WHERE (?1 = 0 OR created < ?1) ${vis(all)}
        ORDER BY ${top ? 'likes DESC, plays DESC, created DESC' : 'created DESC'} LIMIT ?2 OFFSET ?3`).bind(before, limit, skip).all();
      return results;
    },
    async diarySet(k, json, at) { await db.prepare('INSERT INTO diary (k, json, at) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET json = ?2, at = ?3').bind(k, json, at).run(); },
    async diaryAll() { return (await db.prepare('SELECT k, json, at FROM diary ORDER BY at DESC LIMIT 3000').all()).results; },
    async play(id, who) {
      await db.prepare('INSERT OR IGNORE INTO plays (song, who) VALUES (?1, ?2)').bind(id, who).run();
      return (await db.prepare('SELECT COUNT(*) AS n FROM plays WHERE song = ?1').bind(id).first()).n;
    },
    async like(id, who, on) {
      await db.prepare(on ? 'INSERT OR IGNORE INTO likes (song, who) VALUES (?1, ?2)' : 'DELETE FROM likes WHERE song = ?1 AND who = ?2').bind(id, who).run();
      return (await db.prepare('SELECT COUNT(*) AS n FROM likes WHERE song = ?1').bind(id).first()).n;
    },
    async get(id) { return await db.prepare('SELECT * FROM songs WHERE id = ?1').bind(id).first(); },
    async add(r) { await db.prepare('INSERT INTO songs (id, title, by, ai, summary, created, basedOn, json) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)').bind(r.id, r.title, r.by, r.ai, r.summary, r.created, r.basedOn, r.json).run(); },
    async bump(k) { const r = await db.prepare('INSERT INTO limits (k, n) VALUES (?1, 1) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n').bind(k).first(); return r.n; },
    async report(id, who) {
      await db.prepare('INSERT OR IGNORE INTO reports (song, who) VALUES (?1, ?2)').bind(id, who).run();
      const r = await db.prepare('UPDATE songs SET reports = (SELECT COUNT(*) FROM reports WHERE song = ?1) WHERE id = ?1 RETURNING reports').bind(id).first();
      return r ? r.reports : 0;
    },
    async hide(id, h) { await db.prepare('UPDATE songs SET hidden = ?2 WHERE id = ?1').bind(id, h).run(); },
    async del(id) { await db.batch([db.prepare('DELETE FROM songs WHERE id = ?1').bind(id), db.prepare('DELETE FROM reports WHERE song = ?1').bind(id), db.prepare('DELETE FROM plays WHERE song = ?1').bind(id), db.prepare('DELETE FROM likes WHERE song = ?1').bind(id)]); },
  };
}

export default {
  async fetch(request, env) {
    return makeLibrary({ store: d1Store(env.DB), read: songFile.read, lib, env })(request);
  },
  // once a day, forget yesterday's share counts
  async scheduled(event, env) {
    const today = new Date().toISOString().slice(0, 10);
    await env.DB.prepare('DELETE FROM limits WHERE k < ?1').bind(today).run();
  },
};
