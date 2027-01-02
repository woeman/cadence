// Cadence beat diary: one entry a day, each a handful of beats made overnight by different AI bots. Play one, light the matches to say how
// much you like it, and answer the day's question; the bots read both before they make the next ones (tools/diary.mjs, .github/workflows/diary.yml).
// An entry is diary/<date>/day.json (its tracks, and who made them) beside one song file per track. Ratings are kept on this phone, and on the
// owner's phone they also go to the song library service (library/core.js, /diary), which is where the nightly job reads them.
(() => {
'use strict';
const C = window.cadenceCore, LIB = window.CadenceSoundLib, box = document.querySelector('#diary'), $ = q => box.querySelector(q);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`, mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');
const KEY = 'cadence.diary', OWN = 'cadence.diarykey';
const WORDS = ['', 'Not for me', 'It\'s all right', 'I like it', 'Really like it', 'Love it'];
const WHY = ['Love the drums', 'Love the bass', 'Love the tune', 'Love the mood', 'Too busy', 'Too empty', 'Too cheesy', 'Sounds like the others'];
// one question a day, in turn. The answers are only a start: there is always room to type
const ASK = [['How much energy tomorrow?', ['Wild', 'Lively', 'Steady', 'Sleepy']], ['Where are you listening tomorrow?', ['On a walk', 'Working', 'Driving', 'In bed']], ['What should lead?', ['Drums', 'Bass', 'A tune', 'A texture']],
  ['Which feeling?', ['Dark', 'Warm', 'Sad', 'Mischievous', 'Huge']], ['How odd can it get?', ['Keep it in four', 'One odd bar', 'Fives and sevens', 'Lose me']], ['What do you want less of?', ['Slow ones', 'Fast ones', 'Synths', 'Pianos', 'Nothing']],
  ['Real instruments or machines?', ['Real', 'Machines', 'A bit of both', 'Neither, surprise me']], ['How full should it be?', ['Nearly empty', 'Room to breathe', 'Full', 'Wall of sound']], ['Which decade?', ['60s', '70s', '90s', '2000s', 'Not yet invented']], ['What should tomorrow go with?', ['Rain', 'Late night', 'Sunshine', 'A chase', 'Cooking']]];

// ---------- what you said, on this phone. R: ratings by day/track, A: answers by day; p marks one still to send
let D = { R: {}, A: {} }; try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.R && j.A) D = j; } catch (e) { /* start fresh */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { say('This phone has no room left, so that wasn\'t kept.'); } };
const own = () => { try { return localStorage.getItem(OWN) || ''; } catch (e) { return ''; } }, say = t => { const m = $('#dyMsg'); if (m) m.textContent = t; };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); // the bots work to Sydney time
const dayName = (d, o) => new Date(d + 'T12:00:00').toLocaleDateString('en-AU', o || { weekday: 'long', day: 'numeric', month: 'long' });
const question = d => ASK[Math.floor(Date.parse(d + 'T00:00:00Z') / 864e5) % ASK.length];
let base = null; const where = async () => { if (!base) { const r = await fetch('library.json', { cache: 'no-cache' }); base = String((await r.json()).url || '').replace(/\/+$/, ''); } return base; };
// send whatever hasn't gone yet. Each change carries its own stamp, so one made while it was on its way is sent again
let sending = null, more = false;
function send() { if (!own()) return; more = true; sending = sending || (async () => { let bad = ''; while (more && !bad) { more = false; bad = await flush(); } sending = null; sent(bad); })(); }
async function flush() {
  const todo = []; for (const k in D.R) if (D.R[k].p) { const i = k.indexOf('/'); todo.push([D.R[k], { kind: 'rate', day: k.slice(0, i), id: k.slice(i + 1), score: D.R[k].s, tags: D.R[k].t, note: D.R[k].n }]); } for (const d in D.A) if (D.A[d].p) todo.push([D.A[d], { kind: 'answer', day: d, q: question(d)[0], tags: D.A[d].t, note: D.A[d].n }]);
  for (const [x, b] of todo) { const was = x.p; try { const r = await fetch(await where() + '/diary', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ key: own(), ...b }) }); if (r.status == 401) return 'key'; if (!r.ok) return 'net'; if (x.p === was) { delete x.p; keep(); } } catch (e) { return 'net'; } } return '';
}
// what the other places you open Cadence know (the home-screen app and the browser each keep their own storage)
async function fetchMine() { if (!own()) return; try { const r = await fetch(await where() + '/diary', { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); let n = 0;
  for (const x of j.ratings || []) { const k = x.day + '/' + x.id, h = D.R[k]; if (!h || !h.p && (h.s != x.score || h.n != x.note || String(h.t) != String(x.tags))) { D.R[k] = { s: x.score, t: x.tags || [], n: x.note || '' }; n++; } }
  for (const x of j.answers || []) { const h = D.A[x.day]; if (!h || !h.p && (h.n != x.note || String(h.t) != String(x.tags))) { D.A[x.day] = { t: x.tags || [], n: x.note || '' }; n++; } } if (n) { keep(); if (open && !box.contains(document.activeElement && document.activeElement.closest('input'))) draw(); } } catch (e) { /* offline: this phone's own are shown */ } }
function sent(bad) { const e = $('#dySent'); if (!e) return; const wait = [...Object.values(D.R), ...Object.values(D.A)].some(x => x.p); e.textContent = !own() ? 'Your ratings stay on this phone.' : bad == 'key' ? 'This phone\'s diary link is out of date, so the bots can\'t hear you.' : wait ? 'Kept here. They go to the bots when you\'re back online.' : 'The bots read your ratings tonight.'; }

// ---------- the entries
let open = false, newest = '', days = null, bots = [], day = null, at = null, cur = null, ready = null, me = 0, ask = 0, why = null; const cache = {}, files = {};
const json = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); });
const botOf = id => bots.find(b => b.id == id), list = () => day ? day.groups ? day.groups.flatMap(g => day.tracks.filter(t => t.g == g.id)) : day.tracks : [], track = id => list().find(t => t.id == id), rk = id => at + '/' + id;
async function load() { const [i, b] = await Promise.all([json('diary/index.json'), json('diary/bots.json')]); bots = b.bots; days = i.days.filter(d => /^\d{4}-\d\d-\d\d$/.test(d.date) && d.date <= today()).map(d => d.date).sort(); }
async function turnTo(d) {
  const a = ++ask; if (d != at) { C.stop(); C.lend(null); cur = ready = why = null; } at = d;
  try { const x = cache[d] && d != today() ? cache[d] : await json(`diary/${d}/day.json`); if (x.own && !cache[d]) await sounds(`diary/${d}/${x.own}`); if (a != ask) return; cache[d] = day = x; } catch (e) { if (a == ask) { day = null; if (open) { draw(); say('That day couldn\'t be loaded. Check you\'re online and try again.'); } } return; }
  if (open) draw();
}
// a day can bring sounds of its own, so its tracks go on sounding as they did when you rated them
async function sounds(u) { const j = await json(u); Object.assign(LIB.SETS, j.sets); Object.assign(LIB.I, j.inst); Object.assign(LIB.DR, j.dr); }

// ---------- the screen
function draw() {
  const i = days.indexOf(at), T = list();
  box.innerHTML = `<img class="badge" src="art/labels/diary.svg" alt=""><h2>Beat diary</h2>
  <div class="dynav"><button class="chip" id="dyPrev" aria-label="The day before"${i > 0 ? '' : ' disabled'}>${ic('chev')}</button><select id="dyDay" aria-label="Day">${days.map(d => `<option value="${d}"${d == at ? ' selected' : ''}>${d == today() ? 'Today, ' + dayName(d, { weekday: 'short', day: 'numeric', month: 'short' }) : dayName(d)}</option>`).reverse().join('')}</select><button class="chip" id="dyNext" aria-label="The day after"${i >= 0 && i < days.length - 1 ? '' : ' disabled'}>${ic('chev')}</button></div>
  <p class="hint" id="dyHow">Tap a beat to play it, then light the matches: one for no, five for love.</p>
  <div class="msg" id="dyMsg" role="status"></div><div id="dyTracks"></div>${at == days[days.length - 1] ? askBox() : ''}
  <p class="hint" id="dySent"></p><div id="dyBots"></div>
  <div class="sbdock strike dydock" hidden><span class="dyon"><b></b><small></small></span><button class="play" id="dyPlay"></button><button class="chip" id="dySkip" aria-label="Next beat">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg>'}</button></div>`;
  $('#dyPrev').onclick = () => turnTo(days[i - 1]); $('#dyNext').onclick = () => turnTo(days[i + 1]); $('#dyDay').onchange = e => turnTo(e.target.value);
  const el = $('#dyTracks'); if (day) {
    const from = day.brief || day.note, said = from ? `<p class="dyfrom">${ic('chat')}<span>${esc(from)}</span></p>` : '';
    el.innerHTML = said + (day.groups ? day.groups.map((g, n) => { const t = T.filter(x => x.g == g.id); return t.length ? `<details class="fine dyg" data-g="${g.id}"${cur ? track(cur).g == g.id ? ' open' : '' : n ? '' : ' open'}><summary><span>${esc(g.name)}</span><small></small></summary>${t.map(card).join('')}</details>` : ''; }).join('') : T.map(card).join(''));
    for (const t of T) paint(t.id); el.onclick = tap; if (!T.length) say('No beats here yet.'); }
  const here = bots.filter(b => !b.nights || b.nights.includes(at)), on = here.filter(b => b.on), off = here.filter(b => !b.on); $('#dyBots').innerHTML = `<details class="fine" data-fold="dybots"><summary>Who makes these</summary><ul class="dylist">${on.concat(off).map(b => `<li class="${b.on ? '' : 'off'}"><b>${esc(b.name)}</b> <span>${esc(b.ai)}${b.on ? '' : ', switched off'}</span><p>${esc(b.say)}</p></li>`).join('')}</ul>${own() ? '' : `<p class="hint">Is this your diary? Paste your private link here once, and the bots will hear your ratings.</p><div class="row"><input class="field" id="dyKey" placeholder="Your diary link" aria-label="Your diary link" autocomplete="off"><button class="btn" id="dyLink">Link this phone</button></div>`}</details>`;
  const f = $('#dyBots details'); let F = {}; try { F = JSON.parse(localStorage.getItem('cadence.folds')) || {}; } catch (e) { /* shut */ } f.open = !!(F.dybots || F.all); if ($('#dyLink')) $('#dyLink').onclick = () => link($('#dyKey').value) || say('That isn\'t a diary link.');
  askWire(); $('#dyPlay').onclick = () => cur && C.playing() ? halt() : play(cur || (T[0] || {}).id); $('#dySkip').onclick = () => play(after(1)); dock(); sent();
}
const card = t => { const b = botOf(t.by); return `<article class="dyc" data-id="${t.id}"><button class="row2" data-play><i class="gl" aria-hidden="true"></i><span>${esc(t.name)}<small>${esc([b ? b.name + ', ' + b.ai : t.after, t.m, t.bpm && !day.groups ? t.bpm + ' bpm' : '', mmss(t.len)].filter(Boolean).join(' · '))}</small></span></button>${t.say ? `<p>${esc(t.say)}</p>` : ''}
  <div class="dyrate" role="radiogroup" aria-label="How much do you like ${esc(t.name)}?">${[1, 2, 3, 4, 5].map(n => `<button role="radio" data-n="${n}" aria-label="${n} of 5: ${WORDS[n]}"><i></i></button>`).join('')}<output></output></div><div class="dywhy"></div></article>`; };
function paint(id) { // one card: playing or not, its matches, and why
  const e = $(`.dyc[data-id="${id}"]`); if (!e) return; const r = D.R[rk(id)], s = r ? r.s : 0, on = cur == id && C.playing(); e.classList.toggle('cur', cur == id);
  const g = e.querySelector('.gl'), k = on ? 'stop' : 'play'; if (g.dataset.k != k) { g.dataset.k = k; g.innerHTML = on ? '<svg class="ic" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/></svg>' : ic('play'); e.querySelector('[data-play]').setAttribute('aria-label', (on ? 'Stop ' : 'Play ') + track(id).name); }
  e.querySelectorAll('.dyrate button').forEach((b, i) => { b.classList.toggle('lit', i < s); b.setAttribute('aria-checked', i + 1 == s); }); e.querySelector('output').textContent = WORDS[s];
  const w = e.querySelector('.dywhy'); if (why == id && r) { if (!w.firstChild) { w.innerHTML = `<div class="row">${WHY.map(t => `<button class="chip" data-tag="${t}" aria-pressed="false">${t}</button>`).join('')}</div><input class="field" maxlength="300" placeholder="Say more, if you like" aria-label="Say more about ${esc(track(id).name)}">`; const n = w.querySelector('input'); n.value = r.n || ''; n.onchange = () => { const q = D.R[rk(id)]; q.n = n.value.trim(); save(q); }; } for (const b of w.querySelectorAll('[data-tag]')) { const y = r.t.includes(b.dataset.tag); b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); } } else if (w.firstChild) w.innerHTML = '';
  const d = e.closest('.dyg'); if (d) { const G = list().filter(t => t.g == d.dataset.g), n = G.filter(t => D.R[rk(t.id)]).length; d.querySelector('summary small').textContent = n ? n + ' of ' + G.length + ' rated' : G.length + ' beats'; }
}
let stamp = 0; const save = x => { x.p = Date.now() + '-' + ++stamp; keep(); send(); sent(); };
function tap(ev) {
  const b = ev.target.closest('button'), c = ev.target.closest('.dyc'); if (!b || !c) return; const id = c.dataset.id, k = rk(id);
  if ('play' in b.dataset) return cur == id && C.playing() ? halt() : play(id);
  if (b.dataset.n) { const n = +b.dataset.n, was = why; D.R[k] = Object.assign({ t: [], n: '' }, D.R[k], { s: n }); why = id; save(D.R[k]); if (was && was != id) paint(was); return paint(id); }
  if (b.dataset.tag) { const r = D.R[k], t = b.dataset.tag; r.t = r.t.includes(t) ? r.t.filter(x => x != t) : r.t.concat(t); save(r); paint(id); }
}

