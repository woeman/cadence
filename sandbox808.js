// Cadence 808: the beat maker. Pads pick a sound, big steps place it, and the bass is the 808 itself, tuned and sliding (slide808 in
// sounds.js). The beat here is an ordinary Cadence song that the studio's own player borrows while the screen is open (C.lend), so it
// sounds the same once it is opened in the Studio. kit808.js is the rest of the 808 dashboard: the finger drum kit and the library.
(() => {
'use strict';
const C = window.cadenceCore, L = window.CadenceSoundLib, box = document.querySelector('#sbMake'), $ = q => box.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dup = o => JSON.parse(JSON.stringify(o)), ic = n => `<svg class="ic"><use href="#i-${n}"/></svg>`;
const KEY = 'cadence.808', NN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'], nn = p => NN[p % 12] + (Math.floor(p / 12) - 1);

// ---------- the styles and beats are in beats808.js; how to add one is at its top
const { STYLES, BEATS } = window.cadenceBeats808;
const DRUMS = [['kick', 'Kick'], ['snare', 'Snare'], ['clap', 'Clap'], ['rim', 'Rim'], ['chh', 'Closed hat'], ['ohh', 'Open hat'], ['ride', 'Ride'], ['perc', 'Perc'], ['shaker', 'Shaker']];
const PADS = [...DRUMS, ['bass', '808 bass'], ['keys', 'Chords'], ['lead', 'Riff']];
const LANE = { bass: 'bass', keys: 'piano', lead: 'lead' };
const PERC = { f_pipe: 'Pipe', f_tom: 'Low tom', du_conga: 'Conga', congamute: 'Conga', kt_knock: 'Knock', du_wood: 'Wood block', jb_stir: 'Brush', jb_tomlo: 'Low tom', fl_snap: 'Snap', jb_tap: 'Brush', rm_tomlo: 'Low tom', '808_conga': 'Conga', '808_cowbell': 'Cowbell', '808_clave': 'Clave', '808_tomlo': 'Low tom' };
const padName = k => k == 'perc' ? PERC[kit().perc] || 'Perc' : PADS.find(p => p[0] == k)[1];
const VEL = { X: 108, x: 90, o: 66, g: 42 };
const beatOf = id => BEATS.find(b => b.id == id), r3 = x => Math.round(x * 1000) / 1000;

// ---------- a beat as a Cadence song
const drumHits = (k, rows, kit, lean, num) => rows.split('|').flatMap((bar, b) => [...bar].flatMap((c, i) => VEL[c] ? [mkHit(b * num + i / 4, kit[k], VEL[c], leanOf(k, lean))] : []));
const mkHit = (t, k, v, o) => o ? { t, k, v, o } : { t, k, v };
const leanOf = (k, lean) => k == 'snare' || k == 'clap' ? lean[0] : k == 'kick' || k == 'rim' ? 0 : lean[1];
const bassNotes = b => b.bass.map(([s, p, l, sl], i, A) => { const n = { t: s / 4, d: r3(l / 4 - (A[i + 1] && A[i + 1][0] == s + l ? 0 : .03)), p, v: 100 }; if (sl) n.lg = 1; return n; });
const chordAt = (b, s) => { let c = b.chords[0][1]; for (const [a, n] of b.chords) if (s >= a) c = n; return c; };
const compNotes = b => b.comp.flatMap(([s, l, v]) => chordAt(b, s).map(p => ({ t: s / 4, d: r3(l / 4 - .03), p, v })));
const leadNotes = b => (b.lead || []).map(([s, p, l, v, sl]) => Object.assign({ t: s / 4, d: r3(l / 4 - .02), p, v: v || 90 }, sl ? { lg: 1 } : {}));
// moving: with the three cells that carry the chords on, as sections B, C and D
function song(b, moving) {
  const X = STYLES[b.st], hits = d => Object.keys(d).flatMap(k => drumHits(k, d[k], X.kit, b.lean, b.num)).concat(X.grit ? [{ t: 0, k: X.grit, v: 90 }] : []);
  const s = { v: 1, bpm: b.bpm, num: b.num, den: 4, group: b.num == 5 ? [3, 2] : [2, 2], spb: 4, swing: b.sw, sw16: 2, bars: 2, rev: .14, click: false, feel: .5, fs: X.fs, key: { r: X.key, sc: 'minor' }, drumVol: b.dv || .8,
    k808: Object.assign({ pitch: 46 }, b.k8), fx: { bass: { sc: r3(b.pump * .8) }, piano: { sc: b.pump, rev: .12, flt: b.st == 'kay' ? -.18 : 0 }, drums: { dirt: X.dirt || 0, cmp: .2 }, lead: { rev: .18, dly: .12, sc: r3(b.pump * .5) } },
    lanes: { piano: { inst: b.keys, vol: b.kv || 1, mute: false, notes: compNotes(b) }, bass: { inst: b.bs, vol: b.bv || .74, mute: false, notes: bassNotes(b) }, lead: { inst: b.li || 'tapeflute', vol: b.lv || .7, mute: false, notes: leadNotes(b) } },
    drumRows: DRUMS.map(d => X.kit[d[0]]), hits: hits(b.d), label: b.name + ', 808' };
  return moving ? progress(s, b, c => hits(Object.assign({}, b.d, c.d))) : s;
}
// the bars after the first two: each cell's own chords, bass and riff, over the drums that hitsOf gives it
function progress(s, b, hitsOf) {
  const cell = (id, notes, hits) => ({ id, name: '', bars: 2, notes, hits });
  s.sec = [cell('A', { piano: s.lanes.piano.notes, bass: s.lanes.bass.notes, lead: s.lanes.lead.notes }, s.hits), ...b.prog.map((c, i) => { const x = Object.assign({}, b, c); return cell('BCD'[i], { piano: compNotes(x), bass: bassNotes(x), lead: c.lead || !b.lead ? leadNotes(x) : [] }, hitsOf(c)); })];
  s.cur = 0; s.order = ['A', 'B', 'C', 'D']; s.songPlay = true; return s;
}

// ---------- what you have done to each beat, kept on this phone. BOX.b[id] = {s: the song, m: muted pads, l: [snare lean, hat lean]}
let st = 'kay', BOX = { st: 'kay', cur: {}, b: {}, mv: false }, moving = false; for (const b of BEATS) BOX.cur[b.st] = BOX.cur[b.st] || b.id;
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && typeof j == 'object') { if (STYLES[j.st]) BOX.st = j.st; for (const k in STYLES) if (j.cur && (beatOf(j.cur[k]) || {}).st == k) BOX.cur[k] = j.cur[k]; if (j.b && typeof j.b == 'object') BOX.b = j.b; BOX.mv = j.mv === true; } } catch (e) { /* start fresh */ }
st = BOX.st; moving = BOX.mv;
const save = () => { if (!C.lent() || !B) return; const s = dup(C.song()); for (const k of ['sec', 'order', 'omute', 'cur', 'songPlay']) delete s[k]; BOX.b[B.id] = { s, m: [...mute], l: lean.slice() }; keep(); };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(BOX)); } catch (e) { /* no room: it still plays */ } };
let B = null, mute = new Set(), lean = [0, 0], past = [];
let pad = 'kick', bar = 0, vel = 'x', len = 2, slide = false, pitch = 33, ask = 0, msg = '', raf = 0, lit = -1;
const kit = () => STYLES[st].kit, S = () => C.song(), steps = () => S().num * 4, at = i => (bar * steps() + i) / 4, near = (a, b) => Math.abs(a - b) < 1e-3;

