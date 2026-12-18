// Cloudflare Worker entry for the Cadence song library: core.js's logic over a D1 database (binding DB).
// Secrets: SHARE_CODE (needed to share; leave unset for a fully open library) and ADMIN_KEY (hide and delete).
import './shim.js';
import '../sounds.js';
import '../songfile.js';
import { makeLibrary, LIMITS } from './core.js';

const songFile = globalThis.cadenceSongFile;
const lib = globalThis.CadenceSoundLib;

function d1Store(db) {
  const vis = all => all ? '' : `AND hidden = 0 AND reports < ${LIMITS.reportsToHide}`;
  return {
    async list(before, limit, all) {
      const { results } = await db.prepare(`SELECT id, title, by, ai, summary, created, basedOn, reports, hidden FROM songs WHERE (?1 = 0 OR created < ?1) ${vis(all)} ORDER BY created DESC LIMIT ?2`).bind(before, limit).all();
      return results;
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
    async del(id) { await db.batch([db.prepare('DELETE FROM songs WHERE id = ?1').bind(id), db.prepare('DELETE FROM reports WHERE song = ?1').bind(id)]); },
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
