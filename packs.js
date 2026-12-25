// Cadence sound packs: a kit of recorded sounds with starter beats that show it off. The kits are in sounds.js (KITS and DR);
// each pack's name, blurb and beats are in packs/<id>.json, loaded when the screen opens. The beats are Cadence songs, so
// `node tools/render.mjs` plays them once saved to a file each. To add a pack: its kit in sounds.js, packs/<id>.json, its id
// in IDS below, and the file in FILES in sw.js.
(() => {
'use strict';
const IDS = ['dub', 'flamenco', 'brushes', 'kitchen'];
const C = window.cadenceCore, L = window.CadenceSoundLib, $ = q => document.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const KEY = 'cadence.pack';
let PACKS = null, cur = IDS[0], wait = null, ask = 0, askSnd = 0, dry = false; // ask, askSnd: the beat and the sound tapped last, so a slower one before it stays quiet
try { const k = localStorage.getItem(KEY); if (IDS.includes(k)) cur = k; } catch (e) { /* private window: start on the first pack */ }

function load() {
  if (PACKS) return Promise.resolve(PACKS);
  return wait = wait || Promise.all(IDS.map(id => fetch('packs/' + id + '.json').then(r => { if (!r.ok) throw 0; return r.json(); })))
    .then(a => PACKS = a, e => { wait = null; throw e; });
}
const drums = id => Object.keys(L.DR).filter(k => L.DR[k][3] == id);
const kitOf = p => L.KITS.find(k => k.id == p.kit);
const say = t => { const m = $('#packMsg'); if (m) m.textContent = t; };

function render() {
  const box = $('#packs'), p = PACKS && PACKS.find(x => x.id == cur);
  box.innerHTML = `<img class="badge" src="art/labels/packs.svg" alt=""><h2>Sound packs</h2><p class="hint">A kit of recorded sounds, with beats to play and pull apart.</p>` + (p ? `
  <div class="packtabs" role="group" aria-label="Pick a pack">${PACKS.map(x => `<button class="pkbox${x.id == cur ? ' on' : ''}" data-pack="${x.id}" aria-pressed="${x.id == cur}"><img src="art/labels/packs-${x.id}.svg" alt="">${esc(x.name)}</button>`).join('')}</div>
  <p class="packsay">${esc(p.blurb)}</p>
  <h3>Starter beats</h3>
  <div class="more one">${p.beats.map((b, i) => `<button class="row2" data-beat="${i}"><i class="gl" aria-hidden="true"><svg class="ic"><use href="#i-play"/></svg></i><span>${esc(b.title)}<small>${b.num}/${b.den} at ${b.bpm} bpm${b.tag ? ' · ' + esc(b.tag) : ''}</small></span></button>`).join('')}</div>
  <h3>Hear the sounds</h3>
  <div class="row packsnd">${drums(p.kit).map(k => `<button class="chip" data-snd="${k}">${esc(L.DR[k][0])}</button>`).join('')}</div>
  <h3>Make your own</h3>
  <div class="row"><label>Time signature <select id="packMeter">${[[4, 4], [3, 4], [5, 4], [7, 4], [6, 8], [7, 8], [12, 8]].map(([n, d]) => `<option>${n}/${d}</option>`).join('')}</select></label></div>
  <div class="tools"><button class="btn red" id="packNew">Start an empty beat with this kit</button>${p.id == 'kitchen' ? '<button class="btn" data-go="sampler">Record your own kitchen</button>' : ''}<button class="btn" data-go="home">Home</button></div>`
    : '<p class="hint" id="packWait">Loading the packs…</p><div class="tools"><button class="btn" data-go="home">Home</button></div>')
    + '<div class="msg" id="packMsg" role="status"></div>';
  if (!p) return;
  for (const b of box.querySelectorAll('[data-pack]')) b.onclick = () => { ask++; askSnd++; cur = b.dataset.pack; try { localStorage.setItem(KEY, cur); } catch (e) { /* fine without it */ } render(); $(`#packs [data-pack="${cur}"]`).focus(); C.load([], drums(cur)); };
  for (const b of box.querySelectorAll('[data-snd]')) b.onclick = () => hear(b.dataset.snd);
  for (const b of box.querySelectorAll('[data-beat]')) b.onclick = () => play(p, p.beats[+b.dataset.beat], b);
  $('#packNew').onclick = () => fresh(p);
}

async function hear(k) {
  C.unlock(); const me = ++askSnd, bad = await window.cadenceSounds.loadDrum(k); if (me != askSnd) return;
  if (bad) say('That sound couldn\'t be loaded. Check you\'re online and try again.'); else window.cadenceSounds.hit(k);
}

async function play(p, b, btn) {
  const me = ++ask; C.unlock(); btn.disabled = true; say('Loading sounds…');
  try {
    // a beat file may leave out the version and the plain grouping; the Studio needs both to draw the beat and to open it again
    const S = Object.assign({ v: 1, group: C.blank(b.num, b.den, b.bpm).group }, JSON.parse(JSON.stringify(b))); S.label = S.title; delete S.title; delete S.tag;
    const bad = await C.loadSong(S);
    if (me != ask) return; // left the screen, or picked another, while it loaded
    if (bad) throw 0;
    if (await C.openBeat(S)) { C.start(); C.note(`${b.title}, from the ${p.name} pack. Change anything you like.`); }
  } catch (e) { if (me == ask) say('That beat couldn\'t be loaded. Check you\'re online and try again.'); } finally { btn.disabled = false; }
}

async function fresh(p) {
  C.unlock(); const [n, d] = $('#packMeter').value.split('/').map(Number), K = kitOf(p);
  const S = C.blank(n, d, d == 8 ? 200 : 100); S.drumRows = K.rows.slice();
  if (await C.openBeat(S)) C.note(`An empty ${n}/${d} beat with ${K.n}. Tap squares, then tap play.`);
}

function show(v) {
  ask++; askSnd++;
  if (v != 'packs') { if (dry) { dry = false; C.setBus(); } return; }
  dry = true; C.bus.drums.gain.value = 1; C.fxFlat(); // the sounds are heard as they are, even when the beat's drums are muted
  render();
  load().then(() => { if (!$('#packs').hidden) { render(); C.load([], drums(cur)); } }, () => { const w = $('#packWait'); if (w) w.textContent = 'The packs couldn\'t be loaded. Check you\'re online, then come back to this page.'; });
}
window.cadencePacks = { IDS, load, show };
})();