// the song for a beat: as you left it, or fresh. Muted drums are left out of the rows, which is what the player goes by
function pull(id, fresh) {
  const b = beatOf(id), k = fresh ? null : BOX.b[id]; let s = null, m = [], l = b.lean.slice();
  if (k && k.s) try { s = C.tidy(Object.assign(dup(k.s), { drumRows: song(b).drumRows })); if (s.num != b.num || s.bars != 2 || s.spb != 4) s = null; else { m = (Array.isArray(k.m) ? k.m : []).filter(x => PADS.some(p => p[0] == x)); if (Array.isArray(k.l) && k.l.length == 2 && k.l.every(x => typeof x == 'number' && Math.abs(x) <= .1)) l = k.l.slice(); } } catch (e) { s = null; }
  s = s || song(b); return { b, s: moving ? progress(s, b, () => s.hits) : s, m, l };
}
const sync = s => { s.drumRows = DRUMS.map(d => kit()[d[0]]).filter((x, i) => !mute.has(DRUMS[i][0])); s.lanes.bass.mute = mute.has('bass'); s.lanes.piano.mute = mute.has('keys'); s.lanes.lead.mute = mute.has('lead'); if (s.sec) for (const x of s.sec.slice(1)) x.hits = s.hits; return s; };
function take(x) { B = x.b; st = B.st; mute = new Set(x.m); lean = x.l; sync(x.s); const ps = x.s.lanes.bass.notes.map(n => n.p); if (!scale().includes(pitch) || !ps.includes(pitch)) pitch = ps[0] || 24 + STYLES[st].key; }
async function pick(id, fresh) {
  const me = ++ask, x = pull(id, fresh), was = C.playing(), s = x.s; msg = '';
  if (was) { say('Loading sounds…'); await C.loadSong(s); if (me != ask || !C.lent()) return; }
  if (!fresh) past = []; take(x); C.playing() ? C.relend(s) : C.lend(s); BOX.st = st; BOX.cur[st] = B.id; keep(); if (fresh) save(); draw(); C.loadSong(s);
}
// one change, one Undo
const mark = () => { past.push(JSON.stringify({ s: S(), m: [...mute], l: lean })); if (past.length > 40) past.shift(); };
const did = q => { sync(S()); C.touch(); save(); draw(q); };
function undo() { const j = past.pop(); if (!j) return; const x = JSON.parse(j); take({ b: B, s: x.s, m: x.m, l: x.l }); C.relend(x.s); save(); draw('#sbUndo'); }

