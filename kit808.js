// Cadence 808 dashboard: one style gauge over three tabs. The finger drum kit (pads to play over a loop or a full track), the beat maker
// (sandbox808.js) and the library, which plays right through as one long mix. The music is in beats808.js and tracks808/.
// Pads: what you say you play is left out of the loop (C.cover), so the pads are yours. Taps go out on a channel of their own (C.youDrum).
(() => {
'use strict';
const C = window.cadenceCore, L = window.CadenceSoundLib, M = window.cadence808, F = window.cadenceFlip, { STYLES, BEATS, TRACKS } = window.cadenceBeats808, box = document.querySelector('#sandbox808'), $ = q => box.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), dup = o => JSON.parse(JSON.stringify(o));
const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const KEY = 'cadence.808kit', IDS = Object.keys(STYLES), TABS = [['kit', 'Drum kit'], ['make', 'Beat maker'], ['flip', 'Flip'], ['lib', 'Library']];

// ---------- choices, kept on this phone. src: a beat's or a track's id. you: the parts you play
const O = { tab: 'kit', st: 'kay', src: Object.fromEntries(IDS.map(k => [k, BEATS.find(b => b.st == k).id])), you: { bass: false, hats: false, back: false, all: true }, mv: true, dly: 0, roll: 0, guide: true, shuf: false };
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && typeof j == 'object') { for (const k of ['mv', 'guide', 'shuf']) if (typeof j[k] == 'boolean') O[k] = j[k]; if (own(STYLES, j.st)) O.st = j.st; if ([0, 1, 2].includes(j.dly)) O.dly = j.dly; if ([0, 1, 2, 3].includes(j.roll)) O.roll = j.roll; if (TABS.some(t => t[0] == j.tab)) O.tab = j.tab;
  for (const k in O.you) if (j.you && typeof j.you[k] == 'boolean') O.you[k] = j.you[k]; for (const k of IDS) if (j.src && BEATS.some(b => b.id == j.src[k] && b.st == k)) O.src[k] = j.src[k]; } } catch (e) { /* start fresh */ }
try { const j = JSON.parse(localStorage.getItem(KEY) || '{}'); if (typeof j.lag == 'number' && j.lag >= 0 && j.lag < .5) O.lag = j.lag; } catch (e) { /* measured by the phone instead */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(O)); } catch (e) { /* no room: it still plays */ } };
const P = window.cadencePerform808; let perf = false; // Perform (perform808.js) stands in for the pads
let open = false, ask = 0, raf = 0, step = -1, rec = false, kitOf = null, map = null, now = null, shown = '', flat = false; // map: what drum rhythm each section is. flat: a loop, not a track
const S = () => C.song(), beatOf = id => BEATS.find(b => b.id == id), trackOf = id => TRACKS.find(t => t.id == id), kit = () => STYLES[kitOf || O.st].kit;
const say = t => { const m = $('#k8Msg'); if (m && t != null) m.textContent = t; };

// ---------- which part a sound belongs to
const type = k => (L.DR[k] || [])[2], isBack = r => r == 'snare' || r == 'clap' || r == 'ride' || r == 'bell' || r == 'ghost', isHat = r => r == 'chh' || r == 'ohh' || r == 'pedal';
const partOf = e => e.f == 'n' ? e.k == 'bass' ? 'bass' : 'chords' : (r => r == 'kick' || r == 'boom' ? 'kick' : isHat(r) ? 'hats' : isBack(r) ? 'back' : 'perc')(type(e.h.k));
const STEP = ['kick', 'back', 'hats', 'bass', 'chords'];
function cover(e) { // true: leave this one to the player
  if (e.f == 'c') return false; if (e.f == 'd' && type(e.h.k) == 'fx') return step >= 0; const p = partOf(e); if (step >= 0) return (p == 'perc' ? type(e.h.k) == 'rim' ? 1 : 2 : p == 'back' && (type(e.h.k) == 'ride') ? 2 : STEP.indexOf(p)) > step;
  if ((e.n || e.h).y) return false; const y = O.you; return e.f == 'd' && y.all ? true : p == 'bass' ? y.bass : p == 'hats' ? y.hats : p == 'kick' ? y.back : p == 'back' ? y.back && (!/ride|bell/.test(type(e.h.k)) || PADS.some(x => x.drum == 'ride')) : false;
}