// ---------- the question, for the next night's bots
function askBox() { const [q, o] = question(at), a = D.A[at] || { t: [], n: '' }; return `<div class="chcard dyask"><h3 class="plain">${esc(q)}</h3><p>Your answer shapes tomorrow's beats. Skip it and the bots go by your ratings.</p><div class="row">${o.map(x => `<button class="chip${a.t.includes(x) ? ' on' : ''}" data-a="${esc(x)}" aria-pressed="${a.t.includes(x)}">${esc(x)}</button>`).join('')}</div><input class="field" id="dyAns" maxlength="400" placeholder="Or ask for anything" aria-label="Or ask for anything" value="${esc(a.n)}"><p class="hint">The app is public, so anyone could read this. Keep it about the music.</p></div>`; }
function askWire() { const n = $('#dyAns'); if (!n) return; const d = at, A = () => D.A[d] = D.A[d] || { t: [], n: '' };
  for (const b of box.querySelectorAll('[data-a]')) b.onclick = () => { const a = A(), x = b.dataset.a, y = !a.t.includes(x); a.t = y ? a.t.concat(x) : a.t.filter(z => z != x); b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); save(a); }; n.onchange = () => { const a = A(); a.n = n.value.trim(); save(a); }; }

// ---------- playing
const after = d => { const L = list(); return (L[(L.findIndex(t => t.id == cur) + d + L.length) % L.length] || {}).id; };
// a track keeps all its notes in its sections; the player takes the open section from the top level, so put the first one there
const fill = j => { const x = j.sec && j.sec[j.cur || 0]; if (x && !j.hits.length && !Object.values(j.lanes).some(l => l.notes && l.notes.length)) { j.hits = x.hits; j.bars = x.bars; for (const k in j.lanes) j.lanes[k].notes = x.notes[k] || []; } return j; };
const song = id => { const u = `diary/${at}/${id}.json`, t = track(id); return (files[u] = files[u] || json(u).then(j => { const s = C.tidy(fill(Object.assign({ hits: [] }, j))); s.label = t.name; s.click = false; return s; }).catch(e => { delete files[u]; throw e; })).then(s => JSON.parse(JSON.stringify(s))); };
function halt() { me++; C.stop(); say(''); marks(); }
const marks = () => { for (const t of list()) paint(t.id); dock(); };
async function play(id) {
  if (!id) return; C.unlock(); const a = ++me, was = cur; C.stop(); cur = id; ready = null; if (was && was != id) paint(was); reveal(); dock(); say('Loading ' + track(id).name + '…');
  try { const s = await song(id); if (a != me || !open) return; const bad = await C.loadOpening(s); if (a != me || !open) return; C.lend(s); C.start(); C.once(onward); say(bad ? 'Some sounds couldn\'t be loaded, so they stay silent.' : ''); C.loadSong(s); marks(); prep(); watch(); }
  catch (e) { if (a == me) { say('That one couldn\'t be loaded. Check you\'re online and try again.'); marks(); } }
}
const reveal = () => { const e = $(`.dyc[data-id="${cur}"]`), d = e && e.closest('.dyg'); if (d && !d.open) d.open = true; if (e) paint(cur); };
async function prep() { const id = after(1), a = me; try { const s = await song(id); await C.loadSong(s); if (a == me && after(1) == id) ready = { id, s }; } catch (e) { /* tried again when it is due */ } }
// one beat runs into the next; the last of the day stops there
function onward() { const L = list(), last = L.length && L[L.length - 1].id == cur, x = ready; ready = null; if (last) { setTimeout(halt, 200); return; } if (!x || !C.follow(x.s)) { play(after(1)); return; } const was = cur; me++; cur = x.id; C.once(onward); paint(was); reveal(); dock(); prep(); }
let seen = null; function watch() { clearInterval(seen); seen = setInterval(() => { if (!open || !C.playing()) { clearInterval(seen); if (open) marks(); } }, 300); } // stopped from the lock screen, or by a call
function dock() { const d = $('.dydock'); if (!d) return; d.hidden = !cur; if (!cur) return; const t = track(cur), on = C.playing(), b = $('#dyPlay'); d.querySelector('b').textContent = t.name; const L = list(); d.querySelector('small').textContent = `${L.indexOf(t) + 1} of ${L.length}`; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${on ? '<rect x="6" y="5" width="12" height="14" rx="1" fill="#012a28"/>' : '<path d="M7 4l14 8-14 8z" fill="#012a28"/>'}</svg>`; }

// ---------- coming and going, and the private link that makes this phone the diary's own
function link(t) { const m = String(t || '').trim().match(/(?:#diary=|^)([A-Za-z0-9_-]{20,60})$/); if (!m) return false; try { localStorage.setItem(OWN, m[1]); } catch (e) { return false; } for (const o of [D.R, D.A]) for (const k in o) o[k].p = o[k].p || Date.now() + '-' + ++stamp; keep(); send(); if (open && days) { draw(); say('Linked. The bots will hear your ratings.'); } return true; }
async function show(v) {
  if (v != 'diary') { if (open) { open = false; me++; ask++; cur = ready = null; C.stop(); C.once(null); } return; } open = true; if (!days) box.innerHTML = '<h2>Beat diary</h2><p class="hint">Opening the diary…</p>';
  try { await load(); } catch (e) { if (open && !days) box.innerHTML = '<h2>Beat diary</h2><p class="hint">The diary couldn\'t be loaded. Check you\'re online, then come back.</p>'; if (!days) return; }
  if (!open) return; send(); fetchMine(); const d = days[days.length - 1]; await turnTo(at && newest == d ? at : d); newest = d; // stay on the day you were reading, unless a new one has come
}
addEventListener('online', send);
function hash() { const h = location.hash; if (!/^#diary(=|$)/.test(h)) return; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* stays in the address */ } link(h); C.go('diary'); }
window.cadenceDiary = { show, tracks: list, now: () => cur, kept: () => D };
addEventListener('hashchange', hash); hash();
})();