// ---------- placing sounds
function tapStep(i) {
  const t = at(i), s = S(), q = `[data-step="${i}"]`; C.unlock(); mark();
  if (kit()[pad]) {
    const k = kit()[pad], h = s.hits.find(h => h.k == k && near(h.t, t));
    if (h) s.hits = s.hits.filter(x => x !== h); else { s.hits.push(mkHit(t, k, VEL[vel], leanOf(pad, lean))); if (!C.playing()) C.hearDrum(k, VEL[vel]); }
  } else {
    const L = s.lanes[LANE[pad]], mono = pad != 'keys', end = s.num * s.bars, old = L.notes.filter(n => near(n.t, t));
    const next = Math.min(end, ...L.notes.filter(n => n.t > t + .01).map(n => n.t)), room = next - t, d = r3(Math.min(len / 4 - (len / 4 < room - .01 ? .03 : 0), room));
    const same = old.length && (!mono || old[0].p == note() && near(old[0].d, d) && !!old[0].lg == slide);
    L.notes = L.notes.filter(n => !old.includes(n));
    if (!same) {
      for (const n of L.notes) if (n.t < t && n.t + n.d > t) n.d = r3(t - n.t); // one note at a time, as on a real 808 bass line
      const add = (mono ? [note()] : chordAt(B, bar * steps() + i)).map(p => Object.assign({ t, d, p, v: pad == 'bass' ? 100 : { X: 92, x: 80, o: 64 }[vel] }, mono && slide ? { lg: 1 } : {}));
      L.notes = L.notes.concat(add).sort((a, b) => a.t - b.t || a.p - b.p); if (!C.playing()) for (const n of add) C.hearNote(L.inst, n.p, .35, n.v);
    }
  }
  did(q);
}
// new parts picked from this style's own beats, one sound at a time, so what comes out still belongs to the style
function mix() {
  mark(); const s = S(), any = a => a[Math.floor(Math.random() * a.length)], pool = BEATS.filter(b => b.st == st), n = s.num * 4, fit = r => r.split('|').map(b => (b + b).slice(0, n)).join('|'), none = ('.'.repeat(n) + '|').repeat(2).slice(0, -1);
  const from = any(pool.filter(b => b.num == s.num)); s.hits = DRUMS.flatMap(([k]) => { const own = pool.filter(b => b.d[k]), b = any((k == 'kick' || k == 'clap') && own.length ? own : pool); return drumHits(k, b.d[k] ? fit(b.d[k]) : none, kit(), lean, s.num); });
  // one beat keeps its backbeat on the snare and hardly claps; parts from two beats must not leave the bar without one
  if (!s.hits.some(h => (h.k == kit().clap || h.k == kit().snare) && h.v > 100)) s.hits = s.hits.filter(h => h.k != kit().clap).concat(drumHits('clap', fit('....X.......X...|....X.......X...'), kit(), lean, s.num));
  s.lanes.bass.notes = bassNotes(from); s.lanes.piano.notes = compNotes(from); const q = any(pool.filter(b => b.num == s.num)); if (q.li) { s.lanes.lead.inst = q.li; s.lanes.lead.notes = leadNotes(q); }
  did('#sbMix'); say('A new mix of this style\'s parts. Undo brings the last one back.');
}

