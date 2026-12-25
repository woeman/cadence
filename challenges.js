// Cadence daily challenges: one small brief a day, the same for everyone, ticked off live as you build it in the Studio.
// The briefs live in challengelist.js. This file has the rules that check a beat, the daily pick, the streak, and the screen.
// The rules and the daily pick are plain functions with no page in them (window.cadenceChallenge.judge and .forDay), so
// tests/challenges.mjs can prove that every brief can be done.
//
// A brief: { id, t: title, say: one or two sentences, num, den, group?, bpm, bars, spb?, rows?: [drum ids to start with], inst?: {lane: id},
//            rules: [[kind, ...values]], tip: one line of help }
// The meter is always checked first, so it isn't listed in the rules. Rule kinds are the keys of R below.
(() => {
'use strict';
const root = typeof window != 'undefined' ? window : globalThis;
const LIST = root.cadenceChallengeList || [];
const LANE = { piano: 'piano', bass: 'bass', lead: 'lead' }, LANES = Object.keys(LANE);
const ROOTS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']; // spelled the way the piano roll spells them
const SC = { major: ['major', [0, 2, 4, 5, 7, 9, 11]], minor: ['minor', [0, 2, 3, 5, 7, 8, 10]], dorian: ['Dorian', [0, 2, 3, 5, 7, 9, 10]],
  lydian: ['Lydian', [0, 2, 4, 6, 7, 9, 11]], mixo: ['Mixolydian', [0, 2, 4, 5, 7, 9, 10]], majpent: ['major pentatonic', [0, 2, 4, 7, 9]], minpent: ['minor pentatonic', [0, 3, 5, 7, 10]],
  blues: ['blues', [0, 3, 5, 6, 7, 10]], harm: ['harmonic minor', [0, 2, 3, 5, 7, 8, 11]] };
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const w = n => NUM[n] || String(n), pl = (n, s) => w(n) + ' ' + s + (n == 1 ? '' : 's');
const ROLE = { kick: 'kick drum', snare: 'snare', hats: 'hi-hats', cymbals: 'cymbals', clap: 'claps', toms: 'toms', rim: 'side stick', perc: 'percussion' };
const ROLES = { kick: ['kick', 'boom'], snare: ['snare', 'ghost'], hats: ['chh', 'ohh', 'pedal'], cymbals: ['ride', 'bell', 'crash'], clap: ['clap'], toms: ['tom', 'tomhi', 'tomlo'], rim: ['rim'], perc: ['perc'] };
const eps = 1e-3, near = (a, b) => Math.abs(a - b) < eps, uniq = a => [...new Set(a)];
const mine = k => /^u\d+$/.test(k || '');

// what is actually in the beat: only what you would hear, section by section
function facts(S, role) {
  const secs = (S.sec && S.sec.length ? S.sec : [{ id: 'A' }]).map((x, i) => i == (S.cur || 0) || !S.sec ? { id: x.id, bars: S.bars, hits: S.hits, notes: Object.fromEntries(LANES.map(k => [k, S.lanes[k].notes])), inst: x.inst } : x);
  const out = secs.map(x => {
    const end = x.bars * S.num - eps, hits = S.drumMute ? [] : x.hits.filter(h => h.t < end && S.drumRows.includes(h.k)), notes = {};
    for (const k of LANES) notes[k] = S.lanes[k].mute ? [] : (x.notes[k] || []).filter(n => n.t < end);
    return { id: x.id, bars: x.bars, hits, notes, inst: x.inst || {}, any: hits.length + LANES.reduce((a, k) => a + notes[k].length, 0) };
  });
  const hits = out.flatMap(x => x.hits), poly = S.drumMute ? {} : Object.fromEntries(Object.entries(S.poly || {}).filter(([k]) => S.drumRows.includes(k)));
  const kinds = uniq([...hits.map(h => h.k), ...Object.keys(poly)]), notes = k => out.flatMap(x => x.notes[k]);
  const own = uniq([...kinds.filter(mine), ...out.flatMap(x => LANES.filter(k => x.notes[k].length).map(k => x.inst[k] || S.lanes[k].inst).filter(mine))]);
  const full = out.filter(x => x.any);
  return { S, secs: full, hits, kinds, poly, notes, own, all: LANES.flatMap(notes), roleOf: k => mine(k) ? 'own' : role(k), starts: x => [...x.hits.map(h => h.t), ...LANES.flatMap(k => x.notes[k].map(n => n.t))] };
}
const bars = x => Array.from({ length: x.bars }, (_, b) => b);
const groups = S => { let a = 0; return S.group.map(g => (a += g) - g); };
const barKey = (x, b, n) => JSON.stringify([x.hits.filter(h => h.t >= b * n - eps && h.t < (b + 1) * n - eps).map(h => [h.k, Math.round((h.t - b * n) * 24)]).sort(), ...LANES.map(k => x.notes[k].filter(q => q.t >= b * n - eps && q.t < (b + 1) * n - eps).map(q => [q.p, Math.round((q.t - b * n) * 24)]).sort())]);

const loud = ok => (f, r) => f.hits.filter(h => ok(h.v) && (!r || ROLES[r].includes(f.roleOf(h.k)))).length, hard = loud(v => v >= 95), soft = loud(v => v <= 50);

// each rule: [words for the checklist, is it done?, how far along (optional, shown while it isn't)]
const R = {
  mine: n => [`Use ${n == 1 ? 'a sound' : pl(n, 'sound')} you recorded or uploaded yourself`, f => f.own.length >= n, f => `${f.own.length} of ${n}`],
  ownkeys: k => [`Play a sound you recorded or uploaded as notes on the ${k}`, f => f.secs.some(x => x.notes[k].length && mine(x.inst[k] || f.S.lanes[k].inst))],
  kinds: (lo, hi) => [lo == hi ? `Use exactly ${pl(lo, 'drum sound')}` : hi ? `Use ${w(lo)} to ${pl(hi, 'drum sound')}` : `Use at least ${pl(lo, 'drum sound')}`, f => f.kinds.length >= lo && (!hi || f.kinds.length <= hi), f => `${f.kinds.length} so far`],
  hits: (lo, hi) => [hi ? (lo > 1 ? `Between ${w(lo)} and ${pl(hi, 'drum hit')} in all` : `No more than ${pl(hi, 'drum hit')} in all`) : `At least ${pl(lo, 'drum hit')}`, f => f.hits.length >= lo && (!hi || f.hits.length <= hi), f => `${f.hits.length} so far`],
  everybar: () => ['Put a drum hit in every bar', f => f.hits.length > 0 && f.secs.every(x => bars(x).every(b => x.hits.some(h => h.t >= b * f.S.num - eps && h.t < (b + 1) * f.S.num - eps)))],
  without: (...r) => [`Leave out the ${r.map(k => ROLE[k]).join(' and ')}`, f => f.hits.length > 0 && !f.kinds.some(k => r.some(x => ROLES[x].includes(f.roleOf(k))))],
  with: r => [`Use ${r == 'perc' ? 'some' : /s$/.test(ROLE[r]) ? 'the' : 'a'} ${ROLE[r]}`, f => f.kinds.some(k => ROLES[r].includes(f.roleOf(k)))],
  rest: b => [`Start nothing on beat ${w(b)}`, f => f.secs.length > 0 && !Object.keys(f.poly).length && f.secs.every(x => f.starts(x).every(t => !near(((t % f.S.num) + eps) % f.S.num - eps, b - 1)))],
  offbeat: n => [`Put at least ${pl(n, 'drum hit')} between the beats`, f => f.hits.filter(h => !near(h.t, Math.round(h.t))).length >= n, f => `${f.hits.filter(h => !near(h.t, Math.round(h.t))).length} of ${n}`],
  group: () => ['Hit a drum at the start of every group of beats', f => f.hits.length > 0 && f.secs.every(x => bars(x).every(b => groups(f.S).every(g => x.hits.some(h => near(h.t, b * f.S.num + g)))))],
  hard: (n, r) => [`Use the Hard setting for at least ${pl(n, r ? ROLE[r] + ' hit' : 'hit')}`, f => hard(f, r) >= n, f => `${hard(f, r)} of ${n}`],
  soft: (n, r) => [`Use the Soft setting for at least ${pl(n, r ? ROLE[r] + ' hit' : 'hit')}`, f => soft(f, r) >= n, f => `${soft(f, r)} of ${n}`],
  notes: (k, lo, hi) => [hi ? (lo > 1 ? `Give the ${k} ${w(lo)} to ${pl(hi, 'note')}` : `No more than ${pl(hi, 'note')} on the ${k}`) : `Give the ${k} at least ${pl(lo, 'note')}`, f => f.notes(k).length >= lo && (!hi || f.notes(k).length <= hi), f => `${f.notes(k).length} so far`],
  pitches: (k, lo, hi) => [lo == hi ? `Use exactly ${pl(lo, 'different note')} on the ${k}` : hi ? `Use ${w(lo)} to ${pl(hi, 'different note')} on the ${k}` : `Use at least ${pl(lo, 'different note')} on the ${k}`, f => { const n = uniq(f.notes(k).map(x => x.p)).length; return n >= lo && (!hi || n <= hi); }, f => `${uniq(f.notes(k).map(x => x.p)).length} so far`],
  scale: (r, s) => [`Keep every note in ${ROOTS[r]} ${SC[s][0]}`, f => f.all.length > 0 && f.all.every(n => SC[s][1].includes(((n.p - r) % 12 + 12) % 12)), f => { const bad = uniq(f.all.map(n => ((n.p - r) % 12 + 12) % 12).filter(p => !SC[s][1].includes(p))); return bad.length ? 'Outside it: ' + bad.map(p => ROOTS[(p + r) % 12]).join(', ') : ''; }],
  long: (k, d) => [`Hold a ${k} note for ${pl(d, 'beat')} or more`, f => f.notes(k).some(n => n.d >= d - .05)],
  chord: n => [`Play a chord of ${w(n)} or more piano notes together`, f => f.secs.some(x => x.notes.piano.some(a => uniq(x.notes.piano.filter(b => near(a.t, b.t)).map(b => b.p)).length >= n))],
  leap: (k, n) => [`Make the ${k} jump ${n == 12 ? 'an octave' : pl(n, 'semitone')} or more between two notes in a row`, f => f.secs.some(x => { const a = x.notes[k].slice().sort((p, q) => p.t - q.t); return a.some((q, i) => i && Math.abs(q.p - a[i - 1].p) >= n); })],
  nodrums: () => ['No drums at all', f => f.all.length > 0 && !f.hits.length && !Object.keys(f.poly).length],
  only: (...k) => [`Leave the ${LANES.filter(x => !k.includes(x)).join(' and ')} empty`, f => LANES.every(x => k.includes(x) || !f.notes(x).length) && f.hits.length + f.all.length > 0],
  tempo: (lo, hi) => [hi ? `Set the tempo between ${lo} and ${hi} bpm` : `Set the tempo to ${lo} bpm or faster`, f => f.S.bpm >= lo && (!hi || f.S.bpm <= hi), f => `${f.S.bpm} now`],
  swing: () => ['Turn up the Swing in Setup', f => f.S.swing >= .55],
  poly: n => [n ? `Add a polyrhythm of ${w(n)} hits per bar` : 'Add a polyrhythm', f => { const v = Object.values(f.poly); return n ? v.includes(n) : v.length > 0; }],
  chance: n => [`Give ${w(n)} or more hits or notes a chance of sitting out`, f => f.hits.concat(f.all).filter(x => x.c && x.c < 1).length >= n],
  vary: () => ['Make the last bar different from the first', f => f.secs.some(x => x.bars > 1 && barKey(x, 0, f.S.num) != barKey(x, x.bars - 1, f.S.num))],
  sections: n => [`Fill ${pl(n, 'section')} and use them all in the Song tab`, f => f.secs.filter(x => (f.S.order || []).includes(x.id)).length >= n, f => `${f.secs.filter(x => (f.S.order || []).includes(x.id)).length} of ${n}`],
};
// role(k) gives a drum id's job, such as kick or chh
function judge(ch, S, role) {
  const f = facts(S, role || (() => ''));
  const out = [{ text: `Stay in ${ch.num}/${ch.den}`, ok: S.num == ch.num && S.den == ch.den, at: '' }];
  for (const [k, ...a] of ch.rules) { const [text, ok, at] = R[k](...a), done = !!ok(f); out.push({ text, ok: done, at: done || !at ? '' : at(f) }); }
  return out;
}

// ---------- which day it is, on the phone's own calendar, and that day's brief. Everyone gets the same one: the list is
// dealt in its written order, and a new brief goes at the end, so adding one never reshuffles the past
const DAY1 = Date.UTC(2026, 11, 25) / 864e5;
const today = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
const forDay = (n, L = LIST) => L.length ? L[(((n - DAY1) % L.length) + L.length) % L.length] : null;
// days in a row up to now; today still open doesn't break it
function streak(done, now) { let n = 0, d = done[now] === 1 ? now : now - 1; while (done[d] === 1) { n++; d--; } return n; }

const api = root.cadenceChallenge = { judge, facts, forDay, today, streak, DAY1, RULES: R, SCALES: SC, LIST };

// ---------- the page: the title-page row, the Challenge screen, and the checklist chip in the Studio
const C = root.cadenceCore; if (!C || typeof document == 'undefined') return;
const $ = q => document.querySelector(q), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'cadence.challenge', APPSC = { majpent: 'pmaj', minpent: 'pmin' };
// done[day] is 1 when it was finished on its own day and 2 when it was caught up later: only the first kind makes a streak
let P; try { P = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
const obj = x => !!x && typeof x == 'object' && !Array.isArray(x); if (!obj(P)) P = {}; if (!obj(P.done)) P.done = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
const role = k => { const d = root.CadenceSoundLib.DR[k]; return d ? d[2] : ''; };
const dayName = n => { const d = today() - n; return d == 0 ? 'Today' : d == 1 ? 'Yesterday' : new Date(n * 864e5).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }); };
const total = () => Object.keys(P.done).length;
const active = () => { const S = C.song(); return S && Number.isInteger(S.chal) ? { day: S.chal, ch: forDay(S.chal), S } : null; };
const ic = k => `<svg class="ic"><use href="#i-${k}"/></svg>`;
const list = rules => `<ul class="chlist">${rules.map(r => `<li class="${r.ok ? 'ok' : ''}"><i aria-hidden="true">${r.ok ? ic('check') : ''}</i><span>${esc(r.text)}${r.at ? `<small>${esc(r.at)}</small>` : ''}</span><b class="sr">${r.ok ? 'Done' : 'To do'}</b></li>`).join('')}</ul>`;
const words = ch => judge(ch, C.blank(ch.num, ch.den, ch.bpm), role).map(r => ({ text: r.text.replace(/^Stay in/, 'Time signature'), ok: false }));

function matches() { // the last seven days as seven matches, lit when that day's challenge was done
  const t = today(), n = streak(P.done, t);
  return `<div class="chweek" role="img" aria-label="${n ? pl(n, 'day') + ' in a row' : 'No streak yet'}">${Array.from({ length: 7 }, (_, i) => t - 6 + i).map(d => `<i class="${P.done[d] ? 'lit' : ''}${d == t ? ' now' : ''}"></i>`).join('')}<span>${n > 1 ? n + ' days in a row' : total() ? total() + ' done so far' : 'Seven days, seven matches'}</span></div>`;
}
let shown = 0;
function screen() {
  const t = today(), ch = forDay(t); shown = t; if (!ch) return;
  const a = active(), on = a && a.day == t, ok = P.done[t];
  const past = Array.from({ length: 6 }, (_, i) => t - 1 - i).filter(d => d >= DAY1);
  $('#challenge').innerHTML = `<img class="badge" src="art/labels/challenge.svg" alt=""><h2>Daily challenge</h2>${matches()}
 <div class="chcard${ok ? ' done' : ''}"><span class="meter">${ch.num}/${ch.den}</span><h3 class="plain">${esc(ch.t)}</h3><p>${esc(ch.say)}</p>${on ? list(judge(ch, a.S, role)) : list(words(ch))}
 <div class="tools"><button class="btn red" data-chgo="${t}">${on ? 'Carry on' : ok ? 'Do it again' : 'Start the challenge'}</button></div></div>
 <div id="chTakes"></div>
 ${past.length ? `<h3 class="step">Catch up</h3><div class="more one">${past.map(d => { const c = forDay(d); return `<button class="row2" data-chgo="${d}"><i class="gl" aria-hidden="true">${ic(P.done[d] ? 'check' : 'match')}</i><span>${esc(c.t)}<small>${esc(dayName(d))}, ${c.num}/${c.den}${P.done[d] ? ', done' : ''}</small></span></button>`; }).join('')}</div>` : ''}
 <p class="hint">A new one arrives at midnight, the same for everyone. The app checks the rules, and your ears do the rest.</p>
 <div class="tools"><button class="btn" data-go="home">Home</button></div>`;
  for (const b of $('#challenge').querySelectorAll('[data-chgo]')) b.onclick = () => begin(+b.dataset.chgo);
  takes(ch);
}
// songs in the shared library that kept this challenge's name
async function takes(ch) {
  let L = []; try { L = await C.libFind(ch.t); } catch (e) {}
  const box = $('#chTakes'); if (!box || !L.length || shown != today()) return;
  box.innerHTML = `<h3 class="step">What others made</h3><div class="more one">${L.slice(0, 8).map((x, i) => `<button class="row2" data-take="${i}"><i class="gl" aria-hidden="true">${ic('play')}</i><span>${esc(x.by)}<small>${x.likes ? x.likes + ' ' + ic('heart') + ' · ' : ''}${esc(x.title)}</small></span></button>`).join('')}</div>`;
  for (const b of box.querySelectorAll('[data-take]')) b.onclick = async () => { b.disabled = true; try { await C.libPlay(L[+b.dataset.take]); } finally { b.disabled = false; } };
}
async function begin(day) {
  const ch = forDay(day), a = active(); if (!ch) return;
  if (a && a.day == day) { C.go('studio'); return; }
  const s = C.blank(ch.num, ch.den, ch.bpm), has = k => ch.rules.find(r => r[0] == k), sc = has('scale'), only = has('only');
  s.bars = s.sec[0].bars = ch.bars; if (ch.spb) s.spb = ch.spb; if (ch.group) s.group = ch.group.slice(); if (ch.rows) s.drumRows = ch.rows.slice();
  for (const k in ch.inst || {}) s.lanes[k].inst = ch.inst[k];
  if (sc) s.key = { r: sc[1], sc: APPSC[sc[2]] || sc[2] };
  s.chal = day; s.label = ch.t;
  const tune = ch.rules.find(r => r[1] in LANE && r[0] != 'only');
  await C.openBeat(s, has('mine') || has('ownkeys') ? 'sampler' : only && only[1] in LANE ? only[1] : has('nodrums') && tune ? tune[1] : 'drums');
  look(); sheet();
}

// ---------- in the Studio: a chip that counts the rules, and a sheet with the checklist
const chip = document.createElement('button'); chip.className = 'chip'; chip.id = 'chalBtn'; chip.hidden = true;
$('.topbar').insertBefore(chip, $('#meterBtn')); chip.onclick = () => sheet();
let last = '';
function look() { // runs twice a second while a challenge beat is open; cheap, and it never touches the grid
  const a = $('#studio').hidden ? null : active(); chip.hidden = !a; if (!a) { shut(); last = ''; return; }
  const r = judge(a.ch, a.S, role), n = r.filter(x => x.ok).length, all = n == r.length;
  if (all && !P.done[a.day] && C.playing() && C.passes() >= 1) finish(a);
  const s = JSON.stringify([a.day, r, P.done[a.day]]); if (s == last) return; last = s;
  chip.innerHTML = P.done[a.day] && all ? ic('check') + 'Challenge' : `${n} of ${r.length}`; chip.classList.toggle('on', all);
  chip.setAttribute('aria-label', `Daily challenge: ${n} of ${r.length} done. Show the checklist`);
  if ($('#chSheet')) fill(a, r);
}
function finish(a) {
  P.done[a.day] = a.day == today() ? 1 : 2; save();
  C.say('Challenge done: ' + a.ch.t);
  C.award('challenge-1'); if (total() >= 5) C.award('challenge-5'); if (total() >= 30) C.award('challenge-30');
  if (streak(P.done, today()) >= 7) C.award('challenge-week');
  if (facts(a.S, role).own.length) C.award('challenge-own');
}
function fill(a, r) {
  const ok = P.done[a.day] && r.every(x => x.ok), left = r.filter(x => !x.ok).length, own = facts(a.S, role).own.length;
  $('#chBody').innerHTML = `<p>${esc(a.ch.say)}</p>${list(r)}` + (ok ? `<p class="hint">Done. ${own ? 'Your own sounds stay on this phone, so send it to people as an audio file.' : 'Put it in the Library and see what others did with the same rules.'}</p><div class="tools"><button class="btn mus" id="chShare">${own ? 'Save it as audio' : 'Share it with everyone'}</button></div>`
    : `<p class="hint">${left ? esc(a.ch.tip) : 'That is every rule. Play it through once to finish.'}</p>`);
  const b = $('#chShare'); if (b) b.onclick = () => { shut(); C.toShare(own ? 'audio' : 'library'); };
}
let back = null;
function sheet() {
  const a = active(); if (!a || $('#chSheet')) return; back = document.activeElement;
  const d = document.createElement('div'); d.className = 'sheet'; d.id = 'chSheet';
  d.innerHTML = `<div class="sheetin" role="dialog" aria-modal="true" aria-labelledby="chHead"><div class="sheethead"><b id="chHead">${esc(a.ch.t)}</b><button class="btn" id="chShut">Close</button></div><div id="chBody" class="chbody"></div></div>`;
  document.body.append(d); fill(a, judge(a.ch, a.S, role));
  d.onclick = e => { if (e.target == d) shut(); }; $('#chShut').onclick = shut; $('#chShut').focus();
}
function shut() { const d = $('#chSheet'); if (d) { d.remove(); if (back && back.isConnected) back.focus(); } }
document.addEventListener('keydown', e => { if (e.key == 'Escape' && $('#chSheet')) { e.stopPropagation(); shut(); } }, true);
addEventListener('popstate', shut);
setInterval(() => { if (!document.hidden || C.playing()) look(); if (!document.hidden) turn(); }, 500);

function row() { const ch = forDay(today()), e = $('#chalToday'); if (ch && e) e.textContent = (P.done[today()] ? 'Done today: ' : 'Today: ') + ch.t; }
api.show = v => { if (v != 'studio') { shut(); look(); } if (v == 'home') row(); if (v == 'challenge') screen(); };
// past midnight the title page and the Challenge screen move on to the new day, also when they were left open
let day = today();
function turn() { if (day != today()) { day = today(); row(); } if (!$('#challenge').hidden && shown != day) screen(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) turn(); });
row();
})();