// ---------- the pads: two or four big ones for your thumbs, or a whole kit of eight. The snare is always bottom left and the kick bottom right
const DRUM = { kick: ['Kick', ['kick', 'boom']], snare: ['Snare', ['snare', 'ghost']], clap: ['Clap', ['clap']], rim: ['Rim', ['rim']], chh: ['Hat', ['chh', 'pedal']], ohh: ['Open hat', ['ohh']], ride: ['Ride', ['ride', 'bell']], perc: ['Perc', ['perc', 'tom', 'tomhi', 'tomlo']] };
const B8 = { kay: 'clip808', ukg: 'reese808', mem: 'slide808', dnb: 'slide808', sad: 'slide808', ram: 'square808', jaz: 'slide808', dis: 'dist808' }, bassInst = () => { const i = S().lanes.bass.inst; return i.startsWith('x_') ? B8[O.st] : i; }; // some tracks' bass is a recording of their own
// the 808 as six notes of the loop's own minor key, so any order of them is a tune: semitones above the root, and what the pad says
const NOTES = [[0, 'Root'], [3, '3rd'], [5, '4th'], [7, '5th'], [10, '7th'], [12, 'High']];
function root() { // the key's root, low enough to be an 808 and high enough for a phone to hear
  const t = !flat && trackOf(O.src[O.st]); let k = t ? t.key : null; if (k == null) { if (flat || !t) k = STYLES[O.st].key; else { const c = Array(12).fill(0), s = S(); for (const x of s.sec || []) for (const n of x.notes.bass) c[n.p % 12] += n.d; k = c.indexOf(Math.max(...c)); } } return 24 + k + (k < 4 ? 12 : 0);
}
function pads() {
  const y = O.you, d = k => ({ id: k, name: k == 'perc' ? M.padNames(kit().perc) || 'Perc' : DRUM[k][0], drum: k }), b = (id, name, up) => ({ id, name, bass: true, up });
  if (y.all) return ['ohh', 'ride', 'rim', y.bass ? '' : 'perc', 'snare', 'clap', 'chh', 'kick'].map(k => k ? d(k) : b('low', '808', 0));
  const low = b('low', '808', 0), bs = y.bass, h = y.hats, r = y.back, drums = [d('snare'), d('kick')], n = NOTES.map(([semi, name], i) => ({ id: 'n' + i, name, bass: true, up: 0, deg: i, semi }));
  if (!bs && !h && !r) return [d('chh'), low, ...drums];
  if (bs) return h && r ? [...n.slice(0, 5), drums[0], d('chh'), d('ohh'), n[5], drums[1]] : r ? [...n.slice(0, 4), drums[0], n[4], n[5], drums[1]] : h ? [...n.slice(0, 4), d('chh'), n[4], n[5], d('ohh')] : n;
  return r ? [d('ride'), h ? d('chh') : d('clap'), ...drums] : [d('chh'), d('ohh')];
}
let PADS = [], down = new Map();
const KEYS = { 2: 'fj', 4: 'erdf', 6: 'uiojkl', 8: 'uiopjkl;', 10: 'yuiophjkl;' };
// the 808 pad always fits: it plays the note the loop's own bass is on, about to play, or played last
function bassNote() { const w = here(), a = w.notes.bass; if (!a.length) return 24 + STYLES[O.st].key; const t = w.local, n = a.find(n => n.t <= t + .02 && n.t + n.d > t + .12) || a.find(n => n.t > t && n.t - t < .3) || a.filter(n => n.t <= t).pop() || a[a.length - 1]; return n.p; }
function press(i, el) {
  const p = PADS[i]; if (!p || down.has(i)) return; C.unlock(); const x = { stop: null }; down.set(i, x);
  if (p.bass) { // a note held into the next one slides there
    const held = [...down].filter(([k, v]) => k != i && v.stop), n = p.semi == null ? bassNote() + p.up : root() + p.semi; x.stop = C.youNote(bassInst(), n, 100, held.length > 0);
    for (const [, v] of held) { v.stop(C.ctx.currentTime + .02); v.stop = null; if (v.rec) v.rec(); v.rec = null; } const at = spot(); x.rec = at && (() => put(at, null, n, 100, held.length > 0)); if (riff && p.deg != null) tryRiff(p.deg); }
  else { const k = kit()[p.drum]; C.youDrum(k, 104); put(spot(), k); if (O.roll) roll(x, k); }
  el.classList.add('hit'); say(riff ? null : '');
}
function release(i) { const x = down.get(i); if (!x) return; down.delete(i); clearTimeout(x.tm); if (x.stop) x.stop(C.ctx.currentTime + .03); if (x.rec) x.rec(); const el = $(`[data-k="${i}"]`); if (el) el.classList.remove('hit'); }
const letAll = () => { for (const i of [...down.keys()]) release(i); };
const ROLLS = [['Roll', 0], ['Roll 16', .25], ['Roll 32', .125], ['Roll 3s', 1 / 6]];
function roll(x, k) { // hold a drum and it repeats, in time with the loop
  const g = ROLLS[O.roll][1], beat = C.beat(); let n = 0, w = C.playing() ? (g - (C.where().local % g)) * beat : g * beat; if (w < .05) w += g * beat; let t = C.ctx.currentTime + w;
  const go = () => { if (t - C.ctx.currentTime < .06) { C.youDrum(k, n++ % 2 ? 98 : 74, t); put(spot(t), k, 0, n % 2 ? 74 : 98); t += g * C.beat(); } x.tm = setTimeout(go, 15); }; go();
}

// ---------- riffs to learn on the six notes: [sixteenth, which note, how long], two bars. It plays once for you, then the pads light up
const RIFFS = [['Creep', [[0, 0, 6], [10, 1, 2], [12, 0, 4], [16, 0, 6], [26, 3, 2], [28, 2, 4]]], ['Climb', [[0, 0, 3], [6, 1, 2], [8, 2, 3], [14, 3, 2], [16, 4, 6], [24, 3, 3], [28, 1, 4]]],
  ['Fall', [[0, 5, 4], [6, 4, 2], [8, 3, 6], [16, 2, 3], [20, 1, 3], [24, 0, 7]]], ['Stutter', [[0, 0, 2], [3, 0, 2], [6, 0, 4], [11, 1, 1], [12, 3, 4], [16, 0, 2], [19, 0, 2], [22, 4, 4], [28, 3, 2], [30, 1, 2]]]];
let riff = null; // k: which, n: passes since you picked it (0 waiting, 1 it plays, 2 on you play), pp: where the last frame was, ok: the notes you got
function pickRiff() { const k = riff ? riff.k + 1 : 0; endDemo(); riff = k < RIFFS.length ? { k, n: 0, pp: -1, ok: new Set(), stop: null } : null; stage(); if (riff) { say('Listen first.'); if (!C.playing()) play(); } else say(''); }
function endDemo() { if (riff && riff.stop) { riff.stop(C.ctx.currentTime + .02); riff.stop = null; } for (const e of box.querySelectorAll('.k8pad.show')) e.classList.remove('show'); }
function riffStep(pp) {
  if (!riff) return; const N = RIFFS[riff.k][1].filter(x => x[0] / 4 < S().num * 2);
  if (riff.pp < 0 ? pp < .3 : pp < riff.pp - 1) { endDemo(); if (riff.n > 1) { const a = riff.ok.size, b = N.length; say(a == b ? 'All ' + b + '. You have it.' : a ? `${a} of ${b}. Again.` : 'Your turn. Hit each pad as it fills.'); } riff.n++; riff.ok.clear(); if (riff.n == 2) say('Your turn. Hit each pad as it fills.'); riff.at = 0; } else if (riff.pp < 0) return void (riff.pp = pp > 1 ? pp : -1);
  riff.pp = pp; if (riff.n != 1) return; const x = N[riff.at];
  if (riff.off != null && pp >= riff.off) { endDemo(); riff.off = null; }
  if (x && pp >= x[0] / 4) { const last = riff.stop; endDemo(); riff.stop = C.youNote(bassInst(), root() + NOTES[x[1]][0], 96, !!last); riff.off = (x[0] + x[2]) / 4; const i = PADS.findIndex(p => p.deg == x[1]), e = $(`[data-k="${i}"]`); if (e) e.classList.add('show'); riff.at++; }
}
function tryRiff(deg) { if (riff.n < 2) return; const pp = (C.passPos() - lagB() + S().num * 2) % (S().num * 2); RIFFS[riff.k][1].forEach(([st, g], i) => { const d = Math.abs(st / 4 - pp); if (g == deg && Math.min(d, S().num * 2 - d) < .3) riff.ok.add(i); }); }