// ---------- the screen
const say = t => { msg = t; const m = $('#sbMsg'); if (m) m.textContent = t; };
const scale = () => { const r = STYLES[st].key, a = []; for (let p = 28; a.length < 14; p++) if ([0, 2, 3, 5, 7, 8, 10].includes((p - r + 120) % 12)) a.push(p); return a; };
const seg = (id, lab, list, val) => `<span class="seg big" id="${id}" role="group" aria-label="${lab}">${list.map(([v, n]) => `<button data-v="${v}" class="${v === val ? 'on' : ''}" aria-pressed="${v === val}">${n}</button>`).join('')}</span>`;
const items = k => kit()[k] ? S().hits.filter(h => h.k == kit()[k]) : S().lanes[LANE[k]].notes;
const up = () => pad == 'lead' ? 36 : 0, note = () => pitch + up(); // the riff plays on the same keys as the bass, three octaves up
function strip(k) { // the whole two bars of a sound, small, inside its pad
  const N = S().num * 8, bass = k == 'bass' || k == 'lead', ps = bass ? items(k).map(n => n.p) : [], lo = Math.min(...ps), hi = Math.max(...ps, lo + 1), seen = {};
  return `<svg viewBox="0 0 ${N} 10" preserveAspectRatio="none" aria-hidden="true"><path d="M${N / 2} 0v10" class="mid"/>${items(k).map(n => { const x = r3(n.t * 4); if (!bass && seen[x]) return ''; seen[x] = 1; const y = bass ? 7 - 7 * (n.p - lo) / (hi - lo) : n.v > 100 || n.d ? 0 : n.v > 80 ? 2 : n.v > 50 ? 4 : 6; return `<rect x="${x + .1}" y="${r3(y)}" width="${n.d ? r3(Math.max(.8, n.d * 4 - .2)) : .8}" height="${bass ? 3 : 10 - y}"/>`; }).join('')}</svg>`;
}
function stepHTML(i) {
  const t = at(i), a = items(pad), n = a.find(x => near(x.t, t)), tie = !n && a.find(x => x.d && x.t < t && x.t + x.d > t + .02), beat = Math.floor(i / 4) + 1, sub = i % 4;
  const mono = pad == 'bass' || pad == 'lead', lab = n ? mono ? nn(n.p) : '' : sub ? '' : beat, how = n ? mono ? nn(n.p) + (n.lg ? ', slides' : '') : n.v > 100 ? 'hard' : n.v > 55 ? 'on' : 'soft' : tie ? 'still ringing' : 'empty';
  return `<button class="sbstep b${(beat - 1) % 5}${n ? ' on' : ''}${tie ? ' tie' : ''}${n && n.lg ? ' sl' : ''}" data-step="${i}" style="--v:${n ? r3(.42 + .58 * Math.min(1, n.v / 100)) : 0}" aria-pressed="${!!n}" aria-label="Beat ${beat}, sixteenth ${sub + 1}: ${how}">${lab}</button>`;
}
const ms = x => { const v = Math.round(Math.abs(x) * 60000 / S().bpm); return v < 2 ? 'On the grid' : v + ' ms ' + (x < 0 ? 'early' : 'late'); };
const pc = x => x ? Math.round(x * 100) + '%' : 'Off';
const DIALS = [ // id, name, low, high, step, read, write, say
  ['decay', 'Boom', .15, 2.5, .05, s => s.k808.decay, (s, v) => { s.k808.decay = v; }, v => v.toFixed(2) + ' s', 8], ['depth', 'Drop', 0, 1, .01, s => s.k808.depth, (s, v) => { s.k808.depth = v; }, pc, 8], ['punch', 'Punch', 0, 1, .01, s => s.k808.punch, (s, v) => { s.k808.punch = v; }, pc, 8],
  ['pump', 'Pump', 0, 1, .01, s => s.fx.piano.sc, (s, v) => { s.fx.piano.sc = v; s.fx.bass.sc = r3(v * .8); }, pc, 8],
  ['swing', 'Swing', .5, .75, .01, s => s.swing, (s, v) => { s.swing = v; }, v => v == .5 ? 'Straight' : Math.round(v * 100) + '%'],
  ['ls', 'Snare and clap', -.08, .08, .002, () => lean[0], (s, v) => setLean(s, 0, v), ms], ['lh', 'Hats and shaker', -.08, .08, .002, () => lean[1], (s, v) => setLean(s, 1, v), ms]];
