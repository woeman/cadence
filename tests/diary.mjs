// The beat diary's night shift (tools/diary.mjs) in a throwaway folder: briefs, limits, filing, retries. Run with `node tests/diary.mjs`.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const src = fileURLToPath(new URL('..', import.meta.url)), root = mkdtempSync(join(tmpdir(), 'diary-')) + '/'; process.env.DIARY_ROOT = root;
const T = await import('../tools/diary.mjs'), fails = [], check = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) fails.push(m); };
const put = (p, o) => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(root + p, typeof o == 'string' ? o : JSON.stringify(o)); }, get = p => JSON.parse(readFileSync(root + p, 'utf8'));
const B = JSON.parse(readFileSync(src + 'diary/bots.json', 'utf8')).bots, bot = id => B.find(b => b.id == id), D = '2027-01-10', P = '2027-01-09', at = Date.parse(P + 'T08:00:00Z');
put('diary/bots.json', { bots: B }); put('diary/index.json', { days: [{ date: P, n: 2 }] });
put(`diary/${P}/day.json`, { date: P, tracks: [{ id: 'tape', by: 'tape', name: 'Cold Tea', m: '4/4', bpm: 70, inst: ['Rhodes', 'Electric bass'] }, { id: 'clock', by: 'clock', name: 'Brass Teeth', m: '7/8', bpm: 190, inst: ['Tuba'] }] });
const song = (o = {}) => { const sec = ['A', 'B', 'C'].map((id, i) => ({ id, name: id, bars: 8, notes: { piano: [{ t: 0, d: 2, p: 60 + i, v: 80 }], bass: [], lead: [] }, hits: [{ t: 0, k: 'lf_kick', v: 90 }, { t: 2, k: 'lf_snare', v: 80 }] })); return JSON.stringify({ title: 'Slow Window', why: 'Wait for the second chord.', bpm: 80, num: 4, den: 4, lanes: { piano: { inst: 'piano' } }, sec, order: ['A', 'B', 'A', 'C'], songPlay: true, ...o }); };