// ---------- timing: the sound is opened afresh, then you tap along with eight clicks and the gap is kept
let cal = null;
async function calibrate() {
  letAll(); endDemo(); riff = null; if (C.playing()) C.stop(); cal = { at: [], d: [] }; const me = cal; stage(); if (!await C.reopen() || cal != me) return; const t0 = C.ctx.currentTime + .9; await C.load([], ['808_rim']);
  for (let i = 0; i < 8; i++) { cal.at.push(t0 + i * .6); C.youDrum('808_rim', i % 4 ? 88 : 118, t0 + i * .6); } cal.tm = setTimeout(() => calDone(me), 900 + 8 * 600 + 200);
}
function calTap(e) { if (!cal) return; const t = C.ctx.currentTime - Math.max(0, Math.min(.1, (performance.now() - e.timeStamp) / 1000)); let b = 9; for (const a of cal.at) if (Math.abs(t - a - .06) < Math.abs(b - .06)) b = t - a; if (b < .5) cal.d.push(b); const n = $('#k8CalN'); if (n) n.textContent = '•'.repeat(cal.d.length); }
function calDone(me) {
  if (cal != me) return; const d = cal.d.slice(1).sort((a, b) => a - b), m = d[d.length >> 1]; cal = null; stage(); if (d.length < 4 || d[d.length - 2] - d[1] > .16) return say('Not steady enough to tell. Try once more.');
  O.lag = Math.round(Math.max(0, Math.min(.45, m)) * 1000) / 1000; keep(); say(O.lag > .14 ? `Set to ${Math.round(O.lag * 1000)} ms. That's a lot: Bluetooth does this, so use the phone's speaker or a cable.` : `Set to ${Math.round(O.lag * 1000)} ms. Lights and Loop it now match your ears.`);
}
function calOff() { if (cal) { clearTimeout(cal.tm); cal = null; } }

// ---------- Loop it: what you tap while it is on stays in the loop, pulled gently toward the sixteenths
// lag: how long after it is made a sound leaves the speaker, in beats. You tap to what you hear, so a tap belongs that much earlier
const lagB = () => (O.lag ?? C.outLag()) / C.beat();
function spot(t) {
  if (!rec || !C.playing() || !flat) return null; const w = here(), s = S(), num = s.num, n = s.sec ? s.sec.length : 1; let ix = w.ix, bars = w.bars, l = w.local + (t ? (t - C.ctx.currentTime) / C.beat() : -lagB());
  if (l < -.12) { if (s.sec) { const id = s.order[(w.oi - 1 + s.order.length) % s.order.length]; ix = w.oi < 0 ? ix : s.sec.findIndex(x => x.id == id); bars = ix == s.cur ? s.bars : s.sec[ix].bars; } l += bars * num; }
  const q = Math.round(l * 4) / 4, end = bars * num; return { i: q >= end ? 0 : Math.max(0, q), o: Math.round(Math.max(-.12, Math.min(.12, (l - q) * .5)) * 1000) / 1000, sec: q >= end && s.sec ? (ix + 1) % n : ix, l, end };
}
function put(a, k, p, v, lg) {
  if (!a) return; const s = S(), own = !s.sec || a.sec == s.cur, X = own ? s : s.sec[a.sec];
  if (k) { const list = X.hits, h = { t: a.i, k, v: v || 100, y: 1 }; if (a.o) h.o = a.o; if (list.some(x => x.y && x.k == k && Math.abs(x.t - a.i) < .01)) return; list.push(h); }
  else { const w = here(), d = Math.max(.2, Math.min(a.end - a.i, (w.ix == a.sec && w.local - lagB() > a.l ? w.local - lagB() : a.end) - a.l)), N = own ? s.lanes.bass.notes : X.notes.bass; N.push({ t: a.i, d: Math.round(d * 100) / 100, p, v: 100, y: 1, ...(lg ? { lg: 1 } : {}) }); N.sort((x, y) => x.t - y.t); }
  C.touch(); drawRec();
}
const mineIn = () => { const s = S(), a = []; for (const X of s.sec ? s.sec.map((x, i) => i == s.cur ? { h: s.hits, n: s.lanes.bass.notes } : { h: x.hits, n: x.notes.bass }) : [{ h: s.hits, n: s.lanes.bass.notes }]) a.push(X.h, X.n); return a; };
const taps = () => mineIn().reduce((n, a) => n + a.filter(x => x.y).length, 0);
function wipe() { for (const a of mineIn()) for (let i = a.length; i--;) if (a[i].y) a.splice(i, 1); C.touch(); drawRec(); say('Your taps are cleared.'); }
function drawRec() { const b = $('#k8Rec'), n = taps(), c = $('#k8Clear'); if (b) { b.classList.toggle('on', rec); b.setAttribute('aria-pressed', rec); } if (c) c.hidden = !n; }

