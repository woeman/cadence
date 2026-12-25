// Every daily challenge can be done: tests/challenge-answers.mjs has one worked beat per brief, and each must tick every rule.
// Run with `node tests/challenges.mjs [list.js] [answers.mjs]`.
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import vm from 'node:vm';

const here = new URL('..', import.meta.url), read = f => readFile(new URL(f, here), 'utf8');
const box = vm.createContext({}); box.window = box;
const list = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await read('challengelist.js');
vm.runInContext(await read('sounds.js') + '\n' + list + '\n' + await read('challenges.js') + '\nDR = CadenceSoundLib.DR; INST = CadenceSoundLib.I;', box);
const { ANSWERS } = await import(process.argv[3] ? pathToFileURL(resolve(process.argv[3])) : './challenge-answers.mjs');
const { cadenceChallenge: C, DR, INST } = box, LANES = { piano: 'piano', bass: 'bass', lead: 'sax' };
const failures = [], check = (ok, msg) => { if (!ok) { failures.push(msg); console.log('FAIL ' + msg); } };
const group = n => n == 5 ? [3, 2] : n == 7 ? [2, 2, 3] : n % 3 == 0 ? Array(n / 3).fill(3) : n % 2 == 0 ? Array(n / 2).fill(2) : [...Array((n - 3) / 2).fill(2), 3];

// an answer: { bpm?, swing?, poly?, inst?: {lane: id}, order?, sec?: [{ bars, hits, notes }], bars?, hits: [[t, drum, v=70, chance?]], notes: { lane: [[t, length, pitch, chance?]] } }
function song(c, a) {
  const part = x => ({ bars: x.bars || c.bars, hits: (x.hits || []).map(([t, k, v = 70, ch]) => ({ t, k, v, ...(ch ? { c: ch } : {}) })), notes: Object.fromEntries(Object.keys(LANES).map(k => [k, ((x.notes || {})[k] || []).map(([t, d, p, ch]) => ({ t, d, p, v: 85, ...(ch ? { c: ch } : {}) }))])) });
  const sec = (a.sec || [a]).map((x, i) => ({ id: 'ABCDEFGH'[i], ...part(x) })), hits = sec.flatMap(x => x.hits);
  return { num: c.num, den: c.den, group: c.group || group(c.num), bpm: a.bpm || c.bpm, bars: sec[0].bars, spb: c.spb || 2, swing: a.swing || .5, sec, cur: 0, order: a.order || sec.map(x => x.id), hits: sec[0].hits, poly: a.poly,
    lanes: Object.fromEntries(Object.keys(LANES).map(k => [k, { inst: (a.inst || {})[k] || (c.inst || {})[k] || LANES[k], notes: sec[0].notes[k] }])), drumRows: [...new Set([...(c.rows || []), ...hits.map(h => h.k), ...Object.keys(a.poly || {})])] };
}
const role = k => DR[k] ? DR[k][2] : '', ids = new Set(), titles = new Set();
for (const c of C.LIST) {
  const at = c.id + ': ', a = ANSWERS[c.id];
  check(/^[a-z0-9-]+$/.test(c.id) && !ids.has(c.id) && !titles.has(c.t), at + 'its id and title are its own'); ids.add(c.id); titles.add(c.t);
  check(c.t.length <= 30 && c.say.length <= 150 && c.tip && c.tip.length <= 170, at + 'the words fit a phone');
  check(!/[—<>&]/.test(c.t + c.say + c.tip), at + 'plain characters only');
  check(c.num >= 2 && c.num <= 15 && [4, 8].includes(c.den) && c.bars >= 1 && c.bars <= 8 && c.bpm >= 30 && c.bpm <= 320 && [undefined, 1, 2, 3, 4].includes(c.spb), at + 'meter, length and tempo are in range');
  check(!c.group || c.group.reduce((x, y) => x + y, 0) == c.num, at + 'its groups add up to the bar');
  check((c.rows || []).every(k => DR[k]) && Object.values(c.inst || {}).every(k => INST[k]), at + 'its sounds exist');
  check(c.rules.length >= 2 && c.rules.length <= 4 && c.rules.every(r => C.RULES[r[0]]), at + 'two to four rules, all known');
  if (!c.rules.every(r => C.RULES[r[0]])) continue;
  if (!a) { check(false, at + 'has a worked answer'); continue; }
  const bad = [...(a.sec || [a]).flatMap(x => x.hits || []).map(h => h[1])].filter(k => !DR[k] && !/^u\d+$/.test(k)); check(!bad.length, at + 'the answer uses real drums: ' + bad);
  const spb = c.spb || 2; check((a.sec || [a]).every(x => [...(x.hits || []).map(h => h[0]), ...Object.values(x.notes || {}).flat().map(n => n[0])].every(t => Math.abs(t * spb - Math.round(t * spb)) < .02 && t < (x.bars || c.bars) * c.num)), at + 'the answer sits on the grid it starts with');
  const left = C.judge(c, song(c, a), role).filter(r => !r.ok); check(!left.length, at + 'the answer ticks everything. Left: ' + left.map(r => r.text + ' ' + r.at).join('; '));
  check(C.judge(c, song(c, { hits: [] }), role).filter(r => !r.ok).length >= 2, at + 'an empty grid leaves at least two things to do');
}
// the calendar: everyone gets the same brief, no repeats until the list runs out, and streaks survive a day still open
const L = C.LIST.length, run = Array.from({ length: L }, (_, i) => C.forDay(C.DAY1 + i).id);
check(new Set(run).size == L && C.forDay(C.DAY1 + L).id == run[0] && !!C.forDay(C.DAY1 - 3), 'every brief comes round once before any repeats');
check(C.today(new Date(2026, 11, 26, 0, 5)) == C.today(new Date(2026, 11, 25, 23, 55)) + 1, 'the day turns over at midnight on the phone');
check(C.streak({ 10: 1, 11: 1, 12: 1 }, 13) == 3 && C.streak({ 10: 1, 11: 1, 12: 1 }, 14) == 0 && C.streak({ 10: 1, 11: 2, 12: 1 }, 12) == 1, 'streaks count days in a row, and catching up later does not fake one');
if (failures.length) { console.error(`${failures.length} check(s) failed`); process.exit(1); }
console.log(`ok   ${L} challenges, each with a worked answer`);