put('diary/ratings.json', { ratings: [{ day: P, id: 'tape', score: 5, tags: ['Love the mood'], note: 'keep this', at }, { day: P, id: 'clock', score: 1, tags: ['Too busy'], note: '', at }], answers: [] });
let b = T.brief(bot('tape'), D); check(/your last pieces[\s\S]*5\/5: "Cold Tea"[\s\S]*keep this/.test(b) && /others[\s\S]*1\/5: "Brass Teeth"[\s\S]*Too busy/.test(b), 'a brief carries the ratings: the bot\'s own first, then the others\'');
check(/Most liked: Cold Tea\. Least: Brass Teeth/.test(T.publicBrief(D)), 'with no answer that day, the entry says it was made from the ratings');
put('diary/ratings.json', { ratings: get('diary/ratings.json').ratings, answers: [{ day: P, q: 'Which feeling?', tags: ['Huge'], note: 'like a storm', at }, { day: '2027-01-02', q: 'Old?', tags: ['Old'], note: '', at: at - 7 * 864e5 }] });
b = T.brief(bot('tape'), D); check(/Which feeling\?", Will said: Huge\. like a storm/.test(b) && !/Old\?/.test(b) && /Made from what you said: Huge\. like a storm/.test(T.publicBrief(D)), 'an answer given that day leads the brief, an old one doesn\'t');
put('diary/wishes.json', { wishes: [{ for: D, text: 'Fast garage', bots: ['rig'] }, { for: P, text: 'Yesterday' }] });
check(/This one is for you/.test(T.brief(bot('rig'), D)) && /Another bot is doing exactly this/.test(T.brief(bot('clock'), D)) && !/Yesterday/.test(T.brief(bot('rig'), D)), 'a wish goes to the bot it is meant for, and the others are told to stay themselves');
const all = B.map(x => x.brief); check(new Set(all).size == B.length && ['Grok', 'ChatGPT', 'Gemini', 'Claude'].every(a => B.filter(x => x.ai == a).length >= 2), 'every AI has more than one bot and no two share a brief');
check(B.filter(x => x.provider == 'grok' || x.provider == 'openai').every(x => !x.on) && !bot('wildcard').limits, 'the paid bots are off, and Grok\'s Wildcard has no limits at all');
const g = T.guide(bot('clock')); check(!g.includes('`808_kick`') && !g.includes("- `slide808`") && g.includes('`tuba`'), 'a bot sees only the sounds it may use');

let j = T.judge(song(), bot('tape'), D); check(!j.hard.length && !j.soft.length && j.row.len == 96, 'a good song passes: ' + [...j.hard, ...j.soft].join(' '));
j = T.judge(song({ bpm: 128, num: 7 }), bot('tape'), D); check(j.soft.some(x => /outside your limits/.test(x)) && j.soft.some(x => /not one of your meters/.test(x)), 'tempo and meter limits are checked');
j = T.judge(song({ bpm: 72 }), bot('neon'), D); check(j.soft.some(x => /Cold Tea.*Change your tempo/.test(x)) && j.soft.some(x => /piano is not one of yours/.test(x)), 'the same tempo and meter as a recent beat, and someone else\'s instrument, are sent back');
check(T.judge('Sure! Here is your song', bot('tape'), D).hard.length && T.judge(song({ order: ['A'] }), bot('tape'), D).hard.length, 'a reply with no song, or a 24-second one, is refused');

let asked = []; const fake = replies => async (m, k, s, t) => { asked.push([m, t.length]); const r = replies.shift(); if (r instanceof Error) throw r; return r; }, busy = Object.assign(new Error('429'), { status: 429 });
let t = await T.write(bot('tape'), D, 'k', fake([busy, song({ bpm: 150 }), song()]), 0); check(JSON.parse(t).bpm == 80 && asked[1][0] == bot('tape').fallback && asked[2][1] == 3, 'a busy model falls back to the smaller one, and a song outside the limits goes back with the reasons');
check(await T.write(bot('tape'), D, 'k', fake(['no', 'no', 'no']), 0) === null, 'a bot that never writes a song leaves no beat');

// Claude's branch, through git
const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: root, encoding: 'utf8' });
git('init', '-q', '-b', 'main'); git('add', '.'); git('commit', '-qm', 'a'); git('checkout', '-qb', 'n');
const rig = song({ bpm: 133, lanes: { piano: { inst: 'dirtorgan' } } }); put(`diary/in/${D}/rig.json`, rig); put(`diary/in/${D}/tape.json`, song()); put('diary/in/2027-03-01/clock.json', song()); put(`diary/in/${D}/wish.json`, { text: 'More <b>bass</b>', bots: ['neon', 'nobody'] }); put('index.html', 'bad'); git('add', '.'); git('commit', '-qm', 'b'); git('update-ref', 'refs/remotes/origin/claude/night', 'HEAD'); git('checkout', '-q', 'main');
check(T.collect(D) == 2 && existsSync(`${root}diary/${D}/rig.json`) && !existsSync(root + 'index.html') && !existsSync(`${root}diary/${D}/tape.json`) && !existsSync(root + 'diary/2027-03-01'), 'only Claude\'s own bots, for today or tomorrow, are taken from its branch, and nothing else there');
const day = get(`diary/${D}/day.json`), W = get('diary/wishes.json').wishes.pop(); check(day.tracks[0].name == 'Slow Window' && day.brief && get('diary/index.json').days.find(d => d.date == D).n == 1 && W.bots.join() == 'neon' && !/</.test(W.text), 'the day, the list of days and the wish are written');
check(T.collect(D) == 0 && get(`diary/${D}/day.json`).tracks.length == 1, 'collecting again changes nothing');
delete process.env.GEMINI_API_KEY; check(await T.make(D) === 0 && get(`diary/${D}/day.json`).tracks.length == 1, 'with no keys set, the night goes by without an error');
// a night for one style: the guest writes, everyone else rests, and the other styles stay out of its brief
const N = '2027-01-20', G = { id: 'guest', name: 'Guest', ai: 'Claude', on: true, via: 'claude', nights: [N], brief: 'One style.' }, ids = d => T.tonight(d).map(x => x.id).join(), usual = B.filter(x => x.on && !x.nights).map(x => x.id).join();
put('diary/bots.json', { bots: [...B, G] }); check(ids(N) == 'guest' && ids('2027-01-19') == usual && ids('2027-01-21') == usual, 'on a one-style night only the guest writes, and the night before and after are normal');
check(ids('2027-01-03') == 'nightdrive' && ids('2027-01-04') == usual, 'the night to 3 January is Night drive only');
put('diary/wishes.json', { wishes: [{ for: N, text: 'Garage please', bots: ['rig'] }, { for: N, text: 'Only this style', bots: ['guest'] }] }); put(`diary/2027-01-19/day.json`, { date: '2027-01-19', tracks: [{ id: 'rig', by: 'rig', name: 'Loud One', m: '4/4', bpm: 140, inst: [] }] }); put('diary/ratings.json', { ratings: [{ day: '2027-01-19', id: 'rig', score: 5, tags: [], note: '', at: Date.parse('2027-01-19T08:00:00Z') }], answers: [] });
b = T.brief(G, N); check(/Only this style/.test(b) && !/Garage please|others' music/.test(b), 'its brief holds only its own wish');
process.env.GEMINI_API_KEY = 'x'; check(await T.make(N) === 0 && !existsSync(`${root}diary/${N}`), 'the bots that need a key are not asked that night'); git('checkout', '-qb', 'n2'); put(`diary/in/${N}/guest.json`, song({ bpm: 90 })); put(`diary/in/${N}/clock.json`, song()); git('add', '.'); git('commit', '-qm', 'c'); git('update-ref', 'refs/remotes/origin/claude/night2', 'HEAD'); git('checkout', '-q', 'main'); put('diary/bots.json', { bots: [...B, G] });
check(T.collect(N) == 1 && existsSync(`${root}diary/${N}/guest.json`) && !existsSync(`${root}diary/${N}/clock.json`), 'and another bot\'s beat is not filed that night');
put('diary/2027-01-11/day.json', { date: '2027-01-11', groups: [{ id: 'a', name: 'A' }], tracks: [] }); process.env.GEMINI_API_KEY = 'x'; check(await T.make('2027-01-11') === 0 && !get('diary/2027-01-11/day.json').tracks.length, 'a day made by hand is left alone');
// the real files
const I = JSON.parse(readFileSync(src + 'diary/index.json', 'utf8')); for (const d of I.days) { const x = JSON.parse(readFileSync(`${src}diary/${d.date}/day.json`, 'utf8')); if (x.tracks.length != d.n || !x.tracks.every(t => existsSync(`${src}diary/${d.date}/${t.id}.json`))) check(false, d.date + ' is missing tracks'); }
const S = JSON.parse(readFileSync(src + 'diary/2027-01-02/sounds.json', 'utf8')); check(Object.values(S.inst).every(i => S.sets[i.s][0].every(n => existsSync(`${src}s/${i.s}/${n}.mp3`))) && Object.keys(S.dr).every(k => existsSync(`${src}s/dr/${k}.mp3`)), 'every frozen sound of the first day is there');
if (fails.length) { console.error(`\n${fails.length} diary check(s) failed`); process.exit(1); } console.log('\nDiary checks passed');