// ---------- where the music is, and which drum rhythm that is
function here() {
  const s = S(), w = C.playing() ? C.where() : { oi: s.songPlay ? 0 : -1, local: 0 }, ix = s.sec ? w.oi >= 0 ? s.sec.findIndex(x => x.id == s.order[w.oi]) : s.cur : 0, live = !s.sec || ix == s.cur, X = live ? s : s.sec[ix];
  return { oi: w.oi, local: w.local, ix, id: s.sec ? s.sec[ix].id : 'A', name: s.sec ? s.sec[ix].name : '', bars: live ? s.bars : X.bars, hits: X.hits, notes: live ? { bass: s.lanes.bass.notes } : X.notes, out: s.omute && s.omute[w.oi] || '' };
}
function rhythm() { // the strip: one bar of kick, clap and hats, grouped as you count it
  const w = here(), s = S(); let m = map && map[w.id] || { r: '', m: s.num + '/' + s.den, g: s.group }; if (m.o && (w.local < m.o[0] - .01 || w.local >= m.o[1] - .01)) m = { r: 'Breather', m: s.num + '/' + s.den, g: s.group, at: w.local < m.o[0] - .01 ? 0 : m.o[1] };
  if (m.at) { const R = (w.bars * s.num - m.at) % s.num; if (R > .01 && w.bars * s.num - m.at < s.num * 2) { const r = w.bars * s.num - m.at; Object.assign(m, r % 1 ? { m: r * 2 + '/8', g: [r * 2] } : { m: r + '/4', g: [r] }); } } // a hole after the odd bars that isn't whole bars long
  const from = m.at || (m.o ? m.o[0] : 0), [n, d] = m.m.split('/').map(Number), len = m.b || (d == 8 ? n / 2 : n), bar = Math.floor((w.local - from) / len + 1e-6), a = from + bar * len;
  const key = [w.oi, w.id, bar, m.r, a, w.hits.length, step].join(); if (now && now.key == key) return now; const last = now; now = { key, a, len, r: m.r, m: m.m, hits: w.hits };
  const el = $('.k8rh'); if (!el) return now; const row = r => r == 'kick' || r == 'boom' ? 0 : isHat(r) || r == 'ride' || r == 'bell' ? 2 : r == 'snare' || r == 'clap' || r == 'rim' || r == 'ghost' ? 1 : -1, X = x => Math.round(x / len * 9000) / 10;
  let q = 0, g = ''; const unit = m.b ? m.b / n : len / n; (m.g || [n]).forEach((k, i) => { g += `<rect x="${X(q)}" y="0" width="${X(q + k * unit) - X(q) - 4}" height="96" class="g${i % 2}"/>`; q += k * unit; });
  for (let i = 0; i < n; i++) g += `<path d="M${X(i * unit) + 2} 90v6" class="t"/>`;
  const seen = {}, hs = w.out.includes('d') ? [] : w.hits.filter(h => h.t >= a - .02 && h.t < a + len - .02 && (step < 0 || !cover({ f: 'd', h })));
  for (const h of hs) { const r = row(type(h.k)); if (r < 0) continue; const x = X(h.t - a), id = r + ':' + x; if (seen[id] >= h.v) continue; seen[id] = h.v; g += `<rect x="${x + 2}" y="${6 + r * 29}" width="${Math.min(34, 900 / len / 4 - 8)}" height="22" rx="4" class="r${r}" opacity="${h.v > 85 ? 1 : h.v > 55 ? .7 : .4}"/>`; }
  el.querySelector('svg').innerHTML = `${g}<rect class="ph" x="0" y="0" width="5" height="96"/>`;
  el.querySelector('b').textContent = m.r || 'Your beat'; el.querySelector('.k8m').textContent = m.m + (m.g && m.g.length > 1 && (d == 8 || n > 4) ? ' · ' + m.g.join('+') : '');
  el.querySelector('small').textContent = flat ? '' : w.name;
  if (last && (last.r != m.r || last.m != m.m)) { el.classList.remove('new'); void el.offsetWidth; el.classList.add('new'); }
  timeline(w.oi); return now;
}
const strip = () => `<div class="k8rh" role="status" aria-live="off"><div><b></b><span class="k8m"></span><small></small></div><p aria-hidden="true"><span>Kick</span><span>Clap</span><span>Hats</span></p><svg viewBox="0 0 900 96" preserveAspectRatio="none" aria-hidden="true"></svg></div>`;
function frame() {
  if (!open) return; playIco(); const r = rhythm(), on = C.playing(), ph = $('.ph');
  if (r && ph) { const x = on ? (here().local - lagB() - r.a) / r.len : 0; ph.style.transform = `translateX(${Math.max(0, Math.min(1, x)) * 900}px)`; ph.style.opacity = on ? 1 : 0; }
  if (on && O.tab == 'kit' && step < 0) lights(); if (!flat) { const b = $('.k8bar i'), len = total(); if (b) b.style.width = on ? Math.min(100, C.passPos() / len * 100) + '%' : '0'; }
  cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(frame); else for (const e of box.querySelectorAll('.k8pad i')) e.style.transform = '';
}
// Show me: a pad fills up just before the loop's own part would play it
function lights() {
  const w = here(), end = w.bars * S().num;
  const lb = lagB(), two = S().num * 2, pp = (C.passPos() - lb + two) % two; riffStep(pp);
  PADS.forEach((p, i) => { const e = $(`[data-k="${i}"] i`); if (!e) return; let n = 0; if (riff && p.deg != null) { let best = 9; if (riff.n > 1) for (const [st, g] of RIFFS[riff.k][1]) if (g == p.deg && st / 4 < two) { let d = st / 4 - pp; if (d < -.06) d += two; if (d < best) best = d; } n = best < .75 ? 1 - Math.max(0, best) / .75 : 0; } else if (O.guide && !(p.bass ? p.up : 0)) { const T = p.drum && DRUM[p.drum][1]; let best = 9; for (const h of p.bass ? w.notes.bass : w.hits) if (!h.y && (p.bass ? p.deg == null || (h.p - root() + 48) % 12 == p.semi % 12 && (p.deg > 0 || h.p <= root()) && (p.deg < 5 || h.p > root()) : h.v > 55 && T.includes(type(h.k)))) { let d = h.t - w.local + lb; if (d < -.06) d += end; if (d < best) best = d; } n = best < .5 ? 1 - Math.max(0, best) * 2 : 0; } e.style.transform = `scaleY(${n.toFixed(3)})`; });
}