function setLean(s, i, v) { lean[i] = v = Math.abs(v) < .003 ? 0 : r3(v); for (const [k] of DRUMS) { if (k == 'kick' || k == 'rim' || (k == 'snare' || k == 'clap') != !i) continue; for (const h of s.hits) if (h.k == kit()[k]) { if (v) h.o = v; else delete h.o; } } }
const dials = snd => `<div class="dials">${DIALS.filter(d => !!d[8] == snd).map(([id, n, a, b, e, get, , f]) => `<label class="dial"><span>${n} <output id="so_${id}">${f(get(S()))}</output></span><input type="range" id="sd_${id}" min="${a}" max="${b}" step="${e}" value="${get(S())}"></label>`).join('')}</div>`;

let more = false;
function draw(focus) {
  const s = S(), N = steps(), drum = !!kit()[pad], sx = $('.sbbeats') ? $('.sbbeats').scrollLeft : 0; lit = -1;
  box.innerHTML = `<div class="sbbeats" role="group" aria-label="Beat">${BEATS.filter(b => b.st == st).map(b => `<button class="chip${b == B ? ' on' : ''}" data-b="${b.id}" aria-pressed="${b == B}">${esc(b.name)}${b.num != 4 ? ` <small>${b.num}/4</small>` : ''}</button>`).join('')}</div>
  <div class="sbpads" role="group" aria-label="Sounds">${PADS.map(([k]) => `<button class="sbpad${k == pad ? ' on' : ''}${mute.has(k) ? ' mu' : ''}" data-pad="${k}" aria-pressed="${k == pad}"><span>${padName(k)}${mute.has(k) ? ' <small>muted</small>' : ''}</span>${strip(k)}</button>`).join('')}</div>
  <div class="sbhead"><b>${padName(pad)}</b>${seg('sbBar', 'Bar', [[0, 'Bar 1'], [1, 'Bar 2']], bar)}<button class="chip${mute.has(pad) ? ' on' : ''}" id="sbMute" aria-pressed="${mute.has(pad)}">${mute.has(pad) ? 'Muted' : 'Mute'}</button></div>
  <div class="sbsteps" role="group" aria-label="Steps">${Array.from({ length: N }, (_, i) => stepHTML(i)).join('')}</div>
  ${pad == 'bass' || pad == 'lead' ? `<div class="sbkeys" role="group" aria-label="Note">${scale().map(p => `<button data-p="${p}" class="${p == pitch ? 'on' : ''}${(p - STYLES[st].key) % 12 ? '' : ' root'}" aria-pressed="${p == pitch}">${nn(p + up())}</button>`).join('')}</div>` : ''}
  ${drum ? `<div class="row sbopt">${seg('sbVel', 'How hard the next hit is', [['o', 'Soft'], ['x', 'Mid'], ['X', 'Hard']], vel)}<button class="chip" id="sbClear">Clear</button><button class="chip" id="sbUndo"${past.length ? '' : ' disabled'}>Undo</button></div>`
    : `<div class="row sbopt"><label>Length ${seg('sbLen', 'Length in sixteenths', [1, 2, 3, 4, 6].map(n => [n, n]), len)}</label>${pad != 'keys' ? `<button class="chip${slide ? ' on' : ''}" id="sbSlide" aria-pressed="${slide}">Slide</button>` : ''}<button class="chip" id="sbClear">Clear</button><button class="chip" id="sbUndo"${past.length ? '' : ' disabled'}>Undo</button></div>`}
  <div class="msg" id="sbMsg" role="status">${esc(msg)}</div>
  <div class="sbdock strike"><span class="tempo"><button id="sbDn" aria-label="Slower">${ic('minus')}</button><output id="sbBpm" aria-label="Tempo">${s.bpm}</output><button id="sbUp" aria-label="Faster">${ic('plus')}</button></span><button class="play" id="sbPlay"></button><button class="btn" id="sbMix">${ic('dice')} <span>Mix<i> it up</i></span></button></div>
  <details class="sbmore more8" id="sbMore"${more ? ' open' : ''}><summary>More</summary>
  <div class="row"><button class="chip${moving ? ' on' : ''}" id="sbMove" aria-pressed="${moving}">Chords move</button><button class="chip" id="sbOpen">Open in Studio</button></div>
  <div class="row"><label>808 sound <select id="sbSnd">${[['slide808', 'Round'], ['square808', 'Square'], ['dist808', 'Blown out'], ['clip808', 'Clipped'], ['fold808', 'Folded'], ['reese808', 'Reese'], ['growl808', 'Growl'], ['dbpizz', 'Double bass']].map(([v, n]) => `<option value="${v}"${v == s.lanes.bass.inst ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>
  ${dials(true)}${dials(false)}
  <div class="row"><button class="chip${s.sw16 == 1 ? ' on' : ''}" id="sbKick" aria-pressed="${s.sw16 == 1}">Swing the kick too</button><button class="chip" id="sbReset">Start this beat over</button></div></details>`;
  $('.sbbeats').scrollLeft = sx; $('#sbMore').ontoggle = e => { more = e.target.open; }; playIco(); wire(); if (focus) { const e = $(focus); if (e && !e.disabled) e.focus({ preventScroll: true }); }
}
function wire() {
  const all = (q, fn) => { for (const b of box.querySelectorAll(q)) b.onclick = () => fn(b); }, on = (q, fn) => { const e = $(q); if (e) e.onclick = fn; }, segs = (id, fn) => all(`#${id} button`, b => { fn(b.dataset.v); msg = ''; draw(`#${id} [data-v="${b.dataset.v}"]`); });
  all('[data-b]', async b => { if (b.dataset.b == B.id) return; await pick(b.dataset.b); const e = $(`[data-b="${B.id}"]`); if (e) e.focus({ preventScroll: true }); });
  all('[data-pad]', b => { C.unlock(); pad = b.dataset.pad; msg = ''; hearPad(); draw(`[data-pad="${pad}"]`); });
  all('[data-step]', b => { msg = ''; tapStep(+b.dataset.step); });
  all('[data-p]', b => { pitch = +b.dataset.p; C.hearNote(S().lanes[LANE[pad]].inst, note(), .5, 100); draw(`[data-p="${pitch}"]`); });
  segs('sbBar', v => { bar = +v; }); segs('sbVel', v => { vel = v; }); segs('sbLen', v => { len = +v; });
  $('#sbSnd').onchange = e => { mark(); S().lanes.bass.inst = e.target.value; did('#sbSnd'); hear8(); };
  on('#sbSlide', () => { slide = !slide; draw('#sbSlide'); });
  on('#sbMute', () => { mark(); mute.has(pad) ? mute.delete(pad) : mute.add(pad); did('#sbMute'); });
  on('#sbClear', () => { if (!items(pad).length) return; mark(); if (kit()[pad]) S().hits = S().hits.filter(h => h.k != kit()[pad]); else S().lanes[LANE[pad]].notes = []; msg = padName(pad) + ' is clear in both bars. Undo brings it back.'; did('#sbClear'); });
  on('#sbMove', () => { moving = BOX.mv = !moving; keep(); const s = dup(S()); for (const k of ['sec', 'order', 'omute', 'cur', 'songPlay']) delete s[k]; if (moving) progress(s, B, () => s.hits); C.relend(sync(s)); draw('#sbMove'); });
  on('#sbKick', () => { mark(); S().sw16 = S().sw16 == 1 ? 2 : 1; did('#sbKick'); });
  for (const [id, , , , , get, put, f, snd] of DIALS) { const r = $('#sd_' + id); let dn = 0; r.oninput = () => { if (!dn) { mark(); dn = 1; $('#sbUndo').disabled = false; } put(S(), +r.value); $('#so_' + id).textContent = f(get(S())); C.touch(); }; r.onchange = () => { dn = 0; save(); if (snd && id != 'pump' && !C.playing()) hear8(); }; }
  const tempo = d => { const v = Math.max(60, Math.min(190, S().bpm + d)); if (v == S().bpm) return; mark(); C.edit(() => { S().bpm = v; }); save(); $('#sbBpm').textContent = v; $('#sbUndo').disabled = false; $('#so_ls').textContent = ms(lean[0]); $('#so_lh').textContent = ms(lean[1]); };
  on('#sbDn', () => tempo(-2)); on('#sbUp', () => tempo(2));
  on('#sbPlay', play); on('#sbMix', mix); on('#sbUndo', undo);
  on('#sbReset', async () => { mark(); await pick(B.id, true); say('Back to how it came. Undo brings your changes back.'); });
  on('#sbOpen', openIt);
}
const hear8 = () => { C.unlock(); C.hearNote(S().lanes.bass.inst, pitch, .9, 100); };
function hearPad() { if (kit()[pad]) C.hearDrum(kit()[pad], 95); else if (pad == 'bass') hear8(); else if (pad == 'lead') C.hearNote(S().lanes.lead.inst, note(), .4, 95); else for (const p of chordAt(B, bar * steps())) C.hearNote(S().lanes.piano.inst, p, .3, 80); }
function playIco() { const b = $('#sbPlay'), on = C.playing(); if (!b || b.dataset.on === String(on)) return; b.dataset.on = on; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${on ? '<rect x="6" y="5" width="12" height="14" rx="1" fill="#012a28"/>' : '<path d="M7 4l14 8-14 8z" fill="#012a28"/>'}</svg>`; b.setAttribute('aria-label', on ? 'Stop' : 'Play'); }
async function play() {
  C.unlock(); if (C.playing()) { C.stop(); frame(); return; } const me = ++ask; say('Loading sounds…');
  const bad = await C.loadSong(S()); if (me != ask || !C.lent()) return; say(bad ? 'Some sounds couldn\'t be loaded, so they stay silent. Check you\'re online.' : ''); C.start(); cancelAnimationFrame(raf); frame();
}
// light the step that sounds, while its bar is the one on screen
function frame() {
  if (!C.lent()) return; playIco(); const on = C.playing(), i = on ? Math.floor(C.pos() * 4 + 1e-6) % (steps() * 2) : -1;
  if (i != lit) { lit = i; const N = steps(), j = i < 0 || Math.floor(i / N) != bar ? -1 : i % N; box.querySelectorAll('.sbstep').forEach((e, n) => e.classList.toggle('now', n == j)); }
  if (on) raf = requestAnimationFrame(frame);
}
async function openIt() {
  const s = dup(S()), was = C.playing(), off = [...mute].filter(k => kit()[k]); if (!moving) for (const k of ['sec', 'order', 'omute', 'cur', 'songPlay']) delete s[k];
  s.hits = s.hits.filter(h => s.drumRows.includes(h.k)); if (s.sec) for (const x of s.sec) x.hits = dup(s.hits); if (!s.drumRows.length) s.drumRows = Object.values(kit());
  if (await C.openBeat(s, 'drums')) { if (was) C.start(); if (off.length) C.note('Muted drums stayed behind in the sandbox.'); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && C.lent()) { cancelAnimationFrame(raf); frame(); } });
const style = v => { if (v != st) pick(BOX.cur[v]); };
function show(v, want) {
  ask++; cancelAnimationFrame(raf); if (v != 'make') return;
  if (STYLES[want]) st = BOX.st = want; msg = ''; past = []; const x = pull(BOX.cur[st]), s = x.s; take(x); C.lend(s); draw(); C.loadSong(s); C.load([], Object.values(kit()));
}
window.cadence808 = { BEATS, STYLES, song, show, style, padNames: k => PERC[k] };
})();