// ---------- the gauge
// six styles fill its width; with more it is wider than the phone and slides sideways
const GW = 200 / 3 * Math.max(6, IDS.length), GX = GW / 2, GR = GW * GW / 145, GY = GR + 12, STEP_A = GW * .98 / IDS.length / GR * 180 / Math.PI, ang = i => (i - (IDS.length - 1) / 2) * STEP_A, pol = (r, a) => [GX + r * Math.sin(a * Math.PI / 180), GY - r * Math.cos(a * Math.PI / 180)].map(x => x.toFixed(1)).join(' ');
const gauge = () => `<div class="k8g" role="radiogroup" aria-label="808 style" ><div class="dial8" style="--n:${IDS.length};--w:${GW / 4}%;--m:${(GW / 74).toFixed(2)}"><svg viewBox="0 0 ${GW.toFixed(1)} 74" aria-hidden="true">${IDS.map((k, i) => { const a = ang(i) - STEP_A / 2 + 1.5 / GR * 57, b = ang(i) + STEP_A / 2 - 1.5 / GR * 57; return `<path class="z z${i}" d="M${pol(GR, a)}A${GR} ${GR} 0 0 1 ${pol(GR, b)}L${pol(GR - 16, b)}A${GR - 16} ${GR - 16} 0 0 0 ${pol(GR - 16, a)}z"/><text transform="rotate(${ang(i)} ${GX} ${GY})" data-l="${k}">${STYLES[k].name.split('|').map((w, j, a) => `<tspan x="${GX}" y="${44 + j * 14}">${esc(w)}</tspan>`).join('')}</text>`; }).join('')}<g class="nd" style="transform-origin:${GX}px ${GY}px"><path d="M${GX - 9} 1h18l-9 22z"/></g></svg>${IDS.map((k, i) => `<button role="radio" data-st="${k}" style="grid-column:${i + 1}" aria-label="${esc(STYLES[k].full || STYLES[k].name)}"></button>`).join('')}</div></div>`;
function needle() { const i = IDS.indexOf(O.st), g = $('.k8g'); if (g.scrollWidth > g.clientWidth) g.scrollTo({ left: (i + .5) / IDS.length * g.scrollWidth - g.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('.nd').style.transform = `rotate(${ang(i)}deg)`; for (const b of box.querySelectorAll('.k8g [data-st]')) b.setAttribute('aria-checked', b.dataset.st == O.st); for (const t of box.querySelectorAll('.k8g text')) t.classList.toggle('on', t.dataset.l == O.st); box.querySelectorAll('.k8g .z').forEach((z, j) => z.classList.toggle('on', j == i)); }

// ---------- loading a loop or a track
const cache = {};
// a track's file keeps all its notes in its sections, but the player takes the section that is open (the first) from the song's top level: put them there too, or it plays silent
const filled = j => { const x = j.sec && j.sec[j.cur || 0]; if (x && !j.hits.length && !Object.values(j.lanes).some(l => l.notes && l.notes.length)) { j.hits = x.hits; j.bars = x.bars; for (const k in j.lanes) j.lanes[k].notes = x.notes[k] || []; } return j; };
const fetchTrack = id => cache[id] = cache[id] || fetch('tracks808/' + id + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => C.tidy(filled(j))).catch(e => { delete cache[id]; throw e; });
const total = () => S().order ? S().order.reduce((a, id) => a + (S().sec.find(x => x.id == id) || {}).bars * S().num, 0) : S().bars * S().num;
async function songOf(id) { const b = beatOf(id); if (b) return M.song(b, O.mv); return dup(await fetchTrack(id)); }
const setMap = id => { const b = beatOf(id); flat = !!b; map = b ? { A: 0, B: 0, C: 0, D: 0 } : trackOf(id).map; if (b) for (const k in map) map[k] = { r: b.r, m: b.num + '/4', g: b.num == 5 ? [3, 2] : [2, 2] }; };
async function use(id, go, whole) { // put it on the player; keeps playing if it was, or starts when go is set: as soon as its opening is here, or all of it if whole
  const me = ++ask, was = C.playing(); letAll(); rec = false; say(was || go ? 'Loading sounds…' : '');
  let s; try { s = await songOf(id); if (me != ask || !open) return; if (was || go) { const bad = await (whole ? C.loadSong(s) : C.loadOpening(s)); if (me != ask || !open) return; if (bad) say('Some sounds couldn\'t be loaded, so they stay silent. Check you\'re online.'); } } catch (e) { if (me == ask) say('That one couldn\'t be loaded. Check you\'re online and try again.'); return; }
  if ($('#k8Msg') && $('#k8Msg').textContent == 'Loading sounds…') say('');
  setMap(id); now = null; if (was && flat) C.relend(s); else { C.stop(); C.lend(s); if (was || go) C.start(); }
  parts(); wet(); C.loadSong(s).then(bad => { if (bad && me == ask && open) say('Some sounds couldn\'t be loaded, so they stay silent. Check you\'re online.'); }); C.load([], Object.values(kit())); bpm(); drawRec(); frame(); return true;
}
const wet = () => C.youDelay([0, .3, .55][O.dly], .75), bpm = () => { const e = $('#k8Bpm'); if (e) e.textContent = S().bpm; };
function playIco() { const b = $('#k8Play'), on = C.playing(); if (!b || b.dataset.on === String(on)) return; b.dataset.on = on; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${on ? '<rect x="6" y="5" width="12" height="14" rx="1" fill="#012a28"/>' : '<path d="M7 4l14 8-14 8z" fill="#012a28"/>'}</svg>`; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); }
async function play(whole) { C.unlock(); if (C.playing()) { C.stop(); letAll(); frame(); return; } if (O.tab == 'lib') return playTrack(cur || list()[0].id); const me = ++ask; say('Loading sounds…'); const bad = await (flat || whole === true ? C.loadSong(S()) : C.loadOpening(S())); if (me != ask || !C.lent() || !open) return; say(bad ? 'Some sounds couldn\'t be loaded, so they stay silent.' : ''); C.start(); frame(); }

// ---------- the kit tab
const chip = (id, on, name, x) => `<button class="chip${on ? ' on' : ''}" id="${id}" aria-pressed="${!!on}"${x || ''}>${name}</button>`;
function drawKit() {
  const y = O.you, id = O.src[O.st], X = STYLES[O.st], el = $('#k8Body');
  el.innerHTML = `<div class="k8row"><select id="k8Src" aria-label="Play over">${`<optgroup label="Loops">${BEATS.filter(b => b.st == O.st).map(b => `<option value="${b.id}">${esc(b.name)}: ${esc(b.r)}${b.num != 4 ? ', ' + b.num + '/4' : ''}</option>`).join('')}</optgroup><optgroup label="Full tracks">${TRACKS.filter(t => t.st == O.st).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</optgroup>`}</select>${chip('k8Perf', perf, 'Perform')}</div>
  ${strip()}<div class="k8tl thin" role="group" aria-label="Parts of the track" hidden></div>
  <div id="k8Stage"></div>
  <div class="k8how" role="group"${step < 0 ? ' hidden' : ''} aria-label="How it's made"><span>How it's made</span>${X.how.map((h, i) => `<button data-how="${i}" class="${i == step ? 'on' : ''}" aria-pressed="${i == step}">${['Kick', 'Clap', 'Hats', '808', 'Chords'][i]}</button>`).join('')}</div>
  <div class="msg" id="k8Msg" role="status"></div>
  <div class="sbdock strike"><span class="tempo"><button id="k8Dn" aria-label="Slower">${ic('minus')}</button><output id="k8Bpm" aria-label="Tempo">${S().bpm}</output><button id="k8Up" aria-label="Faster">${ic('plus')}</button></span><button class="play" id="k8Play"></button><span class="k8rec"><button class="chip" id="k8Rec" aria-pressed="false"><i></i>Loop it</button><button class="chip" id="k8Jam"><i></i><span>Record</span></button></span></div>
  <details class="sbmore more8"><summary>More</summary><div class="row"><button class="chip" id="k8How">How it's made</button><button class="chip" id="k8Cal">Fix the timing</button></div>
   <div class="row" role="group" aria-label="You play"><span>Just play the</span>${chip('k8yhats', 0, 'Hats')}${chip('k8yback', 0, 'Snare + kick')}</div>
   <div class="row">${chip('k8Mv', O.mv, 'Chords move', beatOf(id) ? '' : ' hidden')}${chip('k8Guide', O.guide, 'Show me when')}<button class="chip" id="k8Clear" hidden>Clear my taps</button><button class="chip" id="k8Open">Open in Studio</button></div>
   <div class="row"><label>Drum sounds <select id="k8Kit">${IDS.map(k => `<option value="${k}"${k == (kitOf || O.st) ? ' selected' : ''}>${esc(STYLES[k].full || STYLES[k].name)}</option>`).join('')}</select></label></div>
   <div class="dials">${[['decay', 'Boom', .15, 2.5], ['depth', 'Drop', 0, 1], ['punch', 'Punch', 0, 1]].map(([k, n, a, b]) => `<label class="dial"><span>${n}</span><input type="range" data-d="${k}" min="${a}" max="${b}" step=".01" value="${(S().k808 || {})[k] ?? .5}"></label>`).join('')}</div>
   <p class="hint">Hold a pad with Roll on and it repeats. Hold one 808 note into the next and it slides. Fix the timing helps when the sound and the lights drift apart. On a keyboard, use U I O P and J K L ; for the whole kit.</p></details>`;
  $('#k8Src').value = id; stage(); playIco(); drawRec(); const on = (q, f) => { $(q).onclick = f; };
  $('#k8Src').onchange = async e => { const v = e.target.value, old = O.src[O.st]; O.src[O.st] = v; $('#k8Mv').hidden = !beatOf(v); step = -1; stage(); if (await use(v)) keep(); else if ($('#k8Src') && O.src[O.st] == v) { O.src[O.st] = old; $('#k8Src').value = old; } marks(); };
  on('#k8Mv', () => { O.mv = !O.mv; keep(); tog('#k8Mv', O.mv); use(O.src[O.st]); });
  on('#k8Perf', () => perform(!perf)); on('#k8Jam', P.record);
  on('#k8Play', play); on('#k8Rec', () => { rec = !rec && flat; drawRec(); say(rec ? C.playing() ? 'Tap away. What you play stays in the loop.' : 'Press play, then tap. What you play stays in the loop.' : flat ? '' : 'Pick a loop first. Full tracks can\'t be added to.'); });
  const tempo = d => { const v = Math.max(60, Math.min(190, S().bpm + d)); C.edit(() => { S().bpm = v; }); bpm(); wet(); }; on('#k8Dn', () => tempo(-2)); on('#k8Up', () => tempo(2));
  on('#k8Guide', () => { O.guide = !O.guide; keep(); tog('#k8Guide', O.guide); }); on('#k8Clear', wipe); on('#k8How', () => { up(); walk(0); }); on('#k8Cal', () => { if (step >= 0) { step = -1; marks(); } up(); calibrate(); }); on('#k8Open', toStudio);
  $('#k8Kit').onchange = e => { kitOf = e.target.value; C.load([], Object.values(kit())); stage(); };
  for (const r of box.querySelectorAll('[data-d]')) { r.oninput = () => { S().k808 = Object.assign({ pitch: 46, depth: .4, decay: .8, punch: .5 }, S().k808, { [r.dataset.d]: +r.value }); C.touch(); }; }
  for (const b of box.querySelectorAll('[data-how]')) b.onclick = () => walk(+b.dataset.how == step ? -1 : +b.dataset.how);
  now = null; frame();
}
const tog = (q, on) => { const b = $(q); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } };
const up = () => { const m = $('#k8Body .more8'); if (m) m.open = false; scrollTo({ top: 0 }); };
const marks = () => { const h = $('.k8how'); if (h) h.hidden = step < 0; box.querySelectorAll('[data-how]').forEach((b, i) => { b.classList.toggle('on', i == step); b.setAttribute('aria-pressed', i == step); }); };
async function walk(i) { // a tab builds the beat up to that layer, with one line on what to listen for
  letAll(); calOff(); endDemo(); riff = null; step = i; if (i >= 0 && !beatOf(O.src[O.st])) { O.src[O.st] = BEATS.find(b => b.st == O.st).id; $('#k8Src').value = O.src[O.st]; $('#k8Mv').hidden = false; C.stop(); await use(O.src[O.st]); if (step != i) return; }
  C.cover(cover); stage(); marks(); now = null; if (i >= 0 && !C.playing()) play(); else frame();
}
// Perform plays the whole beat, except where taps you looped have taken a part over
const parts = () => C.cover(O.tab == 'kit' && (!perf || taps()) ? cover : null);
async function perform(on) {
  letAll(); calOff(); endDemo(); riff = null; step = -1; rec = false; perf = on; tog('#k8Perf', on); marks(); drawRec(); parts(); now = null; if (!on) P.close(); stage(); if (!on) { frame(); return; }
  if (!P.state().last && !C.playing()) await play(); else frame(); if (perf) P.hint();
}
function stage() {
  const e = $('#k8Stage'), y = O.you; if (!e) return; letAll(); $('#k8Body').classList.toggle('perf', perf);
  if (perf) { PADS = []; P.open(e, { say, play: () => { if (!C.playing()) return play(); }, title: () => (beatOf(O.src[O.st]) || trackOf(O.src[O.st])).name, rec: () => $('#k8Jam'), lag: () => O.lag ?? C.outLag() }); return; }
  if (step >= 0) { const h = STYLES[O.st].how[step]; e.innerHTML = `<div class="k8card"><p>${esc(h.t)}</p><details class="sbmore"><summary>Tell me more</summary><p>${esc(h.more)}</p></details><div class="tools"><button class="btn" id="k8Back">Back to the pads</button>${step < 4 ? '<button class="btn mus" id="k8Next">Add the next part</button>' : ''}</div></div>`; $('#k8Back').onclick = () => walk(-1); if (step < 4) $('#k8Next').onclick = () => walk(step + 1); return; }
  if (cal) { e.innerHTML = `<div class="k8card k8cal"><p>Tap along with the clicks</p><button class="k8pad" id="k8CalPad"><b>Tap</b></button><span id="k8CalN" aria-hidden="true"></span><button class="btn" id="k8CalX">Cancel</button></div>`; $('#k8CalPad').onpointerdown = ev => { ev.preventDefault(); calTap(ev); }; $('#k8CalX').onclick = () => { calOff(); stage(); say(''); }; return; }
  PADS = pads(); const n = PADS.length, notes = PADS.some(p => p.deg != null); if (!notes) { endDemo(); riff = null; }
  e.innerHTML = `<div class="k8pads n${n}">${PADS.map((p, i) => `<button class="k8pad ${p.bass ? 'p-bass' : 'p-' + p.drum}" data-k="${i}"><i></i><b>${esc(p.name)}</b></button>`).join('')}</div>
  <div class="k8fx">${chip('k8yall', y.all, 'Drums')}${chip('k8ybass', y.bass, '808')}${chip('k8Dly', O.dly, ['Delay', 'Delay 1', 'Delay 2'][O.dly])}${chip('k8Roll', O.roll, ROLLS[O.roll][0], notes && n == 6 ? ' hidden' : '')}${notes ? chip('k8Riff', riff, riff ? RIFFS[riff.k][0] : 'Learn a riff') : ''}</div>`; tog('#k8yhats', y.hats && !y.all); tog('#k8yback', y.back && !y.all); if (notes) $('#k8Riff').onclick = pickRiff;
  for (const k of ['all', 'bass', 'hats', 'back']) $('#k8y' + k).onclick = () => { if (step >= 0) { step = -1; marks(); } if (k == 'all') y.all = !y.all; else if (k == 'bass') { if (y.all && !y.bass) y.all = y.hats = y.back = false; y.bass = !y.bass; } else { if (y.all) { y.all = false; y.hats = y.back = false; } y[k] = !y[k]; } keep(); stage(); C.cover(cover); $('#k8y' + k).focus({ preventScroll: true }); };
  $('#k8Dly').onclick = () => { O.dly = (O.dly + 1) % 3; keep(); wet(); stage(); $('#k8Dly').focus({ preventScroll: true }); }; $('#k8Roll').onclick = () => { O.roll = (O.roll + 1) % 4; keep(); stage(); $('#k8Roll').focus({ preventScroll: true }); };
  for (const b of e.querySelectorAll('.k8pad')) { const i = +b.dataset.k; b.onpointerdown = ev => { if (ev.button) return; ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* gone already */ } press(i, b); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => release(i); b.oncontextmenu = ev => ev.preventDefault(); b.onclick = ev => { if (!ev.detail) { press(i, b); setTimeout(() => release(i), 160); } }; }
}
document.addEventListener('keydown', e => { if (!open || O.tab != 'kit' || step >= 0 || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const i = (KEYS[PADS.length] || '').indexOf(e.key.toLowerCase()); if (i >= 0) { const b = $(`[data-k="${i}"]`); if (b) press(i, b); } });
document.addEventListener('keyup', e => { if (!open || O.tab != 'kit') return; const i = (KEYS[PADS.length] || '').indexOf(e.key.toLowerCase()); if (i >= 0) release(i); });
addEventListener('blur', letAll);
async function toStudio() { // your taps in, the parts you took over out
  const s = dup(S()), was = C.playing(); if (O.tab == 'kit' && taps()) { const f = X => { X.hits = X.hits.filter(h => h.y || !cover({ f: 'd', h })); const N = X.lanes ? X.lanes.bass : X.notes; const k = X.lanes ? 'notes' : 'bass'; N[k] = N[k].filter(n => n.y || !cover({ f: 'n', k: 'bass', n })); }; f(s); (s.sec || []).forEach((x, i) => { if (i != s.cur) f(x); else { x.hits = s.hits; x.notes.bass = s.lanes.bass.notes; } }); s.drumRows = [...new Set([...s.drumRows, ...Object.values(kit())])]; }
  if (await C.openBeat(C.tidy(s), 'drums') && was) C.start();
}

// ---------- the library: tap one and it plays on through all of them, each starting on the beat the last one ends
let cur = '', order = [], ready = null;
const list = () => TRACKS.filter(t => t.st == O.st), icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="currentColor"/></svg>`;
function queue() { const a = TRACKS.map(t => t.id); if (O.shuf) for (let i = a.length; --i > 0;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } order = a; }
const near = d => order[(order.indexOf(cur) + d + order.length) % order.length];
function drawLib() {
  const el = $('#k8Body'), t = trackOf(cur) || list()[0];
  el.innerHTML = `<div class="k8now"><p><b>${esc(t.name)}</b><small>${esc(t.by ? t.by : 'Original')}</small></p>${strip()}<div class="k8tl" role="group" aria-label="Parts of the track"></div></div>
  <div class="tools"><button class="btn" id="k8All">${ic('play')} Play all ${TRACKS.length}</button>${chip('k8Shuf', O.shuf, 'Shuffle')}<button class="btn" id="k8Over">Play over it</button></div>
  <div class="msg" id="k8Msg" role="status"></div>
  <div class="more one k8list">${list().map(x => `<button class="row2${x.id == t.id ? ' cur' : ''}" data-t="${x.id}"><i class="gl" aria-hidden="true">${ic('play')}</i><span>${esc(x.name)}<small>${esc(x.by || 'Original')} · ${x.m ? x.m + ' · ' : x.num != 4 ? x.num + '/4 · ' : ''}${mmss(x.len)}</small></span></button>`).join('')}<button class="row2" id="k8Ai"><i class="gl" aria-hidden="true">${ic('spark')}</i><span>Get an AI to write one<small>In this style, or all eight</small></span></button></div>
  <div class="sbdock strike k8ld"><button class="chip" id="k8Prev" aria-label="Previous track">${icon('M6 5h2v14H6zM20 5v14L9 12z')}</button><button class="play" id="k8Play"></button><button class="chip" id="k8Nxt" aria-label="Next track">${icon('M16 5h2v14h-2zM4 5v14l11-7z')}</button></div>`;
  const on = (q, f) => { $(q).onclick = f; }; playIco();
  on('#k8Play', play); on('#k8All', () => { queue(); playTrack(order[0]); }); on('#k8Shuf', () => { O.shuf = !O.shuf; keep(); queue(); ready = null; if (C.playing()) prep(); tog('#k8Shuf', O.shuf); });
  on('#k8Ai', () => { window.cadencePrompt.eight(O.st); C.go('aiprompt'); });
  on('#k8Prev', () => playTrack(near(-1))); on('#k8Nxt', () => playTrack(near(1)));
  on('#k8Over', async () => { const x = trackOf(cur) || list()[0], was = C.playing(); O.st = x.st; O.src[x.st] = x.id; C.once(null); O.tab = 'kit'; keep(); step = -1; tabs(); needle(); if (!C.lent() || cur != x.id || flat) { drawKit(); await use(x.id, true); } else { C.cover(cover); drawKit(); if (!was) play(); } });
  for (const b of el.querySelectorAll('[data-t]')) b.onclick = () => playTrack(b.dataset.t);
  now = null; if (C.lent()) frame();
}
function timeline(oi) { // each part of the track, as long as it lasts and named by its drums; tap to jump there
  const e = $('.k8tl'), s = S(), t = O.tab == 'kit' ? trackOf(O.src[O.st]) : trackOf(cur) || list()[0]; if (!e) return; if (O.tab == 'kit') e.hidden = flat || !t; if (!s.order || flat || !t || s.label != t.name) return; if (e.dataset.for != t.id) { e.dataset.for = t.id; let at = 0; const len = total(); e.innerHTML = s.order.map((id, i) => { const n = s.sec.find(x => x.id == id).bars * s.num, m = t.map[id], b = `<button data-at="${at}" style="flex:${n}" class="${m.m == s.num + '/' + s.den ? '' : 'odd'}" aria-label="${esc(m.r)}, ${m.m}"></button>`; at += n; return b; }).join('') + '<span class="k8bar"><i></i></span>'; for (const b of e.querySelectorAll('button')) b.onclick = async () => { if (!C.playing()) await (O.tab == 'kit' ? play(true) : playTrack(t.id, true)); if (!C.playing()) return; C.at(+b.dataset.at); now = null; }; }
  e.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i == oi && C.playing()));
}
async function playTrack(id, whole) {
  C.unlock(); if (!order.length) queue(); const t = trackOf(id), was = C.playing(); if (was) C.stop(); cur = id; ready = null; if (O.st != t.st) { O.st = t.st; needle(); } keep(); drawLib(); say('Loading sounds…');
  if (await use(id, true, whole)) { C.once(onward); prep(); mediaKeys(true); }
}
// fetch the next track while this one plays
async function prep() { const id = near(1), me = ask; try { const s = await songOf(id); await C.loadSong(s); if (me == ask && near(1) == id) ready = { id, s }; } catch (e) { /* tried again when it is due */ } }
function onward() {
  const x = ready, id = x ? x.id : near(1); ready = null; if (!x || !C.follow(x.s)) { playTrack(id); return; }
  cur = id; setMap(id); C.once(onward); C.cover(null); O.st = trackOf(id).st; keep(); ask++; if (open) { needle(); drawLib(); } prep();
}
function mediaKeys(on) { const m = navigator.mediaSession; if (m) for (const [k, d] of [['nexttrack', 1], ['previoustrack', -1]]) try { m.setActionHandler(k, on ? () => playTrack(near(d)) : null); } catch (e) { /* not on this phone */ } }

// ---------- tabs, and coming and going
function tabs() { for (const b of box.querySelectorAll('#k8Tabs button')) { const on = b.dataset.tab == O.tab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } $('#sbMake').hidden = O.tab != 'make'; $('#k8Body').hidden = O.tab == 'make'; }
function enter(t) {
  if (perf) { perf = false; P.close(); } $('#k8Body').classList.remove('perf'); letAll(); calOff(); endDemo(); riff = null; C.stop(); C.cover(null); C.once(null); mediaKeys(false); ask++; step = -1; rec = false; kitOf = null; now = null; O.tab = t; keep(); M.show(''); tabs(); needle();
  F.hide(); if (t == 'flip') { $('#sbMake').innerHTML = ''; F.show($('#k8Body'), O.st); return; }
  if (t == 'make') { $('#k8Body').innerHTML = ''; M.show('make', O.st); return; } $('#sbMake').innerHTML = '';
  if (t == 'kit') { setMap(O.src[O.st]); const b = beatOf(O.src[O.st]); C.lend(b ? M.song(b, O.mv) : M.song(BEATS.find(x => x.st == O.st), O.mv)); drawKit(); use(O.src[O.st]); }
  else { cur = (trackOf(cur) || {}).st == O.st ? cur : list()[0].id; drawLib(); use(cur); }
}
async function style(k) {
  if (k == O.st && O.tab != 'lib') return; O.st = k; keep(); needle(); kitOf = null;
  if (O.tab == 'make') { M.style(k); return; } if (O.tab == 'flip') { F.style(k); return; } if (O.tab == 'lib') { if (!C.playing()) { cur = list()[0].id; drawLib(); use(cur); } else drawLib(); return; }
  step = step >= 0 ? 0 : -1; setMap(O.src[k]); const id = O.src[k], was = C.playing(); drawKit(); if (await use(id) && was) frame();
}
box.querySelector('#k8Gauge').innerHTML = gauge();
{ const g = $('.k8g'); for (const b of g.querySelectorAll('[data-st]')) b.onclick = () => style(b.dataset.st);
  g.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const k = IDS[(IDS.indexOf(O.st) + d + IDS.length) % IDS.length]; style(k); g.querySelector(`[data-st="${k}"]`).focus(); } };
  let x0 = null; g.onpointerdown = e => { x0 = e.clientX; }; g.onpointerup = e => { if (x0 != null && g.scrollWidth <= g.clientWidth && Math.abs(e.clientX - x0) > 24) { const r = g.getBoundingClientRect(); style(IDS[Math.max(0, Math.min(IDS.length - 1, Math.floor((e.clientX - r.left) / r.width * IDS.length)))]); } x0 = null; }; }
for (const b of box.querySelectorAll('#k8Tabs button')) b.onclick = () => { if (b.dataset.tab != O.tab) enter(b.dataset.tab); };
// 808 on the title page always opens the pads
{ const t = document.querySelector('#home [data-go="sandbox808"]'); if (t) t.addEventListener('click', () => { O.tab = 'kit'; }, true); }
// what is behind More opens under the play bar, so bring it up into sight
box.addEventListener('click', e => { const m = e.target.closest('.more8>summary'); if (m) setTimeout(() => { if (m.parentNode.open) m.scrollIntoView({ block: 'start' }); }, 30); });
document.addEventListener('visibilitychange', () => { if (document.hidden) letAll(); else if (open) { now = null; if (O.tab == 'kit' || O.tab == 'lib') frame(); } });
function show(v) { document.body.classList.toggle('in808', v == 'sandbox808'); if (v != 'sandbox808') { if (open) { open = false; ask++; if (perf) { perf = false; P.close(); } letAll(); calOff(); riff = null; C.youOpen(false); cancelAnimationFrame(raf); mediaKeys(false); M.show(''); F.hide(); ready = null; } return; } open = true; C.youOpen(true); enter(O.tab); }
window.cadenceKit808 = { show, choices: O, queue: () => order, now: () => ({ cur, step, rec, rhythm: now, taps: C.lent() ? taps() : 0 }) };
})();
